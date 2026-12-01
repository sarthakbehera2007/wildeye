# WildEye Hardware Integration Layer

This directory contains the firmware architecture and hardware adapters for edge sensing and telemetry.

## Hardware Components

### 1. ESP32-S3-CAM (`hardware/esp32_camera/`)
- **Chipset:** ESP32-S3 Dual-Core Xtensa LX7 @ 240MHz with 8MB PSRAM
- **Camera Sensor:** OV2640 / OV5640 5MP Image Sensor with nocturnal IR-cut filter
- **Role:** Autonomous camera trap and solar-powered edge surveillance unit
- **Telemetry Protocols:**
  - HTTP MJPEG local preview stream (`/stream`)
  - Snapshot acquisition endpoint (`/capture`)
  - MQTT status heartbeat publishing to WildEye backend broker
- **Stage 1 Status:** Firmware stub and REST interface prepared. The dashboard uses simulated optical feeds in Stage 1 demo mode until physical deployment in Stage 2.

### 2. ESP32 Ground Controller (`hardware/esp32_controller/`)
- **Chipset:** ESP32-WROOM-32 with OLED Display & Dual Analog Joysticks
- **Role:** Handheld ruggedized field controller for forest rangers
- **Wireless Comms:** ESP-NOW peer-to-peer / LoRa 868MHz telemetry packet transceiver
- **Stage 1 Status:** Firmware skeleton prepared. Handheld commands map into the backend `/api/v1/missions/{id}/control` REST & WebSocket endpoint.
