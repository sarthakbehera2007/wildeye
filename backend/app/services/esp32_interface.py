from typing import Dict, Any, Optional
from datetime import datetime

class ESP32IntegrationService:
    """
    Hardware integration interfaces for ESP32-S3-CAM and ESP32 Ground Controller.
    Honest reporting: Shows 'Not Configured' or 'Simulated' in Stage 1 without false claims.
    """
    def __init__(self):
        self.camera_device_id = "ESP32-S3-CAM-UNIT-01"
        self.controller_device_id = "ESP32-GROUND-CTRL-01"
        self.camera_configured = False
        self.controller_configured = False

    def get_camera_status(self) -> Dict[str, Any]:
        return {
            "device_id": self.camera_device_id,
            "type": "camera",
            "name": "ESP32-S3 Wildlife Camera Trap (Unit 01)",
            "status": "Not Configured" if not self.camera_configured else "Connected",
            "firmware": "WildEye-ESP32-CAM-v0.1-stub",
            "protocol": "HTTP MJPEG / RTSP / MQTT",
            "stream_endpoint": "/api/v1/integrations/esp32-camera/stream",
            "last_ping_ms": None,
            "details": "Hardware integration ready. In Stage 1, dashboard uses verified sample wildlife footage.",
            "is_simulated": True
        }

    def get_controller_status(self) -> Dict[str, Any]:
        return {
            "device_id": self.controller_device_id,
            "type": "controller",
            "name": "ESP32 Handheld Ranger Ground Controller",
            "status": "Not Configured" if not self.controller_configured else "Connected",
            "firmware": "WildEye-Remote-v0.1-stub",
            "protocol": "ESP-NOW / LoRa 868MHz / BLE",
            "last_ping_ms": None,
            "details": "Ground remote controller adapter ready. Uses dashboard browser virtual controller in Stage 1.",
            "is_simulated": True
        }

esp32_service = ESP32IntegrationService()
