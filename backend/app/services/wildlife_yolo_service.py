import os
import time
import logging
from typing import List, Dict, Any, Optional
import cv2
import numpy as np

try:
    from ultralytics import YOLO
    ULTRALYTICS_AVAILABLE = True
except ImportError:
    ULTRALYTICS_AVAILABLE = False

from app.core.config import settings

logger = logging.getLogger("wildeye.wildlife")
logging.basicConfig(level=logging.INFO)

class WildlifeYOLOService:
    """
    Production Ultralytics YOLO wildlife & human detection service.
    Implements:
      Mode A: COCO Fallback (yolov8n.pt) -> supports 'human' (person) & 'elephant'.
              Reports 'lion' and 'tiger' as unsupported.
      Mode B: Custom Wildlife Model (models/wildlife_best.pt) -> supports 'human', 'elephant', 'lion', 'tiger'.
    """

    def __init__(self):
        self.model = None
        self.model_path = ""
        self.model_name = ""
        self.model_mode = "coco_fallback"  # 'coco_fallback' or 'custom'
        self.is_loaded = False
        self.supported_classes: List[str] = []
        self.unavailable_classes: List[str] = []
        self.raw_model_names: Dict[int, str] = {}
        self.last_inference_ms: float = 0.0
        self.total_frames_processed: int = 0

        self.initialize_model()

    def initialize_model(self, custom_path: Optional[str] = None, force_coco: bool = False):
        if not ULTRALYTICS_AVAILABLE:
            logger.error("[WildEye AI] Ultralytics YOLO library not installed in environment.")
            self.is_loaded = False
            return

        target_path = custom_path or getattr(settings, "WILDLIFE_MODEL_PATH", "backend/models/wildlife_best.pt")
        candidate_paths = [
            target_path,
            os.path.abspath(target_path),
            os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "models", "wildlife_best.pt")),
            os.path.join("models", "wildlife_best.pt"),
            os.path.join("backend", "models", "wildlife_best.pt")
        ]
        resolved_custom_path = None
        for cp in candidate_paths:
            if os.path.exists(cp):
                resolved_custom_path = cp
                break

        # Check if custom model is requested and actually exists on disk
        if not force_coco and resolved_custom_path:
            try:
                logger.info(f"[WildEye AI] Loading Custom Wildlife Model from: {resolved_custom_path}")
                loaded_model = YOLO(resolved_custom_path)
                names = loaded_model.names

                # Check if custom classes (human, elephant, lion, tiger) are present in model.names
                names_lower = [str(v).lower() for v in names.values()]
                has_lion = any("lion" in n for n in names_lower)
                has_tiger = any("tiger" in n for n in names_lower)
                has_elephant = any("elephant" in n for n in names_lower)
                has_human = any("human" in n or "person" in n for n in names_lower)

                if has_lion and has_tiger and has_elephant and has_human:
                    self.model = loaded_model
                    self.model_path = resolved_custom_path
                    self.model_mode = "custom"
                    self.model_name = "WildEye-Custom-YOLO-Wildlife (4-Class)"
                    self.raw_model_names = names
                    self.supported_classes = ["human", "elephant", "lion", "tiger"]
                    self.unavailable_classes = []
                    self.is_loaded = True
                    logger.info(f"[WildEye AI] Custom Model loaded successfully. Classes: {names}")
                    return
                else:
                    logger.warning(f"[WildEye AI] Custom model at {resolved_custom_path} missing required classes. Falling back to COCO.")
            except Exception as e:
                logger.error(f"[WildEye AI] Failed to load custom model from {resolved_custom_path}: {e}")

        # Mode A: Pretrained COCO Fallback (yolov8n.pt)
        coco_candidates = [
            "yolov8n.pt",
            os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "yolov8n.pt")),
            os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", "yolov8n.pt")),
            os.path.join("backend", "yolov8n.pt")
        ]
        resolved_coco_path = "yolov8n.pt"
        for ccp in coco_candidates:
            if os.path.exists(ccp):
                resolved_coco_path = ccp
                break

        try:
            logger.info(f"[WildEye AI] Loading standard COCO pretrained model: {resolved_coco_path}")
            self.model = YOLO(resolved_coco_path)
            self.model_path = resolved_coco_path
            self.model_mode = "coco_fallback"
            self.model_name = "YOLOv8n-COCO (Pretrained Fallback)"
            self.raw_model_names = self.model.names
            self.supported_classes = ["human", "elephant"]
            self.unavailable_classes = ["lion", "tiger"]
            self.is_loaded = True
            logger.info(f"[WildEye AI] COCO Fallback loaded. Supported: {self.supported_classes}. Unsupported: {self.unavailable_classes}")
        except Exception as e:
            logger.error(f"[WildEye AI] Critical error loading yolov8n.pt: {e}")
            self.is_loaded = False

    def switch_model_mode(self, mode: str) -> Dict[str, Any]:
        logger.info(f"[WildEye AI] Switching model mode to: {mode}")
        if mode == "coco_fallback":
            self.initialize_model(force_coco=True)
        else:
            self.initialize_model(force_coco=False)
        return self.get_model_status()

    def get_model_status(self) -> Dict[str, Any]:
        device_str = "cpu"
        try:
            import torch
            if torch.cuda.is_available():
                device_str = "cuda"
        except Exception:
            pass

        return {
            "model_loaded": self.is_loaded,
            "model_name": self.model_name,
            "model_path": self.model_path,
            "model_mode": self.model_mode,
            "custom_weights_loaded": (self.model_mode == "custom"),
            "supported_classes": self.supported_classes,
            "unavailable_classes": self.unavailable_classes,
            "inference_device": device_str,
            "inference_ms": round(self.last_inference_ms, 1),
            "inference_status": "Ready" if self.is_loaded else "Error",
            "confidence_threshold": getattr(settings, "WILDLIFE_CONFIDENCE_THRESHOLD", 0.25),
            "status_message": (
                "Custom 4-Class Wildlife Model active (human, elephant, lion, tiger supported)."
                if self.model_mode == "custom"
                else "COCO Pretrained active: human (person) & elephant supported. Lion & tiger not supported in COCO."
            )
        }

    def predict_image(
        self,
        image_bytes: bytes,
        confidence_threshold: Optional[float] = None,
        camera_source: str = "webcam"
    ) -> Dict[str, Any]:
        """
        Runs YOLO inference on raw image bytes.
        Returns the exact Phase 5 JSON schema:
        {
          "success": true,
          "model": "...",
          "inference_ms": 42.5,
          "image_width": 640,
          "image_height": 480,
          "supported_classes": [...],
          "detections": [
            {
              "class_name": "human",
              "class_id": 0,
              "confidence": 0.91,
              "bbox": { "x1": 100, "y1": 80, "x2": 350, "y2": 470 },
              "normalized_bbox": [0.156, 0.166, 0.546, 0.979]
            }
          ],
          "count": 1
        }
        """
        if not self.is_loaded or self.model is None:
            logger.error("[WildEye AI] Predict called but model is not loaded.")
            raise RuntimeError("Wildlife detection model is not loaded.")

        if not image_bytes or len(image_bytes) == 0:
            logger.warning("[WildEye AI] Empty image bytes provided.")
            raise ValueError("No image data provided for inference.")

        # Decode image using OpenCV
        t_decode = time.perf_counter()
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

        if img is None:
            logger.error("[WildEye AI] cv2.imdecode failed to decode image buffer.")
            raise ValueError("Invalid image format. Could not decode image.")

        orig_h, orig_w = img.shape[:2]
        conf_thresh = confidence_threshold if confidence_threshold is not None else 0.25

        # Run inference using monotonic timer
        t_infer_start = time.perf_counter()
        try:
            results = self.model(img, conf=conf_thresh, verbose=False)[0]
        except Exception as e:
            logger.error(f"[WildEye AI] YOLO model execution failed: {e}")
            raise RuntimeError(f"YOLO inference error: {e}")

        t_infer_end = time.perf_counter()
        inference_ms = round((t_infer_end - t_infer_start) * 1000.0, 1)
        self.last_inference_ms = inference_ms
        self.total_frames_processed += 1

        detections: List[Dict[str, Any]] = []

        # Parse detected boxes using actual model.names
        names = self.model.names

        for box in results.boxes:
            cls_id = int(box.cls[0])
            raw_name = str(names.get(cls_id, "")).lower()
            confidence = round(float(box.conf[0]), 3)

            mapped_name = None

            if self.model_mode == "custom":
                # Custom 4-class model: human, elephant, lion, tiger
                if "human" in raw_name or "person" in raw_name:
                    mapped_name = "human"
                elif "elephant" in raw_name:
                    mapped_name = "elephant"
                elif "lion" in raw_name:
                    mapped_name = "lion"
                elif "tiger" in raw_name:
                    mapped_name = "tiger"
            else:
                # Mode A: COCO Fallback
                # COCO supports 'person' (human) and 'elephant'. Lion and tiger are unsupported.
                if cls_id == 0 or raw_name == "person":
                    mapped_name = "human"
                elif cls_id == 20 or raw_name == "elephant":
                    mapped_name = "elephant"

            # Filter only for supported classes
            if not mapped_name:
                continue

            xyxy = box.xyxy[0].tolist()
            x1 = max(0, min(orig_w, int(xyxy[0])))
            y1 = max(0, min(orig_h, int(xyxy[1])))
            x2 = max(0, min(orig_w, int(xyxy[2])))
            y2 = max(0, min(orig_h, int(xyxy[3])))

            # Normalized coordinates (0.0 to 1.0)
            norm_box = [
                round(x1 / orig_w, 4),
                round(y1 / orig_h, 4),
                round(x2 / orig_w, 4),
                round(y2 / orig_h, 4)
            ]

            detections.append({
                "class_name": mapped_name,
                "species": mapped_name,
                "class_id": cls_id,
                "confidence": confidence,
                "bbox": {
                    "x1": x1,
                    "y1": y1,
                    "x2": x2,
                    "y2": y2
                },
                "normalized_bbox": norm_box
            })

        logger.debug(f"[WildEye AI] Inference finished in {inference_ms}ms. Found {len(detections)} targets.")

        species_counts = {c: 0 for c in ["human", "elephant", "lion", "tiger"]}
        for det in detections:
            c_name = det["class_name"]
            species_counts[c_name] = species_counts.get(c_name, 0) + 1

        return {
            "success": True,
            "model": self.model_name,
            "inference_ms": inference_ms,
            "image_width": orig_w,
            "image_height": orig_h,
            "supported_classes": self.supported_classes,
            "unavailable_classes": self.unavailable_classes,
            "detections": detections,
            "count": len(detections),
            "total_detections": len(detections),
            "species_counts": species_counts
        }

    # Backward compatibility alias
    predict_frame = predict_image

wildlife_yolo_service = WildlifeYOLOService()
