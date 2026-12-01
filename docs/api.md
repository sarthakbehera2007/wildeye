# WildEye REST & WebSocket API Reference

The WildEye API runs on `http://localhost:8000/api/v1` with interactive OpenAPI documentation available at `http://localhost:8000/docs`.

## Endpoints

### 1. System Health & Integrations
- `GET /api/v1/health` — System status, database health, uptime, active WebSocket client count.
- `GET /api/v1/integrations` — Hardware and AI subsystem statuses (ESP32-S3-CAM, Controller, Wildlife AI, ArduPilot SITL).

### 2. Fleet & Telemetry
- `GET /api/v1/devices` — List all registered devices (UAVs and fixed cameras).
- `GET /api/v1/devices/{device_id}` — Get single device profile with current battery, speed, and GPS coordinates.
- `GET /api/v1/devices/{device_id}/telemetry` — Historical telemetry records for flight trajectory replay.

### 3. Wildlife Detections
- `GET /api/v1/detections?status={Pending|Confirmed|Rejected|Flagged}&species={term}` — Filter detections list.
- `GET /api/v1/detections/{detection_id}` — Single detection details with evidence snapshot.
- `PATCH /api/v1/detections/{detection_id}/review` — Review action (`confirm`, `reject`, `flag`) with notes and reviewer identity.

### 4. Incidents & Alerts
- `GET /api/v1/incidents?severity={Critical|High|Medium|Low}&status={status}` — Active incidents.
- `POST /api/v1/incidents` — Dispatch and log new wildlife/poaching incident.
- `GET /api/v1/incidents/{incident_id}` — Incident details with evidence frames.
- `POST /api/v1/incidents/{incident_id}/acknowledge` — Acknowledge alert.
- `POST /api/v1/incidents/{incident_id}/assign` — Assign response team (`responder`, `contact`).
- `POST /api/v1/incidents/{incident_id}/escalate` — Escalate incident to Critical priority with reason.
- `POST /api/v1/incidents/{incident_id}/resolve` — Resolve incident with field notes.
- `POST /api/v1/incidents/{incident_id}/false-positive` — Flag as false alarm.

### 5. Autonomous Missions
- `GET /api/v1/missions` — Active and planned autonomous sorties.
- `GET /api/v1/missions/{mission_id}` — Single mission details with waypoints and event history.
- `POST /api/v1/missions/{mission_id}/start` — Takeoff and start route.
- `POST /api/v1/missions/{mission_id}/pause` — Loiter hover pause.
- `POST /api/v1/missions/{mission_id}/resume` — Resume autonomous waypoint sweep.
- `POST /api/v1/missions/{mission_id}/return-home` — Initiate Return-To-Home sequence.
- `POST /api/v1/missions/{mission_id}/control` — Simulated teleoperation nudge (XY, Altitude delta, Heading delta).

### 6. Veterinary Coordination
- `GET /api/v1/veterinary/cases` — Active veterinary emergency cases.
- `POST /api/v1/veterinary/cases` — Open new veterinary rescue case.
- `PATCH /api/v1/veterinary/cases/{case_id}` — Advance 8-step workflow, assign team, or record outcome.

### 7. Analytics & Demo
- `GET /api/v1/analytics/overview` — Aggregated counts, species breakdown, resolution times, and drone availability.
- `POST /api/v1/demo/reset` — Reset all database tables and seed records back to clean initial baseline.

## WebSocket Stream
- `WS /ws/dashboard` — Bi-directional JSON stream for live events:
  - `mission.updated`
  - `detection.reviewed`
  - `incident.created`
  - `incident.updated`
  - `veterinary.case.updated`
  - `demo.reset`
