# WildEye UAV Simulation Subsystem (ArduPilot SITL / MAVLink)

This directory documents the flight simulation architecture for autonomous drone missions and perimeter patrol.

## Architecture & Protocol

### MAVLink 2.0 Integration
- In production, WildEye communicates with autonomous UAV flight controllers (Pixhawk 6X / Cube Orange running ArduCopter firmware) over MAVLink 2.0.
- Telemetry streams on UDP `127.0.0.1:14550` or 433MHz SiK Telemetry Radios.

### Stage 1: Browser & Backend Simulation
- **Current Status:** Stage 1 uses deterministic mathematical state loops managed by `backend/app/services/sitl_interface.py` and `mission_service.py`.
- **Honest Labeling:** All flight telemetry cards, altitudes, headings, and coordinates on the dashboard are prominently stamped with the **SIMULATED** badge.
- **Flight Modes Supported:**
  - `AUTO_PATROL` (Autonomous GPS waypoint navigation along forest reserve buffer)
  - `LOITER` (Hover at current coordinate and altitude when paused)
  - `RTH` (Automated Return-To-Home sequence)

### Stage 2 Roadmap: Physical ArduPilot SITL & Gazebo
- Run ArduPilot SITL locally:
  ```bash
  sim_vehicle.py -v ArduCopter --console --map -L KazirangaBuffer
  ```
- The backend `DemoSITLAdapter` in `backend/app/services/sitl_interface.py` will be replaced with `PyMAVLinkAdapter` connecting to `udp:127.0.0.1:14550`.
