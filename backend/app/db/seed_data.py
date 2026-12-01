import json
from datetime import datetime, timedelta
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.entities import (
    Device,
    TelemetryRecord,
    WildlifeDetection,
    Incident,
    IncidentEvidence,
    Mission,
    MissionEvent,
    VeterinaryCase,
    AuditLog,
    User,
    ContactSubmission
)
from app.core.security import hash_password

async def seed_database(db: AsyncSession):
    # 1. Seed Devices (Drones)
    demo_drones = [
        {
            "identifier": "DRONE-01",
            "name": "WildEye Raptor Alpha",
            "type": "drone",
            "role": "Surveillance",
            "status": "active",
            "battery_pct": 88.0,
            "signal_pct": 94.0,
            "altitude_m": 45.0,
            "speed_mps": 12.4,
            "heading_deg": 42.0,
            "lat": 26.5775,
            "lon": 93.1711,
            "connection_mode": "MAVLink / RF 433MHz (Simulated)",
            "is_simulated": True
        },
        {
            "identifier": "DRONE-02",
            "name": "WildEye Osprey Bravo",
            "type": "drone",
            "role": "Patrol",
            "status": "active",
            "battery_pct": 74.0,
            "signal_pct": 91.0,
            "altitude_m": 60.0,
            "speed_mps": 9.8,
            "heading_deg": 185.0,
            "lat": 26.5892,
            "lon": 93.1550,
            "connection_mode": "MAVLink / RF 433MHz (Simulated)",
            "is_simulated": True
        },
        {
            "identifier": "DRONE-03",
            "name": "WildEye Kestrel Gamma",
            "type": "drone",
            "role": "Mapping",
            "status": "standby",
            "battery_pct": 95.0,
            "signal_pct": 98.0,
            "altitude_m": 0.0,
            "speed_mps": 0.0,
            "heading_deg": 0.0,
            "lat": 26.5700,
            "lon": 93.1620,
            "connection_mode": "WiFi 5.8GHz Base Station (Simulated)",
            "is_simulated": True
        },
        {
            "identifier": "DRONE-04",
            "name": "WildEye NightHawk Delta",
            "type": "drone",
            "role": "Thermal Scan",
            "status": "active",
            "battery_pct": 62.0,
            "signal_pct": 89.0,
            "altitude_m": 75.0,
            "speed_mps": 14.1,
            "heading_deg": 270.0,
            "lat": 26.5950,
            "lon": 93.1810,
            "connection_mode": "Cellular 4G LTE Encrypted (Simulated)",
            "is_simulated": True
        }
    ]

    drone_map = {}
    for d_data in demo_drones:
        stmt = select(Device).where(Device.identifier == d_data["identifier"])
        res = await db.execute(stmt)
        existing = res.scalars().first()
        if not existing:
            dev = Device(**d_data)
            db.add(dev)
            await db.flush()
            drone_map[dev.identifier] = dev
        else:
            drone_map[existing.identifier] = existing

    # 2. Seed Wildlife Detections
    sample_detections = [
        {
            "detection_code": "DET-2026-001",
            "species": "Asian Elephant (Elephas maximus)",
            "confidence": 0.94,
            "risk_category": "Medium",
            "review_status": "Confirmed",
            "evidence_image_url": "https://images.unsplash.com/photo-1557050543-4d5f4e07ef46?auto=format&fit=crop&w=600&q=80",
            "source_camera_id": "DRONE-01-OPTICAL",
            "lat": 26.5810,
            "lon": 93.1740,
            "location_source": "Drone Optical GPS Extrapolation",
            "notes": "Adult bull moving eastward along southern wetland edge toward agricultural buffer.",
            "count": 1,
            "is_simulated": True,
            "reviewed_by": "Capt. Sarah Vance",
            "reviewed_at": datetime.utcnow() - timedelta(minutes=40)
        },
        {
            "detection_code": "DET-2026-002",
            "species": "Bengal Tiger (Panthera tigris)",
            "confidence": 0.89,
            "risk_category": "High",
            "review_status": "Pending",
            "evidence_image_url": "https://images.unsplash.com/photo-1561731216-c3a4d99437d5?auto=format&fit=crop&w=600&q=80",
            "source_camera_id": "DRONE-02-OPTICAL",
            "lat": 26.5910,
            "lon": 93.1630,
            "location_source": "Drone Optical GPS Extrapolation",
            "notes": "Solitary adult stalking in tall elephant grass. Proximity to cattle grazing track flagged.",
            "count": 1,
            "is_simulated": True
        },
        {
            "detection_code": "DET-2026-003",
            "species": "Greater One-Horned Rhinoceros (Rhinoceros unicornis)",
            "confidence": 0.96,
            "risk_category": "Low",
            "review_status": "Confirmed",
            "evidence_image_url": "https://images.unsplash.com/photo-1575550959106-5a7defe28b56?auto=format&fit=crop&w=600&q=80",
            "source_camera_id": "CAM-S3-01",
            "lat": 26.5740,
            "lon": 93.1820,
            "location_source": "Fixed Solar Camera Trap EXIF",
            "notes": "Mother and calf grazing calmly inside core sanctuary zone.",
            "count": 2,
            "is_simulated": True,
            "reviewed_by": "Ranger Unit Beta",
            "reviewed_at": datetime.utcnow() - timedelta(hours=2)
        },
        {
            "detection_code": "DET-2026-004",
            "species": "Indian Leopard (Panthera pardus)",
            "confidence": 0.78,
            "risk_category": "Medium",
            "review_status": "Flagged",
            "evidence_image_url": "https://images.unsplash.com/photo-1456926631375-92c8ce872def?auto=format&fit=crop&w=600&q=80",
            "source_camera_id": "DRONE-04-THERMAL",
            "lat": 26.5840,
            "lon": 93.1500,
            "location_source": "Thermal FLIR Drone Extrapolation",
            "notes": "Thermal signature detected near tea garden boundary wall. Low visibility foliage.",
            "count": 1,
            "is_simulated": True
        },
        {
            "detection_code": "DET-2026-005",
            "species": "Wild Water Buffalo (Bubalus arnee)",
            "confidence": 0.91,
            "risk_category": "Low",
            "review_status": "Confirmed",
            "evidence_image_url": "https://images.unsplash.com/photo-1546182990-dffeafbe841d?auto=format&fit=crop&w=600&q=80",
            "source_camera_id": "DRONE-01-OPTICAL",
            "lat": 26.5680,
            "lon": 93.1790,
            "location_source": "Drone Optical GPS Extrapolation",
            "notes": "Small group wallowing in Brahmaputra overflow pool.",
            "count": 4,
            "is_simulated": True
        }
    ]

    for det_data in sample_detections:
        stmt = select(WildlifeDetection).where(WildlifeDetection.detection_code == det_data["detection_code"])
        res = await db.execute(stmt)
        if not res.scalars().first():
            db.add(WildlifeDetection(**det_data))

    # 3. Seed Incidents
    sample_incidents = [
        {
            "incident_code": "INC-2026-101",
            "title": "Elephant Herd Approaching Village Agricultural Corridor",
            "description": "Family herd of 6 elephants including two calves moving north-east towards paddy harvest fields of Borjuri Village. Immediate non-lethal acoustic siren deterrent advised.",
            "severity": "High",
            "status": "Acknowledged",
            "category": "Human-Wildlife Conflict",
            "location_lat": 26.5850,
            "location_lon": 93.1880,
            "location_name": "Eastern Agricultural Buffer (Borjuri Sector)",
            "source_device_id": "DRONE-01",
            "assigned_responder": "Ranger Unit Gamma (Field Response)",
            "responder_contact": "+91 98765-43211",
            "is_simulated": True
        },
        {
            "incident_code": "INC-2026-102",
            "title": "Acoustic Intrusion Anomaly & Perimeter Breach in Core Sector 4",
            "description": "Acoustic sensor grid picked up suspicious vehicle sound followed by fence-cut sensor trigger along Highway 715 boundary.",
            "severity": "Critical",
            "status": "Assigned",
            "category": "Poaching Suspect",
            "location_lat": 26.5980,
            "location_lon": 93.1600,
            "location_name": "Sector 4 Western Perimeter Fence Line",
            "source_device_id": "DRONE-04",
            "assigned_responder": "Anti-Poaching Strike Force Alpha",
            "responder_contact": "+91 98765-99901",
            "is_simulated": True
        },
        {
            "incident_code": "INC-2026-103",
            "title": "Sub-Adult Elephant Calf with Snare Entanglement",
            "description": "Visual confirmation from Drone-01 of wire wire snare entangled tightly around right foreleg of an elephant calf. Animal exhibiting noticeable limp.",
            "severity": "High",
            "status": "Investigating",
            "category": "Injured Wildlife",
            "location_lat": 26.5720,
            "location_lon": 93.1910,
            "location_name": "Diphlu River Wetland Basin",
            "source_device_id": "DRONE-01",
            "assigned_responder": "Dr. P. Sharma (Mobile Wildlife Vet Unit)",
            "responder_contact": "+91 98765-11002",
            "is_simulated": True
        }
    ]

    for inc_data in sample_incidents:
        stmt = select(Incident).where(Incident.incident_code == inc_data["incident_code"])
        res = await db.execute(stmt)
        inc = res.scalars().first()
        if not inc:
            inc = Incident(**inc_data)
            db.add(inc)
            await db.flush()
            # Add evidence
            ev = IncidentEvidence(
                incident_id=inc.id,
                media_type="image",
                url="https://images.unsplash.com/photo-1557050543-4d5f4e07ef46?auto=format&fit=crop&w=600&q=80",
                caption=f"Evidence frame from {inc.source_device_id} (Simulated)"
            )
            db.add(ev)

    # 4. Seed Active Mission
    drone1 = drone_map.get("DRONE-01")
    if drone1:
        stmt = select(Mission).where(Mission.mission_code == "MSN-ALPHA-01")
        res = await db.execute(stmt)
        if not res.scalars().first():
            waypoints = [
                {"lat": 26.5775, "lon": 93.1711, "alt": 45, "name": "Base Helipad (Start)"},
                {"lat": 26.5810, "lon": 93.1740, "alt": 50, "name": "WP-1 Wetland Edge"},
                {"lat": 26.5850, "lon": 93.1880, "alt": 55, "name": "WP-2 Buffer Zone Boundary"},
                {"lat": 26.5920, "lon": 93.1890, "alt": 45, "name": "WP-3 Highway Corridor"},
                {"lat": 26.5775, "lon": 93.1711, "alt": 45, "name": "WP-4 Return Waypoint"}
            ]
            flight_history = [
                {"lat": 26.5775, "lon": 93.1711, "time": "18:30"},
                {"lat": 26.5790, "lon": 93.1725, "time": "18:35"},
                {"lat": 26.5810, "lon": 93.1740, "time": "18:40"},
                {"lat": 26.5830, "lon": 93.1800, "time": "18:45"},
                {"lat": 26.5850, "lon": 93.1880, "time": "18:50"}
            ]
            mission = Mission(
                mission_code="MSN-ALPHA-01",
                title="Buffer Zone Aerial Surveillance & Perimeter Patrol",
                objective="Autonomous sweep along boundary sectors 3 and 4 to prevent wildlife crop raiding and detect unauthorized trespass.",
                drone_id=drone1.id,
                status="Active",
                progress_pct=42.0,
                start_lat=26.5775,
                start_lon=93.1711,
                target_lat=26.5920,
                target_lon=93.1890,
                current_lat=26.5850,
                current_lon=93.1880,
                current_alt_m=45.0,
                current_heading=42.0,
                current_speed_mps=12.4,
                waypoints_json=json.dumps(waypoints),
                flight_path_history_json=json.dumps(flight_history),
                started_at=datetime.utcnow() - timedelta(minutes=25),
                is_simulated=True
            )
            db.add(mission)
            await db.flush()

            # Add mission event
            ev1 = MissionEvent(
                mission_id=mission.id,
                event_type="TAKEOFF",
                description="Drone Raptor Alpha took off from Sector 4 Base Post (Simulated)"
            )
            ev2 = MissionEvent(
                mission_id=mission.id,
                event_type="DETECTION_TRIGGERED",
                description="Wildlife AI trigger: Asian Elephant spotted near WP-1"
            )
            db.add_all([ev1, ev2])

    # 5. Seed Veterinary Case
    stmt = select(VeterinaryCase).where(VeterinaryCase.case_code == "VET-2026-088")
    res = await db.execute(stmt)
    if not res.scalars().first():
        vet_case = VeterinaryCase(
            case_code="VET-2026-088",
            animal_species="Asian Elephant (Calf)",
            estimated_age="approx 2 years",
            condition_summary="Wire snare entanglement around lower right foreleg. Calf is limping but actively supported by maternal herd. Requires tranquilizer dart authorization by Chief Wildlife Warden before veterinary dispatch.",
            triage_level="Urgent",
            stage="Approval Pending",
            assigned_team="Rapid Response Mobile Vet Unit #2",
            authorization_officer="Dr. P. Sharma (Chief Wildlife Veterinarian)",
            outcome_notes="Ground tracker team monitoring position while awaiting authorization.",
            is_simulated=True
        )
        db.add(vet_case)

    # 6. Seed Initial Users
    demo_users = [
        {
            "full_name": "Capt. Sarah Vance",
            "email": "ranger@wildeye.org",
            "password": "WildEye2026!",
            "role": "Operator"
        },
        {
            "full_name": "Dr. Elena Rostova",
            "email": "admin@wildeye.org",
            "password": "AdminWildEye2026!",
            "role": "Administrator"
        },
        {
            "full_name": "Liam Chen",
            "email": "observer@wildeye.org",
            "password": "Observer2026!",
            "role": "Viewer"
        }
    ]

    for u_data in demo_users:
        stmt = select(User).where(User.email == u_data["email"])
        res = await db.execute(stmt)
        if not res.scalars().first():
            user = User(
                full_name=u_data["full_name"],
                email=u_data["email"],
                password_hash=hash_password(u_data["password"]),
                role=u_data["role"],
                is_active=True,
                created_at=datetime.utcnow(),
                last_login=datetime.utcnow() - timedelta(hours=2)
            )
            db.add(user)

    # 7. Seed Initial Contact Inquiries
    stmt = select(ContactSubmission).where(ContactSubmission.email == "research@wwf-india.example")
    res = await db.execute(stmt)
    if not res.scalars().first():
        contact = ContactSubmission(
            name="Dr. Anil Deshmukh",
            email="research@wwf-india.example",
            organization="Global Wildlife Research Institute",
            inquiry_type="Research Collaboration",
            message="Interested in testing WildEye's automated elephant corridor thermal alerts in the Western Ghats buffer zone.",
            consent=True,
            status="New",
            created_at=datetime.utcnow() - timedelta(days=1)
        )
        db.add(contact)

    # 8. Seed Initial Audit Log
    stmt = select(AuditLog).where(AuditLog.action == "SYSTEM_INIT")
    res = await db.execute(stmt)
    if not res.scalars().first():
        init_audit = AuditLog(
            entity_type="System",
            entity_id="WILDEYE-CORE",
            action="SYSTEM_INIT",
            operator="System Bootstrap",
            details_json=json.dumps({"version": "2.0.0-stage2", "mode": "Demo/Simulated"})
        )
        db.add(init_audit)

    await db.commit()
