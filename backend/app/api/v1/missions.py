from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from sqlalchemy import select
from app.db.session import get_db
from app.models.entities import Mission
from app.schemas.entities import MissionOut, MissionCreate, MissionControlAction
from app.services.mission_service import mission_service

router = APIRouter(prefix="/missions", tags=["Drone Missions"])

@router.get("", response_model=List[MissionOut])
async def list_missions(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Mission).options(selectinload(Mission.events), selectinload(Mission.drone)).order_by(Mission.id.desc())
    )
    return list(result.scalars().all())

@router.get("/{mission_id}", response_model=MissionOut)
async def get_mission(mission_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Mission).options(selectinload(Mission.events), selectinload(Mission.drone)).where(Mission.id == mission_id)
    )
    mission = result.scalars().first()
    if not mission:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Mission {mission_id} not found")
    return mission

@router.post("/{mission_id}/start", response_model=MissionOut)
async def start_mission(mission_id: int, action: MissionControlAction = MissionControlAction(), db: AsyncSession = Depends(get_db)):
    try:
        updated = await mission_service.start_mission(db, mission_id, operator=action.operator or "Operator")
        return await get_mission(updated.id, db)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))

@router.post("/{mission_id}/pause", response_model=MissionOut)
async def pause_mission(mission_id: int, action: MissionControlAction = MissionControlAction(), db: AsyncSession = Depends(get_db)):
    try:
        updated = await mission_service.pause_mission(db, mission_id, operator=action.operator or "Operator")
        return await get_mission(updated.id, db)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))

@router.post("/{mission_id}/resume", response_model=MissionOut)
async def resume_mission(mission_id: int, action: MissionControlAction = MissionControlAction(), db: AsyncSession = Depends(get_db)):
    try:
        updated = await mission_service.resume_mission(db, mission_id, operator=action.operator or "Operator")
        return await get_mission(updated.id, db)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))

@router.post("/{mission_id}/return-home", response_model=MissionOut)
async def return_to_home(mission_id: int, action: MissionControlAction = MissionControlAction(), db: AsyncSession = Depends(get_db)):
    try:
        updated = await mission_service.return_to_home(db, mission_id, operator=action.operator or "Operator")
        return await get_mission(updated.id, db)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))

@router.post("/{mission_id}/control", response_model=MissionOut)
async def manual_control(mission_id: int, action: MissionControlAction, db: AsyncSession = Depends(get_db)):
    try:
        updated = await mission_service.manual_control_nudge(
            db,
            mission_id=mission_id,
            direction=action.direction,
            altitude_delta=action.altitude_delta,
            heading_delta=action.heading_delta,
            operator=action.operator or "Operator"
        )
        return await get_mission(updated.id, db)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
