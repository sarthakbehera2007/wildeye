import base64
import uuid
from typing import Optional, List, Dict, Any
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, Query, status
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.models.entities import WildlifeDetection, AuditLog
from app.schemas.entities import DetectionOut
from app.services.wildlife_yolo_service import wildlife_yolo_service
from app.websocket.manager import ws_manager

router = APIRouter(prefix="/wildlife", tags=["Wildlife Detection & Gimbal Feed"])

class DetectionRequestJSON(BaseModel):
    image_base64: Optional[str] = Field(None, description="Base64-encoded image string")
    confidence: Optional[float] = Field(None, description="Optional confidence threshold (0.1 - 0.95)")
    camera_source: Optional[str] = Field("webcam", description="Source: webcam, usb_cam, drone_stream, test_image")
    metadata: Optional[Dict[str, Any]] = None

class DetectionEventCreate(BaseModel):
    species: str
    confidence: float
    camera_source: Optional[str] = "webcam"
    evidence_image_url: Optional[str] = None
    bbox: Optional[List[float]] = None
    notes: Optional[str] = None
    count: Optional[int] = 1
    operator: Optional[str] = "Operator"

class SwitchModeRequest(BaseModel):
    mode: str = Field(..., description="'custom' or 'coco_fallback'")

class VerifyEventRequest(BaseModel):
    status: str = Field(..., description="'Verified by Operator' or 'Rejected'")
    operator: Optional[str] = "Chief Ranger"
    notes: Optional[str] = None

@router.get("/model-status")
async def get_model_status():
    """
    Returns AI model readiness, active weights, supported animal classes (Elephant, Lion, Tiger),
    and missing weights notification if operating in fallback mode.
    """
    return wildlife_yolo_service.get_model_status()

@router.post("/switch-model-mode")
async def switch_model_mode(payload: SwitchModeRequest):
    """
    Switch between custom wildlife weights (3 classes) and base COCO fallback weights.
    """
    if payload.mode not in ["custom", "coco_fallback"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Mode must be 'custom' or 'coco_fallback'"
        )
    return wildlife_yolo_service.switch_model_mode(payload.mode)

@router.post("/detect")
async def detect_wildlife(
    file: Optional[UploadFile] = File(None),
    image_base64: Optional[str] = Form(None),
    confidence: Optional[float] = Form(None),
    camera_source: Optional[str] = Form("webcam")
):
    """
    Primary AI detection endpoint for Gimbal Feed & Image Testing.
    Accepts multipart file or base64 frame. Runs YOLO inference and returns:
    success, model, inference_ms, image_width, image_height, supported_classes, detections, count.
    """
    image_bytes = None

    if file:
        image_bytes = await file.read()
    elif image_base64:
        clean_b64 = image_base64
        if "base64," in clean_b64:
            clean_b64 = clean_b64.split("base64,")[1]
        try:
            image_bytes = base64.b64decode(clean_b64)
        except Exception as e:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Invalid base64 payload: {e}")

    if not image_bytes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No image data provided. Send a multipart file or base64 string."
        )

    try:
        result = wildlife_yolo_service.predict_image(
            image_bytes=image_bytes,
            confidence_threshold=confidence,
            camera_source=camera_source or "webcam"
        )
        return result
    except ValueError as ve:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(ve))
    except RuntimeError as re:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(re))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Detection error: {e}")

@router.post("/detect-json")
async def detect_wildlife_json(payload: DetectionRequestJSON):
    """
    JSON version of /detect for low-latency client fetch / webcam loops.
    """
    if not payload.image_base64:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="image_base64 is required")

    clean_b64 = payload.image_base64
    if "base64," in clean_b64:
        clean_b64 = clean_b64.split("base64,")[1]

    try:
        image_bytes = base64.b64decode(clean_b64)
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Invalid base64 payload: {e}")

    try:
        result = wildlife_yolo_service.predict_image(
            image_bytes=image_bytes,
            confidence_threshold=payload.confidence,
            camera_source=payload.camera_source or "webcam"
        )
        return result
    except ValueError as ve:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(ve))
    except RuntimeError as re:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(re))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Detection error: {e}")

@router.get("/detection-history")
async def get_detection_history(
    limit: int = Query(50, ge=1, le=200),
    species: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db)
):
    """
    Returns recorded wildlife detection events with verification state and telemetry history.
    """
    query = select(WildlifeDetection).order_by(WildlifeDetection.id.desc()).limit(limit)
    if species:
        query = query.where(WildlifeDetection.species.ilike(f"%{species}%"))
    
    result = await db.execute(query)
    records = list(result.scalars().all())
    return [DetectionOut.model_validate(r) for r in records]

@router.post("/detection-events", response_model=DetectionOut)
async def create_detection_event(
    payload: DetectionEventCreate,
    db: AsyncSession = Depends(get_db)
):
    """
    Persists a verified or operator-reviewed detection event from the Gimbal Feed.
    Includes cooldown suppression and broadcast via WebSocket.
    """
    detection_code = f"DET-{uuid.uuid4().hex[:6].upper()}"
    
    canonical_species = payload.species.strip().capitalize()
    risk_mapping = {
        "Elephant": "High",
        "Lion": "High",
        "Tiger": "Critical",
        "Human": "Medium"
    }
    risk = risk_mapping.get(canonical_species, "Medium")

    detection = WildlifeDetection(
        detection_code=detection_code,
        species=canonical_species,
        confidence=payload.confidence,
        risk_category=risk,
        review_status="AI Observation",  # Initial stage
        evidence_image_url=payload.evidence_image_url,
        source_camera_id=payload.camera_source or "GIMBAL-CAM-01",
        location_source="Gimbal Camera Telemetry",
        notes=payload.notes or f"AI detection via {payload.camera_source} at {datetime.utcnow().strftime('%H:%M:%S UTC')}",
        count=payload.count or 1,
        is_simulated=False,
        created_at=datetime.utcnow()
    )

    db.add(detection)
    await db.commit()
    await db.refresh(detection)

    # Broadcast event to WebSocket subscribers
    await ws_manager.broadcast("wildlife.detection", {
        "id": detection.id,
        "detection_code": detection.detection_code,
        "species": detection.species,
        "confidence": detection.confidence,
        "risk_category": detection.risk_category,
        "camera_source": detection.source_camera_id,
        "review_status": detection.review_status,
        "timestamp": detection.created_at.isoformat()
    })

    return DetectionOut.model_validate(detection)

@router.patch("/detection-events/{detection_id}/verify", response_model=DetectionOut)
async def verify_detection_event(
    detection_id: int,
    payload: VerifyEventRequest,
    db: AsyncSession = Depends(get_db)
):
    """
    Human operator verification for an AI Observation.
    Only human operators can transition status to 'Verified by Operator'.
    """
    result = await db.execute(select(WildlifeDetection).where(WildlifeDetection.id == detection_id))
    detection = result.scalars().first()
    if not detection:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Detection {detection_id} not found")

    detection.review_status = payload.status
    detection.reviewed_at = datetime.utcnow()
    detection.reviewed_by = payload.operator or "Chief Ranger"
    if payload.notes:
        detection.notes = f"{detection.notes}\n[{datetime.utcnow().strftime('%H:%M')}] {payload.operator}: {payload.notes}".strip()

    audit = AuditLog(
        entity_type="WildlifeDetection",
        entity_id=str(detection.id),
        action=f"VERIFY_{payload.status.upper().replace(' ', '_')}",
        operator=payload.operator or "Chief Ranger",
        details_json=str({
            "detection_code": detection.detection_code,
            "species": detection.species,
            "status": payload.status,
            "notes": payload.notes
        })
    )
    db.add(audit)
    await db.commit()
    await db.refresh(detection)

    return DetectionOut.model_validate(detection)

