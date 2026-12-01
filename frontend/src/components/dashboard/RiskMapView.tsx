import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, Layers, Navigation, AlertTriangle, ShieldCheck } from 'lucide-react';
import { Device, WildlifeDetection, Incident } from '../../types';

interface RiskMapViewProps {
  drones: Device[];
  detections: WildlifeDetection[];
  incidents: Incident[];
  selectedLocation?: { lat: number; lon: number; name?: string } | null;
  onMarkerClick?: (type: 'drone' | 'detection' | 'incident', item: any) => void;
  height?: string;
}

export const RiskMapView: React.FC<RiskMapViewProps> = ({
  drones,
  detections,
  incidents,
  selectedLocation,
  onMarkerClick,
  height = '420px',
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  // Center coordinate: Kaziranga Sanctuary Buffer Zone
  const centerLat = 26.582;
  const centerLon = 93.172;

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const map = L.map(mapContainerRef.current, {
      center: [centerLat, centerLon],
      zoom: 13,
      zoomControl: true,
      attributionControl: false,
    });

    // Dark tile layer (OpenStreetMap styled with CSS dark filter)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
    }).addTo(map);

    // Forest Monitoring Reserve Boundary Polygon (Kaziranga Buffer Zone)
    const forestBoundary = [
      [26.565, 93.145],
      [26.605, 93.148],
      [26.612, 93.195],
      [26.575, 93.205],
      [26.560, 93.180],
    ];

    L.polygon(forestBoundary as any, {
      color: '#10b981',
      weight: 2,
      dashArray: '5, 8',
      fillColor: '#10b981',
      fillOpacity: 0.08,
    })
      .addTo(map)
      .bindPopup(
        `<div style="font-family: monospace; font-size: 11px;">
          <strong style="color: #10b981;">CORE SANCTUARY BUFFER</strong><br/>
          Protected Zone Alpha — Autonomous UAV Patrol Sector
        </div>`
      );

    // Highway 715 Polyline
    const highway = [
      [26.565, 93.142],
      [26.575, 93.162],
      [26.585, 93.188],
      [26.595, 93.208],
    ];
    L.polyline(highway as any, {
      color: '#f59e0b',
      weight: 2.5,
      dashArray: '4, 4',
      opacity: 0.7,
    })
      .addTo(map)
      .bindPopup(
        `<div style="font-family: monospace; font-size: 11px;">
          <strong style="color: #f59e0b;">HIGHWAY 715 CORRIDOR</strong><br/>
          Wildlife Crossing Alert Zone (Speed limit: 40 km/h)
        </div>`
      );

    // Railway line Polyline
    const railway = [
      [26.602, 93.145],
      [26.598, 93.175],
      [26.592, 93.205],
    ];
    L.polyline(railway as any, {
      color: '#94a3b8',
      weight: 2,
      opacity: 0.6,
    })
      .addTo(map)
      .bindPopup(
        `<div style="font-family: monospace; font-size: 11px;">
          <strong style="color: #94a3b8;">NORTHERN RAIL TRACK</strong><br/>
          Elephant Collision Mitigation Speed-Restriction Section
        </div>`
      );

    // High Risk Conflict Buffer Zone (Circular heat circle)
    L.circle([26.585, 93.188], {
      color: '#ef4444',
      fillColor: '#ef4444',
      fillOpacity: 0.15,
      radius: 650,
      weight: 1,
    })
      .addTo(map)
      .bindPopup(
        `<div style="font-family: monospace; font-size: 11px;">
          <strong style="color: #ef4444;">HIGH-RISK CONFLICT BUFFER</strong><br/>
          Borjuri Agricultural Fringe — 3 elephant herd passes in 7 days
        </div>`
      );

    // Village Markers
    const villages = [
      { name: 'Borjuri Village', lat: 26.587, lon: 93.195, pop: '1,420 residents' },
      { name: 'Bokakhat Outpost', lat: 26.568, lon: 93.155, pop: 'Forest Beat Post' },
    ];

    villages.forEach((v) => {
      const villageIcon = L.divIcon({
        className: 'custom-village-icon',
        html: `<div style="background: rgba(30, 41, 59, 0.9); border: 1px solid #94a3b8; color: #f8fafc; padding: 2px 6px; border-radius: 4px; font-size: 10px; font-family: monospace; white-space: nowrap; box-shadow: 0 2px 6px rgba(0,0,0,0.6);">
          🏠 ${v.name}
        </div>`,
        iconSize: [80, 20],
        iconAnchor: [40, 10],
      });

      L.marker([v.lat, v.lon], { icon: villageIcon })
        .addTo(map)
        .bindPopup(
          `<div style="font-family: monospace; font-size: 11px;">
            <strong>${v.name}</strong><br/>
            ${v.pop}<br/>
            <span style="color: #94a3b8;">Sample Demo Location</span>
          </div>`
        );
    });

    const markersLayer = L.layerGroup().addTo(map);
    markersLayerRef.current = markersLayer;
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update Dynamic Markers (Drones, Wildlife, Incidents)
  useEffect(() => {
    if (!mapInstanceRef.current || !markersLayerRef.current) return;
    const layer = markersLayerRef.current;
    layer.clearLayers();

    // 1. Drone Markers
    drones.forEach((drone) => {
      const droneIcon = L.divIcon({
        className: 'custom-drone-icon',
        html: `<div style="
          background: #0f172a;
          border: 2px solid #06b6d4;
          border-radius: 50%;
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #06b6d4;
          font-weight: bold;
          font-size: 11px;
          font-family: monospace;
          box-shadow: 0 0 14px rgba(6, 182, 212, 0.7);
          transform: rotate(${drone.heading_deg}deg);
        ">
          ▲
        </div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      const marker = L.marker([drone.lat, drone.lon], { icon: droneIcon })
        .addTo(layer)
        .bindPopup(
          `<div style="font-family: monospace; font-size: 11px; color: #f8fafc;">
            <strong style="color: #06b6d4;">${drone.identifier}</strong> — ${drone.name}<br/>
            Role: ${drone.role} | Status: <strong>${drone.status.toUpperCase()}</strong><br/>
            Alt: ${drone.altitude_m}m | Speed: ${drone.speed_mps} m/s<br/>
            Battery: ${drone.battery_pct}% | RF: ${drone.signal_pct}%<br/>
            <span style="color: #64748b; font-size: 9px;">GPS: ${drone.lat.toFixed(4)}, ${drone.lon.toFixed(4)} (Demo)</span>
          </div>`
        );

      marker.on('click', () => onMarkerClick && onMarkerClick('drone', drone));
    });

    // 2. Wildlife Detection Sighting Markers
    detections.forEach((det) => {
      if (!det.lat || !det.lon) return;

      const animalEmoji = det.species.includes('Elephant')
        ? '🐘'
        : det.species.includes('Tiger')
        ? '🐅'
        : det.species.includes('Rhino')
        ? '🦏'
        : det.species.includes('Leopard')
        ? '🐆'
        : '🐾';

      const sightingIcon = L.divIcon({
        className: 'custom-sighting-icon',
        html: `<div style="
          background: #064e3b;
          border: 1px solid #10b981;
          border-radius: 50%;
          width: 28px;
          height: 28px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 14px;
          box-shadow: 0 0 10px rgba(16, 185, 129, 0.6);
        ">
          ${animalEmoji}
        </div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      const marker = L.marker([det.lat, det.lon], { icon: sightingIcon })
        .addTo(layer)
        .bindPopup(
          `<div style="font-family: monospace; font-size: 11px; color: #f8fafc;">
            <strong style="color: #10b981;">${det.species}</strong><br/>
            Confidence: ${(det.confidence * 100).toFixed(1)}%<br/>
            Status: ${det.review_status} | Risk: ${det.risk_category}<br/>
            Sensor: ${det.source_camera_id}<br/>
            <span style="color: #64748b; font-size: 9px;">Demo Sighting Pin</span>
          </div>`
        );

      marker.on('click', () => onMarkerClick && onMarkerClick('detection', det));
    });

    // 3. Incident Alert Markers
    incidents.forEach((inc) => {
      const isCritical = inc.severity === 'Critical';
      const color = isCritical ? '#ef4444' : '#f59e0b';

      const alertIcon = L.divIcon({
        className: 'custom-alert-icon',
        html: `<div style="
          background: ${isCritical ? '#450a0a' : '#451a03'};
          border: 2px solid ${color};
          border-radius: 50%;
          width: 30px;
          height: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
          color: ${color};
          font-weight: bold;
          box-shadow: 0 0 14px ${color};
        ">
          ⚠️
        </div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
      });

      const marker = L.marker([inc.location_lat, inc.location_lon], { icon: alertIcon })
        .addTo(layer)
        .bindPopup(
          `<div style="font-family: monospace; font-size: 11px; color: #f8fafc; max-width: 200px;">
            <strong style="color: ${color};">${inc.incident_code}</strong>: ${inc.title}<br/>
            Severity: <strong>${inc.severity}</strong> | Status: ${inc.status}<br/>
            Location: ${inc.location_name}<br/>
            Responder: ${inc.assigned_responder || 'Unassigned'}
          </div>`
        );

      marker.on('click', () => onMarkerClick && onMarkerClick('incident', inc));
    });
  }, [drones, detections, incidents]);

  // Pan to selected location
  useEffect(() => {
    if (selectedLocation && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([selectedLocation.lat, selectedLocation.lon], 15, {
        duration: 1.5,
      });
    }
  }, [selectedLocation]);

  return (
    <div className="command-card p-4 flex flex-col justify-between">
      {/* Map Header */}
      <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800">
        <div className="flex items-center space-x-2">
          <MapPin className="w-4 h-4 text-emerald-400" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-200 font-mono">
            Tactical Risk & Drone Fleet Map
          </h2>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400">
            OpenStreetMap (Carto Dark)
          </span>
        </div>

        <div className="flex items-center space-x-3 text-[11px] font-mono text-slate-400">
          <span className="flex items-center">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 mr-1.5 shadow-[0_0_8px_#06b6d4]"></span>
            Drones
          </span>
          <span className="flex items-center">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 mr-1.5 shadow-[0_0_8px_#10b981]"></span>
            Sightings
          </span>
          <span className="flex items-center">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-400 mr-1.5 shadow-[0_0_8px_#ef4444]"></span>
            Alerts
          </span>
          <span className="px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[10px]">
            DEMO GPS
          </span>
        </div>
      </div>

      {/* Map DOM Element */}
      <div
        ref={mapContainerRef}
        style={{ height }}
        className="w-full rounded-lg overflow-hidden border border-slate-800 relative z-0"
      />

      <div className="pt-2 text-[10px] font-mono text-slate-500 flex items-center justify-between">
        <span>Monitoring Sector: Kaziranga Core + Buffer Agricultural Belt</span>
        <span>Interactive zoom & click on markers to view telemetry</span>
      </div>
    </div>
  );
};
