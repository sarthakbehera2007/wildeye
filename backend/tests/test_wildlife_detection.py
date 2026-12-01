import pytest
from httpx import AsyncClient, ASGITransport
from app.main import app

@pytest.mark.asyncio
async def test_wildlife_model_status():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        resp = await client.get("/api/v1/wildlife/model-status")
        assert resp.status_code == 200
        data = resp.json()
        assert data["model_loaded"] is True
        classes_lower = [c.lower() for c in data["supported_classes"]]
        assert "elephant" in classes_lower
        assert "human" in classes_lower

@pytest.mark.asyncio
async def test_wildlife_detect_elephant_fixture():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        with open("backend/tests/fixtures/elephant.jpg", "rb") as f:
            files = {"file": ("elephant.jpg", f.read(), "image/jpeg")}
            resp = await client.post("/api/v1/wildlife/detect", files=files, data={"confidence": 0.25})
            assert resp.status_code == 200
            data = resp.json()
            assert data["success"] is True
            assert len(data["detections"]) >= 1
            species_found = [d.get("class_name", d.get("species", "")).lower() for d in data["detections"]]
            assert "elephant" in species_found

@pytest.mark.asyncio
async def test_wildlife_detect_lion_fixture_custom_weights():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        # Ensure custom mode is active
        await client.post("/api/v1/wildlife/switch-model-mode", json={"mode": "custom"})
        with open("backend/tests/fixtures/lion.jpg", "rb") as f:
            files = {"file": ("lion.jpg", f.read(), "image/jpeg")}
            resp = await client.post("/api/v1/wildlife/detect", files=files, data={"confidence": 0.25})
            assert resp.status_code == 200
            data = resp.json()
            assert data["success"] is True
            assert len(data["detections"]) >= 1
            species_found = [d.get("class_name", d.get("species", "")).lower() for d in data["detections"]]
            assert "lion" in species_found

@pytest.mark.asyncio
async def test_wildlife_detect_tiger_fixture_custom_weights():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        # Ensure custom mode is active
        await client.post("/api/v1/wildlife/switch-model-mode", json={"mode": "custom"})
        with open("backend/tests/fixtures/tiger.jpg", "rb") as f:
            files = {"file": ("tiger.jpg", f.read(), "image/jpeg")}
            resp = await client.post("/api/v1/wildlife/detect", files=files, data={"confidence": 0.25})
            assert resp.status_code == 200
            data = resp.json()
            assert data["success"] is True
            assert len(data["detections"]) >= 1
            species_found = [d.get("class_name", d.get("species", "")).lower() for d in data["detections"]]
            assert "tiger" in species_found

@pytest.mark.asyncio
async def test_human_detection():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        with open("backend/tests/fixtures/human.jpg", "rb") as f:
            files = {"file": ("human.jpg", f.read(), "image/jpeg")}
            resp = await client.post("/api/v1/wildlife/detect", files=files, data={"confidence": 0.25})
            assert resp.status_code == 200
            data = resp.json()
            assert data["success"] is True
            assert len(data["detections"]) >= 1
            species_found = [d.get("class_name", d.get("species", "")).lower() for d in data["detections"]]
            assert "human" in species_found

@pytest.mark.asyncio
async def test_wildlife_detect_multi_animals():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        await client.post("/api/v1/wildlife/switch-model-mode", json={"mode": "custom"})
        with open("backend/tests/fixtures/multi_animals.jpg", "rb") as f:
            files = {"file": ("multi_animals.jpg", f.read(), "image/jpeg")}
            resp = await client.post("/api/v1/wildlife/detect", files=files, data={"confidence": 0.25})
            assert resp.status_code == 200
            data = resp.json()
            assert data["success"] is True
            assert len(data["detections"]) >= 2
            species_found = [d.get("class_name", d.get("species", "")).lower() for d in data["detections"]]
            assert "elephant" in species_found
            assert "tiger" in species_found

@pytest.mark.asyncio
async def test_wildlife_coco_fallback_mode_reporting():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        # Switch to COCO fallback mode
        resp = await client.post("/api/v1/wildlife/switch-model-mode", json={"mode": "coco_fallback"})
        assert resp.status_code == 200
        data = resp.json()
        assert data["custom_weights_loaded"] is False
        supp_lower = [c.lower() for c in data["supported_classes"]]
        unav_lower = [c.lower() for c in data["unavailable_classes"]]
        assert "elephant" in supp_lower
        assert "human" in supp_lower
        assert "lion" in unav_lower
        assert "tiger" in unav_lower

        # Restore custom weights mode
        restore = await client.post("/api/v1/wildlife/switch-model-mode", json={"mode": "custom"})
        assert restore.status_code == 200
        assert restore.json()["custom_weights_loaded"] is True

@pytest.mark.asyncio
async def test_wildlife_detection_events_and_verification():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        # Create event
        event_payload = {
            "species": "Asian Elephant",
            "confidence": 0.94,
            "camera_source": "Gimbal 4K Optical",
            "notes": "Spotted near perimeter fence"
        }
        create_resp = await client.post("/api/v1/wildlife/detection-events", json=event_payload)
        assert create_resp.status_code == 200
        event_data = create_resp.json()
        assert event_data["species"] == "Asian Elephant"
        assert event_data["review_status"] == "AI Observation"
        event_id = event_data["id"]

        # Verify event as operator
        verify_resp = await client.patch(
            f"/api/v1/wildlife/detection-events/{event_id}/verify",
            json={"status": "Verified by Operator", "operator": "Ranger Davis", "notes": "Confirmed visual sighting"}
        )
        assert verify_resp.status_code == 200
        verified_data = verify_resp.json()
        assert verified_data["review_status"] == "Verified by Operator"
        assert verified_data["reviewed_by"] == "Ranger Davis"

        # Check history
        hist_resp = await client.get("/api/v1/wildlife/detection-history?limit=10")
        assert hist_resp.status_code == 200
        history = hist_resp.json()
        assert len(history) > 0
