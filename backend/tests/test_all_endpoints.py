import pytest
from httpx import AsyncClient, ASGITransport
from app.main import app

@pytest.mark.asyncio
async def test_health_endpoint():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.get("/api/v1/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "operational"
        assert data["demo_mode"] is True
        assert data["database_connected"] is True

@pytest.mark.asyncio
async def test_integrations_endpoint():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.get("/api/v1/integrations")
        assert response.status_code == 200
        data = response.json()
        assert len(data) >= 4
        ids = [item["id"] for item in data]
        assert "esp32-s3-cam" in ids
        assert "esp32-controller" in ids
        assert "wildlife-ai" in ids
        assert "ardupilot-sitl" in ids

@pytest.mark.asyncio
async def test_devices_and_drones():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.get("/api/v1/devices")
        assert response.status_code == 200
        devices = response.json()
        assert len(devices) >= 4
        identifiers = [d["identifier"] for d in devices]
        assert "DRONE-01" in identifiers
        assert "DRONE-02" in identifiers
        assert "DRONE-03" in identifiers
        assert "DRONE-04" in identifiers

@pytest.mark.asyncio
async def test_detections_review_workflow():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        # Get detections
        list_res = await ac.get("/api/v1/detections")
        assert list_res.status_code == 200
        detections = list_res.json()
        assert len(detections) > 0
        target_det = detections[0]
        det_id = target_det["id"]

        # Confirm review
        review_res = await ac.patch(
            f"/api/v1/detections/{det_id}/review",
            json={"action": "confirm", "notes": "Verified by field observer", "operator": "Capt. Sarah"}
        )
        assert review_res.status_code == 200
        updated = review_res.json()
        assert updated["review_status"] == "Confirmed"
        assert updated["reviewed_by"] == "Capt. Sarah"

        # Reject review
        reject_res = await ac.patch(
            f"/api/v1/detections/{det_id}/review",
            json={"action": "reject", "notes": "Shadow artifact, not an animal", "operator": "Capt. Sarah"}
        )
        assert reject_res.status_code == 200
        assert reject_res.json()["review_status"] == "Rejected"

@pytest.mark.asyncio
async def test_incidents_lifecycle():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        # 1. Create incident
        new_inc = {
            "title": "Rhino Calf Straying Near Railway Track",
            "description": "Rhino calf detected within 50m of railway km-marker 24.",
            "severity": "High",
            "category": "Human-Wildlife Conflict",
            "location_lat": 26.582,
            "location_lon": 93.175,
            "location_name": "Northern Railway Track Corridor",
            "source_device_id": "DRONE-01"
        }
        res = await ac.post("/api/v1/incidents", json=new_inc)
        assert res.status_code == 201
        created = res.json()
        inc_id = created["id"]
        assert created["status"] == "New"

        # 2. Acknowledge
        ack_res = await ac.post(f"/api/v1/incidents/{inc_id}/acknowledge")
        assert ack_res.status_code == 200
        assert ack_res.json()["status"] == "Acknowledged"

        # 3. Assign
        assign_res = await ac.post(
            f"/api/v1/incidents/{inc_id}/assign",
            json={"responder": "Sector 3 Quick Reaction Team", "contact": "+91 99988-77766"}
        )
        assert assign_res.status_code == 200
        assert assign_res.json()["status"] == "Assigned"
        assert assign_res.json()["assigned_responder"] == "Sector 3 Quick Reaction Team"

        # 4. Escalate
        esc_res = await ac.post(
            f"/api/v1/incidents/{inc_id}/escalate",
            json={"reason": "Train scheduled in 15 minutes, urgent herding needed"}
        )
        assert esc_res.status_code == 200
        assert esc_res.json()["status"] == "Escalated"
        assert esc_res.json()["severity"] == "Critical"

        # 5. Resolve
        res_res = await ac.post(
            f"/api/v1/incidents/{inc_id}/resolve",
            json={"notes": "Animal gently steered back into safe wetland zone. Track cleared."}
        )
        assert res_res.status_code == 200
        assert res_res.json()["status"] == "Resolved"

@pytest.mark.asyncio
async def test_missions_lifecycle():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        list_res = await ac.get("/api/v1/missions")
        assert list_res.status_code == 200
        missions = list_res.json()
        assert len(missions) > 0
        msn_id = missions[0]["id"]

        # Pause
        pause_res = await ac.post(f"/api/v1/missions/{msn_id}/pause")
        assert pause_res.status_code == 200
        assert pause_res.json()["status"] == "Paused"

        # Resume
        resume_res = await ac.post(f"/api/v1/missions/{msn_id}/resume")
        assert resume_res.status_code == 200
        assert resume_res.json()["status"] == "Active"

        # Virtual control nudge
        initial_alt = missions[0]["current_alt_m"]
        ctrl_res = await ac.post(
            f"/api/v1/missions/{msn_id}/control",
            json={"direction": "forward", "altitude_delta": 5.0, "heading_delta": 10.0}
        )
        assert ctrl_res.status_code == 200
        assert ctrl_res.json()["current_alt_m"] >= initial_alt

@pytest.mark.asyncio
async def test_veterinary_case_progression():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        list_res = await ac.get("/api/v1/veterinary/cases")
        assert list_res.status_code == 200
        cases = list_res.json()
        assert len(cases) > 0
        case_id = cases[0]["id"]

        # Advance stage to "Authorized Approval"
        up_res = await ac.patch(
            f"/api/v1/veterinary/cases/{case_id}",
            json={"stage": "Authorized Approval", "authorization_officer": "Dr. Sharma"}
        )
        assert up_res.status_code == 200
        assert up_res.json()["stage"] == "Authorized Approval"

        # Advance stage to "Team Dispatched"
        disp_res = await ac.patch(
            f"/api/v1/veterinary/cases/{case_id}",
            json={"stage": "Team Dispatched", "assigned_team": "Mobile Vet Unit Bravo"}
        )
        assert disp_res.status_code == 200
        assert disp_res.json()["stage"] == "Team Dispatched"
