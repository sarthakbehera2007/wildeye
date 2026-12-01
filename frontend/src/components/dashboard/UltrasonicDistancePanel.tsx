import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Activity,
  Radio,
  Wifi,
  WifiOff,
  AlertTriangle,
  ShieldCheck,
  RefreshCw,
  Cpu,
  Layers,
  Sliders,
  Clock,
  Compass
} from 'lucide-react';
import { UltrasonicSensorData, UltrasonicHistoryPoint, UltrasonicProximityTier } from '../../types';
import { api } from '../../services/api';

export const UltrasonicDistancePanel: React.FC = () => {
  const [sensorData, setSensorData] = useState<UltrasonicSensorData>({
    sensor: 'HC-SR04',
    status: 'SENSOR_DISCONNECTED',
    valid: false,
    distance_cm: null,
    distance_m: null,
    timestamp: new Date().toISOString(),
    port: null,
    baud_rate: 115200,
    proximity: 'DISCONNECTED',
  });

  const [history, setHistory] = useState<UltrasonicHistoryPoint[]>([]);
  const [availablePorts, setAvailablePorts] = useState<{ port: string; description: string }[]>([]);
  const [selectedPort, setSelectedPort] = useState<string>('AUTO');
  const [isReconnecting, setIsReconnecting] = useState<boolean>(false);
  const [isWsConnected, setIsWsConnected] = useState<boolean>(false);
  const [packetTick, setPacketTick] = useState<boolean>(false);

  const wsRef = useRef<WebSocket | null>(null);
  const pollTimerRef = useRef<any>(null);

  // 1. Fetch available COM ports
  const fetchPorts = useCallback(async () => {
    try {
      const data = await api.getSerialPorts();
      setAvailablePorts(data.ports);
      if (data.active_port && selectedPort === 'AUTO') {
        setSelectedPort(data.active_port);
      }
    } catch {
      // Backend maybe starting, ignore
    }
  }, [selectedPort]);

  // 2. Fetch Initial Sensor State via REST
  const fetchInitialState = useCallback(async () => {
    try {
      const data = await api.getUltrasonicSensorStatus();
      setSensorData(data);
      if (data.valid && data.distance_cm !== null) {
        setHistory((prev) => [
          ...prev.slice(-24),
          { time: new Date(data.timestamp).toLocaleTimeString(), distance_cm: data.distance_cm! }
        ]);
      }
    } catch {
      // Offline
    }
  }, []);

  // 3. Connect to Dedicated Ultrasonic WebSocket /ws/live-mission/sensor
  useEffect(() => {
    fetchPorts();
    fetchInitialState();

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = window.location.hostname || 'localhost';
    const wsUrl = `${protocol}//${host}:8000/ws/live-mission/sensor`;

    let reconnectTimer: any = null;

    const connectWebSocket = () => {
      try {
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen = () => {
          setIsWsConnected(true);
        };

        ws.onmessage = (event) => {
          try {
            const data: UltrasonicSensorData = JSON.parse(event.data);
            setSensorData(data);

            // Pulse visual indicator on packet arrival
            setPacketTick(true);
            setTimeout(() => setPacketTick(false), 120);

            if (data.valid && typeof data.distance_cm === 'number') {
              setHistory((prev) => [
                ...prev.slice(-24),
                { time: new Date(data.timestamp).toLocaleTimeString(), distance_cm: data.distance_cm! }
              ]);
            }
          } catch (e) {
            console.debug('Ultrasonic WS non-json message:', e);
          }
        };

        ws.onclose = () => {
          setIsWsConnected(false);
          reconnectTimer = setTimeout(connectWebSocket, 2500);
        };

        ws.onerror = () => {
          setIsWsConnected(false);
        };
      } catch {
        setIsWsConnected(false);
        reconnectTimer = setTimeout(connectWebSocket, 3000);
      }
    };

    connectWebSocket();

    // Fallback polling every 2 seconds if WebSocket is disconnected
    pollTimerRef.current = setInterval(() => {
      if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
        fetchInitialState();
      }
    }, 2000);

    return () => {
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (pollTimerRef.current) clearInterval(pollTimerRef.current);
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [fetchPorts, fetchInitialState]);

  // Handle Manual Reconnect
  const handleReconnect = async () => {
    setIsReconnecting(true);
    try {
      await api.reconnectUltrasonicSensor();
      await fetchPorts();
      await fetchInitialState();
    } catch (e) {
      console.error('Reconnect failed:', e);
    } finally {
      setTimeout(() => setIsReconnecting(false), 800);
    }
  };

  // Handle Port Change
  const handlePortChange = async (newPort: string) => {
    setSelectedPort(newPort);
    setIsReconnecting(true);
    try {
      await api.configureUltrasonicSensor(newPort, 115200);
      await fetchInitialState();
    } catch (e) {
      console.error('Port configure failed:', e);
    } finally {
      setTimeout(() => setIsReconnecting(false), 800);
    }
  };

  // Proximity Styling & Indicator Data
  const getProximityBadge = (tier: UltrasonicProximityTier) => {
    switch (tier) {
      case 'VERY_CLOSE':
        return {
          label: 'VERY CLOSE (< 30cm)',
          badgeColor: 'bg-red-500/20 text-red-400 border-red-500/50',
          textColor: 'text-red-400',
          barColor: 'bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.6)]',
          pulseColor: 'bg-red-500',
          description: 'Obstacle in immediate close proximity'
        };
      case 'NEARBY':
        return {
          label: 'NEARBY (30 - 100cm)',
          badgeColor: 'bg-amber-500/20 text-amber-400 border-amber-500/50',
          textColor: 'text-amber-400',
          barColor: 'bg-amber-500 shadow-[0_0_10px_rgba(245,166,35,0.5)]',
          pulseColor: 'bg-amber-500',
          description: 'Object within detection perimeter'
        };
      case 'CLEAR':
        return {
          label: 'CLEAR (> 100cm)',
          badgeColor: 'bg-[#00D6A2]/20 text-[#00D6A2] border-[#00D6A2]/50',
          textColor: 'text-[#00D6A2]',
          barColor: 'bg-[#00D6A2] shadow-[0_0_10px_rgba(0,214,162,0.4)]',
          pulseColor: 'bg-[#00D6A2]',
          description: 'Forward corridor unobstructed'
        };
      case 'NO_ECHO':
        return {
          label: 'NO ECHO',
          badgeColor: 'bg-slate-800 text-slate-400 border-slate-700',
          textColor: 'text-slate-400',
          barColor: 'bg-slate-700',
          pulseColor: 'bg-slate-500',
          description: 'Open airspace or target beyond 400cm'
        };
      case 'DISCONNECTED':
      default:
        return {
          label: sensorData.status === 'PORT_BUSY' ? 'PORT BUSY' : 'DISCONNECTED',
          badgeColor: 'bg-rose-950/60 text-rose-300 border-rose-500/40',
          textColor: 'text-rose-400',
          barColor: 'bg-rose-900/50',
          pulseColor: 'bg-rose-500',
          description: sensorData.status === 'PORT_BUSY'
            ? 'COM port is locked by another program'
            : 'ESP32 not connected over USB serial'
        };
    }
  };

  const prox = getProximityBadge(sensorData.proximity);
  const distanceBarPercent = sensorData.valid && sensorData.distance_cm !== null
    ? Math.min(100, Math.max(0, (sensorData.distance_cm / 400.0) * 100))
    : 0;

  return (
    <div className="command-card p-4 sm:p-5 space-y-4 bg-[#0A1B14] border border-[#16382C] rounded-xl text-[#F2F7F3]">
      {/* 1. Header with Hardware Specification Badges */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#16382C]">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#0D2118] border border-[#16382C] flex items-center justify-center text-[#00D6A2]">
            <Radio className={`w-4 h-4 ${packetTick ? 'scale-125 text-white' : ''} transition-transform`} />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-sm font-mono font-bold tracking-wider uppercase text-[#F2F7F3]">
                ULTRASONIC OBJECT DISTANCE
              </h3>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#00B4D8]/20 text-[#00B4D8] border border-[#00B4D8]/40">
                PHYSICAL SENSOR DATA
              </span>
            </div>
            <p className="text-[11px] font-mono text-[#A8B9B0] mt-0.5">
              ESP32 DevKit • HC-SR04 Rangefinder (TRIG: GPIO 5, ECHO: GPIO 18)
            </p>
          </div>
        </div>

        {/* Live Status Indicators */}
        <div className="flex items-center space-x-2 font-mono text-xs">
          {/* Hardware Connection Badge */}
          <span
            className={`px-2.5 py-1 rounded border flex items-center space-x-1.5 text-[11px] ${sensorData.status === 'CONNECTED'
              ? 'bg-[#00D6A2]/20 border-[#00D6A2]/40 text-[#00D6A2]'
              : sensorData.status === 'NO_ECHO'
                ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                : 'bg-red-500/20 border-red-500/40 text-red-300'
              }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${sensorData.status === 'CONNECTED'
                ? 'bg-[#00D6A2] animate-ping'
                : sensorData.status === 'NO_ECHO'
                  ? 'bg-amber-400'
                  : 'bg-red-400'
                }`}
            />
            <span className="font-bold">
              {sensorData.status === 'CONNECTED'
                ? 'LIVE SENSOR'
                : sensorData.status === 'NO_ECHO'
                  ? 'NO ECHO'
                  : sensorData.status === 'PORT_BUSY'
                    ? 'PORT BUSY'
                    : 'DISCONNECTED'}
            </span>
          </span>

          {/* WebSocket Link Badge */}
          <span
            className={`px-2 py-1 rounded text-[10px] border flex items-center space-x-1 ${isWsConnected
              ? 'bg-[#10291F] text-[#00D6A2] border-[#00D6A2]/30'
              : 'bg-slate-900 text-slate-400 border-slate-800'
              }`}
            title={isWsConnected ? 'WebSocket Stream Active' : 'WebSocket Reconnecting'}
          >
            {isWsConnected ? <Wifi className="w-3 h-3 text-[#00D6A2]" /> : <WifiOff className="w-3 h-3" />}
            <span>{isWsConnected ? 'WS STREAM' : 'WS POLLING'}</span>
          </span>

          {/* Reconnect Button */}
          <button
            onClick={handleReconnect}
            disabled={isReconnecting}
            title="Force Serial Reconnect"
            className="p-1.5 rounded bg-[#0D2118] border border-[#16382C] text-[#A8B9B0] hover:text-[#00D6A2] hover:border-[#00D6A2]/50 transition cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isReconnecting ? 'animate-spin text-[#00D6A2]' : ''}`} />
          </button>
        </div>
      </div>

      {/* 2. Main Distance Readout Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Left Card: Big Prominent Metric Readouts */}
        <div className="md:col-span-6 p-4 rounded-xl bg-[#06130F] border border-[#16382C] flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-[#A8B9B0] uppercase flex items-center space-x-1.5">
                <Compass className="w-3.5 h-3.5 text-[#00D6A2]" />
                <span>Object Distance</span>
              </span>
              <span className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold border ${prox.badgeColor}`}>
                {prox.label}
              </span>
            </div>

            {/* Huge Distance Value */}
            <div className="mt-3 flex items-baseline space-x-2">
              {sensorData.valid && sensorData.distance_cm !== null ? (
                <>
                  <span className={`text-4xl sm:text-5xl font-mono font-black tracking-tight ${prox.textColor}`}>
                    {sensorData.distance_cm.toFixed(1)}
                  </span>
                  <span className="text-xl font-mono text-[#A8B9B0] font-bold">cm</span>
                </>
              ) : (
                <div className="flex items-baseline space-x-2">
                  <span className="text-3xl sm:text-4xl font-mono font-black text-slate-500 tracking-tight">
                    {sensorData.status === 'NO_ECHO' ? '--.-' : 'OFFLINE'}
                  </span>
                  <span className="text-xs font-mono text-slate-500">
                    {sensorData.status === 'NO_ECHO' ? '(NO ECHO)' : '(DISCONNECTED)'}
                  </span>
                </div>
              )}
            </div>

            {/* Meters Conversion Sub-Readout */}
            <div className="mt-1 flex items-center space-x-2 text-xs font-mono text-[#A8B9B0]">
              <span>SI METRIC:</span>
              <strong className="text-[#F2F7F3] font-bold">
                {sensorData.valid && sensorData.distance_m !== null
                  ? `${sensorData.distance_m.toFixed(4)} metres`
                  : 'Unavailable'}
              </strong>
            </div>
          </div>

          {/* Subtext description */}
          <div className="pt-2 border-t border-[#16382C]/70 text-[11px] font-mono text-[#71877B] flex items-center justify-between">
            <span>{prox.description}</span>
            <span>Validity: {sensorData.valid ? 'VALID ECHO' : 'INVALID / NO PULSE'}</span>
          </div>
        </div>

        {/* Right Card: Telemetry Metadata & Serial Configuration */}
        <div className="md:col-span-6 p-4 rounded-xl bg-[#06130F] border border-[#16382C] flex flex-col justify-between space-y-3 font-mono text-xs">
          <div className="space-y-2">
            <div className="flex items-center justify-between pb-1.5 border-b border-[#16382C]">
              <span className="text-[#A8B9B0] flex items-center space-x-1.5">
                <Cpu className="w-3.5 h-3.5 text-[#00D6A2]" />
                <span>Microcontroller</span>
              </span>
              <span className="text-[#F2F7F3] font-bold">ESP32 240MHz (USB)</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[#A8B9B0]">Serial COM Port:</span>
              <div className="flex items-center space-x-1.5">
                <select
                  value={selectedPort}
                  onChange={(e) => handlePortChange(e.target.value)}
                  className="bg-[#0D2118] border border-[#16382C] rounded px-2 py-0.5 text-xs text-[#00D6A2] font-mono focus:outline-none focus:border-[#00D6A2] cursor-pointer"
                >
                  <option value="AUTO">Auto-Detect ({sensorData.port || 'Scanning'})</option>
                  {availablePorts.map((p) => (
                    <option key={p.port} value={p.port}>
                      {p.port} - {p.description.substring(0, 24)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[#A8B9B0]">Baud Rate:</span>
              <span className="text-[#F2F7F3]">{sensorData.baud_rate || 115200} baud</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[#A8B9B0]">Last Timestamp:</span>
              <span className="text-[#00D6A2] flex items-center space-x-1">
                <Clock className="w-3 h-3 text-[#A8B9B0]" />
                <span>{new Date(sensorData.timestamp).toLocaleTimeString()}</span>
              </span>
            </div>
          </div>

          {/* Separation Notice Alert Box */}
          <div className="p-2.5 rounded bg-[#0D2118] border border-[#16382C] text-[10px] text-[#A8B9B0] space-y-1">
            <div className="flex items-center space-x-1.5 text-cyan-400 font-bold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>ISOLATED TELEMETRY CHANNEL</span>
            </div>
            <p className="leading-relaxed">
              Real ultrasound reflection from physical sensor. Not coupled to ArduPilot simulated altitude or AI vision bounding boxes.
            </p>
          </div>
        </div>
      </div>

      {/* 3. Live Distance Bar Visualization (0 - 400 cm) */}
      <div className="p-3.5 rounded-xl bg-[#06130F] border border-[#16382C] space-y-2">
        <div className="flex items-center justify-between text-xs font-mono text-[#A8B9B0]">
          <span className="flex items-center space-x-1.5">
            <Sliders className="w-3.5 h-3.5 text-[#00D6A2]" />
            <span>Proximity Radar Gauge (0cm – 400cm):</span>
          </span>
          <span className="text-[11px] font-bold text-[#F2F7F3]">
            {sensorData.valid && sensorData.distance_cm !== null
              ? `${sensorData.distance_cm.toFixed(1)} cm / 400 cm`
              : 'Echo Unavailable'}
          </span>
        </div>

        {/* Distance Bar Container */}
        <div className="relative w-full h-5 rounded-lg bg-[#0D2118] border border-[#16382C] overflow-hidden p-0.5">
          {/* Threshold markers */}
          <div className="absolute inset-y-0 left-[7.5%] w-px bg-red-500/40 z-10" title="30cm Critical Threshold" />
          <div className="absolute inset-y-0 left-[25%] w-px bg-amber-500/40 z-10" title="100cm Warning Threshold" />

          {/* Filled Bar */}
          <div
            className={`h-full rounded transition-all duration-150 ${prox.barColor}`}
            style={{ width: `${distanceBarPercent}%` }}
          />
        </div>

        {/* Ticks and scale labels */}
        <div className="flex justify-between text-[10px] font-mono text-[#71877B] pt-0.5">
          <span>0 cm (Min)</span>
          <span className="text-red-400">30 cm (Very Close)</span>
          <span className="text-amber-400">100 cm (Nearby)</span>
          <span>200 cm</span>
          <span>300 cm</span>
          <span>400 cm (Max Echo)</span>
        </div>
      </div>

      {/* 4. Rolling Real-Time Distance History (Real Data Only) */}
      <div className="p-3.5 rounded-xl bg-[#06130F] border border-[#16382C] space-y-2">
        <div className="flex items-center justify-between text-xs font-mono text-[#A8B9B0]">
          <span className="flex items-center space-x-1.5">
            <Activity className="w-3.5 h-3.5 text-[#00D6A2]" />
            <span>Recent Physical Measurement Stream (Actual Echo Readings):</span>
          </span>
          <span className="text-[10px] text-[#71877B]">
            {history.length} samples recorded
          </span>
        </div>

        {history.length === 0 ? (
          <div className="p-3 rounded bg-[#0D2118] border border-[#16382C] text-center text-xs font-mono text-[#71877B]">
            Awaiting distance echo from ESP32... Ensure HC-SR04 sensor is connected to pins GPIO 5 (TRIG) and GPIO 18 (ECHO).
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-1.5">
            {history.slice(-16).map((pt, idx) => (
              <div
                key={idx}
                className="p-1.5 rounded bg-[#0D2118] border border-[#16382C] text-center font-mono text-[10px]"
              >
                <div
                  className={`font-bold ${pt.distance_cm < 30 ? 'text-red-400' : pt.distance_cm < 100 ? 'text-amber-400' : 'text-[#00D6A2]'
                    }`}
                >
                  {pt.distance_cm.toFixed(1)} cm
                </div>
                <div className="text-[9px] text-[#71877B]">{pt.time}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
