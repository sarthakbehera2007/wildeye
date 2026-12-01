from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import get_db
from app.schemas.entities import DetectionOut, DetectionReviewRequest
from app.services.detection_service import detection_service

router = APIRouter(prefix="/detections", tags=["Wildlife Detections"])

@router.get("", response_model=List[DetectionOut])
async def list_detections(
    status: Optional[str] = Query(None, description="Review status filter: Pending, Confirmed, Rejected, Flagged"),
    species: Optional[str] = Query(None, description="Species filter substring"),
    search: Optional[str] = Query(None, description="Search keyword in species, code or notes"),
    db: AsyncSession = Depends(get_db)
):
    return await detection_service.get_all_detections(db, status=status, species=species, search=search)

@router.get("/{detection_id}", response_model=DetectionOut)
async def get_detection(detection_id: int, db: AsyncSession = Depends(get_db)):
    det = await detection_service.get_detection(db, detection_id)
    if not det:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Detection {detection_id} not found")
    return det

@router.patch("/{detection_id}/review", response_model=DetectionOut)
async def review_detection(
    detection_id: int,
    payload: DetectionReviewRequest,
    db: AsyncSession = Depends(get_db)
):
    try:
        updated = await detection_service.review_detection(
            db,
            detection_id=detection_id,
            action=payload.action,
            notes=payload.notes,
            operator=payload.operator or "Chief Ranger"
        )
        return updated
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
