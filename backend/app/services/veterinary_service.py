import json
from datetime import datetime
from typing import Optional, List
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.entities import VeterinaryCase, AuditLog
from app.schemas.entities import VALID_VET_STAGES, VeterinaryCaseCreate, VeterinaryCaseUpdate
from app.websocket.manager import ws_manager

class VeterinaryService:
    async def get_all_cases(self, db: AsyncSession) -> List[VeterinaryCase]:
        result = await db.execute(select(VeterinaryCase).order_by(VeterinaryCase.id.desc()))
        return list(result.scalars().all())

    async def get_case(self, db: AsyncSession, case_id: int) -> Optional[VeterinaryCase]:
        result = await db.execute(select(VeterinaryCase).where(VeterinaryCase.id == case_id))
        return result.scalars().first()

    async def create_case(self, db: AsyncSession, data: VeterinaryCaseCreate, operator: str = "Chief Ranger") -> VeterinaryCase:
        count_res = await db.execute(select(VeterinaryCase))
        count = len(count_res.scalars().all()) + 1
        case_code = f"VET-2026-{80 + count}"

        case = VeterinaryCase(
            case_code=case_code,
            incident_id=data.incident_id,
            animal_species=data.animal_species,
            estimated_age=data.estimated_age,
            condition_summary=data.condition_summary,
            triage_level=data.triage_level,
            stage="Incident Detected",
            assigned_team=data.assigned_team,
            authorization_officer=data.authorization_officer,
            is_simulated=True
        )
        db.add(case)

        audit = AuditLog(
            entity_type="VeterinaryCase",
            entity_id=case_code,
            action="CREATE_VET_CASE",
            operator=operator,
            details_json=json.dumps({"case_code": case_code, "animal_species": data.animal_species})
        )
        db.add(audit)
        await db.commit()
        await db.refresh(case)

        await ws_manager.broadcast("veterinary.case.updated", {
            "case_id": case.id,
            "case_code": case.case_code,
            "stage": case.stage,
            "animal_species": case.animal_species,
            "action": "created"
        })
        return case

    async def update_case(
        self,
        db: AsyncSession,
        case_id: int,
        data: VeterinaryCaseUpdate
    ) -> VeterinaryCase:
        case = await self.get_case(db, case_id)
        if not case:
            raise ValueError(f"Veterinary case {case_id} not found")

        if data.stage:
            if data.stage not in VALID_VET_STAGES:
                raise ValueError(f"Invalid stage '{data.stage}'. Must be one of: {VALID_VET_STAGES}")
            case.stage = data.stage

        if data.assigned_team:
            case.assigned_team = data.assigned_team

        if data.authorization_officer:
            case.authorization_officer = data.authorization_officer

        if data.outcome_notes:
            case.outcome_notes = data.outcome_notes

        audit = AuditLog(
            entity_type="VeterinaryCase",
            entity_id=str(case.id),
            action=f"UPDATE_STAGE_{case.stage.upper().replace(' ', '_')}",
            operator=data.operator or "Chief Ranger",
            details_json=json.dumps({"case_code": case.case_code, "stage": case.stage, "assigned_team": case.assigned_team})
        )
        db.add(audit)
        await db.commit()
        await db.refresh(case)

        await ws_manager.broadcast("veterinary.case.updated", {
            "case_id": case.id,
            "case_code": case.case_code,
            "stage": case.stage,
            "assigned_team": case.assigned_team,
            "action": "stage_advanced"
        })
        return case

veterinary_service = VeterinaryService()
