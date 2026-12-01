"""
WildEye Sensor Telemetry REST API
Exposes endpoints for physical hardware sensors (HC-SR04 Ultrasonic on ESP32).
"""

from typing import Optional, List, Dict, Any
from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, Field

from app.services.ultrasonic_service import ultrasonic_service

router = APIRouter(prefix="/sensors", tags=["Hardware Sensors & Telemetry"])


class SensorConfigurePayload(BaseModel):
    port: str = Field(..., description="COM port identifier (e.g. 'COM11', 'COM5', or 'AUTO')")
    baud_rate: Optional[int] = Field(115200, description="Serial baud rate (default: 115200)")


@router.get("/ultrasonic")
async def get_ultrasonic_status():
    """
    Returns latest validated real-time distance measurement from the ESP32 HC-SR04 sensor.
    Includes connection status, metric distance (cm and m), proximity tier, and timestamp.
    """
    return ultrasonic_service.get_status()


@router.get("/ports")
async def list_serial_ports():
    """
    Scans and returns all physical and virtual serial COM ports detected on the host system.
    """
    return {
        "ports": ultrasonic_service.get_available_ports(),
        "active_port": ultrasonic_service.active_port,
        "is_connected": ultrasonic_service.is_connected
    }


@router.post("/ultrasonic/reconnect")
async def reconnect_ultrasonic_sensor():
    """
    Forces a reconnection cycle to the ESP32 ultrasonic sensor.
    """
    ultrasonic_service.stop()
    ultrasonic_service.start()
    return {
        "status": "reconnecting",
        "message": "Reconnection sequence triggered.",
        "active_port": ultrasonic_service.active_port
    }


@router.post("/ultrasonic/configure")
async def configure_ultrasonic_sensor(payload: SensorConfigurePayload):
    """
    Updates the serial COM port or baud rate for the ESP32 ultrasonic sensor.
    """
    ultrasonic_service.stop()
    ultrasonic_service.serial_port = payload.port
    if payload.baud_rate:
        ultrasonic_service.baud_rate = payload.baud_rate
    ultrasonic_service.start()
    return {
        "status": "configured",
        "port": ultrasonic_service.serial_port,
        "baud_rate": ultrasonic_service.baud_rate
    }
