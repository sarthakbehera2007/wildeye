from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import get_db
from app.schemas.entities import (
    IncidentOut,
    IncidentCreate,
    IncidentUpdate,
    IncidentAcknowledgeRequest,
    IncidentAssignRequest,
    IncidentEscalateRequest,
    IncidentResolveRequest
)
from app.services.incident_service import incident_service

router = APIRouter(prefix="/incidents", tags=["Incidents & Alerts"])

@router.get("", response_model=List[IncidentOut])
async def list_incidents(
    severity: Optional[str] = Query(None, description="Severity filter: Low, Medium, High, Critical"),
    status: Optional[str] = Query(None, description="Status filter: New, Acknowledged, Assigned, Escalated, Resolved, False Positive"),
    db: AsyncSession = Depends(get_db)
):
    return await incident_service.get_all_incidents(db, severity=severity, status=status)

@router.post("", response_model=IncidentOut, status_code=status.HTTP_201_CREATED)
async def create_incident(payload: IncidentCreate, db: AsyncSession = Depends(get_db)):
    return await incident_service.create_incident(db, data=payload)

@router.get("/{incident_id}", response_model=IncidentOut)
async def get_incident(incident_id: int, db: AsyncSession = Depends(get_db)):
    inc = await incident_service.get_incident(db, incident_id)
    if not inc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Incident {incident_id} not found")
    return inc

@router.patch("/{incident_id}", response_model=IncidentOut)
async def update_incident(incident_id: int, payload: IncidentUpdate, db: AsyncSession = Depends(get_db)):
    inc = await incident_service.get_incident(db, incident_id)
    if not inc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Incident {incident_id} not found")

    for field, val in payload.model_dump(exclude_unset=True).items():
        setattr(inc, field, val)

    await db.commit()
    await db.refresh(inc)
    return inc

@router.post("/{incident_id}/acknowledge", response_model=IncidentOut)
async def acknowledge_incident(
    incident_id: int,
    payload: IncidentAcknowledgeRequest = IncidentAcknowledgeRequest(),
    db: AsyncSession = Depends(get_db)
):
    try:
        return await incident_service.acknowledge_incident(db, incident_id, operator=payload.operator or "Operator")
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))

@router.post("/{incident_id}/assign", response_model=IncidentOut)
async def assign_incident(
    incident_id: int,
    payload: IncidentAssignRequest,
    db: AsyncSession = Depends(get_db)
):
    try:
        return await incident_service.assign_responder(
            db,
            incident_id=incident_id,
            responder=payload.responder,
            contact=payload.contact,
            operator=payload.operator or "Operator"
        )
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))

@router.post("/{incident_id}/escalate", response_model=IncidentOut)
async def escalate_incident(
    incident_id: int,
    payload: IncidentEscalateRequest,
    db: AsyncSession = Depends(get_db)
):
    try:
        return await incident_service.escalate_incident(
            db,
            incident_id=incident_id,
            reason=payload.reason,
            operator=payload.operator or "Operator"
        )
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))

@router.post("/{incident_id}/resolve", response_model=IncidentOut)
async def resolve_incident(
    incident_id: int,
    payload: IncidentResolveRequest,
    db: AsyncSession = Depends(get_db)
):
    try:
        return await incident_service.resolve_incident(
            db,
            incident_id=incident_id,
            notes=payload.notes,
            operator=payload.operator or "Operator"
        )
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))

@router.post("/{incident_id}/false-positive", response_model=IncidentOut)
async def mark_false_positive(
    incident_id: int,
    payload: IncidentResolveRequest,
    db: AsyncSession = Depends(get_db)
):
    try:
        return await incident_service.mark_false_positive(
            db,
            incident_id=incident_id,
            notes=payload.notes,
            operator=payload.operator or "Operator"
        )
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
