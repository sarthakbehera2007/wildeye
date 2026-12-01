import React, { useState } from 'react';
import { HeartPulse, CheckCircle2, ChevronRight, AlertCircle, UserCheck, ShieldAlert } from 'lucide-react';
import { VeterinaryCase } from '../../types';
import { api } from '../../services/api';

const VET_STAGES: VeterinaryCase['stage'][] = [
  'Incident Detected',
  'Assistance Requested',
  'Approval Pending',
  'Authorized Approval',
  'Team Dispatched',
  'On-Site Assessment',
  'Outcome Recorded',
  'Closed',
];

interface VeterinaryTimelineProps {
  cases: VeterinaryCase[];
  onCaseUpdated?: (updated: VeterinaryCase) => void;
}

export const VeterinaryTimeline: React.FC<VeterinaryTimelineProps> = ({
  cases,
  onCaseUpdated,
}) => {
  const [selectedCaseId, setSelectedCaseId] = useState<number>(cases[0]?.id || 1);
  const [isAdvancing, setIsAdvancing] = useState(false);

  const activeCase = cases.find((c) => c.id === selectedCaseId) || cases[0];

  const currentStageIndex = activeCase
    ? VET_STAGES.indexOf(activeCase.stage as any)
    : 0;

  const handleAdvanceStage = async () => {
    if (!activeCase || currentStageIndex >= VET_STAGES.length - 1) return;
    const nextStage = VET_STAGES[currentStageIndex + 1];

    setIsAdvancing(true);
    try {
      const updated = await api.updateVeterinaryCase(activeCase.id, {
        stage: nextStage,
        operator: 'Chief Ranger (Medical Coord)',
      });
      if (onCaseUpdated) onCaseUpdated(updated);
    } catch (err: any) {
      alert(`Error advancing stage: ${err.message}`);
    } finally {
      setIsAdvancing(false);
    }
  };

  if (!activeCase) {
    return (
      <div className="command-card p-5 text-center text-slate-500 font-mono text-xs">
        No veterinary rescue cases on file.
      </div>
    );
  }

  return (
    <div className="command-card p-4 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-3 border-b border-slate-800 gap-2">
        <div className="flex items-center space-x-2">
          <HeartPulse className="w-4 h-4 text-rose-400" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-200 font-mono">
            Veterinary Emergency & Rescue Coordination
          </h2>
          <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-rose-950 border border-rose-500/30 text-rose-300">
            {activeCase.case_code}
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300">
            SIMULATED VET WORKFLOW
          </span>
          {cases.length > 1 && (
            <select
              value={activeCase.id}
              onChange={(e) => setSelectedCaseId(Number(e.target.value))}
              className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs font-mono text-slate-300"
            >
              {cases.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.case_code} — {c.animal_species}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Case Overview Card */}
      <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="text-sm font-bold text-white font-mono">
              {activeCase.animal_species}
            </span>
            <span className="text-xs text-slate-400 font-mono">
              ({activeCase.estimated_age || 'Age Unknown'})
            </span>
            <span className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-rose-950 text-rose-300 border border-rose-500/30 font-semibold">
              TRIAGE: {activeCase.triage_level.toUpperCase()}
            </span>
          </div>
          <p className="text-xs text-slate-300 max-w-2xl">{activeCase.condition_summary}</p>
        </div>

        <div className="text-right shrink-0 font-mono text-xs text-slate-400 space-y-1">
          <div>
            Team: <span className="text-emerald-400">{activeCase.assigned_team}</span>
          </div>
          <div className="text-[11px] text-slate-500">
            Officer: {activeCase.authorization_officer}
          </div>
        </div>
      </div>

      {/* 8-Stage Progress Step Indicator */}
      <div className="py-2 overflow-x-auto">
        <div className="flex items-center min-w-[700px] justify-between relative">
          {/* Connector line */}
          <div className="absolute top-3 left-4 right-4 h-0.5 bg-slate-800 -z-0"></div>

          {VET_STAGES.map((st, idx) => {
            const isCompleted = idx < currentStageIndex;
            const isCurrent = idx === currentStageIndex;

            return (
              <div key={st} className="flex flex-col items-center relative z-10 px-1 text-center">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-mono font-bold transition-all ${
                    isCompleted
                      ? 'bg-emerald-500 text-slate-950 shadow-[0_0_10px_#10b981]'
                      : isCurrent
                      ? 'bg-cyan-500 text-slate-950 ring-4 ring-cyan-500/20 shadow-[0_0_12px_#06b6d4] animate-pulse'
                      : 'bg-slate-900 border border-slate-700 text-slate-500'
                  }`}
                >
                  {isCompleted ? '✓' : idx + 1}
                </div>
                <span
                  className={`text-[10px] font-mono mt-1.5 leading-tight max-w-[80px] ${
                    isCurrent
                      ? 'text-cyan-300 font-bold'
                      : isCompleted
                      ? 'text-slate-300 font-medium'
                      : 'text-slate-600'
                  }`}
                >
                  {st}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Advance Action & Safety Protocol Notice */}
      <div className="pt-2 border-t border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
        <div className="text-slate-400 flex items-center space-x-1.5 text-[11px] font-mono">
          <ShieldAlert className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>
            Safety Protocol: Non-lethal tracking only. Wildlife Darting/chemical restraint prohibited
            from remote dashboard.
          </span>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          {currentStageIndex < VET_STAGES.length - 1 ? (
            <button
              onClick={handleAdvanceStage}
              disabled={isAdvancing}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/50 text-emerald-300 text-xs font-mono font-bold cursor-pointer transition shadow"
            >
              <span>Advance to: {VET_STAGES[currentStageIndex + 1]}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <span className="px-3 py-1 rounded bg-emerald-950 text-emerald-300 font-mono text-xs border border-emerald-500/40">
              Case Successfully Closed
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
