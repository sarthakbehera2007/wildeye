from datetime import datetime
from typing import Optional, List, Any
from pydantic import BaseModel, Field, ConfigDict

# Devices & Telemetry
class DeviceBase(BaseModel):
    identifier: str
    name: str
    type: str = "drone"
    role: str
    status: str = "standby"
    battery_pct: float = 100.0
    signal_pct: float = 95.0
    altitude_m: float = 0.0
    speed_mps: float = 0.0
    heading_deg: float = 0.0
    lat: float
    lon: float
    connection_mode: str = "MAVLink / RF 433MHz (Simulated)"
    is_simulated: bool = True

class DeviceUpdate(BaseModel):
    status: Optional[str] = None
    battery_pct: Optional[float] = None
    signal_pct: Optional[float] = None
    altitude_m: Optional[float] = None
    speed_mps: Optional[float] = None
    heading_deg: Optional[float] = None
    lat: Optional[float] = None
    lon: Optional[float] = None

class DeviceOut(DeviceBase):
    id: int
    last_seen: datetime
    created_at: datetime
    updated_at: datetime
    model_config = ConfigDict(from_attributes=True)

class TelemetryRecordOut(BaseModel):
    id: int
    device_id: int
    lat: float
    lon: float
    altitude_m: float
    speed_mps: float
    heading_deg: float
    battery_pct: float
    signal_pct: float
    timestamp: datetime
    is_simulated: bool
    model_config = ConfigDict(from_attributes=True)


# Wildlife Detections
class DetectionReviewRequest(BaseModel):
    action: str = Field(..., description="confirm | reject | flag")
    notes: Optional[str] = None
    operator: Optional[str] = "Chief Ranger"

class DetectionOut(BaseModel):
    id: int
    detection_code: str
    species: str
    confidence: float
    risk_category: str
    review_status: str
    evidence_image_url: Optional[str] = None
    source_camera_id: str
    lat: Optional[float] = None
    lon: Optional[float] = None
    location_source: str
    notes: Optional[str] = None
    count: int = 1
    is_simulated: bool = True
    created_at: datetime
    reviewed_at: Optional[datetime] = None
    reviewed_by: Optional[str] = None
    model_config = ConfigDict(from_attributes=True)


# Incidents & Evidence
class IncidentEvidenceOut(BaseModel):
    id: int
    incident_id: int
    media_type: str
    url: str
    thumbnail_url: Optional[str] = None
    caption: Optional[str] = None
    captured_at: datetime
    model_config = ConfigDict(from_attributes=True)

class IncidentCreate(BaseModel):
    title: str
    description: str
    severity: str = "Medium"
    category: str = "Human-Wildlife Conflict"
    location_lat: float
    location_lon: float
    location_name: str
    source_device_id: str = "DRONE-01"
    is_simulated: bool = True

class IncidentUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    severity: Optional[str] = None
    category: Optional[str] = None
    status: Optional[str] = None
    assigned_responder: Optional[str] = None
    responder_contact: Optional[str] = None
    resolution_notes: Optional[str] = None

class IncidentAcknowledgeRequest(BaseModel):
    operator: Optional[str] = "Command Operator"

class IncidentAssignRequest(BaseModel):
    responder: str
    contact: Optional[str] = "+91 98765-43210 (Field Response Unit)"
    operator: Optional[str] = "Command Operator"

class IncidentEscalateRequest(BaseModel):
    reason: str
    operator: Optional[str] = "Command Operator"

class IncidentResolveRequest(BaseModel):
    notes: str
    operator: Optional[str] = "Command Operator"

class IncidentOut(BaseModel):
    id: int
    incident_code: str
    title: str
    description: str
    severity: str
    status: str
    category: str
    location_lat: float
    location_lon: float
    location_name: str
    source_device_id: str
    assigned_responder: Optional[str] = None
    responder_contact: Optional[str] = None
    resolution_notes: Optional[str] = None
    acknowledged_at: Optional[datetime] = None
    assigned_at: Optional[datetime] = None
    escalated_at: Optional[datetime] = None
    resolved_at: Optional[datetime] = None
    is_simulated: bool = True
    created_at: datetime
    updated_at: datetime
    evidence: List[IncidentEvidenceOut] = []
    model_config = ConfigDict(from_attributes=True)


# Missions
class MissionEventOut(BaseModel):
    id: int
    mission_id: int
    event_type: str
    description: str
    timestamp: datetime
    model_config = ConfigDict(from_attributes=True)

class MissionCreate(BaseModel):
    title: str
    objective: str
    drone_id: int
    start_lat: float = 26.5775
    start_lon: float = 93.1711
    target_lat: float = 26.5920
    target_lon: float = 93.1890

class MissionControlAction(BaseModel):
    operator: Optional[str] = "Flight Controller"
    direction: Optional[str] = None
    heading_delta: Optional[float] = None
    altitude_delta: Optional[float] = None

class MissionOut(BaseModel):
    id: int
    mission_code: str
    title: str
    objective: str
    drone_id: int
    status: str
    progress_pct: float
    start_lat: float
    start_lon: float
    target_lat: float
    target_lon: float
    current_lat: float
    current_lon: float
    current_alt_m: float
    current_heading: float
    current_speed_mps: float
    waypoints_json: Optional[str] = None
    flight_path_history_json: Optional[str] = None
    monitoring_zone_geojson: Optional[str] = None
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    is_simulated: bool = True
    created_at: datetime
    updated_at: datetime
    events: List[MissionEventOut] = []
    drone: Optional[DeviceOut] = None
    model_config = ConfigDict(from_attributes=True)


# Veterinary Cases
VALID_VET_STAGES = [
    "Incident Detected",
    "Assistance Requested",
    "Approval Pending",
    "Authorized Approval",
    "Team Dispatched",
    "On-Site Assessment",
    "Outcome Recorded",
    "Closed"
]

class VeterinaryCaseCreate(BaseModel):
    incident_id: Optional[int] = None
    animal_species: str
    estimated_age: Optional[str] = "Sub-adult"
    condition_summary: str
    triage_level: str = "Urgent"
    assigned_team: Optional[str] = "Rapid Response Mobile Vet Unit #2"
    authorization_officer: Optional[str] = "Dr. P. Sharma (Chief Wildlife Veterinarian)"

class VeterinaryCaseUpdate(BaseModel):
    stage: Optional[str] = None
    assigned_team: Optional[str] = None
    authorization_officer: Optional[str] = None
    outcome_notes: Optional[str] = None
    operator: Optional[str] = "Chief Ranger"

class VeterinaryCaseOut(BaseModel):
    id: int
    case_code: str
    incident_id: Optional[int] = None
    animal_species: str
    estimated_age: Optional[str] = None
    condition_summary: str
    triage_level: str
    stage: str
    assigned_team: Optional[str] = None
    authorization_officer: Optional[str] = None
    outcome_notes: Optional[str] = None
    is_simulated: bool = True
    created_at: datetime
    updated_at: datetime
    model_config = ConfigDict(from_attributes=True)


# Analytics Overview
class AnalyticsOverviewOut(BaseModel):
    total_detections: int
    confirmed_detections: int
    rejected_detections: int
    pending_detections: int
    flagged_detections: int
    total_incidents: int
    active_incidents: int
    resolved_incidents: int
    critical_incidents: int
    active_missions: int
    active_drones: int
    total_drones: int
    species_distribution: List[dict]
    severity_distribution: List[dict]
    alerts_by_day: List[dict]
    incident_resolution_avg_hours: float
    drone_availability_pct: float
    is_simulated: bool = True
    timestamp: datetime


# Integrations
class IntegrationItem(BaseModel):
    id: str
    name: str
    type: str  # camera, controller, ai_model, sitl
    status: str  # Not Configured, Offline, Connected, Simulated, Error
    endpoint_or_port: Optional[str] = None
    firmware_or_version: Optional[str] = None
    last_ping_ms: Optional[float] = None
    details: str
    is_simulated: bool = True

class SystemHealthOut(BaseModel):
    status: str
    version: str
    demo_mode: bool
    database_connected: bool
    websocket_active_clients: int
    uptime_seconds: float
    timestamp: datetime


# Authentication & Users
class UserCreate(BaseModel):
    email: str
    password: str
    full_name: str
    role: Optional[str] = "Operator"

class UserLogin(BaseModel):
    email: str
    password: str

class UserOut(BaseModel):
    id: int
    full_name: str
    email: str
    role: str
    is_active: bool
    created_at: datetime
    last_login: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# Contact Submissions
class ContactCreate(BaseModel):
    name: str
    email: str
    organization: Optional[str] = None
    inquiry_type: str
    message: str
    consent: bool = True

class ContactOut(BaseModel):
    id: int
    name: str
    email: str
    organization: Optional[str] = None
    inquiry_type: str
    message: str
    consent: bool
    status: str
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)

