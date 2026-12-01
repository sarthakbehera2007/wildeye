import React from 'react';
import { Crosshair, Compass, Gauge, ArrowUp, AlertCircle, Play, Pause, RotateCcw } from 'lucide-react';
import { Mission } from '../../types';

interface MissionVisualizerProps {
  mission: Mission | null;
  onStart?: () => void;
  onPause?: () => void;
  onResume?: () => void;
  onReturnHome?: () => void;
  loading?: boolean;
}

export const MissionVisualizer: React.FC<MissionVisualizerProps> = ({
  mission,
  onStart,
  onPause,
  onResume,
  onReturnHome,
  loading = false,
}) => {
  if (!mission) {
    return (
      <div className="command-card p-5 flex items-center justify-center h-72 text-slate-500">
        No active mission telemetry.
      </div>
    );
  }

  const waypoints = mission.waypoints_json ? JSON.parse(mission.waypoints_json) : [];

  return (
    <div className="command-card p-5 relative overflow-hidden flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center space-x-2">
          <Crosshair className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
            Tactical Flight Cockpit
          </span>
          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-cyan-950 border border-cyan-500/40 text-cyan-300">
            {mission.mission_code}
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <span className="px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-[10px] font-mono text-amber-300">
            SIMULATED MISSION
          </span>
          <span
            className={`px-2 py-0.5 rounded text-[11px] font-mono font-semibold ${
              mission.status === 'Active'
                ? 'bg-emerald-950/80 border border-emerald-500/50 text-emerald-400'
                : mission.status === 'Paused'
                ? 'bg-yellow-950/80 border border-yellow-500/50 text-yellow-400'
                : 'bg-slate-800 text-slate-300'
            }`}
          >
            {mission.status.toUpperCase()}
          </span>
        </div>
      </div>

      {/* Main Cockpit HUD */}
      <div className="my-4 grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Mission Objective & Coordinates */}
        <div className="md:col-span-2 space-y-3">
          <div>
            <h3 className="text-sm font-semibold text-white tracking-wide">{mission.title}</h3>
            <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">{mission.objective}</p>
          </div>

          {/* Telemetry Gauges HUD */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 font-mono">
            <div className="p-2.5 rounded bg-slate-900/80 border border-slate-800 flex flex-col">
              <span className="text-[10px] text-slate-500 uppercase flex items-center">
                <ArrowUp className="w-3 h-3 text-cyan-400 mr-1" /> Altitude
              </span>
              <span className="text-base font-bold text-cyan-300 mt-1">
                {mission.current_alt_m.toFixed(1)} <span className="text-[10px] text-slate-400">m AGL</span>
              </span>
            </div>

            <div className="p-2.5 rounded bg-slate-900/80 border border-slate-800 flex flex-col">
              <span className="text-[10px] text-slate-500 uppercase flex items-center">
                <Gauge className="w-3 h-3 text-emerald-400 mr-1" /> Speed
              </span>
              <span className="text-base font-bold text-emerald-400 mt-1">
                {mission.current_speed_mps.toFixed(1)} <span className="text-[10px] text-slate-400">m/s</span>
              </span>
            </div>

            <div className="p-2.5 rounded bg-slate-900/80 border border-slate-800 flex flex-col">
              <span className="text-[10px] text-slate-500 uppercase flex items-center">
                <Compass className="w-3 h-3 text-amber-400 mr-1" /> Heading
              </span>
              <span className="text-base font-bold text-amber-300 mt-1">
                {mission.current_heading.toFixed(0)}° <span className="text-[10px] text-slate-400">NE</span>
              </span>
            </div>

            <div className="p-2.5 rounded bg-slate-900/80 border border-slate-800 flex flex-col">
              <span className="text-[10px] text-slate-500 uppercase">GPS Pos (Demo)</span>
              <span className="text-[11px] font-bold text-slate-200 mt-1 leading-tight truncate">
                {mission.current_lat.toFixed(4)}°N
              </span>
              <span className="text-[10px] text-slate-400 truncate">
                {mission.current_lon.toFixed(4)}°E
              </span>
            </div>
          </div>
        </div>

        {/* Flight Horizon & Radar Compass Simulation Graphic */}
        <div className="relative rounded-lg bg-slate-950 border border-slate-800 flex flex-col items-center justify-center p-3 overflow-hidden min-h-[120px]">
          {/* Subtle radar circle grid */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
            <div className="w-24 h-24 rounded-full border border-cyan-400"></div>
            <div className="w-16 h-16 rounded-full border border-cyan-400 absolute"></div>
            <div className="w-8 h-8 rounded-full border border-cyan-400 absolute"></div>
            <div className="w-full h-[1px] bg-cyan-400 absolute"></div>
            <div className="h-full w-[1px] bg-cyan-400 absolute"></div>
          </div>

          {/* Sweeping radar scanner line */}
          <div className="absolute w-24 h-24 rounded-full border border-transparent border-t-cyan-400/80 radar-sweep pointer-events-none"></div>

          {/* Drone icon oriented by heading */}
          <div
            className="relative z-10 transition-transform duration-500"
            style={{ transform: `rotate(${mission.current_heading}deg)` }}
          >
            <div className="w-8 h-8 rounded-full bg-cyan-500/20 border border-cyan-400 flex items-center justify-center text-cyan-300 shadow-[0_0_12px_rgba(6,182,212,0.6)]">
              <ArrowUp className="w-4 h-4 text-cyan-300" />
            </div>
          </div>

          <div className="mt-2 text-[10px] font-mono text-slate-400 z-10">
            Target WP-3 (2.4 km)
          </div>
        </div>
      </div>

      {/* Waypoint Progress Bar & Action Strip */}
      <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="w-full sm:flex-1">
          <div className="flex justify-between text-xs font-mono text-slate-400 mb-1">
            <span>Route Progress</span>
            <span className="text-cyan-400 font-bold">{mission.progress_pct.toFixed(0)}%</span>
          </div>
          <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800">
            <div
              className="bg-gradient-to-r from-cyan-500 to-emerald-400 h-full transition-all duration-500"
              style={{ width: `${mission.progress_pct}%` }}
            ></div>
          </div>
        </div>

        {/* Quick flight control buttons */}
        <div className="flex items-center space-x-2 shrink-0">
          {mission.status === 'Active' ? (
            <button
              onClick={onPause}
              disabled={loading}
              className="flex items-center space-x-1 px-3 py-1.5 rounded bg-yellow-950/60 hover:bg-yellow-900 border border-yellow-500/40 text-yellow-300 text-xs font-medium cursor-pointer transition"
            >
              <Pause className="w-3.5 h-3.5" />
              <span>Loiter Pause</span>
            </button>
          ) : (
            <button
              onClick={onResume || onStart}
              disabled={loading}
              className="flex items-center space-x-1 px-3 py-1.5 rounded bg-emerald-950/60 hover:bg-emerald-900 border border-emerald-500/40 text-emerald-300 text-xs font-medium cursor-pointer transition"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Resume Flight</span>
            </button>
          )}

          <button
            onClick={onReturnHome}
            disabled={loading}
            className="flex items-center space-x-1 px-3 py-1.5 rounded bg-rose-950/60 hover:bg-rose-900 border border-rose-500/40 text-rose-300 text-xs font-medium cursor-pointer transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>RTH</span>
          </button>
        </div>
      </div>
    </div>
  );
};
