import React from 'react';
import { Link } from 'react-router-dom';
import {
  Eye,
  Cpu,
  Map,
  ArrowRight,
  CheckCircle2,
  Clock,
  Zap,
  Camera,
  Navigation,
  Layers,
  Radio,
} from 'lucide-react';

type StatusBadge = 'Implemented' | 'In Progress' | 'Planned';

const statusColors: Record<StatusBadge, string> = {
  Implemented: 'bg-[#0A1B14] text-[#00D6A2] border-[#00D6A2]/40',
  'In Progress': 'bg-[#0A1B14] text-[#F5A623] border-[#F5A623]/40',
  Planned: 'bg-[#0A1B14] text-[#71877B] border-[#16382C]',
};

const statusIcons: Record<StatusBadge, React.FC<{ className?: string }>> = {
  Implemented: CheckCircle2,
  'In Progress': Clock,
  Planned: Zap,
};

const Badge: React.FC<{ status: StatusBadge }> = ({ status }) => {
  const Icon = statusIcons[status];
  return (
    <span
      className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-mono font-medium border ${statusColors[status]}`}
    >
      <Icon className="w-3.5 h-3.5" />
      <span>{status}</span>
    </span>
  );
};

interface TechCapability {
  label: string;
  status: StatusBadge;
}

interface TechLayer {
  icon: React.FC<{ className?: string }>;
  title: string;
  status: StatusBadge;
  description: string;
  capabilities: TechCapability[];
}

const techLayers: TechLayer[] = [
  {
    icon: Eye,
    title: 'Computer Vision',
    status: 'Implemented',
    description:
      'AI-assisted species detection and classification using deep neural models applied to optical video streams and FLIR thermal imagery. The model classifies wildlife species, computes spatial bounding boxes, and categorises encounter risk levels in real time.',
    capabilities: [
      { label: 'Wildlife species detection and classification (Elephant, Tiger, Rhino)', status: 'Implemented' },
      { label: 'Localized confidence scoring & proximity bounding', status: 'Implemented' },
      { label: 'Human-in-the-loop review & false-trigger suppression', status: 'Implemented' },
      { label: 'Multi-stream concurrent inference pipeline', status: 'Implemented' },
      { label: 'Edge-optimized FLIR thermal nocturnal inference', status: 'In Progress' },
    ],
  },
  {
    icon: Navigation,
    title: 'Airborne UAV Telemetry',
    status: 'In Progress',
    description:
      'Aerial surveillance flight management for remote reserve sectors. Features simulated UAV telemetry streaming, repeatable waypoint patrol corridors, attitude holding, and real-time flight control integration designed for ArduPilot MAVLink systems.',
    capabilities: [
      { label: 'Simulated drone fleet with live attitude & altitude telemetry', status: 'Implemented' },
      { label: 'Mission waypoint corridor planning and loiter holding', status: 'Implemented' },
      { label: 'Real-time telemetry and battery consumption tracking', status: 'Implemented' },
      { label: 'ArduPilot SITL simulation bridge', status: 'In Progress' },
      { label: 'Autonomous canopy clearance & obstacle avoidance', status: 'Planned' },
    ],
  },
  {
    icon: Map,
    title: 'Geospatial Intelligence',
    status: 'Implemented',
    description:
      'GIS risk mapping with Leaflet-based visualization of animal sightings, predictive corridor risk heatmaps, device tracking, and railway buffer zones. Multi-layer spatial data facilitates informed operational decisions before conflict incidents escalate.',
    capabilities: [
      { label: 'Interactive GIS tactical map with real-time incident overlays', status: 'Implemented' },
      { label: 'Corridor buffer risk zones and proximity threshold warnings', status: 'Implemented' },
      { label: 'Railway collision zone monitoring (Kaziranga & North Bengal)', status: 'Implemented' },
      { label: 'Historical migration density and corridor choke point analytics', status: 'Implemented' },
      { label: 'Predictive herd trajectory vector modeling', status: 'Planned' },
    ],
  },
  {
    icon: Cpu,
    title: 'Connected Hardware & Edge IoT',
    status: 'In Progress',
    description:
      'Demonstration edge computing architecture using ESP32-S3-CAM modules for on-site camera capture and ESP32 microcontrollers for acoustic and seismic sensor data. Connects ground telemetry directly to the central dispatch console via WebSocket streaming.',
    capabilities: [
      { label: 'WebSocket real-time telemetry streaming and event pub/sub', status: 'Implemented' },
      { label: 'ESP32-S3-CAM image capture and edge frame encoding', status: 'In Progress' },
      { label: 'ESP32 sensor telemetry and solar health monitoring', status: 'In Progress' },
      { label: 'Solar-powered remote field node enclosures', status: 'In Progress' },
      { label: 'Low-power LoRaWAN mesh fallback for deep canopy zones', status: 'Planned' },
    ],
  },
];

export const TechnologyPage: React.FC = () => {
  return (
    <div className="bg-[#06130F] text-[#F2F7F3] min-h-screen pt-24 pb-24 font-sans selection:bg-[#00D6A2] selection:text-[#06130F]">
      {/* Hero Banner */}
      <section className="relative pt-12 pb-20 sm:pt-20 sm:pb-28 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(13,33,24,0.7)_0%,rgba(6,19,15,1)_85%)] pointer-events-none" />
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#0D2118] border border-[#16382C] text-[#00D6A2] text-xs font-mono uppercase tracking-widest mb-6">
            <span>ENGINEERING & SYSTEMS ARCHITECTURE</span>
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#F2F7F3] tracking-tight mb-5">
            Platform & Technology
          </h1>
          <p className="text-lg sm:text-xl text-[#A8B9B0] max-w-2xl mx-auto leading-relaxed">
            A multi-layered architecture uniting edge computer vision, airborne telemetry, geospatial intelligence, and coordinated field dispatch.
          </p>
        </div>
      </section>

      {/* Technology Layers */}
      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-20">
          {techLayers.map((layer, index) => {
            const isReversed = index % 2 === 1;
            return (
              <div
                key={layer.title}
                className={`flex flex-col ${isReversed ? 'lg:flex-row-reverse' : 'lg:flex-row'} gap-10 lg:gap-14 items-start`}
              >
                {/* Info */}
                <div className="flex-1 space-y-5">
                  <div className="flex items-center flex-wrap gap-3">
                    <div className="w-12 h-12 rounded-xl bg-[#0D2118] border border-[#16382C] flex items-center justify-center text-[#00D6A2] shadow-md">
                      <layer.icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-extrabold text-[#F2F7F3]">{layer.title}</h3>
                    <Badge status={layer.status} />
                  </div>
                  <p className="text-[#A8B9B0] text-base sm:text-lg leading-relaxed">
                    {layer.description}
                  </p>
                </div>

                {/* Capabilities */}
                <div className="flex-1 w-full">
                  <div className="bg-[#0D2118] rounded-2xl border border-[#16382C] p-6 sm:p-8 space-y-4 shadow-xl">
                    <h4 className="text-xs font-mono font-bold text-[#00D6A2] uppercase tracking-wider mb-2">
                      Subsystem Capabilities
                    </h4>
                    {layer.capabilities.map((cap) => (
                      <div
                        key={cap.label}
                        className="flex items-start justify-between gap-4 py-3 border-b border-[#16382C] last:border-0"
                      >
                        <span className="text-[#F2F7F3] text-sm leading-snug">{cap.label}</span>
                        <Badge status={cap.status} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Architecture Diagram */}
      <section className="py-20 sm:py-24 bg-[#0A1B14] border-y border-[#16382C] my-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#00D6A2] bg-[#0D2118] border border-[#16382C] px-3.5 py-1.5 rounded-full inline-block mb-3">
              END-TO-END TELEMETRY PIPELINE
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#F2F7F3] tracking-tight">
              Operational Sequence Architecture
            </h2>
          </div>

          {/* Diagram Flow */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              {
                icon: Camera,
                label: 'Field Ingestion',
                sub: 'ESP32-CAM & Drone Stream',
                phase: '01',
              },
              {
                icon: Eye,
                label: 'Neural Inference',
                sub: 'Fauna Classification Model',
                phase: '02',
              },
              {
                icon: Cpu,
                label: 'Spatial Engine',
                sub: 'Buffer Collision Geofencing',
                phase: '03',
              },
              {
                icon: Layers,
                label: 'Command Shell',
                sub: 'Real-Time React Cockpit',
                phase: '04',
              },
              {
                icon: Radio,
                label: 'Field Dispatch',
                sub: 'Siren & Ranger Deployment',
                phase: '05',
              },
            ].map((step) => (
              <div
                key={step.label}
                className="bg-[#0D2118] rounded-xl border border-[#16382C] p-5 text-center flex flex-col items-center justify-between shadow-lg"
              >
                <div className="w-full flex items-center justify-between text-xs font-mono text-[#00D6A2] mb-3">
                  <span>PHASE</span>
                  <span className="font-bold">{step.phase}</span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-[#0A1B14] border border-[#16382C] flex items-center justify-center mb-3 text-[#00D6A2]">
                  <step.icon className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-[#F2F7F3] text-sm mb-1">{step.label}</h4>
                <p className="text-[#A8B9B0] text-xs">{step.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 sm:py-20 text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#F2F7F3] mb-4">
            Experience the Operational Platform
          </h2>
          <p className="text-[#A8B9B0] text-base sm:text-lg mb-8 max-w-xl mx-auto">
            Explore the live command center to see how drone telemetry, GIS risk maps, and field response operate together.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/app"
              className="inline-flex items-center space-x-2 px-7 py-3.5 rounded-xl bg-[#00D6A2] hover:bg-[#00BF90] text-[#06130F] font-bold transition shadow-lg"
            >
              <span>Launch Command Center</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/research"
              className="inline-flex items-center space-x-2 px-7 py-3.5 rounded-xl border border-[#16382C] bg-[#0D2118] hover:bg-[#10291F] text-[#F2F7F3] font-semibold text-sm transition"
            >
              <span>View Research Papers</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default TechnologyPage;
