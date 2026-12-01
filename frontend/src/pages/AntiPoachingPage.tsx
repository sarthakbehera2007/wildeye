import React, { useState } from 'react';
import { ShieldAlert, Radio, Volume2, Flame, MapPin, CheckCircle, AlertTriangle, ShieldCheck } from 'lucide-react';

export const AntiPoachingPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'acoustic' | 'thermal' | 'fence'>('acoustic');
  const [dispatchedId, setDispatchedId] = useState<string | null>(null);

  const acousticAlerts = [
    {
      id: 'ACOUSTIC-902',
      time: '18:14:02 UTC',
      location: 'Sector 4 Ridge Dense Canopy',
      sensor: 'Acoustic Array Mic #07',
      signature: 'Gunshot / High-Impulse Blast Peak (142 dB)',
      confidence: 0.92,
      status: 'Critical Alert',
      severity: 'Critical',
    },
    {
      id: 'ACOUSTIC-901',
      time: '17:42:19 UTC',
      location: 'Western Border Creek',
      sensor: 'Acoustic Array Mic #03',
      signature: 'Chainsaw Mechanical Frequency',
      confidence: 0.84,
      status: 'Investigating',
      severity: 'High',
    },
  ];

  const thermalAnomalies = [
    {
      id: 'THERMAL-401',
      time: '18:22:15 UTC',
      location: 'Sector 4 Boundary Wall Track',
      sensor: 'DRONE-04 NightHawk FLIR',
      signature: '2 Human Heat Signatures with Metal Profiles',
      confidence: 0.94,
      status: 'Active Tracking',
      severity: 'Critical',
    },
  ];

  const handleDispatch = (id: string) => {
    setDispatchedId(id);
    setTimeout(() => {
      alert(`[SIMULATED DISPATCH] Anti-Poaching Strike Force Alpha deployed to coordinates of ${id}. GPS coordinates relayed to tactical handsets.`);
    }, 200);
  };

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-[1920px] mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-3 border-b border-slate-800 gap-2">
        <div>
          <div className="flex items-center space-x-2">
            <ShieldAlert className="w-5 h-5 text-rose-400" />
            <h1 className="text-lg font-bold uppercase tracking-wider text-white font-mono">
              Anti-Poaching Early Warning & Intrusion Review
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Acoustic Gunshot Detection, Smart Fence Fiber-Optic Vibration & Aerial FLIR Thermal Anomaly Grid
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <span className="px-2.5 py-1 rounded bg-rose-950 border border-rose-500/40 text-rose-300 font-mono text-xs font-semibold">
            DEFCON 2 — HIGH PERIMETER THREAT
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 border-b border-slate-800 pb-2 text-xs font-mono">
        <button
          onClick={() => setActiveTab('acoustic')}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded cursor-pointer transition ${
            activeTab === 'acoustic'
              ? 'bg-rose-950 text-rose-300 border border-rose-500/40 font-bold'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Volume2 className="w-4 h-4 text-rose-400" />
          <span>Acoustic Gunshot Sensor Array (2)</span>
        </button>

        <button
          onClick={() => setActiveTab('thermal')}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded cursor-pointer transition ${
            activeTab === 'thermal'
              ? 'bg-amber-950 text-amber-300 border border-amber-500/40 font-bold'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Flame className="w-4 h-4 text-amber-400" />
          <span>Thermal FLIR Human Intrusion (1)</span>
        </button>
      </div>

      {/* List */}
      <div className="space-y-3">
        {(activeTab === 'acoustic' ? acousticAlerts : thermalAnomalies).map((item) => (
          <div
            key={item.id}
            className="command-card p-4 space-y-3 border-l-4 border-l-rose-500"
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-mono text-xs font-bold text-rose-400">{item.id}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-rose-950 text-rose-300 border border-rose-500/30">
                    {item.severity}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">{item.time}</span>
                </div>
                <h3 className="text-sm font-bold text-white mt-1">{item.signature}</h3>
                <p className="text-xs text-slate-400 mt-0.5 flex items-center">
                  <MapPin className="w-3.5 h-3.5 text-cyan-400 mr-1" />
                  {item.location} ({item.sensor})
                </p>
              </div>

              <div className="text-right">
                <span className="text-xs font-mono text-emerald-400">
                  Confidence: {(item.confidence * 100).toFixed(0)}%
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
              <span className="text-[11px] font-mono text-slate-500">
                Protocols: Rapid Response Strike Team #1 on standby (ETA: 8 mins)
              </span>

              <button
                onClick={() => handleDispatch(item.id)}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded bg-rose-600 hover:bg-rose-500 text-white text-xs font-mono font-bold cursor-pointer transition shadow"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>
                  {dispatchedId === item.id ? 'Dispatched' : 'Scramble Anti-Poaching Strike Force'}
                </span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
