import React, { useState } from 'react';
import {
  Gamepad2,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ArrowUp,
  ArrowDown,
  RotateCcw,
  Play,
  Pause,
  RefreshCw,
  Camera,
  AlertCircle,
} from 'lucide-react';
import { Device, Mission } from '../../types';
import { api } from '../../services/api';

interface RemoteControlPadProps {
  drones: Device[];
  activeMission: Mission | null;
  onMissionUpdated?: (mission: Mission) => void;
  onResetDemo?: () => void;
}

export const RemoteControlPad: React.FC<RemoteControlPadProps> = ({
  drones,
  activeMission,
  onMissionUpdated,
  onResetDemo,
}) => {
  const [selectedDroneId, setSelectedDroneId] = useState<string>(
    drones[0]?.id ? String(drones[0].id) : '1'
  );
  const [isNudging, setIsNudging] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<string>('Ready for flight commands');

  const missionId = activeMission?.id || 1;

  const handleNudge = async (direction?: string, altDelta?: number, headingDelta?: number) => {
    setIsNudging(true);
    setActionFeedback(`Simulated nudge: ${direction || ''} ${altDelta ? altDelta + 'm' : ''}`);
    try {
      const updated = await api.controlMission(missionId, {
        direction,
        altitude_delta: altDelta,
        heading_delta: headingDelta,
        operator: 'Virtual Ground Control Pad',
      });
      if (onMissionUpdated) onMissionUpdated(updated);
    } catch (err: any) {
      setActionFeedback(`Error: ${err.message}`);
    } finally {
      setIsNudging(false);
    }
  };

  const handleStart = async () => {
    setActionFeedback('Sending TAKEOFF & START command...');
    try {
      const updated = await api.startMission(missionId, 'Command Operator');
      if (onMissionUpdated) onMissionUpdated(updated);
      setActionFeedback('Mission started successfully (Simulated)');
    } catch (err: any) {
      setActionFeedback(`Error: ${err.message}`);
    }
  };

  const handlePause = async () => {
    setActionFeedback('Sending LOITER / HOVER PAUSE command...');
    try {
      const updated = await api.pauseMission(missionId, 'Command Operator');
      if (onMissionUpdated) onMissionUpdated(updated);
      setActionFeedback('Mission paused — Drone in hover state (Simulated)');
    } catch (err: any) {
      setActionFeedback(`Error: ${err.message}`);
    }
  };

  const handleResume = async () => {
    setActionFeedback('Sending RESUME ROUTE command...');
    try {
      const updated = await api.resumeMission(missionId, 'Command Operator');
      if (onMissionUpdated) onMissionUpdated(updated);
      setActionFeedback('Route patrol resumed (Simulated)');
    } catch (err: any) {
      setActionFeedback(`Error: ${err.message}`);
    }
  };

  const handleReturnHome = async () => {
    setActionFeedback('Initiating RETURN TO HOME (RTH)...');
    try {
      const updated = await api.returnToHome(missionId, 'Command Operator');
      if (onMissionUpdated) onMissionUpdated(updated);
      setActionFeedback('Drone returning to launch waypoint (Simulated)');
    } catch (err: any) {
      setActionFeedback(`Error: ${err.message}`);
    }
  };

  return (
    <div className="command-card p-4 flex flex-col justify-between">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between pb-2 border-b border-slate-800 mb-3">
          <div className="flex items-center space-x-2">
            <Gamepad2 className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-mono uppercase tracking-wider text-slate-300">
              Virtual Ground Teleoperation Pad
            </span>
          </div>

          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300">
            SIMULATED CONTROLS
          </span>
        </div>

        {/* Drone Selector */}
        <div className="flex items-center space-x-2 mb-3">
          <label className="text-xs font-mono text-slate-400">Target UAV:</label>
          <select
            value={selectedDroneId}
            onChange={(e) => setSelectedDroneId(e.target.value)}
            className="flex-1 bg-slate-950 border border-slate-800 rounded px-2.5 py-1 text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500"
          >
            {drones.map((d) => (
              <option key={d.id} value={d.id}>
                {d.identifier} — {d.name} ({d.role})
              </option>
            ))}
          </select>
        </div>

        {/* Action feedback bar */}
        <div className="p-2 rounded bg-slate-950 border border-slate-800 text-[11px] font-mono text-cyan-300 mb-4 truncate flex items-center justify-between">
          <span className="truncate">» {actionFeedback}</span>
          {isNudging && <span className="animate-spin text-cyan-400">⚙</span>}
        </div>

        {/* Directional D-Pad & Altitude Controls */}
        <div className="grid grid-cols-2 gap-4 items-center justify-items-center mb-4">
          {/* Virtual Directional Pad */}
          <div className="flex flex-col items-center space-y-1">
            <span className="text-[10px] font-mono text-slate-500 uppercase mb-1">
              Position Nudge (XY)
            </span>
            <button
              onClick={() => handleNudge('forward')}
              disabled={isNudging}
              className="p-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-cyan-400 text-slate-300 hover:text-cyan-300 cursor-pointer transition shadow active:scale-95"
              title="Fly North / Forward"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => handleNudge('left', 0, -15)}
                disabled={isNudging}
                className="p-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-cyan-400 text-slate-300 hover:text-cyan-300 cursor-pointer transition shadow active:scale-95"
                title="Yaw Left"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="w-8 h-8 rounded-full bg-slate-950 border border-cyan-500/30 flex items-center justify-center text-[10px] font-mono text-cyan-400">
                UAV
              </div>
              <button
                onClick={() => handleNudge('right', 0, 15)}
                disabled={isNudging}
                className="p-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-cyan-400 text-slate-300 hover:text-cyan-300 cursor-pointer transition shadow active:scale-95"
                title="Yaw Right"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <button
              onClick={() => handleNudge('backward')}
              disabled={isNudging}
              className="p-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-cyan-400 text-slate-300 hover:text-cyan-300 cursor-pointer transition shadow active:scale-95"
              title="Fly South / Backward"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>

          {/* Altitude & Camera Tilt Controls */}
          <div className="flex flex-col space-y-2 w-full max-w-[130px]">
            <span className="text-[10px] font-mono text-slate-500 uppercase text-center">
              Altitude (Z)
            </span>
            <button
              onClick={() => handleNudge(undefined, 5.0)}
              disabled={isNudging}
              className="flex items-center justify-center space-x-1.5 py-1.5 px-2 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-cyan-400 text-xs font-mono text-slate-300 hover:text-cyan-300 cursor-pointer transition"
            >
              <ArrowUp className="w-3.5 h-3.5 text-cyan-400" />
              <span>Climb +5m</span>
            </button>
            <button
              onClick={() => handleNudge(undefined, -5.0)}
              disabled={isNudging}
              className="flex items-center justify-center space-x-1.5 py-1.5 px-2 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-cyan-400 text-xs font-mono text-slate-300 hover:text-cyan-300 cursor-pointer transition"
            >
              <ArrowDown className="w-3.5 h-3.5 text-cyan-400" />
              <span>Descend -5m</span>
            </button>
            <button
              onClick={() => setActionFeedback('Gimbal camera centered to 45° depression')}
              className="flex items-center justify-center space-x-1.5 py-1.5 px-2 rounded bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-400 text-[10px] font-mono cursor-pointer transition"
            >
              <Camera className="w-3 h-3 text-slate-400" />
              <span>Center Gimbal</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Mission Action Buttons */}
      <div className="pt-3 border-t border-slate-800 space-y-2">
        <div className="grid grid-cols-2 gap-2">
          {activeMission?.status === 'Active' ? (
            <button
              onClick={handlePause}
              className="flex items-center justify-center space-x-1.5 py-2 px-3 rounded bg-yellow-950/80 hover:bg-yellow-900 border border-yellow-500/50 text-yellow-300 text-xs font-semibold font-mono cursor-pointer transition shadow"
            >
              <Pause className="w-3.5 h-3.5" />
              <span>Pause Route</span>
            </button>
          ) : (
            <button
              onClick={handleResume}
              className="flex items-center justify-center space-x-1.5 py-2 px-3 rounded bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/50 text-emerald-300 text-xs font-semibold font-mono cursor-pointer transition shadow"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Resume Mission</span>
            </button>
          )}

          <button
            onClick={handleReturnHome}
            className="flex items-center justify-center space-x-1.5 py-2 px-3 rounded bg-rose-950/80 hover:bg-rose-900 border border-rose-500/50 text-rose-300 text-xs font-semibold font-mono cursor-pointer transition shadow"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Return to Home</span>
          </button>
        </div>

        <p className="text-[10px] text-slate-500 text-center font-mono">
          Safe Mode: Commands update simulated server telemetry only.
        </p>
      </div>
    </div>
  );
};
