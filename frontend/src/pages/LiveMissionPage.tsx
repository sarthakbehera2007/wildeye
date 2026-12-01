import React, { useState, useEffect } from 'react';
import { Crosshair, Navigation, Compass, ArrowUp, Gauge, Shield, Play, Pause, RotateCcw } from 'lucide-react';
import { Mission, Device } from '../types';
import { api } from '../services/api';
import { wsService } from '../services/websocket';
import { RemoteControlPad } from '../components/dashboard/RemoteControlPad';
import { CameraFeedPanel } from '../components/dashboard/CameraFeedPanel';
import { UltrasonicDistancePanel } from '../components/dashboard/UltrasonicDistancePanel';
import { RiskMapView } from '../components/dashboard/RiskMapView';

export const LiveMissionPage: React.FC = () => {
  const [missions, setMissions] = useState<Mission[]>([]);
  const [drones, setDrones] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [m, d] = await Promise.all([api.getMissions(), api.getDevices()]);
      setMissions(m);
      setDrones(d);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const unsub = wsService.on('mission.updated', () => loadData());
    return () => unsub();
  }, []);

  const mission = missions[0] || null;
  const waypoints = mission?.waypoints_json ? JSON.parse(mission.waypoints_json) : [];

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-[1920px] mx-auto">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-3 border-b border-slate-800 gap-2">
        <div>
          <div className="flex items-center space-x-2">
            <Crosshair className="w-5 h-5 text-cyan-400" />
            <h1 className="text-lg font-bold uppercase tracking-wider text-white font-mono">
              Live Mission Execution Cockpit
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time autonomous waypoint tracking, virtual teleoperation & live optical stream
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <span className="px-2.5 py-1 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300 font-mono text-xs font-semibold">
            SIMULATED FLIGHT
          </span>
          <span className="px-2.5 py-1 rounded bg-emerald-950 border border-emerald-500/40 text-emerald-400 font-mono text-xs font-bold">
            {mission?.status.toUpperCase() || 'STANDBY'}
          </span>
        </div>
      </div>

      {/* Main Grid: Left HUD & Camera, Right Waypoints & Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 space-y-5">
          {/* Cockpit Horizon & Metrics */}
          <div className="command-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-mono text-cyan-400">{mission?.mission_code}</span>
                <h2 className="text-base font-bold text-white">{mission?.title}</h2>
              </div>
              <div className="text-right font-mono">
                <span className="text-xs text-slate-400">Progress</span>
                <div className="text-lg font-bold text-cyan-400">
                  {mission?.progress_pct.toFixed(0)}%
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
              <div className="p-3 rounded bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-500 uppercase flex items-center">
                  <ArrowUp className="w-3 h-3 text-cyan-400 mr-1" /> Altitude AGL
                </span>
                <div className="text-lg font-bold text-cyan-300 mt-1">
                  {mission?.current_alt_m.toFixed(1)} m
                </div>
              </div>
              <div className="p-3 rounded bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-500 uppercase flex items-center">
                  <Gauge className="w-3 h-3 text-emerald-400 mr-1" /> Ground Speed
                </span>
                <div className="text-lg font-bold text-emerald-400 mt-1">
                  {mission?.current_speed_mps.toFixed(1)} m/s
                </div>
              </div>
              <div className="p-3 rounded bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-500 uppercase flex items-center">
                  <Compass className="w-3 h-3 text-amber-400 mr-1" /> Yaw Heading
                </span>
                <div className="text-lg font-bold text-amber-300 mt-1">
                  {mission?.current_heading.toFixed(0)}° NE
                </div>
              </div>
              <div className="p-3 rounded bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-500 uppercase">GPS Pos (Demo)</span>
                <div className="text-xs font-bold text-slate-200 mt-1">
                  {mission?.current_lat.toFixed(4)}°N
                </div>
                <div className="text-xs text-slate-400">{mission?.current_lon.toFixed(4)}°E</div>
              </div>
            </div>
          </div>

          {/* Real-time Physical Ultrasonic Distance Panel */}
          <UltrasonicDistancePanel />

          {/* Live Camera View */}
          <CameraFeedPanel />
        </div>

        {/* Right column: Controls & Waypoints */}
        <div className="lg:col-span-4 space-y-5">
          <RemoteControlPad
            drones={drones}
            activeMission={mission}
            onMissionUpdated={(updated) => {
              setMissions((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
            }}
          />

          {/* Waypoints Checklist */}
          <div className="command-card p-4 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-300">
                Waypoint Flight Plan
              </span>
              <span className="text-[10px] font-mono text-cyan-400">
                {waypoints.length} Route Points
              </span>
            </div>

            <div className="space-y-2">
              {waypoints.map((wp: any, idx: number) => {
                const isCurrent = idx === 2; // WP-2 active in demo
                const isPast = idx < 2;

                return (
                  <div
                    key={idx}
                    className={`p-2.5 rounded border text-xs font-mono flex items-center justify-between ${
                      isCurrent
                        ? 'bg-cyan-950/70 border-cyan-400 text-cyan-200'
                        : isPast
                        ? 'bg-slate-950/50 border-slate-800 text-slate-400'
                        : 'bg-slate-900/30 border-slate-800 text-slate-500'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                          isPast
                            ? 'bg-emerald-500 text-slate-950'
                            : isCurrent
                            ? 'bg-cyan-400 text-slate-950 animate-pulse'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {isPast ? '✓' : idx + 1}
                      </span>
                      <span className="font-medium text-white">{wp.name}</span>
                    </div>

                    <div className="text-[11px] text-slate-400">
                      Alt: {wp.alt}m
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
