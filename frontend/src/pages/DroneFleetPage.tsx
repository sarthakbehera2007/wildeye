import React, { useState, useEffect } from 'react';
import { Plane, RefreshCw, Compass, ArrowUp, Activity } from 'lucide-react';
import { Device } from '../types';
import { api } from '../services/api';
import { FleetCardsGrid } from '../components/dashboard/FleetCardsGrid';
import { Drone3DTelemetryViewer } from '../components/three/Drone3DTelemetryViewer';

export const DroneFleetPage: React.FC = () => {
  const [drones, setDrones] = useState<Device[]>([]);
  const [selectedDroneId, setSelectedDroneId] = useState<number>(1);
  const [loading, setLoading] = useState(true);

  const loadDrones = async () => {
    try {
      const data = await api.getDevices();
      setDrones(data);
      if (data.length > 0 && !data.find((d) => d.id === selectedDroneId)) {
        setSelectedDroneId(data[0].id);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDrones();
  }, []);

  const activeDrone = drones.find((d) => d.id === selectedDroneId) || drones[0];

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-[1920px] mx-auto text-[#F4F7F2]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-3 border-b border-[#183C30] gap-2">
        <div>
          <div className="flex items-center space-x-2">
            <Plane className="w-5 h-5 text-[#00D6A0]" />
            <h1 className="text-lg font-bold uppercase tracking-wider text-white font-mono">
              Autonomous UAV Fleet Manager
            </h1>
          </div>
          <p className="text-xs text-[#9BAFA7] mt-0.5">
            4 Simulated Quadrotor & Fixed-Wing Airframes • Real-Time 3D Attitude, Battery Health & Telemetry
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#F5B942]/15 border border-[#F5B942]/40 text-[#F5B942]">
            DEMO FLEET
          </span>
          <button
            onClick={loadDrones}
            className="flex items-center space-x-1 px-3 py-1.5 rounded bg-[#07110F] hover:bg-[#0B241C] border border-[#183C30] text-xs font-mono text-[#F4F7F2] cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh Fleet</span>
          </button>
        </div>
      </div>

      {/* 3D Attitude & Selected Airframe Inspector */}
      {activeDrone && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-5">
            <Drone3DTelemetryViewer
              droneIdentifier={activeDrone.identifier}
              altitudeM={activeDrone.altitude_m}
              speedMps={activeDrone.speed_mps}
              headingDeg={activeDrone.heading_deg}
              batteryPct={activeDrone.battery_pct}
              status={activeDrone.status}
              className="h-full"
            />
          </div>

          <div className="lg:col-span-7 command-card p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-2 border-b border-[#183C30] mb-4">
                <div className="flex items-center space-x-2">
                  <Activity className="w-4 h-4 text-[#00D6A0]" />
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-white">
                    Selected Airframe Diagnostics: {activeDrone.identifier}
                  </span>
                </div>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#00D6A0]/15 text-[#00D6A0] border border-[#00D6A0]/30 font-semibold">
                  {activeDrone.status}
                </span>
              </div>

              {/* Drone Selector Pills */}
              <div className="flex flex-wrap gap-2 mb-4">
                {drones.map((d) => (
                  <button
                    key={d.id}
                    onClick={() => setSelectedDroneId(d.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono transition cursor-pointer border ${
                      d.id === activeDrone.id
                        ? 'bg-[#00D6A0] text-[#07110F] font-bold border-[#00D6A0] shadow-[0_0_12px_rgba(0,214,160,0.3)]'
                        : 'bg-[#07110F] text-[#9BAFA7] hover:text-white border-[#183C30]'
                    }`}
                  >
                    {d.identifier} • {d.role}
                  </button>
                ))}
              </div>

              {/* Airframe Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs mb-4">
                <div className="p-2.5 rounded bg-[#07110F] border border-[#183C30]">
                  <span className="text-[10px] text-[#9BAFA7] block">Coordinates</span>
                  <span className="text-white font-bold text-[11px] truncate block">
                    {activeDrone.lat.toFixed(4)}°N, {activeDrone.lon.toFixed(4)}°E
                  </span>
                </div>

                <div className="p-2.5 rounded bg-[#07110F] border border-[#183C30]">
                  <span className="text-[10px] text-[#9BAFA7] block">Altitude AGL</span>
                  <span className="text-[#00D6A0] font-bold text-[11px] block">
                    {activeDrone.altitude_m} M
                  </span>
                </div>

                <div className="p-2.5 rounded bg-[#07110F] border border-[#183C30]">
                  <span className="text-[10px] text-[#9BAFA7] block">Airspeed</span>
                  <span className="text-[#00D6A0] font-bold text-[11px] block">
                    {activeDrone.speed_mps} M/S
                  </span>
                </div>

                <div className="p-2.5 rounded bg-[#07110F] border border-[#183C30]">
                  <span className="text-[10px] text-[#9BAFA7] block">Heading</span>
                  <span className="text-[#C4F36B] font-bold text-[11px] block">
                    {activeDrone.heading_deg}° NW
                  </span>
                </div>
              </div>

              <p className="text-xs text-[#9BAFA7] leading-relaxed">
                Equipped with integrated Pixhawk flight controller running autonomous waypoint hold. Live sensor feed transmitting over 5.8 GHz encrypted telemetry bridge to Ground Station Alpha.
              </p>
            </div>

            <div className="pt-3 border-t border-[#183C30] flex items-center justify-between text-[11px] font-mono text-[#9BAFA7]">
              <span>CONNECTION: {activeDrone.connection_mode}</span>
              <span className="text-[#00D6A0]">SENSORS NOMINAL</span>
            </div>
          </div>
        </div>
      )}

      {/* Fleet Cards Grid */}
      <FleetCardsGrid devices={drones} />

      {/* Fleet Readiness Specs & Maintenance Table */}
      <div className="command-card p-5 space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-200 font-mono">
          Airframe Specifications & Ground Station Links
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-[#07110F] text-[#9BAFA7] border-b border-[#183C30]">
              <tr>
                <th className="py-2.5 px-3">Airframe Call Sign</th>
                <th className="py-2.5 px-2">Role</th>
                <th className="py-2.5 px-2">Flight Controller</th>
                <th className="py-2.5 px-2">Payload Sensor</th>
                <th className="py-2.5 px-2">Comms Frequency</th>
                <th className="py-2.5 px-2">Battery Cycles</th>
                <th className="py-2.5 px-3">Maintenance Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#183C30]/60">
              {drones.map((d) => (
                <tr key={d.id} className="hover:bg-[#07110F]/60">
                  <td className="py-3 px-3">
                    <span className="font-bold text-white">{d.identifier}</span>
                    <span className="text-[#9BAFA7] block text-[11px]">{d.name}</span>
                  </td>
                  <td className="py-3 px-2 text-[#00D6A0]">{d.role}</td>
                  <td className="py-3 px-2 text-slate-300">Pixhawk 6X / ArduCopter 4.5</td>
                  <td className="py-3 px-2 text-slate-300">
                    {d.role === 'Thermal Scan' ? 'FLIR Boson 640 Thermal' : 'Sony RX0 II 4K 60FPS'}
                  </td>
                  <td className="py-3 px-2 text-[#9BAFA7]">{d.connection_mode.split(' (')[0]}</td>
                  <td className="py-3 px-2 text-[#C4F36B]">42 / 300 cycles</td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded bg-[#00D6A0]/10 text-[#00D6A0] border border-[#00D6A0]/30 text-[10px]">
                      Airworthy (Demo)
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
