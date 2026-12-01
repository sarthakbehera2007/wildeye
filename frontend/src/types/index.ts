export interface Device {
  id: number;
  identifier: string;
  name: string;
  type: string;
  role: string;
  status: 'active' | 'standby' | 'returning' | 'offline' | 'maintenance' | string;
  battery_pct: number;
  signal_pct: number;
  altitude_m: number;
  speed_mps: number;
  heading_deg: number;
  lat: number;
  lon: number;
  connection_mode: string;
  last_seen: string;
  is_simulated: boolean;
}

export interface TelemetryRecord {
  id: number;
  device_id: number;
  lat: number;
  lon: number;
  altitude_m: number;
  speed_mps: number;
  heading_deg: number;
  battery_pct: number;
  signal_pct: number;
  timestamp: string;
  is_simulated: boolean;
}

export interface WildlifeDetection {
  id: number;
  detection_code: string;
  species: string;
  confidence: number;
  risk_category: 'Low' | 'Medium' | 'High' | 'Critical';
  review_status: 'Pending' | 'Confirmed' | 'Rejected' | 'Flagged' | 'AI Observation' | 'Detection Pending Verification' | 'Verified by Operator' | string;
  evidence_image_url?: string;
  source_camera_id: string;
  lat?: number;
  lon?: number;
  location_source: string;
  notes?: string;
  count: number;
  is_simulated: boolean;
  created_at: string;
  reviewed_at?: string;
  reviewed_by?: string;
}

export interface IncidentEvidence {
  id: number;
  incident_id: number;
  media_type: string;
  url: string;
  thumbnail_url?: string;
  caption?: string;
  captured_at: string;
}

export interface Incident {
  id: number;
  incident_code: string;
  title: string;
  description: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  status: 'New' | 'Acknowledged' | 'Investigating' | 'Assigned' | 'Escalated' | 'Resolved' | 'False Positive';
  category: string;
  location_lat: number;
  location_lon: number;
  location_name: string;
  source_device_id: string;
  assigned_responder?: string;
  responder_contact?: string;
  resolution_notes?: string;
  acknowledged_at?: string;
  assigned_at?: string;
  escalated_at?: string;
  resolved_at?: string;
  is_simulated: boolean;
  created_at: string;
  updated_at: string;
  evidence: IncidentEvidence[];
}

export interface MissionEvent {
  id: number;
  mission_id: number;
  event_type: string;
  description: string;
  timestamp: string;
}

export interface Mission {
  id: number;
  mission_code: string;
  title: string;
  objective: string;
  drone_id: number;
  status: 'Planned' | 'Active' | 'Paused' | 'Returning' | 'Completed' | 'Aborted';
  progress_pct: number;
  start_lat: number;
  start_lon: number;
  target_lat: number;
  target_lon: number;
  current_lat: number;
  current_lon: number;
  current_alt_m: number;
  current_heading: number;
  current_speed_mps: number;
  waypoints_json?: string;
  flight_path_history_json?: string;
  monitoring_zone_geojson?: string;
  started_at?: string;
  completed_at?: string;
  is_simulated: boolean;
  created_at: string;
  updated_at: string;
  events?: MissionEvent[];
  drone?: Device;
}

export interface VeterinaryCase {
  id: number;
  case_code: string;
  incident_id?: number;
  animal_species: string;
  estimated_age?: string;
  condition_summary: string;
  triage_level: 'Urgent' | 'Critical' | 'Moderate' | 'Routine Observation';
  stage:
    | 'Incident Detected'
    | 'Assistance Requested'
    | 'Approval Pending'
    | 'Authorized Approval'
    | 'Team Dispatched'
    | 'On-Site Assessment'
    | 'Outcome Recorded'
    | 'Closed';
  assigned_team?: string;
  authorization_officer?: string;
  outcome_notes?: string;
  is_simulated: boolean;
  created_at: string;
  updated_at: string;
}

export interface SystemHealth {
  status: string;
  version: string;
  demo_mode: boolean;
  database_connected: boolean;
  websocket_active_clients: number;
  uptime_seconds: number;
  timestamp: string;
}

export interface IntegrationItem {
  id: string;
  name: string;
  type: 'camera' | 'controller' | 'ai_model' | 'sitl';
  status: 'Not Configured' | 'Offline' | 'Connected' | 'Simulated' | 'Error';
  endpoint_or_port?: string;
  firmware_or_version?: string;
  last_ping_ms?: number;
  details: string;
  is_simulated: boolean;
}

export interface AnalyticsOverview {
  total_detections: number;
  confirmed_detections: number;
  rejected_detections: number;
  pending_detections: number;
  flagged_detections: number;
  total_incidents: number;
  active_incidents: number;
  resolved_incidents: number;
  critical_incidents: number;
  active_missions: number;
  active_drones: number;
  total_drones: number;
  species_distribution: { name: string; count: number }[];
  severity_distribution: { severity: string; count: number }[];
  alerts_by_day: { day: string; incidents: number; detections: number }[];
  incident_resolution_avg_hours: number;
  drone_availability_pct: number;
  is_simulated: boolean;
  timestamp: string;
}

export interface User {
  id: number;
  full_name: string;
  email: string;
  role: 'Viewer' | 'Operator' | 'Administrator' | string;
  is_active: boolean;
  created_at: string;
  last_login?: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface ContactSubmission {
  id: number;
  name: string;
  email: string;
  organization?: string;
  inquiry_type: string;
  message: string;
  consent: boolean;
  status: string;
  created_at: string;
}

export interface DetectionBBox {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface WildlifeDetectionResultItem {
  class_name: string;
  class_id: number;
  confidence: number;
  bbox: DetectionBBox;
  normalized_bbox?: [number, number, number, number];
  color?: string;
  risk_category?: string;
  species?: string;
}

export interface WildlifeDetectionResponse {
  success: boolean;
  model: string;
  inference_ms: number;
  image_width: number;
  image_height: number;
  supported_classes: string[];
  unavailable_classes?: string[];
  detections: WildlifeDetectionResultItem[];
  count: number;
  total_detections?: number;
  species_counts?: Record<string, number>;
  error?: string;
}

export interface WildlifeModelStatus {
  model_loaded: boolean;
  model_name: string;
  model_path: string;
  model_mode: 'custom' | 'coco_fallback' | string;
  custom_weights_loaded: boolean;
  supported_classes: string[];
  unavailable_classes: string[];
  inference_device?: string;
  inference_ms: number;
  inference_status: string;
  confidence_threshold: number;
  status_message: string;
}

export type UltrasonicProximityTier = 'VERY_CLOSE' | 'NEARBY' | 'CLEAR' | 'NO_ECHO' | 'DISCONNECTED';

export interface UltrasonicSensorData {
  sensor: string;
  status: 'CONNECTED' | 'NO_ECHO' | 'SENSOR_DISCONNECTED' | 'PORT_BUSY' | 'STALE' | string;
  valid: boolean;
  distance_cm: number | null;
  distance_m: number | null;
  timestamp: string;
  port?: string | null;
  baud_rate?: number;
  proximity: UltrasonicProximityTier;
}

export interface UltrasonicHistoryPoint {
  time: string;
  distance_cm: number;
}



