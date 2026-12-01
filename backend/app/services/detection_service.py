import json
from datetime import datetime
from typing import Optional, List
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.entities import WildlifeDetection, AuditLog
from app.websocket.manager import ws_manager

class DetectionService:
    async def get_all_detections(
        self,
        db: AsyncSession,
        status: Optional[str] = None,
        species: Optional[str] = None,
        search: Optional[str] = None
    ) -> List[WildlifeDetection]:
        query = select(WildlifeDetection).order_by(WildlifeDetection.id.desc())

        if status and status.lower() != "all":
            query = query.where(WildlifeDetection.review_status == status)

        if species and species.lower() != "all":
            query = query.where(WildlifeDetection.species.ilike(f"%{species}%"))

        result = await db.execute(query)
        detections = list(result.scalars().all())

        if search:
            term = search.lower()
            detections = [
                d for d in detections
                if term in d.species.lower()
                or term in d.detection_code.lower()
                or (d.notes and term in d.notes.lower())
                or (d.source_camera_id and term in d.source_camera_id.lower())
            ]

        return detections

    async def get_detection(self, db: AsyncSession, detection_id: int) -> Optional[WildlifeDetection]:
        result = await db.execute(select(WildlifeDetection).where(WildlifeDetection.id == detection_id))
        return result.scalars().first()

    async def review_detection(
        self,
        db: AsyncSession,
        detection_id: int,
        action: str,  # confirm, reject, flag
        notes: Optional[str] = None,
        operator: str = "Chief Ranger"
    ) -> WildlifeDetection:
        detection = await self.get_detection(db, detection_id)
        if not detection:
            raise ValueError(f"Detection with ID {detection_id} not found")

        action_clean = action.strip().lower()
        if action_clean in ["confirm", "confirmed"]:
            detection.review_status = "Confirmed"
        elif action_clean in ["reject", "rejected"]:
            detection.review_status = "Rejected"
        elif action_clean in ["flag", "flagged"]:
            detection.review_status = "Flagged"
        else:
            raise ValueError(f"Invalid review action: '{action}'. Must be confirm, reject, or flag.")

        detection.reviewed_at = datetime.utcnow()
        detection.reviewed_by = operator
        if notes:
            detection.notes = f"{detection.notes}\n[{datetime.utcnow().strftime('%H:%M')}] {operator}: {notes}".strip()

        # Audit Log
        audit = AuditLog(
            entity_type="WildlifeDetection",
            entity_id=str(detection.id),
            action=f"REVIEW_{detection.review_status.upper()}",
            operator=operator,
            details_json=json.dumps({
                "detection_code": detection.detection_code,
                "species": detection.species,
                "review_status": detection.review_status,
                "notes": notes
            })
        )
        db.add(audit)
        await db.commit()
        await db.refresh(detection)

        # Broadcast event
        await ws_manager.broadcast("detection.reviewed", {
            "detection_id": detection.id,
            "detection_code": detection.detection_code,
            "species": detection.species,
            "review_status": detection.review_status,
            "reviewed_by": operator,
            "timestamp": detection.reviewed_at.isoformat()
        })

        return detection

detection_service = DetectionService()
