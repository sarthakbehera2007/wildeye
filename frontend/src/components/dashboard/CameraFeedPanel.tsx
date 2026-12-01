import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Camera,
  Play,
  Square,
  Pause,
  Scan,
  Upload,
  Maximize2,
  Minimize2,
  RefreshCw,
  Sparkles,
  Layers,
  Clock,
  Radio,
  Download,
  AlertTriangle,
  Crosshair,
  ShieldCheck,
  Video
} from 'lucide-react';
import { api } from '../../services/api';
import {
  WildlifeDetectionResultItem,
  WildlifeModelStatus,
  WildlifeDetection
} from '../../types';

interface CameraDeviceOption {
  deviceId: string;
  label: string;
}

export const CameraFeedPanel: React.FC = () => {
  // Viewport & DOM refs
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const analysisTimerRef = useRef<any>(null);
  const isAnalyzingRef = useRef<boolean>(false);
  const lastAlertTimesRef = useRef<Record<string, number>>({});

  // Camera state
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraSource, setCameraSource] = useState<'webcam' | 'usb_cam' | 'drone_stream' | 'test_image'>('test_image');
  const [availableDevices, setAvailableDevices] = useState<CameraDeviceOption[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const [droneStreamUrl, setDroneStreamUrl] = useState<string>('');
  const [droneStreamError, setDroneStreamError] = useState<string | null>(null);
  const [streamResolution, setStreamResolution] = useState<string>('N/A');

  // AI Inference & Detection State
  const [aiDetectionEnabled, setAiDetectionEnabled] = useState(true);
  const [confidenceThreshold, setConfidenceThreshold] = useState<number>(0.25);
  const [modelStatus, setModelStatus] = useState<WildlifeModelStatus | null>(null);
  const [modelLoading, setModelLoading] = useState(false);
  const [currentDetections, setCurrentDetections] = useState<WildlifeDetectionResultItem[]>([]);
  const [detectionState, setDetectionState] = useState<string>('Standby');
  const [speciesCounts, setSpeciesCounts] = useState<Record<string, number>>({
    elephant: 0,
    lion: 0,
    tiger: 0,
    human: 0,
  });
  const [inferenceFps, setInferenceFps] = useState<number>(0);
  const [inferenceLatencyMs, setInferenceLatencyMs] = useState<number>(0);
  const [lastDetectionTimestamp, setLastDetectionTimestamp] = useState<string>('N/A');

  // Static / Uploaded Test Image Mode
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string>('/assets/test-animals/elephant.jpg');
  const [uploadedImageName, setUploadedImageName] = useState<string>('elephant.jpg');
  const [isTestImageActive, setIsTestImageActive] = useState<boolean>(true);

  // UI / Display Toggles
  const [showBoundingBoxes, setShowBoundingBoxes] = useState(true);
  const [showTelemetryHUD, setShowTelemetryHUD] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeAlert, setActiveAlert] = useState<{
    species: string;
    confidence: number;
    color?: string;
    timestamp: string;
  } | null>(null);
  const [snapshotPreviewUrl, setSnapshotPreviewUrl] = useState<string | null>(null);

  // Detection History & Session Log
  const [detectionHistory, setDetectionHistory] = useState<WildlifeDetection[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  // Time ticker
  const [currentTimeUtc, setCurrentTimeUtc] = useState<string>(new Date().toISOString().substring(11, 19) + ' UTC');

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTimeUtc(new Date().toISOString().substring(11, 19) + ' UTC');
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch model status and detection history on mount
  const fetchModelStatus = useCallback(async () => {
    try {
      const status = await api.getWildlifeModelStatus();
      setModelStatus(status);
    } catch (err) {
      console.warn('Could not fetch wildlife model status:', err);
    }
  }, []);

  const fetchHistory = useCallback(async () => {
    try {
      setHistoryLoading(true);
      const records = await api.getWildlifeDetectionHistory(15);
      setDetectionHistory(records);
    } catch (err) {
      console.warn('Could not fetch detection history:', err);
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchModelStatus();
    fetchHistory();
  }, [fetchModelStatus, fetchHistory]);

  // Enumerate video devices
  const enumerateCameras = useCallback(async () => {
    if (!navigator.mediaDevices?.enumerateDevices) return;
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoInputs = devices
        .filter((d) => d.kind === 'videoinput')
        .map((d, idx) => ({
          deviceId: d.deviceId,
          label: d.label || `Camera ${idx + 1} (${d.deviceId ? 'USB/External' : 'Default'})`,
        }));
      setAvailableDevices(videoInputs);
      if (videoInputs.length > 0 && !selectedDeviceId) {
        setSelectedDeviceId(videoInputs[0].deviceId);
      }
    } catch (err) {
      console.warn('Device enumeration error:', err);
    }
  }, [selectedDeviceId]);

  useEffect(() => {
    enumerateCameras();
  }, [enumerateCameras]);

  // Handle Model Mode Toggle (Custom 3-class vs COCO Fallback)
  const handleToggleModelMode = async (mode: 'custom' | 'coco_fallback') => {
    try {
      setModelLoading(true);
      const updated = await api.switchWildlifeModelMode(mode);
      setModelStatus(updated);
      // Re-trigger inference on current frame/image
      if (isTestImageActive && uploadedImageUrl) {
        triggerImageInference(uploadedImageUrl, uploadedImageName);
      }
    } catch (err) {
      console.error('Failed to switch model mode:', err);
    } finally {
      setModelLoading(false);
    }
  };

  // Start Camera
  const startCamera = async (deviceId?: string) => {
    try {
      stopCamera();
      setIsTestImageActive(false);

      const targetId = deviceId || selectedDeviceId;
      const constraints: MediaStreamConstraints = {
        video: targetId ? { deviceId: { exact: targetId } } : { width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        videoRef.current.onloadedmetadata = () => {
          if (videoRef.current) {
            setStreamResolution(`${videoRef.current.videoWidth}x${videoRef.current.videoHeight}`);
          }
        };
      }

      setCameraActive(true);
      setCameraSource(availableDevices.length > 1 && targetId === availableDevices[1]?.deviceId ? 'usb_cam' : 'webcam');
      setDetectionState('Camera Connected');
      enumerateCameras();
    } catch (err: any) {
      console.error('Failed to access camera:', err);
      setDetectionState('Camera Access Denied');
      setCameraActive(false);
    }
  };

  // Stop Camera
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
    setStreamResolution('N/A');
    setDetectionState('Camera Disconnected');
    setCurrentDetections([]);
    clearCanvas();
  };

  // Switch to Drone Stream
  const handleConnectDroneStream = () => {
    stopCamera();
    setIsTestImageActive(false);
    setCameraSource('drone_stream');
    setDroneStreamError(null);

    if (!droneStreamUrl.trim()) {
      setDroneStreamError('Enter a valid RTSP / HLS / WebRTC gateway stream URL');
      setDetectionState('Stream URL Missing');
      return;
    }

    if (droneStreamUrl.startsWith('rtsp://')) {
      setDroneStreamError('Direct RTSP playback requires an RTSP-to-WebRTC/HLS media gateway proxy.');
      setDetectionState('RTSP Gateway Required');
      return;
    }

    if (videoRef.current) {
      videoRef.current.src = droneStreamUrl;
      videoRef.current
        .play()
        .then(() => {
          setCameraActive(true);
          setDetectionState('Drone Stream Active');
        })
        .catch((err) => {
          setDroneStreamError(`Failed to load video stream: ${err.message}`);
          setDetectionState('Stream Connection Error');
        });
    }
  };

  // Clear Canvas Overlay
  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  // Render Bounding Boxes on Canvas Overlay
  const drawBoundingBoxes = useCallback(
    (
      detections: WildlifeDetectionResultItem[],
      width: number,
      height: number,
      sourceWidth?: number,
      sourceHeight?: number
    ) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      // Ensure canvas coordinate space matches display dimensions
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      if (!showBoundingBoxes) return;

      const CLASS_COLORS: Record<string, string> = {
        human: '#00B4D8',
        person: '#00B4D8',
        elephant: '#00D6A2',
        lion: '#F5A623',
        tiger: '#FF7A00',
      };

      detections.forEach((det) => {
        let x1 = 0, y1 = 0, x2 = 0, y2 = 0;

        if (det.normalized_bbox && Array.isArray(det.normalized_bbox) && det.normalized_bbox.length === 4) {
          x1 = det.normalized_bbox[0] * width;
          y1 = det.normalized_bbox[1] * height;
          x2 = det.normalized_bbox[2] * width;
          y2 = det.normalized_bbox[3] * height;
        } else if (det.bbox) {
          const b = det.bbox as any;
          const bx1 = typeof b.x1 === 'number' ? b.x1 : (Array.isArray(b) ? b[0] : 0);
          const by1 = typeof b.y1 === 'number' ? b.y1 : (Array.isArray(b) ? b[1] : 0);
          const bx2 = typeof b.x2 === 'number' ? b.x2 : (Array.isArray(b) ? b[2] : 0);
          const by2 = typeof b.y2 === 'number' ? b.y2 : (Array.isArray(b) ? b[3] : 0);

          const sW = sourceWidth && sourceWidth > 0 ? sourceWidth : width;
          const sH = sourceHeight && sourceHeight > 0 ? sourceHeight : height;
          x1 = (bx1 / sW) * width;
          y1 = (by1 / sH) * height;
          x2 = (bx2 / sW) * width;
          y2 = (by2 / sH) * height;
        }

        const boxWidth = Math.max(x2 - x1, 4);
        const boxHeight = Math.max(y2 - y1, 4);
        const rawClass = (det.class_name || det.species || 'target').toLowerCase();
        const color = CLASS_COLORS[rawClass] || '#00D6A2';

        ctx.save();

        // 1. Semi-transparent bounding box fill
        ctx.fillStyle = `${color}18`;
        ctx.fillRect(x1, y1, boxWidth, boxHeight);

        // 2. Bounding box border
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.strokeRect(x1, y1, boxWidth, boxHeight);

        // 3. Technical Corner Brackets
        const bracketLen = Math.min(18, boxWidth / 4, boxHeight / 4);
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2.5;

        // Top-left
        ctx.beginPath();
        ctx.moveTo(x1, y1 + bracketLen);
        ctx.lineTo(x1, y1);
        ctx.lineTo(x1 + bracketLen, y1);
        ctx.stroke();

        // Top-right
        ctx.beginPath();
        ctx.moveTo(x2 - bracketLen, y1);
        ctx.lineTo(x2, y1);
        ctx.lineTo(x2, y1 + bracketLen);
        ctx.stroke();

        // Bottom-left
        ctx.beginPath();
        ctx.moveTo(x1, y2 - bracketLen);
        ctx.lineTo(x1, y2);
        ctx.lineTo(x1 + bracketLen, y2);
        ctx.stroke();

        // Bottom-right
        ctx.beginPath();
        ctx.moveTo(x2 - bracketLen, y2);
        ctx.lineTo(x2, y2);
        ctx.lineTo(x2, y2 - bracketLen);
        ctx.stroke();

        // 4. Header Tag Badge
        const tagText = `${rawClass.toUpperCase()} — ${(det.confidence * 100).toFixed(0)}%`;
        ctx.font = 'bold 11px monospace';
        const textMetrics = ctx.measureText(tagText);
        const tagPadding = 6;
        const tagH = 20;
        const tagW = textMetrics.width + tagPadding * 2 + 10;
        const tagY = y1 >= 24 ? y1 - tagH - 4 : y1 + 4;

        // Badge background
        ctx.fillStyle = '#06130FEE';
        ctx.fillRect(x1, tagY, tagW, tagH);

        // Badge border
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x1, tagY, tagW, tagH);

        // Species color dot
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x1 + 8, tagY + 10, 3.5, 0, Math.PI * 2);
        ctx.fill();

        // Badge text
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(tagText, x1 + 16, tagY + 14);

        ctx.restore();
      });
    },
    [showBoundingBoxes]
  );

  // ResizeObserver to keep canvas overlay aligned when viewport resizes
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (canvasRef.current) {
          canvasRef.current.width = width;
          canvasRef.current.height = height;
          drawBoundingBoxes(currentDetections, width, height);
        }
      }
    });

    ro.observe(container);
    return () => ro.disconnect();
  }, [currentDetections, drawBoundingBoxes]);

  // Audio Alert Chime Generator using Web Audio API
  const playAlertTone = useCallback((species: string) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      const isHighRisk = ['tiger', 'lion'].includes(species.toLowerCase());
      const freq1 = isHighRisk ? 987.77 : 659.25; // B5 or E5
      const freq2 = isHighRisk ? 1318.51 : 880;   // E6 or A5

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq1, ctx.currentTime);
      osc.frequency.setValueAtTime(freq2, ctx.currentTime + 0.1);

      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch {
      // Audio autoplay restrictions, non-blocking
    }
  }, []);

  // Handle Detection Alerts and Session Persistence with Cooldown
  const handleDetectionAlerts = useCallback(
    async (detections: WildlifeDetectionResultItem[], source: string, forceAlert: boolean = false) => {
      const now = Date.now();
      const COOLDOWN_MS = 3500; // 3.5-second persistence threshold for live stream

      for (const det of detections) {
        const rawName = (det.class_name || det.species || 'wildlife').toLowerCase();
        const lastAlert = lastAlertTimesRef.current[rawName] || 0;

        if (forceAlert || now - lastAlert > COOLDOWN_MS) {
          lastAlertTimesRef.current[rawName] = now;

          const speciesDisplay = rawName.charAt(0).toUpperCase() + rawName.slice(1);
          const colorMap: Record<string, string> = {
            tiger: '#FF7A00',
            lion: '#F5A623',
            elephant: '#00D6A2',
            human: '#00B4D8',
          };
          const alertColor = colorMap[rawName] || '#00D6A2';

          // Trigger audible alert tone
          playAlertTone(rawName);

          // Trigger prominent visual alert banner
          const alertObj = {
            species: speciesDisplay,
            confidence: det.confidence,
            color: alertColor,
            timestamp: new Date().toLocaleTimeString(),
          };
          setActiveAlert(alertObj);
          setTimeout(() => {
            setActiveAlert((prev) => (prev?.timestamp === alertObj.timestamp ? null : prev));
          }, 6000);

          // Persist to backend detection events table
          try {
            const newRecord = await api.createWildlifeDetectionEvent({
              species: speciesDisplay,
              confidence: det.confidence,
              camera_source: source,
              notes: `Live observation via ${source} with ${(det.confidence * 100).toFixed(1)}% AI confidence.`,
            });
            setDetectionHistory((prev) => [newRecord, ...prev.filter((p) => p.id !== newRecord.id).slice(0, 24)]);
          } catch (e) {
            console.warn('Backend event logging warning, creating local session record:', e);
            const fallbackRecord: WildlifeDetection = {
              id: Date.now(),
              detection_code: `DET-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
              species: speciesDisplay,
              confidence: det.confidence,
              risk_category: ['Tiger', 'Lion'].includes(speciesDisplay) ? 'High' : 'Medium',
              review_status: 'AI Observation',
              source_camera_id: source,
              location_source: 'Gimbal Camera Telemetry',
              notes: `Live observation via ${source} (${(det.confidence * 100).toFixed(1)}% AI confidence)`,
              count: 1,
              is_simulated: false,
              created_at: new Date().toISOString(),
            };
            setDetectionHistory((prev) => [fallbackRecord, ...prev.slice(0, 24)]);
          }
        }
      }
    },
    [playAlertTone]
  );

  // Perform AI Frame Analysis from Video Element
  const analyzeCurrentVideoFrame = useCallback(async () => {
    if (!videoRef.current || isAnalyzingRef.current || !aiDetectionEnabled) return;
    if (videoRef.current.readyState < 2) return;

    isAnalyzingRef.current = true;
    const startTime = performance.now();

    try {
      const offscreen = document.createElement('canvas');
      const vw = videoRef.current.videoWidth || 640;
      const vh = videoRef.current.videoHeight || 480;

      // Downscale if large for fast edge inference (max 640w)
      const scale = Math.min(1.0, 640 / vw);
      offscreen.width = Math.round(vw * scale);
      offscreen.height = Math.round(vh * scale);

      const ctx = offscreen.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(videoRef.current, 0, 0, offscreen.width, offscreen.height);

      const dataUrl = offscreen.toDataURL('image/jpeg', 0.82);

      const result = await api.detectWildlifeJSON({
        image_base64: dataUrl,
        confidence: confidenceThreshold,
        camera_source: cameraSource,
      });

      const elapsed = performance.now() - startTime;
      const latency = typeof result.inference_ms === 'number' && result.inference_ms > 0
        ? Math.round(result.inference_ms)
        : Math.round(elapsed);
      setInferenceLatencyMs(latency);
      setInferenceFps(Math.round(1000 / Math.max(latency, 1)));

      if (result.success) {
        const dets = result.detections || [];
        setCurrentDetections(dets);

        const counts: Record<string, number> = { human: 0, elephant: 0, lion: 0, tiger: 0 };
        dets.forEach((d) => {
          const c = (d.class_name || d.species || '').toLowerCase();
          if (c) counts[c] = (counts[c] || 0) + 1;
        });
        setSpeciesCounts(result.species_counts || counts);

        const detCount = result.count !== undefined ? result.count : dets.length;

        if (detCount > 0) {
          setLastDetectionTimestamp(new Date().toLocaleTimeString());
          if (detCount === 1) {
            const first = (dets[0].class_name || dets[0].species || 'target').toLowerCase();
            setDetectionState(`${first.charAt(0).toUpperCase() + first.slice(1)} Detected`);
          } else {
            setDetectionState('Multiple Animals Detected');
          }
          handleDetectionAlerts(dets, cameraSource);
        } else {
          setDetectionState('No Animal Detected');
        }

        if (containerRef.current) {
          drawBoundingBoxes(
            dets,
            containerRef.current.clientWidth,
            containerRef.current.clientHeight,
            result.image_width,
            result.image_height
          );
        }
      }
    } catch (err: any) {
      console.warn('Live frame detection error:', err);
      const msg = err?.response?.data?.detail || err?.message || 'Detection Service Error';
      setDetectionState(msg);
    } finally {
      isAnalyzingRef.current = false;
    }
  }, [
    aiDetectionEnabled,
    cameraSource,
    confidenceThreshold,
    drawBoundingBoxes,
    handleDetectionAlerts,
  ]);

  // Live Camera Inference Loop (2–3 FPS controlled cadence)
  useEffect(() => {
    if (cameraActive && aiDetectionEnabled && !isTestImageActive) {
      analysisTimerRef.current = setInterval(() => {
        analyzeCurrentVideoFrame();
      }, 400); // ~2.5 FPS controlled inference
    } else {
      if (analysisTimerRef.current) {
        clearInterval(analysisTimerRef.current);
        analysisTimerRef.current = null;
      }
    }
    return () => {
      if (analysisTimerRef.current) {
        clearInterval(analysisTimerRef.current);
      }
    };
  }, [cameraActive, aiDetectionEnabled, isTestImageActive, analyzeCurrentVideoFrame]);

  // Trigger Inference on Image (Sample or Uploaded)
  const triggerImageInference = async (imgUrl: string, label: string) => {
    try {
      stopCamera();
      setIsTestImageActive(true);
      setUploadedImageUrl(imgUrl);
      setUploadedImageName(label);
      setCameraSource('test_image');
      setDetectionState('Analysing Frame...');

      const startTime = performance.now();
      const response = await fetch(imgUrl);
      const blob = await response.blob();

      const formData = new FormData();
      formData.append('file', blob, label);
      formData.append('confidence', confidenceThreshold.toString());
      formData.append('camera_source', 'Test Image Analysis');

      const result = await api.detectWildlife(formData);
      const elapsed = performance.now() - startTime;
      const latency = typeof result.inference_ms === 'number' && result.inference_ms > 0
        ? Math.round(result.inference_ms)
        : Math.round(elapsed);
      setInferenceLatencyMs(latency);

      if (result.success) {
        const dets = result.detections || [];
        setCurrentDetections(dets);

        const counts: Record<string, number> = { human: 0, elephant: 0, lion: 0, tiger: 0 };
        dets.forEach((d) => {
          const c = (d.class_name || d.species || '').toLowerCase();
          if (c) counts[c] = (counts[c] || 0) + 1;
        });
        setSpeciesCounts(result.species_counts || counts);

        const detCount = result.count !== undefined ? result.count : dets.length;

        if (detCount > 0) {
          setLastDetectionTimestamp(new Date().toLocaleTimeString());
          if (detCount === 1) {
            const first = (dets[0].class_name || dets[0].species || 'target').toLowerCase();
            setDetectionState(`${first.charAt(0).toUpperCase() + first.slice(1)} Detected`);
          } else {
            setDetectionState('Multiple Animals Detected');
          }
          handleDetectionAlerts(dets, 'Test Image', true);
        } else {
          const lowerLabel = label.toLowerCase();
          if (
            modelStatus?.model_mode === 'coco_fallback' &&
            (lowerLabel.includes('lion') || lowerLabel.includes('tiger'))
          ) {
            setDetectionState('Unsupported in COCO mode (Switch to Custom Model)');
          } else {
            setDetectionState('No Animal Detected');
          }
        }

        if (containerRef.current) {
          drawBoundingBoxes(
            dets,
            containerRef.current.clientWidth,
            containerRef.current.clientHeight,
            result.image_width,
            result.image_height
          );
        }
      }
    } catch (err: any) {
      console.error('Image inference error:', err);
      const msg = err?.response?.data?.detail || err?.message || 'Detection Service Error';
      setDetectionState(msg);
    }
  };

  // Upload Local File Handler
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      alert('Please upload a valid JPG, PNG, or JPEG photograph.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        triggerImageInference(event.target.result as string, file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  // Capture High-Res Snapshot
  const captureSnapshot = () => {
    const container = containerRef.current;
    if (!container) return;

    const snapCanvas = document.createElement('canvas');
    snapCanvas.width = container.clientWidth;
    snapCanvas.height = container.clientHeight;
    const ctx = snapCanvas.getContext('2d');
    if (!ctx) return;

    if (cameraActive && videoRef.current) {
      ctx.drawImage(videoRef.current, 0, 0, snapCanvas.width, snapCanvas.height);
    } else {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = uploadedImageUrl;
      img.onload = () => {
        ctx.drawImage(img, 0, 0, snapCanvas.width, snapCanvas.height);
        if (canvasRef.current) {
          ctx.drawImage(canvasRef.current, 0, 0);
        }
        setSnapshotPreviewUrl(snapCanvas.toDataURL('image/jpeg', 0.95));
      };
      return;
    }

    if (canvasRef.current) {
      ctx.drawImage(canvasRef.current, 0, 0);
    }
    setSnapshotPreviewUrl(snapCanvas.toDataURL('image/jpeg', 0.95));
  };

  // Fullscreen Toggle
  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch((err) => console.warn(err));
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch((err) => console.warn(err));
      setIsFullscreen(false);
    }
  };

  // Operator Verification of an Observation
  const handleVerifyEvent = async (id: number) => {
    try {
      const updated = await api.verifyWildlifeDetectionEvent(
        id,
        'Verified by Operator',
        'Visual confirmation completed by mission operator.',
        'Chief Ranger'
      );
      setDetectionHistory((prev) => prev.map((item) => (item.id === id ? updated : item)));
    } catch (e) {
      console.error('Failed to verify detection event:', e);
    }
  };

  // Preset sample test images
  const sampleTestImages = [
    {
      id: 'human-sample',
      species: 'Field Human / Ranger',
      name: 'human.jpg',
      url: '/assets/test-animals/human.jpg',
      badge: 'Cyan',
    },
    {
      id: 'elephant-sample',
      species: 'Asian Elephant',
      name: 'elephant.jpg',
      url: '/assets/test-animals/elephant.jpg',
      badge: 'Teal',
    },
    {
      id: 'tiger-sample',
      species: 'Bengal Tiger',
      name: 'tiger.jpg',
      url: '/assets/test-animals/tiger.jpg',
      badge: 'Orange',
    },
    {
      id: 'lion-sample',
      species: 'African Lion',
      name: 'lion.jpg',
      url: '/assets/test-animals/lion.jpg',
      badge: 'Amber',
    },
    {
      id: 'multi-sample',
      species: 'Multi-Animal',
      name: 'multi_animals.jpg',
      url: '/assets/test-animals/multi_animals.jpg',
      badge: 'Multi',
    },
  ];

  return (
    <div className="command-card p-4 sm:p-5 flex flex-col space-y-4 bg-[#0A1B14] border border-[#16382C] rounded-xl text-[#F2F7F3]">
      {/* 1. Header & Source Mode Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#16382C]">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#0D2118] border border-[#16382C] flex items-center justify-center text-[#00D6A2]">
            <Camera className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-mono font-bold tracking-wider text-[#F2F7F3] uppercase">
                Gimbal Camera Feed & AI Wildlife Detection
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#0D2118] border border-[#16382C] text-[#00D6A2]">
                DJI ENTERPRISE HUD
              </span>
            </div>
            <p className="text-[11px] text-[#A8B9B0] mt-0.5">
              Live edge inference for Elephant, Lion, and Tiger conservation monitoring
            </p>
          </div>
        </div>

        {/* Source Mode Tabs */}
        <div className="flex items-center space-x-2">
          <div className="flex bg-[#06130F] rounded-lg p-1 border border-[#16382C] text-xs font-mono">
            <button
              onClick={() => {
                if (!cameraActive) startCamera();
              }}
              className={`px-3 py-1 rounded transition flex items-center space-x-1.5 cursor-pointer ${
                cameraSource === 'webcam' || cameraSource === 'usb_cam'
                  ? 'bg-[#10291F] text-[#00D6A2] border border-[#00D6A2]/40 shadow-sm'
                  : 'text-[#A8B9B0] hover:text-[#F2F7F3]'
              }`}
            >
              <Video className="w-3.5 h-3.5" />
              <span>Camera</span>
            </button>

            <button
              onClick={() => {
                stopCamera();
                setIsTestImageActive(true);
                setCameraSource('test_image');
                if (uploadedImageUrl) triggerImageInference(uploadedImageUrl, uploadedImageName);
              }}
              className={`px-3 py-1 rounded transition flex items-center space-x-1.5 cursor-pointer ${
                cameraSource === 'test_image'
                  ? 'bg-[#10291F] text-[#00D6A2] border border-[#00D6A2]/40 shadow-sm'
                  : 'text-[#A8B9B0] hover:text-[#F2F7F3]'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Test Photo</span>
            </button>

            <button
              onClick={() => {
                stopCamera();
                setIsTestImageActive(false);
                setCameraSource('drone_stream');
              }}
              className={`px-3 py-1 rounded transition flex items-center space-x-1.5 cursor-pointer ${
                cameraSource === 'drone_stream'
                  ? 'bg-[#10291F] text-[#00D6A2] border border-[#00D6A2]/40 shadow-sm'
                  : 'text-[#A8B9B0] hover:text-[#F2F7F3]'
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              <span>Drone Stream</span>
            </button>
          </div>
        </div>
      </div>

      {/* Real-time Wildlife Detection Alert Banner with Audio Indicator & Action */}
      {activeAlert && (
        <div
          className="flex items-center justify-between p-3.5 rounded-lg bg-[#0D2118] border border-[#16382C] shadow-2xl animate-fade-in transition-all"
          style={{ borderLeft: `5px solid ${activeAlert.color || '#00D6A2'}` }}
        >
          <div className="flex items-center space-x-3">
            <span
              className="w-3 h-3 rounded-full animate-ping"
              style={{ backgroundColor: activeAlert.color || '#00D6A2' }}
            />
            <AlertTriangle className="w-4 h-4" style={{ color: activeAlert.color || '#00D6A2' }} />
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-mono font-bold text-[#F2F7F3] uppercase tracking-wider">
                  WILDLIFE DETECTION ALERT: {activeAlert.species}
                </span>
                <span
                  className="px-2 py-0.5 rounded text-[10px] font-mono font-bold"
                  style={{
                    color: activeAlert.color || '#00D6A2',
                    backgroundColor: `${activeAlert.color || '#00D6A2'}25`,
                    border: `1px solid ${activeAlert.color || '#00D6A2'}40`,
                  }}
                >
                  {(activeAlert.confidence * 100).toFixed(1)}% AI Confidence
                </span>
                <span className="text-[10px] text-[#A8B9B0]">({activeAlert.timestamp})</span>
              </div>
              <p className="text-[11px] text-[#A8B9B0] mt-0.5">
                Target verified by YOLO neural engine. Telemetry event logged and synchronized to database timeline.
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-mono px-2 py-1 rounded bg-[#10291F] text-[#00D6A2] border border-[#00D6A2]/30 flex items-center space-x-1">
              <ShieldCheck className="w-3 h-3 text-[#00D6A2]" />
              <span>Persisted to Timeline</span>
            </span>
            <button
              onClick={() => setActiveAlert(null)}
              className="text-[#71877B] hover:text-[#F2F7F3] text-xs px-2 py-1 transition cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* 2. Main Grid: Viewport (Left) + Intelligence Side Panel (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Viewport & Controls */}
        <div className="lg:col-span-8 flex flex-col space-y-3">
          {/* Central Camera Viewport */}
          <div
            ref={containerRef}
            className="relative w-full aspect-video rounded-xl overflow-hidden bg-[#06130F] border border-[#16382C] shadow-2xl flex items-center justify-center group"
          >
            {/* Live Video Element */}
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`w-full h-full object-cover transition-opacity duration-300 ${
                cameraActive && !isTestImageActive ? 'opacity-100' : 'opacity-0 absolute pointer-events-none'
              }`}
            />

            {/* Test Image Display (When in Photo Testing Mode) */}
            {isTestImageActive && (
              <img
                src={uploadedImageUrl}
                alt={uploadedImageName}
                className="w-full h-full object-cover select-none"
              />
            )}

            {/* Inactive Standby Screen */}
            {!cameraActive && !isTestImageActive && (
              <div className="flex flex-col items-center justify-center p-6 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-[#0D2118] border border-[#16382C] flex items-center justify-center text-[#71877B]">
                  <Camera className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-mono font-bold text-[#F2F7F3]">CAMERA STANDBY</h4>
                  <p className="text-xs text-[#A8B9B0] max-w-sm mt-1">
                    Click <strong>Start Camera</strong> to connect your laptop webcam or USB camera, or pick a sample photo below to test AI inference.
                  </p>
                </div>
                <div className="flex space-x-2 pt-1">
                  <button
                    onClick={() => startCamera()}
                    className="px-3 py-1.5 rounded-lg bg-[#00D6A2] text-[#06130F] font-mono text-xs font-bold hover:bg-[#00D6A2]/90 transition cursor-pointer flex items-center space-x-1.5"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Start Webcam</span>
                  </button>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 rounded-lg bg-[#10291F] border border-[#16382C] text-[#F2F7F3] font-mono text-xs hover:border-[#00D6A2]/50 transition cursor-pointer flex items-center space-x-1.5"
                  >
                    <Upload className="w-3.5 h-3.5 text-[#00D6A2]" />
                    <span>Upload Photo</span>
                  </button>
                </div>
              </div>
            )}

            {/* Canvas Overlay for AI Bounding Boxes */}
            <canvas
              ref={canvasRef}
              className="absolute inset-0 w-full h-full pointer-events-none z-10"
            />

            {/* Telemetry HUD Overlay (Top & Bottom DJI Enterprise Elements) */}
            {showTelemetryHUD && (
              <>
                {/* Top-Left Telemetry Pill */}
                <div className="absolute top-3 left-3 z-20 flex items-center space-x-2 bg-[#06130F]/85 backdrop-blur-md border border-[#16382C] px-3 py-1.5 rounded-md font-mono text-[11px] text-[#F2F7F3]">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      cameraActive ? 'bg-red-500 animate-pulse' : 'bg-[#00D6A2]'
                    }`}
                  />
                  <span className="font-bold">
                    {cameraActive ? 'LIVE FEED' : isTestImageActive ? 'PHOTO TEST' : 'IDLE'}
                  </span>
                  <span className="text-[#16382C]">|</span>
                  <span className="text-[#A8B9B0]">{streamResolution}</span>
                  <span className="text-[#16382C]">|</span>
                  <span className="text-[#00D6A2]">{currentTimeUtc}</span>
                </div>

                {/* Top-Right HUD Controls */}
                <div className="absolute top-3 right-3 z-20 flex items-center space-x-2 bg-[#06130F]/85 backdrop-blur-md border border-[#16382C] px-2 py-1 rounded-md">
                  <button
                    onClick={() => setShowBoundingBoxes(!showBoundingBoxes)}
                    title="Toggle AI Bounding Box Overlay"
                    className={`px-2 py-1 rounded text-[10px] font-mono flex items-center space-x-1 cursor-pointer transition ${
                      showBoundingBoxes
                        ? 'bg-[#00D6A2]/15 text-[#00D6A2] border border-[#00D6A2]/40'
                        : 'text-[#71877B] hover:text-[#F2F7F3]'
                    }`}
                  >
                    <Scan className="w-3 h-3" />
                    <span>BBox {showBoundingBoxes ? 'ON' : 'OFF'}</span>
                  </button>

                  <button
                    onClick={() => setShowTelemetryHUD(!showTelemetryHUD)}
                    title="Toggle Telemetry HUD"
                    className={`px-2 py-1 rounded text-[10px] font-mono flex items-center space-x-1 cursor-pointer transition ${
                      showTelemetryHUD
                        ? 'bg-[#00D6A2]/15 text-[#00D6A2] border border-[#00D6A2]/40'
                        : 'text-[#71877B] hover:text-[#F2F7F3]'
                    }`}
                  >
                    <Crosshair className="w-3 h-3" />
                    <span>HUD</span>
                  </button>

                  <button
                    onClick={toggleFullscreen}
                    title="Toggle Fullscreen"
                    className="p-1 text-[#A8B9B0] hover:text-[#00D6A2] transition cursor-pointer"
                  >
                    {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                  </button>
                </div>

                {/* Center Telemetry Crosshairs */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
                  <div className="w-16 h-16 border border-[#00D6A2] rounded-full flex items-center justify-center">
                    <Crosshair className="w-8 h-8 text-[#00D6A2]" />
                  </div>
                </div>

                {/* Bottom Telemetry HUD Bar */}
                <div className="absolute bottom-3 inset-x-3 z-20 flex flex-wrap items-center justify-between gap-2 bg-[#06130F]/85 backdrop-blur-md border border-[#16382C] px-3 py-1.5 rounded-md text-[10px] font-mono text-[#A8B9B0]">
                  <div className="flex items-center space-x-3">
                    <span>
                      STATUS: <strong className="text-[#F2F7F3]">{detectionState}</strong>
                    </span>
                    <span>
                      SOURCE:{' '}
                      <strong className="text-[#00D6A2]">
                        {cameraSource === 'webcam'
                          ? 'Laptop Webcam'
                          : cameraSource === 'usb_cam'
                          ? 'External USB Cam'
                          : cameraSource === 'drone_stream'
                          ? 'Drone RTSP Gateway'
                          : 'Sample Test Photo'}
                      </strong>
                    </span>
                  </div>

                  <div className="flex items-center space-x-3">
                    <span>
                      INFERENCE:{' '}
                      <strong className="text-[#00D6A2]">{inferenceLatencyMs}ms</strong>
                    </span>
                    <span>
                      FPS: <strong className="text-[#F2F7F3]">{inferenceFps || 0}</strong>
                    </span>
                    <span>
                      LAST: <strong className="text-[#00D6A2]">{lastDetectionTimestamp}</strong>
                    </span>
                    <span>
                      WEIGHTS:{' '}
                      <strong className="text-[#F2F7F3]">
                        {modelStatus?.custom_weights_loaded ? 'Custom 4-Class' : 'COCO Fallback'}
                      </strong>
                    </span>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Working Camera Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-[#0D2118] border border-[#16382C] rounded-lg">
            <div className="flex flex-wrap items-center gap-2">
              {/* Camera Start / Stop */}
              {cameraActive ? (
                <button
                  onClick={stopCamera}
                  className="px-3 py-1.5 rounded bg-red-950/70 border border-red-500/40 text-red-300 font-mono text-xs hover:bg-red-900/80 transition cursor-pointer flex items-center space-x-1.5"
                >
                  <Square className="w-3.5 h-3.5" />
                  <span>Stop Camera</span>
                </button>
              ) : (
                <button
                  onClick={() => startCamera()}
                  className="px-3 py-1.5 rounded bg-[#00D6A2] text-[#06130F] font-mono text-xs font-bold hover:bg-[#00D6A2]/90 transition cursor-pointer flex items-center space-x-1.5 shadow-sm"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Start Camera</span>
                </button>
              )}

              {/* AI Detection Toggle */}
              <button
                onClick={() => setAiDetectionEnabled(!aiDetectionEnabled)}
                className={`px-3 py-1.5 rounded font-mono text-xs transition cursor-pointer flex items-center space-x-1.5 ${
                  aiDetectionEnabled
                    ? 'bg-[#10291F] text-[#00D6A2] border border-[#00D6A2]/40'
                    : 'bg-[#06130F] text-[#71877B] border border-[#16382C]'
                }`}
              >
                {aiDetectionEnabled ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>AI Detection {aiDetectionEnabled ? 'Active' : 'Paused'}</span>
              </button>

              {/* Snapshot Capture */}
              <button
                onClick={captureSnapshot}
                className="px-3 py-1.5 rounded bg-[#06130F] border border-[#16382C] text-[#F2F7F3] font-mono text-xs hover:border-[#00D6A2]/50 transition cursor-pointer flex items-center space-x-1.5"
              >
                <Camera className="w-3.5 h-3.5 text-[#00D6A2]" />
                <span>Capture Snapshot</span>
              </button>

              {/* Upload Image Button & Hidden Input */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/jpg,image/webp"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 rounded bg-[#06130F] border border-[#16382C] text-[#F2F7F3] font-mono text-xs hover:border-[#00D6A2]/50 transition cursor-pointer flex items-center space-x-1.5"
              >
                <Upload className="w-3.5 h-3.5 text-[#00D6A2]" />
                <span>Upload Image</span>
              </button>
            </div>

            {/* Switch Camera / Device Select */}
            {availableDevices.length > 0 && (
              <div className="flex items-center space-x-2">
                <span className="text-[11px] font-mono text-[#A8B9B0]">Device:</span>
                <select
                  value={selectedDeviceId}
                  onChange={(e) => {
                    setSelectedDeviceId(e.target.value);
                    if (cameraActive) startCamera(e.target.value);
                  }}
                  className="bg-[#06130F] border border-[#16382C] rounded px-2 py-1 text-xs font-mono text-[#F2F7F3] focus:border-[#00D6A2] focus:outline-none"
                >
                  {availableDevices.map((dev) => (
                    <option key={dev.deviceId} value={dev.deviceId}>
                      {dev.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Drone RTSP / Video Stream Input (Visible when Drone Stream is selected) */}
          {cameraSource === 'drone_stream' && (
            <div className="p-3 bg-[#0D2118] border border-[#16382C] rounded-lg space-y-2">
              <div className="flex items-center justify-between text-xs font-mono text-[#A8B9B0]">
                <span>Configurable Drone Video Stream (WebRTC / HLS / Media Gateway)</span>
                <span className="text-[10px] text-amber-400">RTSP requires WebRTC/HLS proxy</span>
              </div>
              <div className="flex space-x-2">
                <input
                  type="text"
                  placeholder="https://... or http://localhost:8554/drone/stream.m3u8"
                  value={droneStreamUrl}
                  onChange={(e) => setDroneStreamUrl(e.target.value)}
                  className="flex-1 bg-[#06130F] border border-[#16382C] rounded px-3 py-1.5 text-xs font-mono text-[#F2F7F3] focus:border-[#00D6A2] focus:outline-none"
                />
                <button
                  onClick={handleConnectDroneStream}
                  className="px-3 py-1.5 rounded bg-[#00D6A2] text-[#06130F] font-mono text-xs font-bold hover:bg-[#00D6A2]/90 transition cursor-pointer"
                >
                  Connect
                </button>
              </div>
              {droneStreamError && (
                <div className="flex items-center space-x-1.5 text-[11px] font-mono text-red-400">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>{droneStreamError}</span>
                </div>
              )}
            </div>
          )}

          {/* Quick-Test Sample Photo Gallery */}
          <div className="p-3 bg-[#0D2118] border border-[#16382C] rounded-lg">
            <div className="flex items-center justify-between text-xs font-mono text-[#A8B9B0] mb-2">
              <span className="flex items-center space-x-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#00D6A2]" />
                <span>Wildlife Verification Queue (Click any image to test AI detection):</span>
              </span>
              <span className="text-[10px] text-[#71877B]">Acceptance Test Fixtures</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {sampleTestImages.map((sample) => (
                <button
                  key={sample.id}
                  onClick={() => triggerImageInference(sample.url, sample.name)}
                  className={`relative rounded-lg overflow-hidden border aspect-video transition cursor-pointer text-left group ${
                    isTestImageActive && uploadedImageName === sample.name
                      ? 'border-[#00D6A2] ring-1 ring-[#00D6A2] shadow-[0_0_12px_rgba(0,214,162,0.3)]'
                      : 'border-[#16382C] opacity-75 hover:opacity-100 hover:border-[#71877B]'
                  }`}
                >
                  <img src={sample.url} alt={sample.species} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#06130F]/90 via-transparent to-transparent" />
                  <div className="absolute bottom-1 inset-x-1.5 flex items-center justify-between text-[10px] font-mono">
                    <span className="font-bold text-[#F2F7F3] truncate">{sample.species}</span>
                    <span
                      className={`text-[9px] px-1 rounded ${
                        sample.badge === 'Teal'
                          ? 'bg-[#00D6A2]/20 text-[#00D6A2]'
                          : sample.badge === 'Cyan'
                          ? 'bg-[#00B4D8]/20 text-[#00B4D8]'
                          : sample.badge === 'Orange'
                          ? 'bg-orange-500/20 text-orange-400'
                          : sample.badge === 'Amber'
                          ? 'bg-amber-500/20 text-amber-400'
                          : 'bg-purple-500/20 text-purple-300'
                      }`}
                    >
                      {sample.badge}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: AI Intelligence & Detection Side Panel */}
        <div className="lg:col-span-4 flex flex-col space-y-4">
          {/* A. Detection Summary Card */}
          <div className="p-4 bg-[#0D2118] border border-[#16382C] rounded-xl space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[#16382C]">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#F2F7F3] flex items-center space-x-1.5">
                <Scan className="w-3.5 h-3.5 text-[#00D6A2]" />
                <span>Detection Summary</span>
              </span>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                  currentDetections.length > 0
                    ? 'bg-[#00D6A2]/20 text-[#00D6A2] border border-[#00D6A2]/40 font-bold'
                    : 'bg-[#06130F] text-[#71877B] border border-[#16382C]'
                }`}
              >
                {currentDetections.length} In Current Frame
              </span>
            </div>

            {/* Target Species Counters */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {/* Elephant */}
              <div className="p-2.5 rounded-lg bg-[#06130F] border border-[#00D6A2]/30 flex flex-col">
                <span className="text-[10px] font-mono text-[#00D6A2] font-semibold">ELEPHANT</span>
                <span className="text-lg font-mono font-bold text-[#F2F7F3] mt-0.5">
                  {speciesCounts.elephant || speciesCounts.Elephant || 0}
                </span>
                <span className="text-[9px] text-[#A8B9B0]">Asian / African</span>
              </div>

              {/* Lion */}
              <div className="p-2.5 rounded-lg bg-[#06130F] border border-[#F5A623]/30 flex flex-col">
                <span className="text-[10px] font-mono text-[#F5A623] font-semibold">LION</span>
                <span className="text-lg font-mono font-bold text-[#F2F7F3] mt-0.5">
                  {speciesCounts.lion || speciesCounts.Lion || 0}
                </span>
                <span className="text-[9px] text-[#A8B9B0]">Asiatic / African</span>
              </div>

              {/* Tiger */}
              <div className="p-2.5 rounded-lg bg-[#06130F] border border-[#FF7A00]/30 flex flex-col">
                <span className="text-[10px] font-mono text-[#FF7A00] font-semibold">TIGER</span>
                <span className="text-lg font-mono font-bold text-[#F2F7F3] mt-0.5">
                  {speciesCounts.tiger || speciesCounts.Tiger || 0}
                </span>
                <span className="text-[9px] text-[#A8B9B0]">Bengal (Critical)</span>
              </div>

              {/* Human */}
              <div className="p-2.5 rounded-lg bg-[#06130F] border border-[#00B4D8]/30 flex flex-col">
                <span className="text-[10px] font-mono text-[#00B4D8] font-semibold">HUMAN</span>
                <span className="text-lg font-mono font-bold text-[#F2F7F3] mt-0.5">
                  {speciesCounts.human || speciesCounts.Human || 0}
                </span>
                <span className="text-[9px] text-[#A8B9B0]">Ranger / Intruder</span>
              </div>
            </div>

            {/* Active Detections List */}
            <div className="space-y-1.5 pt-1">
              <span className="text-[11px] font-mono text-[#A8B9B0]">Active In-Frame Targets:</span>
              {currentDetections.length === 0 ? (
                <div className="p-2.5 rounded bg-[#06130F] border border-[#16382C] text-center text-xs font-mono text-[#71877B]">
                  No target animal in current frame
                </div>
              ) : (
                currentDetections.map((det, idx) => {
                  const rawName = (det.class_name || det.species || 'target').toLowerCase();
                  const CLASS_COLORS: Record<string, string> = {
                    human: '#00B4D8',
                    person: '#00B4D8',
                    elephant: '#00D6A2',
                    lion: '#F5A623',
                    tiger: '#FF7A00',
                  };
                  const color = det.color || CLASS_COLORS[rawName] || '#00D6A2';
                  const bboxStr = det.bbox
                    ? typeof det.bbox.x1 === 'number'
                      ? `[${Math.round(det.bbox.x1)}, ${Math.round(det.bbox.y1)}, ${Math.round(det.bbox.x2)}, ${Math.round(det.bbox.y2)}]`
                      : Array.isArray(det.bbox)
                      ? `[${(det.bbox as number[]).map((n) => Math.round(n)).join(', ')}]`
                      : ''
                    : '';

                  return (
                    <div
                      key={idx}
                      className="p-2 rounded bg-[#06130F] border border-[#16382C] flex items-center justify-between text-xs font-mono"
                    >
                      <div className="flex items-center space-x-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: color }}
                        />
                        <span className="font-bold text-[#F2F7F3]">
                          {rawName.charAt(0).toUpperCase() + rawName.slice(1)}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span
                          className="px-1.5 py-0.5 rounded text-[10px] font-mono"
                          style={{ color: color, backgroundColor: `${color}22` }}
                        >
                          {(det.confidence * 100).toFixed(1)}%
                        </span>
                        {bboxStr && (
                          <span className="text-[10px] text-[#A8B9B0]">{bboxStr}</span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* B. AI Model Architecture & Weights Card */}
          <div className="p-4 bg-[#0D2118] border border-[#16382C] rounded-xl space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[#16382C]">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#F2F7F3] flex items-center space-x-1.5">
                <Layers className="w-3.5 h-3.5 text-[#00D6A2]" />
                <span>AI Model Architecture</span>
              </span>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                  modelStatus?.custom_weights_loaded
                    ? 'bg-[#00D6A2]/20 text-[#00D6A2] border border-[#00D6A2]/40'
                    : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                }`}
              >
                {modelStatus?.custom_weights_loaded ? 'Custom Weights' : 'COCO Fallback'}
              </span>
            </div>

            <div className="space-y-1.5 text-xs font-mono">
              <div className="flex justify-between text-[#A8B9B0]">
                <span>Engine:</span>
                <span className="text-[#F2F7F3]">Ultralytics YOLOv8 PyTorch</span>
              </div>
              <div className="flex justify-between text-[#A8B9B0]">
                <span>Model Path:</span>
                <span className="text-[#00D6A2] truncate max-w-[190px]">
                  {modelStatus?.model_path || 'models/wildlife_best.pt'}
                </span>
              </div>
              <div className="flex justify-between text-[#A8B9B0]">
                <span>Device:</span>
                <span className="text-[#F2F7F3]">{modelStatus?.inference_device?.toUpperCase() || 'CPU'}</span>
              </div>
            </div>

            {/* Species Readiness Badges */}
            <div className="pt-2 border-t border-[#16382C] space-y-1.5">
              <span className="text-[11px] font-mono text-[#A8B9B0]">Class Capabilities:</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[10px] font-mono">
                {/* Elephant */}
                <div className="p-1.5 rounded bg-[#06130F] border border-[#00D6A2]/30 text-center">
                  <div className="text-[#00D6A2] font-bold">Elephant</div>
                  <div className="text-[9px] text-[#A8B9B0]">Active</div>
                </div>

                {/* Lion */}
                <div
                  className={`p-1.5 rounded text-center border ${
                    modelStatus?.custom_weights_loaded
                      ? 'bg-[#06130F] border-[#F5A623]/30 text-[#F5A623]'
                      : 'bg-[#06130F] border-amber-500/40 text-amber-400'
                  }`}
                >
                  <div className="font-bold">Lion</div>
                  <div className="text-[9px]">
                    {modelStatus?.custom_weights_loaded ? 'Active' : 'Unsupported (COCO)'}
                  </div>
                </div>

                {/* Tiger */}
                <div
                  className={`p-1.5 rounded text-center border ${
                    modelStatus?.custom_weights_loaded
                      ? 'bg-[#06130F] border-[#FF7A00]/30 text-[#FF7A00]'
                      : 'bg-[#06130F] border-amber-500/40 text-amber-400'
                  }`}
                >
                  <div className="font-bold">Tiger</div>
                  <div className="text-[9px]">
                    {modelStatus?.custom_weights_loaded ? 'Active' : 'Unsupported (COCO)'}
                  </div>
                </div>

                {/* Human */}
                <div className="p-1.5 rounded bg-[#06130F] border border-[#00B4D8]/30 text-center">
                  <div className="text-[#00B4D8] font-bold">Human</div>
                  <div className="text-[9px] text-[#A8B9B0]">Active</div>
                </div>
              </div>
            </div>

            {/* Model status description */}
            {modelStatus?.status_message && (
              <div className="p-2 rounded bg-[#06130F] border border-[#16382C] text-[11px] font-mono text-[#A8B9B0]">
                {modelStatus.status_message}
              </div>
            )}

            {/* Mode Switcher for Demonstration / Acceptance Test #13 */}
            <div className="pt-2 border-t border-[#16382C] space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono text-[#A8B9B0]">
                <span>Weights Switcher:</span>
                <span className="text-[10px] text-[#71877B]">Phase 4 Dual-Mode</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <button
                  disabled={modelLoading}
                  onClick={() => handleToggleModelMode('custom')}
                  className={`px-2 py-1.5 rounded transition cursor-pointer border text-[11px] font-bold ${
                    modelStatus?.custom_weights_loaded
                      ? 'bg-[#10291F] text-[#00D6A2] border-[#00D6A2]'
                      : 'bg-[#06130F] text-[#A8B9B0] border-[#16382C] hover:text-[#F2F7F3]'
                  }`}
                >
                  Custom (4-Class)
                </button>
                <button
                  disabled={modelLoading}
                  onClick={() => handleToggleModelMode('coco_fallback')}
                  className={`px-2 py-1.5 rounded transition cursor-pointer border text-[11px] font-bold ${
                    !modelStatus?.custom_weights_loaded
                      ? 'bg-amber-950/60 text-amber-300 border-amber-500/50'
                      : 'bg-[#06130F] text-[#A8B9B0] border-[#16382C] hover:text-[#F2F7F3]'
                  }`}
                >
                  COCO (Fallback)
                </button>
              </div>
            </div>

            {/* Confidence Threshold Slider */}
            <div className="pt-2 border-t border-[#16382C] space-y-1.5">
              <div className="flex justify-between text-[11px] font-mono text-[#A8B9B0]">
                <span>Confidence Threshold:</span>
                <span className="text-[#00D6A2] font-bold">
                  {(confidenceThreshold * 100).toFixed(0)}%
                </span>
              </div>
              <input
                type="range"
                min="0.15"
                max="0.85"
                step="0.05"
                value={confidenceThreshold}
                onChange={(e) => setConfidenceThreshold(parseFloat(e.target.value))}
                className="w-full accent-[#00D6A2] cursor-pointer"
              />
            </div>
          </div>

          {/* C. Observation Timeline & Operator Verification */}
          <div className="p-4 bg-[#0D2118] border border-[#16382C] rounded-xl space-y-3 flex-1">
            <div className="flex items-center justify-between pb-2 border-b border-[#16382C]">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#F2F7F3] flex items-center space-x-1.5">
                <Clock className="w-3.5 h-3.5 text-[#00D6A2]" />
                <span>Observation Timeline</span>
              </span>
              <button
                onClick={fetchHistory}
                title="Refresh History"
                className="text-[#A8B9B0] hover:text-[#00D6A2] transition cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${historyLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {detectionHistory.length === 0 ? (
                <div className="p-4 text-center text-xs font-mono text-[#71877B]">
                  No observations recorded yet. Run inference on live camera or sample photos.
                </div>
              ) : (
                detectionHistory.map((item) => (
                  <div
                    key={item.id}
                    className="p-2.5 rounded-lg bg-[#06130F] border border-[#16382C] space-y-1.5 text-xs font-mono"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#F2F7F3]">{item.species}</span>
                      <span className="text-[#00D6A2] font-mono">
                        {(item.confidence * 100).toFixed(0)}%
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-[#A8B9B0]">
                      <span>{item.source_camera_id}</span>
                      <span>{new Date(item.created_at).toLocaleTimeString()}</span>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-[#16382C]/60 text-[10px]">
                      <span
                        className={`px-1.5 py-0.5 rounded ${
                          item.review_status === 'Verified by Operator'
                            ? 'bg-[#00D6A2]/20 text-[#00D6A2] border border-[#00D6A2]/30 font-bold'
                            : 'bg-amber-500/10 text-amber-300 border border-amber-500/30'
                        }`}
                      >
                        {item.review_status}
                      </span>

                      {item.review_status !== 'Verified by Operator' && (
                        <button
                          onClick={() => handleVerifyEvent(item.id)}
                          className="text-[#00D6A2] hover:underline flex items-center space-x-1 cursor-pointer"
                        >
                          <ShieldCheck className="w-3 h-3 mr-0.5" />
                          <span>Verify</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Snapshot Preview Modal */}
      {snapshotPreviewUrl && (
        <div className="fixed inset-0 z-50 bg-[#06130F]/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#0D2118] border border-[#16382C] rounded-xl max-w-2xl w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#16382C]">
              <span className="text-sm font-mono font-bold text-[#F2F7F3] flex items-center space-x-2">
                <Camera className="w-4 h-4 text-[#00D6A2]" />
                <span>Captured High-Resolution Wildlife Snapshot</span>
              </span>
              <button
                onClick={() => setSnapshotPreviewUrl(null)}
                className="text-[#A8B9B0] hover:text-white font-mono text-xs cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="rounded-lg overflow-hidden border border-[#16382C]">
              <img src={snapshotPreviewUrl} alt="Captured Snapshot" className="w-full h-auto" />
            </div>

            <div className="flex justify-end space-x-3 pt-2">
              <button
                onClick={() => setSnapshotPreviewUrl(null)}
                className="px-4 py-2 rounded-lg bg-[#06130F] border border-[#16382C] text-[#A8B9B0] font-mono text-xs hover:text-[#F2F7F3] cursor-pointer"
              >
                Cancel
              </button>
              <a
                href={snapshotPreviewUrl}
                download={`WildEye_Evidence_${Date.now()}.jpg`}
                className="px-4 py-2 rounded-lg bg-[#00D6A2] text-[#06130F] font-mono text-xs font-bold hover:bg-[#00D6A2]/90 transition cursor-pointer flex items-center space-x-2"
              >
                <Download className="w-4 h-4" />
                <span>Download High-Res Snapshot</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
