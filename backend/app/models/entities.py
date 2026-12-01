from datetime import datetime
from typing import Optional, List
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.db.session import Base

class Device(Base):
    __tablename__ = "devices"

    id = Column(Integer, primary_key=True, index=True)
    identifier = Column(String(50), unique=True, index=True, nullable=False)
    name = Column(String(100), nullable=False)
    type = Column(String(50), default="drone")  # drone, camera, sensor
    role = Column(String(50), nullable=False)  # Surveillance, Patrol, Mapping, Thermal Scan
    status = Column(String(50), default="standby")  # active, standby, returning, offline
    battery_pct = Column(Float, default=100.0)
    signal_pct = Column(Float, default=95.0)
    altitude_m = Column(Float, default=0.0)
    speed_mps = Column(Float, default=0.0)
    heading_deg = Column(Float, default=0.0)
    lat = Column(Float, default=26.5775)
    lon = Column(Float, default=93.1711)
    connection_mode = Column(String(100), default="MAVLink / RF 433MHz (Simulated)")
    last_seen = Column(DateTime, default=datetime.utcnow)
    is_simulated = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    telemetry = relationship("TelemetryRecord", back_populates="device", cascade="all, delete-orphan")
    missions = relationship("Mission", back_populates="drone")


class TelemetryRecord(Base):
    __tablename__ = "telemetry_records"

    id = Column(Integer, primary_key=True, index=True)
    device_id = Column(Integer, ForeignKey("devices.id"), nullable=False, index=True)
    lat = Column(Float, nullable=False)
    lon = Column(Float, nullable=False)
    altitude_m = Column(Float, default=0.0)
    speed_mps = Column(Float, default=0.0)
    heading_deg = Column(Float, default=0.0)
    battery_pct = Column(Float, default=100.0)
    signal_pct = Column(Float, default=95.0)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    is_simulated = Column(Boolean, default=True)

    device = relationship("Device", back_populates="telemetry")


class WildlifeDetection(Base):
    __tablename__ = "wildlife_detections"

    id = Column(Integer, primary_key=True, index=True)
    detection_code = Column(String(50), unique=True, index=True, nullable=False)
    species = Column(String(100), nullable=False, index=True)
    confidence = Column(Float, nullable=False)
    risk_category = Column(String(20), default="Low")  # Low, Medium, High, Critical
    review_status = Column(String(30), default="Pending", index=True)  # Pending, Confirmed, Rejected, Flagged
    evidence_image_url = Column(String(500), nullable=True)
    source_camera_id = Column(String(50), default="DRONE-01-OPTICAL")
    lat = Column(Float, nullable=True)
    lon = Column(Float, nullable=True)
    location_source = Column(String(100), default="Drone GPS Extrapolation (Demo)")
    notes = Column(Text, nullable=True)
    count = Column(Integer, default=1)
    is_simulated = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    reviewed_at = Column(DateTime, nullable=True)
    reviewed_by = Column(String(100), nullable=True)


class Incident(Base):
    __tablename__ = "incidents"

    id = Column(Integer, primary_key=True, index=True)
    incident_code = Column(String(50), unique=True, index=True, nullable=False)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)
    severity = Column(String(20), default="Medium", index=True)  # Low, Medium, High, Critical
    status = Column(String(30), default="New", index=True)  # New, Acknowledged, Investigating, Assigned, Escalated, Resolved, False Positive
    category = Column(String(100), default="Human-Wildlife Conflict")  # Human-Wildlife Conflict, Poaching Suspect, Injured Wildlife, Perimeter Trespass
    location_lat = Column(Float, nullable=False)
    location_lon = Column(Float, nullable=False)
    location_name = Column(String(200), nullable=False)
    source_device_id = Column(String(50), default="DRONE-01")
    assigned_responder = Column(String(150), nullable=True)
    responder_contact = Column(String(100), nullable=True)
    resolution_notes = Column(Text, nullable=True)
    acknowledged_at = Column(DateTime, nullable=True)
    assigned_at = Column(DateTime, nullable=True)
    escalated_at = Column(DateTime, nullable=True)
    resolved_at = Column(DateTime, nullable=True)
    is_simulated = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    evidence = relationship("IncidentEvidence", back_populates="incident", cascade="all, delete-orphan")
    veterinary_cases = relationship("VeterinaryCase", back_populates="incident")


class IncidentEvidence(Base):
    __tablename__ = "incident_evidence"

    id = Column(Integer, primary_key=True, index=True)
    incident_id = Column(Integer, ForeignKey("incidents.id"), nullable=False, index=True)
    media_type = Column(String(30), default="image")  # image, video, thermal
    url = Column(String(500), nullable=False)
    thumbnail_url = Column(String(500), nullable=True)
    caption = Column(String(255), nullable=True)
    captured_at = Column(DateTime, default=datetime.utcnow)

    incident = relationship("Incident", back_populates="evidence")


class Mission(Base):
    __tablename__ = "missions"

    id = Column(Integer, primary_key=True, index=True)
    mission_code = Column(String(50), unique=True, index=True, nullable=False)
    title = Column(String(200), nullable=False)
    objective = Column(Text, nullable=False)
    drone_id = Column(Integer, ForeignKey("devices.id"), nullable=False)
    status = Column(String(30), default="Planned", index=True)  # Planned, Active, Paused, Returning, Completed, Aborted
    progress_pct = Column(Float, default=0.0)
    start_lat = Column(Float, default=26.5775)
    start_lon = Column(Float, default=93.1711)
    target_lat = Column(Float, default=26.5920)
    target_lon = Column(Float, default=93.1890)
    current_lat = Column(Float, default=26.5775)
    current_lon = Column(Float, default=93.1711)
    current_alt_m = Column(Float, default=45.0)
    current_heading = Column(Float, default=42.0)
    current_speed_mps = Column(Float, default=8.5)
    waypoints_json = Column(Text, nullable=True)
    flight_path_history_json = Column(Text, nullable=True)
    monitoring_zone_geojson = Column(Text, nullable=True)
    started_at = Column(DateTime, nullable=True)
    completed_at = Column(DateTime, nullable=True)
    is_simulated = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    drone = relationship("Device", back_populates="missions")
    events = relationship("MissionEvent", back_populates="mission", cascade="all, delete-orphan")


class MissionEvent(Base):
    __tablename__ = "mission_events"

    id = Column(Integer, primary_key=True, index=True)
    mission_id = Column(Integer, ForeignKey("missions.id"), nullable=False, index=True)
    event_type = Column(String(50), nullable=False)
    description = Column(String(255), nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow)

    mission = relationship("Mission", back_populates="events")


class VeterinaryCase(Base):
    __tablename__ = "veterinary_cases"

    id = Column(Integer, primary_key=True, index=True)
    case_code = Column(String(50), unique=True, index=True, nullable=False)
    incident_id = Column(Integer, ForeignKey("incidents.id"), nullable=True)
    animal_species = Column(String(100), nullable=False)
    estimated_age = Column(String(50), nullable=True)
    condition_summary = Column(Text, nullable=False)
    triage_level = Column(String(30), default="Urgent")
    stage = Column(String(50), default="Incident Detected")
    assigned_team = Column(String(150), nullable=True)
    authorization_officer = Column(String(150), nullable=True)
    outcome_notes = Column(Text, nullable=True)
    is_simulated = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    incident = relationship("Incident", back_populates="veterinary_cases")


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    entity_type = Column(String(50), nullable=False, index=True)
    entity_id = Column(String(50), nullable=False)
    action = Column(String(100), nullable=False)
    operator = Column(String(100), default="System")
    details_json = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(100), nullable=False)
    email = Column(String(150), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(50), default="Operator")  # Viewer, Operator, Administrator
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    last_login = Column(DateTime, nullable=True)


class ContactSubmission(Base):
    __tablename__ = "contact_submissions"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(150), nullable=False)
    organization = Column(String(150), nullable=True)
    inquiry_type = Column(String(100), nullable=False)
    message = Column(Text, nullable=False)
    consent = Column(Boolean, default=True)
    status = Column(String(50), default="New")  # New, Reviewed, Archived
    created_at = Column(DateTime, default=datetime.utcnow)
