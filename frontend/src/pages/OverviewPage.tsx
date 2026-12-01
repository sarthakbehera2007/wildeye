import React, { useState, useEffect } from 'react';
import {
  Device,
  WildlifeDetection,
  Incident,
  Mission,
  VeterinaryCase,
  IntegrationItem,
} from '../types';
import { api } from '../services/api';
import { wsService } from '../services/websocket';
import { MissionVisualizer } from '../components/dashboard/MissionVisualizer';
import { CameraFeedPanel } from '../components/dashboard/CameraFeedPanel';
import { FleetCardsGrid } from '../components/dashboard/FleetCardsGrid';
import { RemoteControlPad } from '../components/dashboard/RemoteControlPad';
import { WildlifeDetectionsTable } from '../components/dashboard/WildlifeDetectionsTable';
import { RiskMapView } from '../components/dashboard/RiskMapView';
import { AlertsIncidentsPanel } from '../components/dashboard/AlertsIncidentsPanel';
import { VeterinaryTimeline } from '../components/dashboard/VeterinaryTimeline';
import { IntegrationStatusStrip } from '../components/dashboard/IntegrationStatusStrip';
import { NewIncidentModal } from '../components/dashboard/NewIncidentModal';

export const OverviewPage: React.FC = () => {
  const [drones, setDrones] = useState<Device[]>([]);
  const [detections, setDetections] = useState<WildlifeDetection[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [missions, setMissions] = useState<Mission[]>([]);
  const [vetCases, setVetCases] = useState<VeterinaryCase[]>([]);
  const [integrations, setIntegrations] = useState<IntegrationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lon: number; name: string } | null>(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  const activeMission = missions.find((m) => m.status === 'Active') || missions[0] || null;

  const loadData = async () => {
    try {
      const [devicesData, detectionsData, incidentsData, missionsData, vetData, integrationsData] =
        await Promise.all([
          api.getDevices(),
          api.getDetections(),
          api.getIncidents(),
          api.getMissions(),
          api.getVeterinaryCases(),
          api.getIntegrations(),
        ]);

      setDrones(devicesData);
      setDetections(detectionsData);
      setIncidents(incidentsData);
      setMissions(missionsData);
      setVetCases(vetData);
      setIntegrations(integrationsData);
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    // Listen to WebSocket events for real-time reactivity
    const unsubs = [
      wsService.on('mission.updated', (payload) => {
        setMissions((prev) =>
          prev.map((m) =>
            m.id === payload.data.mission_id
              ? {
                  ...m,
                  status: payload.data.status || m.status,
                  progress_pct: payload.data.progress_pct ?? m.progress_pct,
                  current_lat: payload.data.current_lat ?? m.current_lat,
                  current_lon: payload.data.current_lon ?? m.current_lon,
                  current_alt_m: payload.data.current_alt_m ?? m.current_alt_m,
                  current_heading: payload.data.current_heading ?? m.current_heading,
                }
              : m
          )
        );
      }),

      wsService.on('detection.reviewed', (payload) => {
        setDetections((prev) =>
          prev.map((d) =>
            d.id === payload.data.detection_id
              ? {
                  ...d,
                  review_status: payload.data.review_status,
                  reviewed_by: payload.data.reviewed_by,
                }
              : d
          )
        );
      }),

      wsService.on('incident.created', (payload) => {
        loadData();
      }),

      wsService.on('incident.updated', (payload) => {
        setIncidents((prev) =>
          prev.map((inc) =>
            inc.id === payload.data.incident_id
              ? {
                  ...inc,
                  status: payload.data.status || inc.status,
                  severity: payload.data.severity || inc.severity,
                  assigned_responder: payload.data.assigned_responder || inc.assigned_responder,
                }
              : inc
          )
        );
      }),

      wsService.on('veterinary.case.updated', (payload) => {
        setVetCases((prev) =>
          prev.map((c) =>
            c.id === payload.data.case_id
              ? {
                  ...c,
                  stage: payload.data.stage || c.stage,
                  assigned_team: payload.data.assigned_team || c.assigned_team,
                }
              : c
          )
        );
      }),

      wsService.on('demo.reset', () => {
        loadData();
      }),
    ];

    return () => {
      unsubs.forEach((unsub) => unsub());
    };
  }, []);

  return (
    <div className="space-y-5 p-4 sm:p-6 max-w-[1920px] mx-auto">
      {/* Top Mission Cockpit & Live Camera Feed Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7">
          <MissionVisualizer
            mission={activeMission}
            onStart={() => api.startMission(activeMission?.id || 1).then(loadData)}
            onPause={() => api.pauseMission(activeMission?.id || 1).then(loadData)}
            onResume={() => api.resumeMission(activeMission?.id || 1).then(loadData)}
            onReturnHome={() => api.returnToHome(activeMission?.id || 1).then(loadData)}
          />
        </div>

        <div className="lg:col-span-5">
          <CameraFeedPanel />
        </div>
      </div>

      {/* Drone Fleet Cards */}
      <FleetCardsGrid
        devices={drones}
        selectedDroneId={activeMission?.drone_id}
        onSelectDrone={(drone) => {
          setSelectedLocation({ lat: drone.lat, lon: drone.lon, name: drone.name });
        }}
      />

      {/* Center Tactical Grid: Remote Control Pad, Risk Map, Incidents */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Virtual Control Pad */}
        <div className="lg:col-span-4">
          <RemoteControlPad
            drones={drones}
            activeMission={activeMission}
            onMissionUpdated={(m) => {
              setMissions((prev) => prev.map((item) => (item.id === m.id ? m : item)));
            }}
            onResetDemo={loadData}
          />
        </div>

        {/* Interactive Tactical GIS Risk Map */}
        <div className="lg:col-span-8">
          <RiskMapView
            drones={drones}
            detections={detections}
            incidents={incidents}
            selectedLocation={selectedLocation}
            height="390px"
          />
        </div>
      </div>

      {/* Wildlife Detection Queue & Incident Alerts Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6">
          <WildlifeDetectionsTable
            detections={detections}
            onDetectionReviewed={(updated) => {
              setDetections((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
            }}
            onSelectDetection={(det) => {
              if (det.lat && det.lon) {
                setSelectedLocation({ lat: det.lat, lon: det.lon, name: det.species });
              }
            }}
          />
        </div>

        <div className="lg:col-span-6">
          <AlertsIncidentsPanel
            incidents={incidents}
            onIncidentUpdated={(updated) => {
              setIncidents((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
            }}
            onFocusLocation={(loc) => setSelectedLocation(loc)}
            onOpenNewIncidentModal={() => setIsReportModalOpen(true)}
          />
        </div>
      </div>

      {/* Veterinary Rescue Timeline */}
      <VeterinaryTimeline
        cases={vetCases}
        onCaseUpdated={(updated) => {
          setVetCases((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
        }}
      />

      {/* Subsystems Integration Strip */}
      <IntegrationStatusStrip integrations={integrations} />

      {/* Modal for reporting incidents */}
      <NewIncidentModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        onIncidentCreated={(created) => {
          setIncidents((prev) => [created, ...prev]);
          setSelectedLocation({
            lat: created.location_lat,
            lon: created.location_lon,
            name: created.title,
          });
        }}
      />
    </div>
  );
};
