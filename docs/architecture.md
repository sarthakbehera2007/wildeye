# WildEye Architecture Documentation

WildEye is an intelligent wildlife monitoring, anti-poaching, and human-wildlife coexistence command center designed for wildlife sanctuaries and national parks.

## System Diagram

```
+------------------------------------------------------------------------+
|                      WildEye Frontend (React 19 + Vite)                |
|  - Dark Aerospace Command Center UI                                    |
|  - Leaflet Tactical GIS Map (Carto Dark Tiles)                         |
|  - Recharts Wildlife & Incident Analytics                              |
|  - WebSocket Client for Real-Time Sensor Telemetry                     |
+-----------------------------------+------------------------------------+
                                    |
                          HTTP REST | WebSocket (/ws/dashboard)
                                    v
+------------------------------------------------------------------------+
|                      WildEye Backend (FastAPI Python 3.13)             |
|  - Pydantic v2 Schemas & Request Validation                            |
|  - WebSocket Manager & Heartbeat Broadcaster                           |
|  - Business Services (Mission, Detection, Incident, Vet, Analytics)   |
|  - Audit Log Trail & State Machine Transitions                         |
+------------------+----------------------------------+------------------+
                   |                                  |
                   v                                  v
+-------------------------------+  +-------------------------------------+
| SQLite + SQLAlchemy (Async)   |  | Integration Stubs (Stage 1 Ready)   |
|  - Devices & TelemetryRecords |  |  - ESP32-S3 Wildlife Camera Trap    |
|  - WildlifeDetections         |  |  - ESP32 Ground Controller          |
|  - Incidents & Evidence       |  |  - Wildlife AI YOLOv8 Model         |
|  - Missions & MissionEvents   |  |  - ArduPilot SITL / MAVLink Adapter |
|  - VeterinaryCases & Audits   |  +-------------------------------------+
+-------------------------------+
```

## Security & Reliability Principles
1. **No Phantom Integrations:** Subsystems that lack physical hardware honestly display **Not Configured** or **Simulated**.
2. **State Persistence:** All operator reviews, incident acknowledgements, responder assignments, and veterinary progressions persist to the SQLite database.
3. **Audit Trail:** Critical operator actions write an entry into `audit_logs` with timestamps and operator identity.
4. **Resilient Comms:** WebSocket client automatically reconnects with backoff and displays connectivity status in the navbar.
