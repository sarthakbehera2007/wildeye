from abc import ABC, abstractmethod
from typing import Dict, Any, Optional

class FlightControllerAdapter(ABC):
    """
    Abstract interface for flight controllers (ArduPilot SITL / Pixhawk via MAVLink).
    Stage 1 uses DemoSITLAdapter.
    """
    @abstractmethod
    def get_telemetry(self, drone_id: str) -> Dict[str, Any]:
        pass

    @abstractmethod
    def send_command(self, drone_id: str, command: str, params: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        pass

    @abstractmethod
    def get_adapter_status(self) -> Dict[str, Any]:
        pass


class DemoSITLAdapter(FlightControllerAdapter):
    """
    Stage 1 simulated flight adapter. Clearly distinguishes simulation from physical/SITL hardware.
    """
    def __init__(self):
        self.adapter_name = "ArduPilot SITL Demo Adapter"
        self.connection_string = "udp:127.0.0.1:14550 (Not Active in Stage 1)"
        self.is_connected = False

    def get_adapter_status(self) -> Dict[str, Any]:
        return {
            "adapter": self.adapter_name,
            "status": "Simulated (Stage 1 Ready)",
            "physical_sitl_connected": False,
            "endpoint": self.connection_string,
            "protocol": "MAVLink 2.0 (Simulated)",
            "message": "Stage 1 uses browser & server simulated telemetry. Real MAVLink SITL will plug in here."
        }

    def get_telemetry(self, drone_id: str) -> Dict[str, Any]:
        return {
            "drone_id": drone_id,
            "armed": True,
            "flight_mode": "AUTO_PATROL",
            "battery_voltage": 22.4,
            "satellites_visible": 14,
            "gps_fix_type": "3D_FIX_RTK",
            "is_simulated": True
        }

    def send_command(self, drone_id: str, command: str, params: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        return {
            "status": "ACK",
            "command": command,
            "drone_id": drone_id,
            "is_simulated": True,
            "note": f"Simulated execution of {command} in Stage 1 demo mode"
        }

sitl_adapter = DemoSITLAdapter()
