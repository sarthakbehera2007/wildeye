import React from 'react';
import { Battery, Wifi, Navigation, ArrowUp, Zap, Radio, CheckCircle, Clock } from 'lucide-react';
import { Device } from '../../types';

interface FleetCardsGridProps {
  devices: Device[];
  selectedDroneId?: number;
  onSelectDrone?: (drone: Device) => void;
}

export const FleetCardsGrid: React.FC<FleetCardsGridProps> = ({
  devices,
  selectedDroneId,
  onSelectDrone,
}) => {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Radio className="w-4 h-4 text-cyan-400" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300 font-mono">
            Active Drone Fleet Telemetry
          </h2>
        </div>
        <span className="text-[11px] font-mono text-slate-500">
          {devices.length} UAVs Online (Simulated)
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {devices.map((drone) => {
          const isSelected = selectedDroneId === drone.id;
          const isLowBattery = drone.battery_pct < 25;

          return (
            <div
              key={drone.id}
              onClick={() => onSelectDrone && onSelectDrone(drone)}
              className={`p-3.5 rounded-lg border transition cursor-pointer relative overflow-hidden flex flex-col justify-between ${
                isSelected
                  ? 'bg-slate-900/90 border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                  : 'bg-slate-900/50 hover:bg-slate-900/80 border-slate-800 hover:border-slate-700'
              }`}
            >
              {/* Card Header */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-mono font-bold text-white tracking-wider">
                      {drone.identifier}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-300 font-sans">
                      {drone.role}
                    </span>
                  </div>

                  <span
                    className={`text-[10px] font-mono uppercase px-1.5 py-0.5 rounded ${
                      drone.status === 'active'
                        ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/40'
                        : drone.status === 'standby'
                        ? 'bg-slate-800 text-slate-400'
                        : 'bg-cyan-950 text-cyan-400 border border-cyan-500/40'
                    }`}
                  >
                    {drone.status}
                  </span>
                </div>

                <p className="text-xs font-medium text-slate-300 truncate mb-3">{drone.name}</p>

                {/* Battery & Signal Gauges */}
                <div className="grid grid-cols-2 gap-2 text-xs font-mono mb-3">
                  <div className="flex items-center space-x-1.5 p-1.5 rounded bg-slate-950 border border-slate-800/80">
                    <Battery
                      className={`w-3.5 h-3.5 ${
                        isLowBattery ? 'text-rose-400 animate-pulse' : 'text-emerald-400'
                      }`}
                    />
                    <span className={isLowBattery ? 'text-rose-400 font-bold' : 'text-slate-200'}>
                      {drone.battery_pct.toFixed(0)}%
                    </span>
                  </div>

                  <div className="flex items-center space-x-1.5 p-1.5 rounded bg-slate-950 border border-slate-800/80">
                    <Wifi className="w-3.5 h-3.5 text-cyan-400" />
                    <span className="text-slate-200">{drone.signal_pct.toFixed(0)}% RF</span>
                  </div>
                </div>

                {/* Telemetry Metrics */}
                <div className="space-y-1 text-[11px] font-mono text-slate-400 border-t border-slate-800/60 pt-2">
                  <div className="flex justify-between">
                    <span>Altitude:</span>
                    <span className="text-cyan-300 font-bold">{drone.altitude_m.toFixed(1)} m</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Speed:</span>
                    <span className="text-emerald-400">{drone.speed_mps.toFixed(1)} m/s</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Heading:</span>
                    <span className="text-amber-300">{drone.heading_deg.toFixed(0)}°</span>
                  </div>
                  <div className="flex justify-between pt-1 text-[10px] text-slate-500">
                    <span>GPS (Demo):</span>
                    <span className="text-slate-400 truncate max-w-[120px]">
                      {drone.lat.toFixed(4)}, {drone.lon.toFixed(4)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Link Protocol & Footer */}
              <div className="mt-3 pt-2 border-t border-slate-800/60 flex items-center justify-between text-[10px] font-mono text-slate-500">
                <span className="truncate max-w-[130px]">{drone.connection_mode.split(' (')[0]}</span>
                <span className="flex items-center text-emerald-400/80">
                  <CheckCircle className="w-2.5 h-2.5 mr-1" /> Ready
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
