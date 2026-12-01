from typing import List
from fastapi import APIRouter
from app.schemas.entities import IntegrationItem
from app.services.detector_interface import detector_service
from app.services.sitl_interface import sitl_adapter
from app.services.esp32_interface import esp32_service

router = APIRouter(tags=["Integrations"])

@router.get("/integrations", response_model=List[IntegrationItem])
async def list_integrations():
    cam = esp32_service.get_camera_status()
    ctrl = esp32_service.get_controller_status()
    ai_info = detector_service.get_model_info()
    sitl_info = sitl_adapter.get_adapter_status()

    return [
        IntegrationItem(
            id="esp32-s3-cam",
            name="ESP32-S3 Wildlife Camera Trap",
            type="camera",
            status=cam["status"],
            endpoint_or_port=cam["stream_endpoint"],
            firmware_or_version=cam["firmware"],
            details=cam["details"],
            is_simulated=True
        ),
        IntegrationItem(
            id="esp32-controller",
            name="ESP32 Handheld Ground Controller",
            type="controller",
            status=ctrl["status"],
            endpoint_or_port="ESP-NOW / LoRa 868MHz",
            firmware_or_version=ctrl["firmware"],
            details=ctrl["details"],
            is_simulated=True
        ),
        IntegrationItem(
            id="wildlife-ai",
            name="Wildlife AI Object Detection",
            type="ai_model",
            status="Simulated",
            endpoint_or_port="Mock Detector Service",
            firmware_or_version=ai_info["model_name"],
            details="Edge/Server YOLO model stub. Provides bounding boxes and species classifications in Stage 1 demo mode.",
            is_simulated=True
        ),
        IntegrationItem(
            id="ardupilot-sitl",
            name="ArduPilot SITL / MAVLink Adapter",
            type="sitl",
            status="Simulated",
            endpoint_or_port="udp:127.0.0.1:14550",
            firmware_or_version="ArduCopter SITL Demo Adapter",
            details="Stage 1 simulated telemetry loop. Real SITL / Gazebo socket integration prepared for Stage 2.",
            is_simulated=True
        )
    ]
