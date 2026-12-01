import {
  Device,
  WildlifeDetection,
  Incident,
  Mission,
  VeterinaryCase,
  AnalyticsOverview,
  IntegrationItem,
  SystemHealth,
  User,
  AuthResponse,
  ContactSubmission,
  WildlifeDetectionResponse,
  WildlifeModelStatus,
  UltrasonicSensorData
} from '../types';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  
  const token = localStorage.getItem('wildeye_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (token && !headers['Authorization']) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(url, { ...options, headers });
    if (!response.ok) {
      let errorMsg = `API request failed with status ${response.status}`;
      try {
        const errorJson = await response.json();
        if (errorJson.detail) errorMsg = errorJson.detail;
      } catch {
        // ignore
      }
      throw new Error(errorMsg);
    }
    return (await response.json()) as T;
  } catch (err: any) {
    console.error(`[WildEye API] Error on ${endpoint}:`, err);
    throw err;
  }
}

export const api = {
  // Authentication
  register: (data: { full_name: string; email: string; password: string; role?: string }) =>
    request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  login: (data: { email: string; password: string }) =>
    request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  logout: () =>
    request<{ status: string; message: string }>('/auth/logout', {
      method: 'POST',
    }),

  getMe: () => request<User>('/auth/me'),

  // Contact Inquiries
  submitContact: (data: {
    name: string;
    email: string;
    organization?: string;
    inquiry_type: string;
    message: string;
    consent?: boolean;
  }) =>
    request<ContactSubmission>('/contact', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getContactSubmissions: () => request<ContactSubmission[]>('/contact'),

  // Health & Integrations
  getHealth: () => request<SystemHealth>('/health'),
  getIntegrations: () => request<IntegrationItem[]>('/integrations'),

  // Devices & Fleet
  getDevices: () => request<Device[]>('/devices'),
  getDevice: (id: number) => request<Device>(`/devices/${id}`),

  // Wildlife Detections
  getDetections: (params?: { status?: string; species?: string; search?: string }) => {
    const query = new URLSearchParams();
    if (params?.status) query.append('status', params.status);
    if (params?.species) query.append('species', params.species);
    if (params?.search) query.append('search', params.search);
    const qs = query.toString() ? `?${query.toString()}` : '';
    return request<WildlifeDetection[]>(`/detections${qs}`);
  },
  reviewDetection: (id: number, action: 'confirm' | 'reject' | 'flag', notes?: string, operator?: string) =>
    request<WildlifeDetection>(`/detections/${id}/review`, {
      method: 'PATCH',
      body: JSON.stringify({ action, notes, operator }),
    }),

  // Incidents
  getIncidents: (params?: { severity?: string; status?: string }) => {
    const query = new URLSearchParams();
    if (params?.severity) query.append('severity', params.severity);
    if (params?.status) query.append('status', params.status);
    const qs = query.toString() ? `?${query.toString()}` : '';
    return request<Incident[]>(`/incidents${qs}`);
  },
  getIncident: (id: number) => request<Incident>(`/incidents/${id}`),
  createIncident: (data: {
    title: string;
    description: string;
    severity: string;
    category: string;
    location_lat: number;
    location_lon: number;
    location_name: string;
    source_device_id: string;
  }) =>
    request<Incident>('/incidents', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  acknowledgeIncident: (id: number, operator?: string) =>
    request<Incident>(`/incidents/${id}/acknowledge`, {
      method: 'POST',
      body: JSON.stringify({ operator }),
    }),
  assignIncident: (id: number, responder: string, contact?: string, operator?: string) =>
    request<Incident>(`/incidents/${id}/assign`, {
      method: 'POST',
      body: JSON.stringify({ responder, contact, operator }),
    }),
  escalateIncident: (id: number, reason: string, operator?: string) =>
    request<Incident>(`/incidents/${id}/escalate`, {
      method: 'POST',
      body: JSON.stringify({ reason, operator }),
    }),
  resolveIncident: (id: number, notes: string, operator?: string) =>
    request<Incident>(`/incidents/${id}/resolve`, {
      method: 'POST',
      body: JSON.stringify({ notes, operator }),
    }),
  markFalsePositive: (id: number, notes: string, operator?: string) =>
    request<Incident>(`/incidents/${id}/false-positive`, {
      method: 'POST',
      body: JSON.stringify({ notes, operator }),
    }),

  // Missions
  getMissions: () => request<Mission[]>('/missions'),
  getMission: (id: number) => request<Mission>(`/missions/${id}`),
  startMission: (id: number, operator?: string) =>
    request<Mission>(`/missions/${id}/start`, {
      method: 'POST',
      body: JSON.stringify({ operator }),
    }),
  pauseMission: (id: number, operator?: string) =>
    request<Mission>(`/missions/${id}/pause`, {
      method: 'POST',
      body: JSON.stringify({ operator }),
    }),
  resumeMission: (id: number, operator?: string) =>
    request<Mission>(`/missions/${id}/resume`, {
      method: 'POST',
      body: JSON.stringify({ operator }),
    }),
  returnToHome: (id: number, operator?: string) =>
    request<Mission>(`/missions/${id}/return-home`, {
      method: 'POST',
      body: JSON.stringify({ operator }),
    }),
  controlMission: (id: number, params: { direction?: string; altitude_delta?: number; heading_delta?: number; operator?: string }) =>
    request<Mission>(`/missions/${id}/control`, {
      method: 'POST',
      body: JSON.stringify(params),
    }),

  // Veterinary Cases
  getVeterinaryCases: () => request<VeterinaryCase[]>('/veterinary/cases'),
  getVeterinaryCase: (id: number) => request<VeterinaryCase>(`/veterinary/cases/${id}`),
  createVeterinaryCase: (data: {
    animal_species: string;
    condition_summary: string;
    triage_level: string;
    incident_id?: number;
    assigned_team?: string;
  }) =>
    request<VeterinaryCase>('/veterinary/cases', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateVeterinaryCase: (
    id: number,
    data: {
      stage?: string;
      assigned_team?: string;
      authorization_officer?: string;
      outcome_notes?: string;
      operator?: string;
    }
  ) =>
    request<VeterinaryCase>(`/veterinary/cases/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  // Analytics
  getAnalyticsOverview: () => request<AnalyticsOverview>('/analytics/overview'),

  // Demo Reset
  resetDemoData: () =>
    request<{ status: string; message: string }>('/demo/reset', {
      method: 'POST',
    }),

  // AI Wildlife Detection & Gimbal Feed
  getWildlifeModelStatus: () => request<WildlifeModelStatus>('/wildlife/model-status'),

  switchWildlifeModelMode: (mode: 'custom' | 'coco_fallback') =>
    request<WildlifeModelStatus>('/wildlife/switch-model-mode', {
      method: 'POST',
      body: JSON.stringify({ mode }),
    }),

  detectWildlife: async (formData: FormData): Promise<WildlifeDetectionResponse> => {
    const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';
    const token = localStorage.getItem('wildeye_token');
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${API_BASE}/wildlife/detect`, {
      method: 'POST',
      body: formData,
      headers
    });
    if (!res.ok) {
      throw new Error(`Inference failed: ${res.status}`);
    }
    return (await res.json()) as WildlifeDetectionResponse;
  },

  detectWildlifeJSON: (payload: { image_base64: string; confidence?: number; camera_source?: string }) =>
    request<WildlifeDetectionResponse>('/wildlife/detect-json', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getWildlifeDetectionHistory: (limit: number = 30, species?: string) => {
    const qs = new URLSearchParams();
    qs.append('limit', limit.toString());
    if (species) qs.append('species', species);
    return request<WildlifeDetection[]>(`/wildlife/detection-history?${qs.toString()}`);
  },

  createWildlifeDetectionEvent: (data: {
    species: string;
    confidence: number;
    camera_source?: string;
    evidence_image_url?: string;
    notes?: string;
    count?: number;
  }) =>
    request<WildlifeDetection>('/wildlife/detection-events', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  verifyWildlifeDetectionEvent: (
    id: number,
    status: 'Verified by Operator' | 'Rejected',
    notes?: string,
    operator: string = 'Chief Ranger'
  ) =>
    request<WildlifeDetection>(`/wildlife/detection-events/${id}/verify`, {
      method: 'PATCH',
      body: JSON.stringify({ status, notes, operator }),
    }),

  // ESP32 HC-SR04 Ultrasonic Telemetry
  getUltrasonicSensorStatus: () => request<UltrasonicSensorData>('/sensors/ultrasonic'),

  getSerialPorts: () =>
    request<{
      ports: { port: string; description: string; hwid: string }[];
      active_port: string | null;
      is_connected: boolean;
    }>('/sensors/ports'),

  reconnectUltrasonicSensor: () =>
    request<{ status: string; message: string; active_port: string | null }>(
      '/sensors/ultrasonic/reconnect',
      { method: 'POST' }
    ),

  configureUltrasonicSensor: (port: string, baud_rate: number = 115200) =>
    request<{ status: string; port: string; baud_rate: number }>('/sensors/ultrasonic/configure', {
      method: 'POST',
      body: JSON.stringify({ port, baud_rate }),
    }),
};
