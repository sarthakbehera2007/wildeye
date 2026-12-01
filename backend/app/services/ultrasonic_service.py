"""
WildEye Ultrasonic Sensor Service (HC-SR04 on ESP32)
Manages USB serial connection to ESP32 running HC-SR04 ultrasonic rangefinder.
Broadcasts validated real-time distance measurements over WebSocket.
"""

import os
import re
import json
import time
import logging
import threading
import asyncio
from datetime import datetime
from typing import Optional, Dict, Any, List, Set
from fastapi import WebSocket

from app.core.config import settings

logger = logging.getLogger("wildeye.ultrasonic")

try:
    import serial
    import serial.tools.list_ports
    SERIAL_AVAILABLE = True
except ImportError:
    SERIAL_AVAILABLE = False
    logger.warning("[Ultrasonic] pyserial library not found. Running in mock/standby mode.")


class UltrasonicService:
    def __init__(self):
        self.serial_port: Optional[str] = getattr(settings, "ULTRASONIC_SERIAL_PORT", "AUTO")
        self.baud_rate: int = getattr(settings, "ULTRASONIC_BAUD_RATE", 115200)
        self.stale_timeout_sec: float = getattr(settings, "ULTRASONIC_TIMEOUT_SECONDS", 3.0)

        # Connection and sensor state
        self.is_connected: bool = False
        self.active_port: Optional[str] = None
        self.serial_obj: Optional[Any] = None
        self.running: bool = False
        self.thread: Optional[threading.Thread] = None
        self.loop: Optional[asyncio.AbstractEventLoop] = None

        # Latest validated measurement
        self.latest_reading: Dict[str, Any] = {
            "sensor": "HC-SR04",
            "status": "SENSOR_DISCONNECTED",
            "valid": False,
            "distance_cm": None,
            "distance_m": None,
            "timestamp": datetime.utcnow().isoformat(),
            "port": None,
            "baud_rate": self.baud_rate,
            "proximity": "DISCONNECTED"
        }
        self.last_packet_time: float = 0.0

        # Dedicated WebSocket subscriber set for /ws/live-mission/sensor
        self.ws_subscribers: Set[WebSocket] = set()

    def set_event_loop(self, loop: asyncio.AbstractEventLoop):
        self.loop = loop

    def auto_detect_port(self) -> Optional[str]:
        """Scans available system COM ports to locate ESP32 / USB-to-UART bridge."""
        if not SERIAL_AVAILABLE:
            return None

        # If user explicitly configured a port and it's not AUTO, test it first
        configured = getattr(settings, "ULTRASONIC_SERIAL_PORT", "AUTO")
        if configured and configured != "AUTO":
            return configured

        try:
            ports = list(serial.tools.list_ports.comports())
            if not ports:
                logger.info("[Ultrasonic] No serial COM ports detected on host system.")
                return None

            # Look for common USB-UART bridges (CP210x, CH340, FTDI, ESP32)
            keywords = ["CP210", "CH340", "USB TO UART", "ESP32", "FTDI", "UART", "SERIAL"]
            for p in ports:
                desc = (p.description or "").upper()
                hwid = (p.hwid or "").upper()
                for kw in keywords:
                    if kw in desc or kw in hwid:
                        logger.info(f"[Ultrasonic] Auto-detected ESP32 on {p.device} ({p.description})")
                        return p.device

            # If only one COM port is available, use it
            if len(ports) == 1:
                logger.info(f"[Ultrasonic] Single COM port detected: {ports[0].device} ({ports[0].description})")
                return ports[0].device

        except Exception as e:
            logger.error(f"[Ultrasonic] Error scanning COM ports: {e}")

        return None

    def start(self, loop: Optional[asyncio.AbstractEventLoop] = None):
        """Starts the background serial listener thread."""
        if self.running:
            return

        if loop:
            self.loop = loop

        self.running = True
        self.thread = threading.Thread(target=self._serial_worker, name="WildEye-UltrasonicWorker", daemon=True)
        self.thread.start()
        logger.info("[Ultrasonic] Background serial listener thread started.")

    def stop(self):
        """Stops background worker and closes serial port safely."""
        self.running = False
        if self.serial_obj:
            try:
                self.serial_obj.close()
            except Exception:
                pass
            self.serial_obj = None

        if self.thread and self.thread.is_alive():
            self.thread.join(timeout=1.5)

        self.is_connected = False
        self._update_reading(
            valid=False,
            status="SENSOR_DISCONNECTED",
            distance_cm=None,
            proximity="DISCONNECTED"
        )
        logger.info("[Ultrasonic] Service stopped cleanly.")

    def _serial_worker(self):
        """Background thread continuous loop: connect -> read -> parse -> broadcast -> reconnect."""
        while self.running:
            port = self.auto_detect_port()
            if not port:
                self._update_reading(
                    valid=False,
                    status="SENSOR_DISCONNECTED",
                    distance_cm=None,
                    proximity="DISCONNECTED"
                )
                time.sleep(2.0)
                continue

            self.active_port = port
            try:
                logger.info(f"[Ultrasonic] Attempting serial connection to {port} @ {self.baud_rate} baud...")
                self.serial_obj = serial.Serial(
                    port=port,
                    baudrate=self.baud_rate,
                    timeout=1.0,
                    write_timeout=1.0
                )
                self.is_connected = True
                logger.info(f"[Ultrasonic] Connected successfully to {port}.")

                # Initial brief sleep to allow ESP32 boot/settle if DTR toggled
                time.sleep(1.0)
                self.serial_obj.reset_input_buffer()

                while self.running and self.serial_obj and self.serial_obj.is_open:
                    try:
                        line = self.serial_obj.readline()
                        if line:
                            decoded = line.decode("utf-8", errors="replace").strip()
                            if decoded:
                                self._process_serial_line(decoded)
                        else:
                            # Read timeout; check for stale reading
                            self._check_stale()
                    except serial.SerialException as se:
                        logger.warning(f"[Ultrasonic] Serial communication error on {port}: {se}")
                        break
                    except Exception as e:
                        logger.debug(f"[Ultrasonic] Read line parsing exception: {e}")

            except serial.SerialException as e:
                # Common when port is locked by another app (e.g. Arduino IDE) or device unplugged
                err_msg = str(e)
                if "PermissionError" in err_msg or "Access is denied" in err_msg:
                    status_text = "PORT_BUSY"
                    logger.warning(f"[Ultrasonic] Port {port} is currently locked or access denied. Ensure Serial Monitor is closed. Retrying...")
                else:
                    status_text = "SENSOR_DISCONNECTED"
                    logger.info(f"[Ultrasonic] Cannot open {port} ({e}). Retrying in 2s...")

                self.is_connected = False
                self._update_reading(
                    valid=False,
                    status=status_text,
                    distance_cm=None,
                    proximity="DISCONNECTED"
                )
                time.sleep(2.0)
            except Exception as e:
                logger.error(f"[Ultrasonic] Unexpected error connecting to {port}: {e}")
                self.is_connected = False
                time.sleep(2.0)
            finally:
                if self.serial_obj:
                    try:
                        self.serial_obj.close()
                    except Exception:
                        pass
                    self.serial_obj = None
                self.is_connected = False

    def _process_serial_line(self, line: str):
        """
        Parses raw serial string from ESP32:
          - "Object Distance: 20.45 cm"
          - "No object detected"
          - JSON: {"sensor": "HC-SR04", "distance_cm": 20.45, "valid": true}
        """
        raw = line.strip()
        if not raw:
            return

        now = time.time()
        self.last_packet_time = now

        # Case 1: JSON payload
        if raw.startswith("{") and raw.endswith("}"):
            try:
                data = json.loads(raw)
                if "distance_cm" in data:
                    val = float(data["distance_cm"])
                    if 2.0 <= val <= 450.0:
                        self._update_reading(valid=True, status="CONNECTED", distance_cm=val)
                        return
                    else:
                        self._update_reading(valid=False, status="NO_ECHO", distance_cm=None, proximity="NO_ECHO")
                        return
            except Exception:
                pass

        # Case 2: "No object detected" / "No echo" / "Out of range"
        lower = raw.lower()
        if "no object" in lower or "no echo" in lower or "out of range" in lower:
            self._update_reading(valid=False, status="NO_ECHO", distance_cm=None, proximity="NO_ECHO")
            return

        # Case 3: "Object Distance: 20.45 cm" regex parsing
        # Matches: "Object Distance: 20.45 cm", "Distance: 19.82 cm", "20.45 cm"
        m = re.search(r'(?:object\s+distance|distance|dist)?\s*[:=]?\s*([0-9]+(?:\.[0-9]+)?)\s*(?:cm)?', raw, re.IGNORECASE)
        if m and ("distance" in lower or "cm" in lower):
            try:
                distance_val = round(float(m.group(1)), 2)
                # Physical validation boundary for HC-SR04 (2cm to 450cm)
                if 2.0 <= distance_val <= 450.0:
                    self._update_reading(valid=True, status="CONNECTED", distance_cm=distance_val)
                    return
                else:
                    self._update_reading(valid=False, status="NO_ECHO", distance_cm=None, proximity="NO_ECHO")
                    return
            except (ValueError, IndexError):
                pass

        # Ignore ESP32 bootloader logs / noise (e.g. "rst:0x1", "configsip: 0")

    def _check_stale(self):
        """Watches for packet silence; sets STALE status if silence exceeds threshold."""
        if not self.is_connected:
            return
        if self.last_packet_time > 0 and (time.time() - self.last_packet_time > self.stale_timeout_sec):
            if self.latest_reading["status"] != "STALE":
                self._update_reading(
                    valid=False,
                    status="STALE",
                    distance_cm=None,
                    proximity="NO_ECHO"
                )

    def _update_reading(self, valid: bool, status: str, distance_cm: Optional[float], proximity: Optional[str] = None):
        """Calculates distance in meters, proximity tier, updates state, and dispatches WebSocket broadcast."""
        distance_m = round(distance_cm / 100.0, 4) if (valid and distance_cm is not None) else None

        if proximity is None:
            if not valid or distance_cm is None:
                proximity = "NO_ECHO"
            elif distance_cm < 30.0:
                proximity = "VERY_CLOSE"
            elif distance_cm <= 100.0:
                proximity = "NEARBY"
            else:
                proximity = "CLEAR"

        payload = {
            "sensor": "HC-SR04",
            "status": status,
            "valid": valid,
            "distance_cm": distance_cm,
            "distance_m": distance_m,
            "timestamp": datetime.utcnow().isoformat(),
            "port": self.active_port,
            "baud_rate": self.baud_rate,
            "proximity": proximity
        }

        self.latest_reading = payload
        self._dispatch_websocket(payload)

    def _dispatch_websocket(self, payload: Dict[str, Any]):
        """Dispatches update to active WebSockets via the event loop."""
        if not self.loop or self.loop.is_closed():
            return

        async def _broadcast_coro():
            # 1. Dedicated /ws/live-mission/sensor subscribers
            dead_ws = []
            for ws in list(self.ws_subscribers):
                try:
                    await ws.send_json(payload)
                except Exception:
                    dead_ws.append(ws)

            for dead in dead_ws:
                self.ws_subscribers.discard(dead)

            # 2. Main /ws/dashboard stream subscribers
            try:
                from app.websocket.manager import ws_manager
                await ws_manager.broadcast("sensor.ultrasonic", payload)
            except Exception as e:
                logger.debug(f"[Ultrasonic] ws_manager broadcast warning: {e}")

        try:
            asyncio.run_coroutine_threadsafe(_broadcast_coro(), self.loop)
        except Exception as e:
            logger.debug(f"[Ultrasonic] run_coroutine_threadsafe warning: {e}")

    # WebSocket connection management for /ws/live-mission/sensor
    async def connect_client(self, websocket: WebSocket):
        await websocket.accept()
        self.ws_subscribers.add(websocket)
        # Immediately deliver current state snapshot
        await websocket.send_json(self.latest_reading)
        logger.info(f"[Ultrasonic] Client connected to /ws/live-mission/sensor. Subscribers: {len(self.ws_subscribers)}")

    def disconnect_client(self, websocket: WebSocket):
        self.ws_subscribers.discard(websocket)
        logger.info(f"[Ultrasonic] Client disconnected from /ws/live-mission/sensor. Subscribers: {len(self.ws_subscribers)}")

    def get_status(self) -> Dict[str, Any]:
        """Returns latest telemetry snapshot for REST queries."""
        self._check_stale()
        return self.latest_reading

    def get_available_ports(self) -> List[Dict[str, str]]:
        """Enumerates all host serial COM ports."""
        if not SERIAL_AVAILABLE:
            return []
        out = []
        try:
            for p in serial.tools.list_ports.comports():
                out.append({
                    "port": p.device,
                    "description": p.description or "Unknown Serial Device",
                    "hwid": p.hwid or ""
                })
        except Exception as e:
            logger.error(f"[Ultrasonic] Error listing ports: {e}")
        return out


ultrasonic_service = UltrasonicService()

