from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import get_db
from app.models.entities import Device, TelemetryRecord
from app.schemas.entities import DeviceOut, TelemetryRecordOut

router = APIRouter(prefix="/devices", tags=["Devices"])

@router.get("", response_model=List[DeviceOut])
async def list_devices(type: str = None, db: AsyncSession = Depends(get_db)):
    query = select(Device)
    if type:
        query = query.where(Device.type == type)
    result = await db.execute(query)
    return list(result.scalars().all())

@router.get("/{device_id}", response_model=DeviceOut)
async def get_device(device_id: int, db: AsyncSession = Depends(get_db)):
    device = await db.get(Device, device_id)
    if not device:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Device {device_id} not found")
    return device

@router.get("/{device_id}/telemetry", response_model=List[TelemetryRecordOut])
async def get_device_telemetry(device_id: int, limit: int = 50, db: AsyncSession = Depends(get_db)):
    query = select(TelemetryRecord).where(TelemetryRecord.device_id == device_id).order_by(TelemetryRecord.id.desc()).limit(limit)
    result = await db.execute(query)
    return list(result.scalars().all())
