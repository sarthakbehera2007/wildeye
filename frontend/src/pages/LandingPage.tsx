import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Eye,
  Navigation,
  Globe,
  Shield,
  ChevronDown,
  ArrowRight,
  Camera,
  ScanSearch,
  ShieldAlert,
  Users,
  Cpu,
  Layers,
  MapPin,
  Radio,
  Activity,
  HeartPulse,
  Brain,
  Send,
  CheckCircle,
  AlertCircle,
  Loader2,
  ExternalLink,
  BarChart3,
  FileCheck2,
  BellRing,
  Plane,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Hero3DScene } from '../components/three/Hero3DScene';
import { WildlifeChallengesSection } from '../components/challenges/WildlifeChallengesSection';

/* ────────────────────────────────────────────────────────────
   A.  CINEMATIC HERO SECTION
   ──────────────────────────────────────────────────────────── */

const HeroSection: React.FC = () => {
  const { isAuthenticated, quickDemoLogin } = useAuth();
  const navigate = useNavigate();
  const [isDemoLaunching, setIsDemoLaunching] = useState(false);

  const handleDemoLaunch = async () => {
    setIsDemoLaunching(true);
    try {
      await quickDemoLogin();
      navigate('/app');
    } catch {
      navigate('/login');
    } finally {
      setIsDemoLaunching(false);
    }
  };

  return (
    <section className="relative min-h-screen flex flex-col justify-center overflow-hidden bg-[#06130F] pt-28 pb-16">
      {/* Background Subtle Gradient Mesh */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_15%,rgba(13,33,24,0.6)_0%,rgba(6,19,15,1)_85%)] pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        {/* Top Text Header */}
        <div className="text-center max-w-4xl mx-auto mb-8 sm:mb-12">
          {/* Eyebrow */}
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#0D2118] border border-[#16382C] text-[#00D6A2] text-xs font-mono uppercase tracking-widest mb-6 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-[#00D6A2] animate-pulse" />
            <span>INTELLIGENCE FOR WILDLIFE CONSERVATION</span>
          </div>

          {/* Master Headline */}
          <h1 className="text-[clamp(2.5rem,5.5vw,5rem)] font-extrabold text-[#F2F7F3] leading-[1.08] tracking-tight mb-6">
            See the wild. Understand the risk.{' '}
            <span className="text-[#00D6A2] block sm:inline">Protect what matters.</span>
          </h1>

          {/* Supporting Text */}
          <p className="max-w-2xl mx-auto text-base sm:text-lg text-[#A8B9B0] leading-relaxed mb-8">
            AI-assisted wildlife monitoring, geospatial risk intelligence and coordinated field response for a safer coexistence between people and wildlife.
          </p>

          {/* Primary & Secondary CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href="#showcase"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl bg-[#00D6A2] hover:bg-[#00BF90] text-[#06130F] font-bold text-sm sm:text-base transition-all shadow-[0_4px_20px_rgba(0,214,162,0.25)] hover:shadow-[0_6px_28px_rgba(0,214,162,0.4)] cursor-pointer"
            >
              <span>Explore WildEye</span>
              <ArrowRight className="w-4 h-4" />
            </a>

            <button
              onClick={handleDemoLaunch}
              disabled={isDemoLaunching}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl border border-[#16382C] hover:border-[#00D6A2]/50 bg-[#0D2118]/80 hover:bg-[#10291F] text-[#F2F7F3] font-semibold text-sm sm:text-base transition-all backdrop-blur-md cursor-pointer disabled:opacity-50"
            >
              {isDemoLaunching ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#00D6A2]" />
                  <span>Launching Demo...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-[#00D6A2]" />
                  <span>View Demo</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* 3D Forest & Drone Scene Container */}
        <div className="w-full my-4">
          <Hero3DScene />
        </div>

        {/* Status Trust Line */}
        <div className="text-center pt-6">
          <p className="text-xs sm:text-sm font-mono text-[#71877B]">
            BUILT FOR CONSERVATION RESEARCH • AUTONOMOUS UAV PATROLS • RAPID FIELD RESPONSE
          </p>
        </div>
      </div>

      {/* Down Scroll Anchor */}
      <div className="mt-8 flex justify-center">
        <a
          href="#showcase"
          className="flex flex-col items-center text-[#71877B] hover:text-[#00D6A2] transition-colors text-xs font-mono tracking-wider animate-bounce"
        >
          <span>EXPLORE PLATFORM CAPABILITIES</span>
          <ChevronDown className="w-4 h-4 mt-1" />
        </a>
      </div>
    </section>
  );
};

/* ────────────────────────────────────────────────────────────
   B.  PRODUCT SHOWCASE SECTION (DJI-INSPIRED 4 VISUAL MODULES)
   ──────────────────────────────────────────────────────────── */

const showcaseModules = [
  {
    id: 'ai-detection',
    badge: 'COMPUTER VISION',
    title: 'AI-Assisted Wildlife Detection',
    subtitle: 'Edge Neural Detection in Optical & Thermal Spectra',
    description:
      'Edge-deployed neural networks process aerial drone streams and stationary trail cameras in real time. Classifies Asian elephants, Bengal tigers, Indian rhinos, and human presence with localized confidence bounds—even under dense Indian forest canopies and during nocturnal crop-raiding windows.',
    points: [
      'Multi-species classification (Elephant, Tiger, Rhino, Boar, Leopard)',
      'Dual optical & FLIR thermal spectrum inference for low-visibility operations',
      'Local edge deployment eliminating reliance on remote cellular uplink',
    ],
    ctaText: 'Explore Vision Architecture',
    ctaLink: '/technology',
    image: 'https://images.unsplash.com/photo-1557050543-4d5f4e07ef46?w=1200&q=80',
    imageAlt: 'Asian elephant herd detected in forest reserve',
    telemetryOverlay: {
      tag: 'FAUNA DETECT: ELEPHANT [HERD]',
      conf: 'CONF: 97.4%',
      coords: '26.578°N, 93.172°E',
    },
    reverse: false,
  },
  {
    id: 'risk-mapping',
    badge: 'GEOSPATIAL INTELLIGENCE',
    title: 'Geospatial Risk Mapping',
    subtitle: 'Dynamic Buffer Zones & Corridor Collision Risk',
    description:
      'Predictive spatial analytics evaluate wildlife herd trajectories relative to railway tracks, agricultural boundaries, and fringe settlements. Automatically computes multi-tier proximity buffers (200m / 500m / 1km) to trigger early warning sirens before animals cross critical railway corridors or human settlements.',
    points: [
      'Real-time proximity alert radius around high-speed railway corridors',
      'Dynamic conflict probability heatmaps based on seasonal migration patterns',
      'Early acoustic & SMS village warnings prior to agricultural perimeter breach',
    ],
    ctaText: 'Review Railway Safety Data',
    ctaLink: '/challenges/railway-collisions',
    image: 'https://images.unsplash.com/photo-1473448912268-2022ce9509d8?w=1200&q=80',
    imageAlt: 'Aerial forest canopy and corridor boundary',
    telemetryOverlay: {
      tag: 'ZONE: RAILWAY KM 48.2 BUFFER',
      conf: 'PROXIMITY: 180M (CRITICAL)',
      coords: 'ALERT STATUS: DISPATCHED',
    },
    reverse: true,
  },
  {
    id: 'drone-observation',
    badge: 'AIRBORNE PLATFORMS',
    title: 'Drone-Assisted Field Observation',
    subtitle: 'Aerial Situational Awareness Above Inaccessible Terrain',
    description:
      'Airborne surveillance extends the operational reach of field rangers across remote riverine islands, dense elephant corridors, and steep terrain. Autonomous waypoint patrol paths and high-definition optical payloads offer clear situational intelligence without disturbing wildlife or endangering ground staff.',
    points: [
      'Autonomous flight paths and repeatable corridor patrol waypoints',
      'Real-time attitude, altitude, and battery reserve telemetry streaming',
      'Loiter hold capability for non-intrusive veterinary health observation',
    ],
    ctaText: 'Inspect Drone Systems',
    ctaLink: '/technology',
    image: 'https://images.unsplash.com/photo-1508614589041-895b88991e3e?w=1200&q=80',
    imageAlt: 'Drone conducting aerial observation over wilderness',
    telemetryOverlay: {
      tag: 'UAV-01 PATROL ACTIVE',
      conf: 'ALT: 52M • SPEED: 14.1 M/S',
      coords: 'BATTERY: 88% • 5.8GHZ LINK',
    },
    reverse: false,
  },
  {
    id: 'field-response',
    badge: 'INCIDENT DISPATCH',
    title: 'Coordinated Wildlife Response',
    subtitle: 'Closed-Loop Incident Management & Rapid Field Care',
    description:
      'When an anomaly or perimeter breach is verified, WildEye connects forest department personnel, veterinary rescue squads, and railway control towers onto a unified incident channel. Transforms airborne detection into rapid, structured field intervention with verifiable resolution audit trails.',
    points: [
      'Multi-agency incident triage pipeline with automated escalation rules',
      'Solar-powered siren actuation for non-lethal community crop deterrence',
      '8-stage veterinary rescue tracking from tranquilization to habitat release',
    ],
    ctaText: 'View Veterinary Protocols',
    ctaLink: '/challenges/veterinary-response',
    image: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=1200&q=80',
    imageAlt: 'Field ranger response coordination in wildlife sanctuary',
    telemetryOverlay: {
      tag: 'INCIDENT #2026-084 DISPATCHED',
      conf: 'VET TEAM ALPHA DEPLOYED',
      coords: 'ETA: 14 MIN • BUFFER SECURED',
    },
    reverse: true,
  },
];

const ProductShowcaseSection: React.FC = () => {
  return (
    <section id="showcase" className="py-24 sm:py-32 bg-[#06130F] text-[#F2F7F3] scroll-mt-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-20 sm:mb-28">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#00D6A2] bg-[#0D2118] border border-[#16382C] px-3.5 py-1.5 rounded-full inline-block mb-4">
            CORE ARCHITECTURE
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#F2F7F3] mb-5">
            Engineered for Coexistence & Rapid Field Intervention
          </h2>
          <p className="text-base sm:text-lg text-[#A8B9B0] leading-relaxed">
            Four substantial modules bridging aerial sensors, spatial intelligence, ground rangers, and wildlife biologists into a single unified operational picture.
          </p>
        </div>

        {/* 4 Alternating Large Modules */}
        <div className="space-y-24 sm:space-y-32">
          {showcaseModules.map((mod) => (
            <div
              key={mod.id}
              className={`flex flex-col ${mod.reverse ? 'lg:flex-row-reverse' : 'lg:flex-row'} items-center gap-10 lg:gap-16`}
            >
              {/* Image / Interface Preview (Large Focal Point) */}
              <div className="w-full lg:w-7/12 relative group">
                <div className="relative rounded-2xl overflow-hidden border border-[#16382C] bg-[#0D2118] shadow-2xl h-[340px] sm:h-[440px]">
                  <img
                    src={mod.image}
                    alt={mod.imageAlt}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  {/* Subtle Gradient Shade */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#06130F] via-transparent to-black/30 pointer-events-none" />

                  {/* Simulated Tactical HUD Overlay on Image */}
                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10 pointer-events-none font-mono text-[11px]">
                    <div className="px-3 py-1.5 rounded-lg bg-[#06130F]/90 border border-[#16382C] text-[#00D6A2] backdrop-blur-md font-bold shadow-md">
                      {mod.telemetryOverlay.tag}
                    </div>
                    <div className="hidden sm:block px-2.5 py-1 rounded bg-[#06130F]/80 border border-[#16382C] text-[#A8B9B0] backdrop-blur-sm text-[10px]">
                      {mod.telemetryOverlay.conf}
                    </div>
                  </div>

                  <div className="absolute bottom-4 left-4 z-10 pointer-events-none font-mono text-[10px] text-[#A8B9B0] bg-[#06130F]/85 border border-[#16382C] px-3 py-1 rounded-md backdrop-blur-sm">
                    {mod.telemetryOverlay.coords}
                  </div>
                </div>
              </div>

              {/* Text Description Column */}
              <div className="w-full lg:w-5/12 space-y-5">
                <span className="text-[11px] font-mono uppercase tracking-widest font-bold text-[#00D6A2] bg-[#0D2118] border border-[#16382C] px-3 py-1 rounded-md inline-block">
                  {mod.badge}
                </span>

                <h3 className="text-2xl sm:text-3xl font-extrabold text-[#F2F7F3] tracking-tight leading-snug">
                  {mod.title}
                </h3>

                <h4 className="text-sm font-semibold text-[#00D6A2]/90">
                  {mod.subtitle}
                </h4>

                <p className="text-sm sm:text-base text-[#A8B9B0] leading-relaxed">
                  {mod.description}
                </p>

                {/* Feature Bullet Points */}
                <ul className="space-y-2.5 pt-2">
                  {mod.points.map((pt, idx) => (
                    <li key={idx} className="flex items-start space-x-2.5 text-xs sm:text-sm text-[#F2F7F3]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#00D6A2] mt-2 shrink-0" />
                      <span className="text-[#A8B9B0]">{pt}</span>
                    </li>
                  ))}
                </ul>

                {/* Contextual CTA */}
                <div className="pt-4">
                  <Link
                    to={mod.ctaLink}
                    className="inline-flex items-center space-x-2 text-xs font-mono font-bold text-[#00D6A2] hover:text-white transition-colors group"
                  >
                    <span>{mod.ctaText}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

/* ────────────────────────────────────────────────────────────
   C.  INTERACTIVE COMMAND CENTRE DASHBOARD PREVIEW
   ──────────────────────────────────────────────────────────── */

const DashboardPreviewSection: React.FC = () => (
  <section className="py-24 sm:py-32 bg-[#06130F] text-[#F2F7F3] border-t border-[#16382C] relative overflow-hidden">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#0D2118] border border-[#16382C] text-[#00D6A2] text-xs font-mono uppercase tracking-widest mb-4">
          <Activity className="w-3.5 h-3.5 text-[#00D6A2]" />
          <span>TACTICAL OPERATIONAL PREVIEW</span>
        </div>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#F2F7F3] mb-4">
          Explore the WildEye Command Centre
        </h2>
        <p className="text-base sm:text-lg text-[#A8B9B0] leading-relaxed">
          High-contrast aerospace interface designed for mission operators, wildlife field rangers, and veterinary dispatchers.
        </p>
      </div>

      {/* Simulated Live UI Mockup Card with Real Demo Indicators */}
      <div className="p-5 sm:p-7 rounded-2xl bg-[#0D2118] border border-[#16382C] shadow-[0_0_50px_rgba(0,0,0,0.7)] relative overflow-hidden">
        {/* Top Operational Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#16382C]">
          <div className="flex items-center space-x-3">
            <span className="w-3 h-3 rounded-full bg-[#00D6A2] animate-pulse" />
            <span className="font-mono text-sm font-bold tracking-wider text-white">
              SECTOR ALPHA COMMAND • KAZIRANGA BUFFER
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#F5A623]/15 border border-[#F5A623]/40 text-[#F5A623]">
              SIMULATED DEMO DATA
            </span>
          </div>

          <div className="flex items-center space-x-3 font-mono text-xs">
            <span className="text-[#A8B9B0]">ACTIVE SORTS: <strong className="text-white">4 UAVs</strong></span>
            <span className="text-[#16382C]">|</span>
            <span className="text-[#A8B9B0]">RADAR LINK: <strong className="text-[#00D6A2]">ONLINE</strong></span>
          </div>
        </div>

        {/* Dashboard Grid Modules */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-5">
          {/* Module 1: Simulated Drone Cockpit / HUD (7 cols) */}
          <div className="lg:col-span-7 rounded-xl bg-[#06130F] border border-[#16382C] p-4 flex flex-col justify-between relative overflow-hidden min-h-[300px]">
            <div className="flex justify-between items-center z-10">
              <div className="flex items-center space-x-2">
                <Plane className="w-4 h-4 text-[#00D6A2]" />
                <span className="font-mono text-xs font-bold text-white uppercase">
                  UAV-01 OPTICAL STREAM • 4K GIMBAL
                </span>
              </div>
              <span className="font-mono text-[10px] text-[#00D6A2] bg-[#00D6A2]/10 px-2 py-0.5 rounded border border-[#00D6A2]/30">
                TELEMETRY (SIMULATED)
              </span>
            </div>

            {/* Stylized Synthetic Horizon / Grid */}
            <div className="relative my-4 h-44 rounded-lg bg-[#0A1B14] border border-[#16382C]/80 flex items-center justify-center overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,214,162,0.12)_0%,transparent_70%)]" />
              {/* Pitch Ladder Lines */}
              <div className="w-32 h-0.5 bg-[#00D6A2]/60 relative">
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 text-[9px] font-mono text-[#00D6A2]">
                  0° HORIZON
                </div>
              </div>
              {/* Bounding Box: Elephant */}
              <div className="absolute top-6 right-10 border-2 border-[#00D6A2] p-2 rounded text-[10px] font-mono text-[#00D6A2] bg-[#06130F]/90">
                <span className="font-bold block">ELEPHANT [HERD]</span>
                <span className="text-[9px] text-[#A8B9B0]">CONF: 97.2% • ID: DET-084</span>
              </div>
            </div>

            {/* Bottom HUD metrics */}
            <div className="grid grid-cols-4 gap-2 text-center font-mono text-[11px] pt-2 border-t border-[#16382C]">
              <div>
                <span className="text-[#71877B] block text-[9px]">ALTITUDE</span>
                <span className="text-white font-bold">52.4 M</span>
              </div>
              <div>
                <span className="text-[#71877B] block text-[9px]">SPEED</span>
                <span className="text-white font-bold">14.1 M/S</span>
              </div>
              <div>
                <span className="text-[#71877B] block text-[9px]">BATTERY</span>
                <span className="text-[#00D6A2] font-bold">88% (42 MIN)</span>
              </div>
              <div>
                <span className="text-[#71877B] block text-[9px]">SIGNAL</span>
                <span className="text-[#00D6A2] font-bold">98% 5.8GHZ</span>
              </div>
            </div>
          </div>

          {/* Module 2: Live Incident & Triage Feed (5 cols) */}
          <div className="lg:col-span-5 rounded-xl bg-[#06130F] border border-[#16382C] p-4 flex flex-col justify-between">
            <div className="flex justify-between items-center pb-2 border-b border-[#16382C]">
              <div className="flex items-center space-x-2">
                <ShieldAlert className="w-4 h-4 text-[#F5A623]" />
                <span className="font-mono text-xs font-bold text-white uppercase">
                  ACTIVE INCIDENTS
                </span>
              </div>
              <span className="text-[10px] font-mono text-[#F5A623]">2 PENDING REVIEW</span>
            </div>

            {/* Incidents List */}
            <div className="space-y-2.5 my-3">
              <div className="p-3 rounded-lg bg-[#0A1B14] border border-[#E05252]/40 flex items-start justify-between">
                <div>
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="w-2 h-2 rounded-full bg-[#E05252]" />
                    <span className="font-mono text-xs font-bold text-white">
                      CRITICAL: Elephant Near Railway Km 48
                    </span>
                  </div>
                  <p className="text-[11px] text-[#A8B9B0]">
                    Herd of 4 within 120m of freight tracks. Rapid deterrent protocol initiated.
                  </p>
                </div>
                <span className="text-[10px] font-mono text-[#E05252] uppercase px-1.5 py-0.5 rounded bg-[#E05252]/10 border border-[#E05252]/30">
                  DISPATCHED
                </span>
              </div>

              <div className="p-3 rounded-lg bg-[#0A1B14] border border-[#F5A623]/40 flex items-start justify-between">
                <div>
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="w-2 h-2 rounded-full bg-[#F5A623]" />
                    <span className="font-mono text-xs font-bold text-white">
                      WARNING: Perimeter Crop Fence Breach
                    </span>
                  </div>
                  <p className="text-[11px] text-[#A8B9B0]">
                    Wild boar sounder moving toward village buffer. Solar siren triggered.
                  </p>
                </div>
                <span className="text-[10px] font-mono text-[#F5A623] uppercase px-1.5 py-0.5 rounded bg-[#F5A623]/10 border border-[#F5A623]/30">
                  MONITORING
                </span>
              </div>
            </div>

            {/* CTA inside preview */}
            <div className="pt-3 border-t border-[#16382C] flex items-center justify-between">
              <span className="text-[11px] font-mono text-[#71877B]">
                REAL-TIME TELEMETRY ENGINE
              </span>
              <Link
                to="/app"
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#00D6A2] hover:bg-[#00BF90] text-[#06130F] text-xs font-mono font-bold transition cursor-pointer"
              >
                <span>Launch Console</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
);

/* ────────────────────────────────────────────────────────────
   D.  OPERATIONAL SEQUENCE: HOW IT WORKS
   ──────────────────────────────────────────────────────────── */

const steps = [
  {
    num: '01',
    title: 'Observe',
    desc: 'Autonomous UAV corridors & stationary trail cameras stream optical and FLIR thermal feeds across remote sectors.',
    icon: Camera,
  },
  {
    num: '02',
    title: 'Detect',
    desc: 'Edge computer vision neural models identify species and count individuals with localized confidence scores.',
    icon: ScanSearch,
  },
  {
    num: '03',
    title: 'Verify',
    desc: 'Duty operators confirm sightings, flag false triggers, and validate species classifications with ground context.',
    icon: FileCheck2,
  },
  {
    num: '04',
    title: 'Alert',
    desc: 'Automated geospatial spatial checks trigger instant sirens and multi-channel warnings to bordering villages.',
    icon: BellRing,
  },
  {
    num: '05',
    title: 'Coordinate',
    desc: 'Authorized response units, veterinary rapid rescue, and railway control towers dispatch on secure channels.',
    icon: Users,
  },
  {
    num: '06',
    title: 'Record',
    desc: 'Incident outcomes, medical intervention reports, and flight telemetry are securely logged in immutable audit records.',
    icon: Shield,
  },
];

const HowItWorksSection: React.FC = () => (
  <section className="py-24 sm:py-32 bg-[#0A1B14] text-[#F2F7F3] border-t border-[#16382C]">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
        <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#00D6A2] bg-[#0D2118] border border-[#16382C] px-3.5 py-1.5 rounded-full inline-block mb-4">
          OPERATIONAL SEQUENCE
        </span>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#F2F7F3] mb-4">
          From Sensor Anomaly to Coordinated Field Resolution
        </h2>
        <p className="text-base sm:text-lg text-[#A8B9B0] leading-relaxed">
          A closed-loop operational workflow uniting airborne observation, human verification, and rapid field intervention.
        </p>
      </div>

      {/* 6-Step Connected Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
        {steps.map((st) => {
          const Icon = st.icon;
          return (
            <div
              key={st.num}
              className="p-6 sm:p-8 bg-[#0D2118] border border-[#16382C] hover:border-[#00D6A2]/50 rounded-2xl flex flex-col justify-between transition-all group shadow-lg"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <span className="text-3xl font-mono font-extrabold text-[#00D6A2]">
                    {st.num}
                  </span>
                  <div className="w-10 h-10 rounded-xl bg-[#0A1B14] border border-[#16382C] text-[#00D6A2] flex items-center justify-center transition-transform group-hover:scale-110">
                    <Icon className="w-5 h-5" />
                  </div>
                </div>

                <h3 className="text-xl font-bold text-[#F2F7F3] mb-2 group-hover:text-[#00D6A2] transition-colors">
                  {st.title}
                </h3>
                <p className="text-sm text-[#A8B9B0] leading-relaxed">
                  {st.desc}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-[#16382C] flex items-center text-[11px] font-mono font-semibold text-[#71877B]">
                <span>PHASE {st.num} ACTIVE</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  </section>
);

/* ────────────────────────────────────────────────────────────
   E.  FIELD COMMUNICATIONS & INQUIRY SECTION
   ──────────────────────────────────────────────────────────── */

const ContactSection: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    organization: '',
    inquiry_type: 'Project Enquiry',
    message: '',
    consent: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setErrorMessage('Please fill in all required fields.');
      return;
    }
    if (!formData.consent) {
      setErrorMessage('Please check the consent box to submit your inquiry.');
      return;
    }

    setIsSubmitting(true);
    try {
      await api.submitContact(formData);
      setSubmitSuccess(true);
      setFormData({
        name: '',
        email: '',
        organization: '',
        inquiry_type: 'Project Enquiry',
        message: '',
        consent: false,
      });
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to submit contact message. Ensure backend is running.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-24 sm:py-32 bg-[#06130F] text-[#F2F7F3] border-t border-[#16382C] scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Description Column */}
          <div className="lg:col-span-5 space-y-6">
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#00D6A2] bg-[#0D2118] border border-[#16382C] px-3.5 py-1.5 rounded-full inline-block">
              COMMUNICATIONS
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#F2F7F3] tracking-tight">
              Initiate Collaboration or Request a Technical Brief
            </h2>
            <p className="text-base text-[#A8B9B0] leading-relaxed">
              We partner with wildlife sanctuaries, state forestry departments, academic research institutions, and conservation NGOs to pilot intelligent airborne monitoring.
            </p>

            <div className="p-5 rounded-2xl bg-[#0D2118] border border-[#16382C] space-y-2.5 font-mono text-xs">
              <div className="text-[#00D6A2] font-bold">OPERATIONAL HEADQUARTERS</div>
              <div className="text-[#A8B9B0]">Sector Alpha Field Station • Kaziranga Corridor Buffer</div>
              <div className="text-[#71877B]">Direct Inquiries: operations@wildeye.org</div>
            </div>
          </div>

          {/* Right Form Column */}
          <div className="lg:col-span-7">
            <div className="p-6 sm:p-8 rounded-2xl bg-[#0D2118] border border-[#16382C] shadow-xl">
              {submitSuccess ? (
                <div className="p-8 rounded-xl bg-[#0A1B14] border border-[#00D6A2]/40 text-center space-y-4">
                  <CheckCircle className="w-12 h-12 text-[#00D6A2] mx-auto" />
                  <h3 className="text-xl font-bold text-white">Inquiry Successfully Transmitted</h3>
                  <p className="text-sm text-[#A8B9B0] max-w-md mx-auto">
                    Thank you for reaching out. Our conservation engineering team has logged your submission in the WildEye registry.
                  </p>
                  <button
                    onClick={() => setSubmitSuccess(false)}
                    className="mt-4 px-5 py-2.5 rounded-xl bg-[#00D6A2] text-[#06130F] font-bold text-xs cursor-pointer hover:bg-[#00BF90] transition"
                  >
                    Send Another Note
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {errorMessage && (
                    <div className="p-3.5 rounded-xl bg-[#E05252]/10 border border-[#E05252]/30 text-[#E05252] text-xs flex items-center space-x-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-mono text-[#A8B9B0] uppercase mb-1.5">
                        Your Full Name *
                      </label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                        className="w-full px-4 py-2.5 rounded-xl bg-[#06130F] border border-[#16382C] text-white text-sm focus:border-[#00D6A2] focus:outline-none focus:ring-1 focus:ring-[#00D6A2]"
                        placeholder="Dr. Maya Lin"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-[#A8B9B0] uppercase mb-1.5">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        required
                        className="w-full px-4 py-2.5 rounded-xl bg-[#06130F] border border-[#16382C] text-white text-sm focus:border-[#00D6A2] focus:outline-none focus:ring-1 focus:ring-[#00D6A2]"
                        placeholder="maya@conservation.org"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-mono text-[#A8B9B0] uppercase mb-1.5">
                        Organization (Optional)
                      </label>
                      <input
                        type="text"
                        value={formData.organization}
                        onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl bg-[#06130F] border border-[#16382C] text-white text-sm focus:border-[#00D6A2] focus:outline-none focus:ring-1 focus:ring-[#00D6A2]"
                        placeholder="Wildlife Research Trust"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-[#A8B9B0] uppercase mb-1.5">
                        Inquiry Category
                      </label>
                      <select
                        value={formData.inquiry_type}
                        onChange={(e) => setFormData({ ...formData, inquiry_type: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl bg-[#06130F] border border-[#16382C] text-white text-sm focus:border-[#00D6A2] focus:outline-none focus:ring-1 focus:ring-[#00D6A2]"
                      >
                        <option value="Project Enquiry">Project Enquiry</option>
                        <option value="Research Collaboration">Research Collaboration</option>
                        <option value="Conservation Partnership">Conservation Partnership</option>
                        <option value="Technical Demonstration">Technical Demonstration</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-[#A8B9B0] uppercase mb-1.5">
                      Message & Mission Requirements *
                    </label>
                    <textarea
                      rows={4}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      required
                      className="w-full px-4 py-2.5 rounded-xl bg-[#06130F] border border-[#16382C] text-white text-sm focus:border-[#00D6A2] focus:outline-none focus:ring-1 focus:ring-[#00D6A2]"
                      placeholder="Outline your reserve terrain, conflict species, or technical integration questions..."
                    />
                  </div>

                  <div className="flex items-center space-x-2 pt-2">
                    <input
                      type="checkbox"
                      id="consent-check"
                      checked={formData.consent}
                      onChange={(e) => setFormData({ ...formData, consent: e.target.checked })}
                      className="w-4 h-4 accent-[#00D6A2] rounded cursor-pointer"
                    />
                    <label htmlFor="consent-check" className="text-xs text-[#A8B9B0] cursor-pointer">
                      I consent to processing this inquiry for technical collaboration and conservation research.
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full flex items-center justify-center space-x-2 px-6 py-3.5 rounded-xl bg-[#00D6A2] hover:bg-[#00BF90] text-[#06130F] font-bold text-sm transition cursor-pointer disabled:opacity-50 mt-4 shadow-lg"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-[#06130F]" />
                        <span>Transmitting to Registry...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Submit Inquiry</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

/* ────────────────────────────────────────────────────────────
   F.  FINAL CALL TO ACTION & FOOTER
   ──────────────────────────────────────────────────────────── */

const FinalCtaSection: React.FC = () => {
  const { isAuthenticated } = useAuth();

  return (
    <section className="py-20 sm:py-28 bg-[#0A1B14] text-[#F2F7F3] relative overflow-hidden text-center border-t border-[#16382C]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,214,162,0.12)_0%,transparent_75%)] pointer-events-none" />

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#00D6A2] mb-4 inline-block">
          MISSION READY
        </span>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight mb-6">
          Technology for safer coexistence.
        </h2>
        <p className="text-base sm:text-lg text-[#A8B9B0] leading-relaxed max-w-2xl mx-auto mb-10">
          Equip field operators with real-time aerial vision, machine intelligence, and authorized intervention workflows.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to={isAuthenticated ? '/app' : '/login'}
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-8 py-3.5 rounded-xl bg-[#00D6A2] hover:bg-[#00BF90] text-[#06130F] font-bold text-sm sm:text-base transition shadow-[0_4px_20px_rgba(0,214,162,0.25)]"
          >
            <span>Explore Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/register"
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-8 py-3.5 rounded-xl border border-[#16382C] hover:border-[#00D6A2]/60 bg-[#06130F]/80 text-white font-semibold text-sm sm:text-base transition"
          >
            <span>Get Started</span>
          </Link>
        </div>
      </div>
    </section>
  );
};

const FooterSection: React.FC = () => (
  <footer className="bg-[#06130F] text-[#F2F7F3] border-t border-[#16382C] py-14">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-10">
        <div>
          <div className="flex items-center space-x-2 mb-4">
            <Link to="/" aria-label="WildEye — Home">
              <img
                src="/assets/wildeye-logo.png"
                alt="WildEye logo"
                className="h-9 w-auto object-contain opacity-95 hover:opacity-100 transition-opacity"
                style={{ maxWidth: '165px' }}
              />
            </Link>
          </div>
          <p className="text-xs text-[#A8B9B0] leading-relaxed">
            AI-assisted wildlife monitoring, autonomous aerial observation, and early conflict mitigation for safe coexistence.
          </p>
          <p className="text-[11px] font-mono text-[#00D6A2] mt-3">
            Detect. Protect. Coexist.
          </p>
        </div>

        <div>
          <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#F2F7F3] mb-4">
            Platform
          </h4>
          <ul className="space-y-2.5 text-xs text-[#A8B9B0]">
            <li><a href="#showcase" className="hover:text-[#00D6A2] transition">Product Showcase</a></li>
            <li><a href="#challenges" className="hover:text-[#00D6A2] transition">Wildlife Challenges</a></li>
            <li><Link to="/technology" className="hover:text-[#00D6A2] transition">Technology Architecture</Link></li>
            <li><Link to="/research" className="hover:text-[#00D6A2] transition">Research Library</Link></li>
            <li><Link to="/about" className="hover:text-[#00D6A2] transition">About WildEye</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#F2F7F3] mb-4">
            Operations
          </h4>
          <ul className="space-y-2.5 text-xs text-[#A8B9B0]">
            <li><Link to="/login" className="hover:text-[#00D6A2] transition">Operator Sign In</Link></li>
            <li><Link to="/register" className="hover:text-[#00D6A2] transition">Create Account</Link></li>
            <li><Link to="/app" className="hover:text-[#00D6A2] transition">Command Center</Link></li>
            <li><a href="#contact" className="hover:text-[#00D6A2] transition">Field Support</a></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#F2F7F3] mb-4">
            Governance
          </h4>
          <ul className="space-y-2.5 text-xs text-[#A8B9B0]">
            <li><Link to="/privacy" className="hover:text-[#00D6A2] transition">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-[#00D6A2] transition">Terms of Service</Link></li>
            <li><span className="text-[#71877B] text-[11px] block mt-2">Open conservation telemetry standards.</span></li>
          </ul>
        </div>
      </div>

      <div className="pt-6 border-t border-[#16382C] flex flex-col sm:flex-row items-center justify-between text-[11px] font-mono text-[#71877B]">
        <p>© {new Date().getFullYear()} WildEye — Intelligence for Wildlife Conservation. All rights reserved.</p>
        <p className="mt-2 sm:mt-0 text-[#A8B9B0]">DESIGNED FOR CONSERVATION RESEARCH & FIELD DEFENSE</p>
      </div>
    </div>
  </footer>
);

/* ────────────────────────────────────────────────────────────
   MASTER LANDING PAGE COMPOSITION
   ──────────────────────────────────────────────────────────── */

export const LandingPage: React.FC = () => {
  const location = useLocation();

  // Scroll to hash target on mount or hash change with proper timing
  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.replace('#', '');
      const element = document.getElementById(targetId);
      if (element) {
        const timer = setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 150);
        return () => clearTimeout(timer);
      }
    }
  }, [location.hash]);

  return (
    <div className="bg-[#06130F] selection:bg-[#00D6A2] selection:text-[#06130F] text-[#F2F7F3]">
      <HeroSection />
      <ProductShowcaseSection />
      <WildlifeChallengesSection />
      <DashboardPreviewSection />
      <HowItWorksSection />
      <ContactSection />
      <FinalCtaSection />
      <FooterSection />
    </div>
  );
};

export default LandingPage;
