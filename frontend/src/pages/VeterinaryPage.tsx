import React, { useState, useEffect } from 'react';
import { HeartPulse, Plus, CheckCircle, Clock, ShieldAlert } from 'lucide-react';
import { VeterinaryCase } from '../types';
import { api } from '../services/api';
import { wsService } from '../services/websocket';
import { VeterinaryTimeline } from '../components/dashboard/VeterinaryTimeline';

export const VeterinaryPage: React.FC = () => {
  const [cases, setCases] = useState<VeterinaryCase[]>([]);
  const [loading, setLoading] = useState(true);

  const loadCases = async () => {
    try {
      const data = await api.getVeterinaryCases();
      setCases(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCases();
    const unsub = wsService.on('veterinary.case.updated', () => loadCases());
    return () => unsub();
  }, []);

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-[1920px] mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-3 border-b border-slate-800 gap-2">
        <div>
          <div className="flex items-center space-x-2">
            <HeartPulse className="w-5 h-5 text-rose-400" />
            <h1 className="text-lg font-bold uppercase tracking-wider text-white font-mono">
              Wildlife Veterinary Emergency Response
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Endangered Fauna Clinical Intervention, Snare Rescue & Field Veterinarian Authorization
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <span className="px-2.5 py-1 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300 font-mono text-xs">
            SIMULATED RESCUE PROTOCOLS
          </span>
        </div>
      </div>

      <VeterinaryTimeline
        cases={cases}
        onCaseUpdated={(updated) => {
          setCases((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
        }}
      />

      {/* Case Archive & Medical Protocol Guidelines */}
      <div className="command-card p-5 space-y-3">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-200 font-mono">
          Veterinary SOP & Chief Wildlife Warden Approvals
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-3 rounded bg-slate-950 border border-slate-800 space-y-1">
            <h4 className="font-bold text-cyan-300 font-mono">1. Identification & UAV Monitoring</h4>
            <p className="text-slate-400">
              Maintain safe aerial observation height (&gt;40m AGL) with low-noise quadrotors to minimize animal stress and record continuous herd trajectory.
            </p>
          </div>

          <div className="p-3 rounded bg-slate-950 border border-slate-800 space-y-1">
            <h4 className="font-bold text-amber-300 font-mono">2. Chemical Restraint Authorization</h4>
            <p className="text-slate-400">
              Only licensed veterinarians on the ground may administer medications or sedatives in accordance with Wildlife Protection Act Section 11.
            </p>
          </div>

          <div className="p-3 rounded bg-slate-950 border border-slate-800 space-y-1">
            <h4 className="font-bold text-emerald-300 font-mono">3. Snare Removal & Post-Op Release</h4>
            <p className="text-slate-400">
              Wire snared tissue debridement, topical antiseptics, antibiotic cover, followed by immediate maternal herd reunion in sanctuary core.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
