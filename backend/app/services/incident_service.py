import json
from datetime import datetime
from typing import Optional, List
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.entities import Incident, IncidentEvidence, AuditLog
from app.schemas.entities import IncidentCreate
from app.websocket.manager import ws_manager

class IncidentService:
    async def get_all_incidents(
        self,
        db: AsyncSession,
        severity: Optional[str] = None,
        status: Optional[str] = None
    ) -> List[Incident]:
        query = select(Incident).options(selectinload(Incident.evidence)).order_by(Incident.id.desc())
        if severity and severity.lower() != "all":
            query = query.where(Incident.severity == severity)
        if status and status.lower() != "all":
            query = query.where(Incident.status == status)

        result = await db.execute(query)
        return list(result.scalars().all())

    async def get_incident(self, db: AsyncSession, incident_id: int) -> Optional[Incident]:
        result = await db.execute(
            select(Incident).options(selectinload(Incident.evidence)).where(Incident.id == incident_id)
        )
        return result.scalars().first()

    async def create_incident(self, db: AsyncSession, data: IncidentCreate, operator: str = "Command Operator") -> Incident:
        count_res = await db.execute(select(Incident))
        count = len(count_res.scalars().all()) + 1
        incident_code = f"INC-2026-{100 + count}"

        incident = Incident(
            incident_code=incident_code,
            title=data.title,
            description=data.description,
            severity=data.severity,
            category=data.category,
            location_lat=data.location_lat,
            location_lon=data.location_lon,
            location_name=data.location_name,
            source_device_id=data.source_device_id,
            status="New",
            is_simulated=True
        )
        db.add(incident)
        await db.flush()

        # Add sample evidence
        evidence = IncidentEvidence(
            incident_id=incident.id,
            media_type="image",
            url="/assets/evidence/demo_incident.jpg",
            thumbnail_url="/assets/evidence/demo_incident_thumb.jpg",
            caption=f"Snapshot from {data.source_device_id} (Simulated)"
        )
        db.add(evidence)

        audit = AuditLog(
            entity_type="Incident",
            entity_id=str(incident.id),
            action="CREATE_INCIDENT",
            operator=operator,
            details_json=json.dumps({"incident_code": incident.incident_code, "title": incident.title, "severity": incident.severity})
        )
        db.add(audit)
        await db.commit()

        await ws_manager.broadcast("incident.created", {
            "incident_id": incident.id,
            "incident_code": incident.incident_code,
            "title": incident.title,
            "severity": incident.severity,
            "status": incident.status,
            "location_name": incident.location_name
        })
        return await self.get_incident(db, incident.id)

    async def acknowledge_incident(self, db: AsyncSession, incident_id: int, operator: str = "Command Operator") -> Incident:
        incident = await self.get_incident(db, incident_id)
        if not incident:
            raise ValueError(f"Incident {incident_id} not found")

        incident.status = "Acknowledged"
        incident.acknowledged_at = datetime.utcnow()

        audit = AuditLog(
            entity_type="Incident",
            entity_id=str(incident.id),
            action="ACKNOWLEDGE_INCIDENT",
            operator=operator,
            details_json=json.dumps({"incident_code": incident.incident_code, "status": "Acknowledged"})
        )
        db.add(audit)
        await db.commit()
        await db.refresh(incident)

        await ws_manager.broadcast("incident.updated", {
            "incident_id": incident.id,
            "incident_code": incident.incident_code,
            "status": incident.status,
            "action": "acknowledged",
            "operator": operator
        })
        return await self.get_incident(db, incident.id)

    async def assign_responder(
        self,
        db: AsyncSession,
        incident_id: int,
        responder: str,
        contact: Optional[str] = None,
        operator: str = "Command Operator"
    ) -> Incident:
        incident = await self.get_incident(db, incident_id)
        if not incident:
            raise ValueError(f"Incident {incident_id} not found")

        incident.status = "Assigned"
        incident.assigned_responder = responder
        incident.responder_contact = contact or "+91 98765-43210 (Field Ranger Unit)"
        incident.assigned_at = datetime.utcnow()

        audit = AuditLog(
            entity_type="Incident",
            entity_id=str(incident.id),
            action="ASSIGN_RESPONDER",
            operator=operator,
            details_json=json.dumps({"incident_code": incident.incident_code, "assigned_responder": responder})
        )
        db.add(audit)
        await db.commit()

        await ws_manager.broadcast("incident.updated", {
            "incident_id": incident.id,
            "incident_code": incident.incident_code,
            "status": incident.status,
            "assigned_responder": responder,
            "action": "assigned"
        })
        return await self.get_incident(db, incident.id)

    async def escalate_incident(
        self,
        db: AsyncSession,
        incident_id: int,
        reason: str,
        operator: str = "Command Operator"
    ) -> Incident:
        incident = await self.get_incident(db, incident_id)
        if not incident:
            raise ValueError(f"Incident {incident_id} not found")

        incident.status = "Escalated"
        incident.severity = "Critical"
        incident.escalated_at = datetime.utcnow()
        incident.description = f"{incident.description}\n[ESCALATED by {operator}]: {reason}".strip()

        audit = AuditLog(
            entity_type="Incident",
            entity_id=str(incident.id),
            action="ESCALATE_INCIDENT",
            operator=operator,
            details_json=json.dumps({"incident_code": incident.incident_code, "reason": reason})
        )
        db.add(audit)
        await db.commit()

        await ws_manager.broadcast("incident.updated", {
            "incident_id": incident.id,
            "incident_code": incident.incident_code,
            "status": incident.status,
            "severity": incident.severity,
            "action": "escalated"
        })
        return await self.get_incident(db, incident.id)

    async def resolve_incident(
        self,
        db: AsyncSession,
        incident_id: int,
        notes: str,
        operator: str = "Command Operator"
    ) -> Incident:
        incident = await self.get_incident(db, incident_id)
        if not incident:
            raise ValueError(f"Incident {incident_id} not found")

        incident.status = "Resolved"
        incident.resolved_at = datetime.utcnow()
        incident.resolution_notes = f"[{operator}]: {notes}"

        audit = AuditLog(
            entity_type="Incident",
            entity_id=str(incident.id),
            action="RESOLVE_INCIDENT",
            operator=operator,
            details_json=json.dumps({"incident_code": incident.incident_code, "notes": notes})
        )
        db.add(audit)
        await db.commit()

        await ws_manager.broadcast("incident.updated", {
            "incident_id": incident.id,
            "incident_code": incident.incident_code,
            "status": incident.status,
            "action": "resolved"
        })
        return await self.get_incident(db, incident.id)

    async def mark_false_positive(
        self,
        db: AsyncSession,
        incident_id: int,
        notes: str,
        operator: str = "Command Operator"
    ) -> Incident:
        incident = await self.get_incident(db, incident_id)
        if not incident:
            raise ValueError(f"Incident {incident_id} not found")

        incident.status = "False Positive"
        incident.resolved_at = datetime.utcnow()
        incident.resolution_notes = f"Marked as False Positive by {operator}: {notes}"

        audit = AuditLog(
            entity_type="Incident",
            entity_id=str(incident.id),
            action="FALSE_POSITIVE_INCIDENT",
            operator=operator,
            details_json=json.dumps({"incident_code": incident.incident_code, "notes": notes})
        )
        db.add(audit)
        await db.commit()

        await ws_manager.broadcast("incident.updated", {
            "incident_id": incident.id,
            "incident_code": incident.incident_code,
            "status": incident.status,
            "action": "false_positive"
        })
        return await self.get_incident(db, incident.id)

incident_service = IncidentService()
