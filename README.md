# WildEye — Intelligent Wildlife Monitoring & Protection System
> WildEye is not just another wildlife-detection drone. It is an AI-assisted wildlife intelligence and response-coordination platform.
> **Detect. Protect. Coexist.**

WildEye is an aerospace command-center and autonomous drone fleet platform designed for national parks, wildlife sanctuaries, and anti-poaching units. It provides real-time wildlife object-detection review, human–wildlife conflict mitigation, autonomous UAV mission teleoperation, interactive risk GIS mapping, multi-agency incident dispatch, and veterinary rescue tracking.

---

## Cinematic 3D Drone & Forest Experience

WildEye features a custom WebGL 3D experience built with **Three.js**:

1. **Realistic 3D Conservation Quadcopter:**
   - Detailed matte carbon fiber composite fuselage, aerodynamic emerald aero canopy shell, and RTK GNSS antenna mast.
   - 4 carbon tubular motor arms with CNC alloy motor bells and spinning propeller assemblies with motion blur disks.
   - Dual landing skids with angled structural struts.
   - Independent 3-axis motorized gimbal with dual optical + FLIR thermal sensor dome and active recording LED.
   - High-visibility aviation LEDs (emerald port, red starboard, white tail strobe) and downward volumetric LiDAR conical scan beam.
   - Physically based aerodynamics: harmonic hover bobbing, aerodynamic banking, and prop thrust response.

2. **Lush Eastern Indian Forest Environment:**
   - **750+ Instanced Trees:** High-density forest canopy rendered at 60 FPS in a single draw call with natural foliage variation (`#0b3526`, `#0e4230`, `#13543e`, `#186349`).
   - **Topographic Terrain:** Rolling hills, ridge lines, and an organic river corridor carving through the clearing.
   - **Atmospheric Morning Mist:** Low-elevation horizontal mist planes with additive blending and ACES Filmic tone mapping.
   - **Wildlife Hotspots & Ground Radar:** Holographic sighting beacons for elephant herds and risk buffer zones with expanding LiDAR pulse rings.

3. **Cinematic Intro Sequence & Parallax Interaction:**
   - **Smooth Intro Sweep:** Camera starts at a high aerial vantage point and sweeps downward over the canopy to frame the drone in a 3/4 hero view.
   - **Cursor Parallax:** Smooth mouse movement controls camera orbit and elevation, with the drone body banking plausibly.
   - **Interactive Orbit Toggle:** Users can pause rotation or freely orbit the scene.

---

## Route Structure

### Public Routes (No Login Required)
- `/` — Public Landing Page (Cinematic 3D Drone & Forest Hero, 3D Tilt Cards, Dashboard Preview, How It Works, Contact Form, Footer)
- `/about` — About WildEye, conservation mission, responsible AI
- `/technology` — 4-layer technology architecture with implementation status badges
- `/contact` — Full contact inquiry submission page
- `/login` — Two-column authentication portal with email/password and 1-click Demo Account launch
- `/register` — Account registration with client & server validation
- `/privacy` — Project privacy policy
- `/terms` — Terms of use & simulation disclosure

### Authenticated Application Routes (`ProtectedRoute` Guarded)
- `/app` — Overview Command Center (Mission HUD, Gimbal Camera, Fleet Cards, Sightings Table, GIS Map, Incident Board, Vet Timeline)
- `/app/live-mission` — Flight cockpit with flight horizon, telemetry gauges, waypoints checklist, and live optical stream
- `/app/fleet` — 3D UAV Telemetry & Attitude Inspector, battery cycles, RF signal links, and maintenance status
- `/app/detections` — AI detection studio with species filtering, confidence scores, evidence zoom modal, and review actions
- `/app/risk-map` — Fullscreen Leaflet GIS map with reserve boundaries, conflict zones, and quick sector fly-to buttons
- `/app/incidents` — Triage board with severity filters, responder dispatch, escalation, and incident reporting form
- `/app/anti-poaching` — Acoustic gunshot sensor triggers and FLIR thermal human intrusion alerts with strike team dispatch
- `/app/veterinary` — 8-stage veterinary emergency rescue workflow for injured wildlife
- `/app/analytics` — Recharts charts for sightings volume, species distribution, verification rates, and UAV availability
- `/app/history` — Historical sortie archives and system audit logs
- `/app/settings` — Authenticated operator profile, preferences, simulation speed, API endpoints, and baseline reset

---

## Environment Variables (.env) & Comment Sections

Both backend and frontend contain dedicated, commented `.env` and `.env.example` files:

### Backend `.env` (`D:\WILDEYE\backend\.env`)
```bash
# Server Network Settings
HOST="0.0.0.0"
PORT=8000

# SQLite Async Database Connection
DATABASE_URL="sqlite+aiosqlite:///./wildeye.db"
SYNC_DATABASE_URL="sqlite:///./wildeye.db"

# JWT Security & Token Expiration
SECRET_KEY="wildeye-secure-jwt-secret-key-stage2-2026-prod"
ALGORITHM="HS256"
ACCESS_TOKEN_EXPIRE_MINUTES=10080

# CORS Allowed Origins
CORS_ORIGINS=["http://localhost:5173","http://127.0.0.1:5173","http://localhost:3000","http://127.0.0.1:3000","http://localhost:8000","http://127.0.0.1:8000"]

# Demo Simulation Mode
DEMO_MODE=true
```

### Frontend `.env` (`D:\WILDEYE\frontend\.env`)
```bash
# FastAPI REST API Endpoint
VITE_API_BASE_URL=http://localhost:8000/api/v1

# Real-time WebSocket Telemetry Stream
VITE_WS_URL=ws://localhost:8000/ws/dashboard

# App title
VITE_APP_TITLE=WildEye Intelligent Wildlife Monitoring
```

---

## Pre-Seeded Demo Accounts

| Role | Email | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Operator** | `ranger@wildeye.org` | `WildEye2026!` | Full telemetry, mission controls, detection reviews, incident dispatch |
| **Administrator** | `admin@wildeye.org` | `WildEye2026!` | Full administrative access, audit logs, configuration |
| **Viewer** | `observer@wildeye.org` | `WildEye2026!` | Read-only observation of telemetry, detections, and risk maps |

---

## How to Run the Project

### 1. Start the FastAPI Backend
Open a terminal in `D:\WILDEYE\backend`:
```powershell
cd D:\WILDEYE\backend
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
- REST API Root: `http://localhost:8000/api/v1`
- Swagger Interactive Docs: `http://localhost:8000/docs`
- WebSocket Telemetry: `ws://localhost:8000/ws/dashboard`

### 2. Run Backend Tests
In `D:\WILDEYE\backend`:
```powershell
python -m pytest
```
All 10 unit and integration tests pass cleanly.

### 3. Start the Frontend Application
Open a terminal in `D:\WILDEYE\frontend`:
```powershell
cd D:\WILDEYE\frontend
npm install
npm run dev
```
The website opens at `http://localhost:5173`.
- Visit `http://localhost:5173` to experience the 3D Drone & Forest Hero.
- Click **"View Demo"** or **"Sign In"** to authenticate and access `/app`.

### 4. Build for Production
In `D:\WILDEYE\frontend`:
```powershell
npm run build
```
Executes `tsc -b && vite build` and outputs the optimized production build to `dist/`.
