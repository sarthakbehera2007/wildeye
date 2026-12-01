import React, { useState, useEffect } from 'react';
import { MapPin, Layers, Filter, Compass, AlertTriangle, Shield } from 'lucide-react';
import { Device, WildlifeDetection, Incident } from '../types';
import { api } from '../services/api';
import { RiskMapView } from '../components/dashboard/RiskMapView';

export const RiskMapPage: React.FC = () => {
  const [drones, setDrones] = useState<Device[]>([]);
  const [detections, setDetections] = useState<WildlifeDetection[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lon: number; name: string } | null>(null);

  useEffect(() => {
    Promise.all([api.getDevices(), api.getDetections(), api.getIncidents()]).then(
      ([devs, dets, incs]) => {
        setDrones(devs);
        setDetections(dets);
        setIncidents(incs);
      }
    );
  }, []);

  return (
    <div className="p-4 sm:p-6 space-y-4 max-w-[1920px] mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-3 border-b border-slate-800 gap-2">
        <div>
          <div className="flex items-center space-x-2">
            <MapPin className="w-5 h-5 text-cyan-400" />
            <h1 className="text-lg font-bold uppercase tracking-wider text-white font-mono">
              Tactical Wildlife Risk GIS Map
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Geographic Information System • Forest Monitoring Boundary, Human Corridors & Real-Time Airframe Positions
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <span className="px-2.5 py-1 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300 font-mono text-xs">
            SAMPLE GIS COORDINATES (DEMO)
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Main Map */}
        <div className="lg:col-span-9">
          <RiskMapView
            drones={drones}
            detections={detections}
            incidents={incidents}
            selectedLocation={selectedLocation}
            height="700px"
          />
        </div>

        {/* Legend & Location Navigator */}
        <div className="lg:col-span-3 space-y-4">
          <div className="command-card p-4 space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-wider text-slate-300 flex items-center">
              <Layers className="w-4 h-4 text-cyan-400 mr-2" /> GIS Map Layers
            </h3>

            <div className="space-y-2 text-xs font-mono">
              <div className="flex items-center justify-between p-2 rounded bg-slate-950 border border-slate-800">
                <span className="flex items-center text-emerald-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 mr-2 shadow-[0_0_8px_#10b981]"></span>
                  Core Sanctuary Boundary
                </span>
                <span className="text-[10px] text-slate-500">Polygon</span>
              </div>

              <div className="flex items-center justify-between p-2 rounded bg-slate-950 border border-slate-800">
                <span className="flex items-center text-cyan-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 mr-2 shadow-[0_0_8px_#06b6d4]"></span>
                  Autonomous UAV Fleet
                </span>
                <span className="text-[10px] text-slate-500">4 Active</span>
              </div>

              <div className="flex items-center justify-between p-2 rounded bg-slate-950 border border-slate-800">
                <span className="flex items-center text-amber-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400 mr-2 shadow-[0_0_8px_#f59e0b]"></span>
                  Highway 715 Corridor
                </span>
                <span className="text-[10px] text-slate-500">Speed Limit</span>
              </div>

              <div className="flex items-center justify-between p-2 rounded bg-slate-950 border border-slate-800">
                <span className="flex items-center text-rose-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-400 mr-2 shadow-[0_0_8px_#ef4444]"></span>
                  High-Risk Conflict Zone
                </span>
                <span className="text-[10px] text-slate-500">Buffer</span>
              </div>
            </div>
          </div>

          {/* Quick Fly-To Locations */}
          <div className="command-card p-4 space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-wider text-slate-300">
              Quick Sector Fly-To
            </h3>

            <div className="space-y-1.5">
              {[
                { name: 'Borjuri Agricultural Fringe', lat: 26.585, lon: 93.188 },
                { name: 'Northern Rail Track Section', lat: 26.598, lon: 93.175 },
                { name: 'Diphlu River Wetland Basin', lat: 26.572, lon: 93.191 },
                { name: 'Western Highway 715 Beat', lat: 26.565, lon: 93.142 },
              ].map((loc) => (
                <button
                  key={loc.name}
                  onClick={() => setSelectedLocation(loc)}
                  className="w-full text-left p-2 rounded bg-slate-950 hover:bg-slate-900 border border-slate-800 hover:border-cyan-500/40 text-xs font-mono text-slate-300 transition cursor-pointer"
                >
                  📍 {loc.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
