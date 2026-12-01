import pytest
from httpx import AsyncClient, ASGITransport
from app.main import app

@pytest.mark.asyncio
async def test_user_registration_and_login():
    import uuid
    unique_email = f"maya.{uuid.uuid4().hex[:6]}@wildeye.org"
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        # 1. Register new operator
        new_user = {
            "full_name": "Maya Lin",
            "email": unique_email,
            "password": "SecurePassword123!",
            "role": "Operator"
        }
        res = await ac.post("/api/v1/auth/register", json=new_user)
        assert res.status_code == 201
        data = res.json()
        assert "access_token" in data
        assert data["user"]["email"] == unique_email
        assert data["user"]["role"] == "Operator"

        token = data["access_token"]

        # 2. Get profile with token
        me_res = await ac.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {token}"})
        assert me_res.status_code == 200
        assert me_res.json()["email"] == unique_email

        # 3. Login with credentials
        login_res = await ac.post("/api/v1/auth/login", json={
            "email": unique_email,
            "password": "SecurePassword123!"
        })
        assert login_res.status_code == 200
        assert "access_token" in login_res.json()

        # 4. Login with bad password
        bad_login = await ac.post("/api/v1/auth/login", json={
            "email": unique_email,
            "password": "WrongPassword!"
        })
        assert bad_login.status_code == 401

@pytest.mark.asyncio
async def test_default_seeded_users():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        login_res = await ac.post("/api/v1/auth/login", json={
            "email": "ranger@wildeye.org",
            "password": "WildEye2026!"
        })
        assert login_res.status_code == 200
        user = login_res.json()["user"]
        assert user["role"] == "Operator"
        assert user["full_name"] == "Capt. Sarah Vance"

@pytest.mark.asyncio
async def test_contact_form_submission():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        # Valid contact submission
        contact_payload = {
            "name": "Dr. Sarah Thornton",
            "email": "sarah.t@conservation.example",
            "organization": "Wildlife Preservation Trust",
            "inquiry_type": "Research Collaboration",
            "message": "We would like to coordinate telemetry data sharing for elephant migratory corridors.",
            "consent": True
        }
        res = await ac.post("/api/v1/contact", json=contact_payload)
        assert res.status_code == 201
        data = res.json()
        assert data["name"] == "Dr. Sarah Thornton"
        assert data["status"] == "New"
        assert data["id"] > 0

        # Invalid submission (short message)
        bad_payload = {
            "name": "Bob",
            "email": "bob@example.com",
            "inquiry_type": "Other",
            "message": "Hi",
            "consent": True
        }
        bad_res = await ac.post("/api/v1/contact", json=bad_payload)
        assert bad_res.status_code == 400
