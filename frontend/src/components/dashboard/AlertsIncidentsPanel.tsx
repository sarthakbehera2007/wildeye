import React, { useState } from 'react';
import {
  AlertTriangle,
  ShieldAlert,
  CheckCircle,
  UserPlus,
  ArrowUpRight,
  MapPin,
  Clock,
  Radio,
  FileCheck,
  Plus,
} from 'lucide-react';
import { Incident } from '../../types';
import { api } from '../../services/api';

interface AlertsIncidentsPanelProps {
  incidents: Incident[];
  onIncidentUpdated?: (incident: Incident) => void;
  onFocusLocation?: (loc: { lat: number; lon: number; name: string }) => void;
  onOpenNewIncidentModal?: () => void;
}

export const AlertsIncidentsPanel: React.FC<AlertsIncidentsPanelProps> = ({
  incidents,
  onIncidentUpdated,
  onFocusLocation,
  onOpenNewIncidentModal,
}) => {
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [severityFilter, setSeverityFilter] = useState('All');
  const [assigningId, setAssigningId] = useState<number | null>(null);
  const [responderName, setResponderName] = useState('Sector 3 Quick Reaction Team');
  const [actionLoading, setActionLoading] = useState(false);

  const handleAcknowledge = async (id: number) => {
    setActionLoading(true);
    try {
      const updated = await api.acknowledgeIncident(id, 'Command Operator');
      if (onIncidentUpdated) onIncidentUpdated(updated);
      if (selectedIncident?.id === id) setSelectedIncident(updated);
    } catch (err: any) {
      alert(`Error acknowledging incident: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleAssign = async (id: number) => {
    setActionLoading(true);
    try {
      const updated = await api.assignIncident(id, responderName, '+91 98765-43210', 'Command Operator');
      if (onIncidentUpdated) onIncidentUpdated(updated);
      if (selectedIncident?.id === id) setSelectedIncident(updated);
      setAssigningId(null);
    } catch (err: any) {
      alert(`Error assigning incident: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleEscalate = async (id: number) => {
    const reason = prompt('Enter escalation rationale (e.g., immediate threat to livestock or human settlement):');
    if (!reason) return;
    setActionLoading(true);
    try {
      const updated = await api.escalateIncident(id, reason, 'Command Operator');
      if (onIncidentUpdated) onIncidentUpdated(updated);
      if (selectedIncident?.id === id) setSelectedIncident(updated);
    } catch (err: any) {
      alert(`Error escalating incident: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleResolve = async (id: number) => {
    const notes = prompt('Enter resolution summary (e.g., herd safely directed into deep sanctuary buffer):');
    if (!notes) return;
    setActionLoading(true);
    try {
      const updated = await api.resolveIncident(id, notes, 'Command Operator');
      if (onIncidentUpdated) onIncidentUpdated(updated);
      if (selectedIncident?.id === id) setSelectedIncident(updated);
    } catch (err: any) {
      alert(`Error resolving incident: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleFalsePositive = async (id: number) => {
    const notes = prompt('Reason for marking false positive:');
    if (!notes) return;
    setActionLoading(true);
    try {
      const updated = await api.markFalsePositive(id, notes, 'Command Operator');
      if (onIncidentUpdated) onIncidentUpdated(updated);
      if (selectedIncident?.id === id) setSelectedIncident(updated);
    } catch (err: any) {
      alert(`Error marking false positive: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const filteredIncidents = incidents.filter((inc) => {
    return severityFilter === 'All' || inc.severity === severityFilter;
  });

  return (
    <div className="command-card p-4 space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center space-x-2">
          <AlertTriangle className="w-4 h-4 text-rose-400" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-200 font-mono">
            Active Alerts & Incident Triage
          </h2>
          <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-rose-950 border border-rose-500/30 text-rose-300">
            {filteredIncidents.length} Live
          </span>
        </div>

        <div className="flex items-center space-x-2">
          {/* Severity selector */}
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs font-mono text-slate-300 focus:outline-none focus:border-cyan-500"
          >
            <option value="All">All Severities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          {onOpenNewIncidentModal && (
            <button
              onClick={onOpenNewIncidentModal}
              className="flex items-center space-x-1 px-2.5 py-1 rounded bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 text-xs font-mono cursor-pointer transition shadow"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Report Incident</span>
            </button>
          )}
        </div>
      </div>

      {/* Incident Cards / List */}
      <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
        {filteredIncidents.map((inc) => {
          const isCritical = inc.severity === 'Critical';
          const isHigh = inc.severity === 'High';
          const isSelected = selectedIncident?.id === inc.id;

          return (
            <div
              key={inc.id}
              onClick={() => {
                setSelectedIncident(inc);
                if (onFocusLocation) {
                  onFocusLocation({
                    lat: inc.location_lat,
                    lon: inc.location_lon,
                    name: inc.location_name,
                  });
                }
              }}
              className={`p-3 rounded-lg border transition cursor-pointer relative ${
                isSelected
                  ? 'bg-slate-900/90 border-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.25)]'
                  : 'bg-slate-900/40 hover:bg-slate-900/80 border-slate-800'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-mono font-bold text-cyan-300 tracking-wider">
                      {inc.incident_code}
                    </span>
                    <span
                      className={`text-[10px] font-mono px-2 py-0.2 rounded font-semibold ${
                        isCritical
                          ? 'bg-rose-950 text-rose-400 border border-rose-500/40 animate-pulse'
                          : isHigh
                          ? 'bg-amber-950 text-amber-400 border border-amber-500/40'
                          : 'bg-emerald-950 text-emerald-400 border border-emerald-500/40'
                      }`}
                    >
                      {inc.severity.toUpperCase()}
                    </span>
                    <span className="text-[10px] text-slate-400 font-sans">
                      {inc.category}
                    </span>
                  </div>

                  <h3 className="text-xs font-semibold text-slate-100">{inc.title}</h3>
                  <p className="text-[11px] text-slate-400 line-clamp-2">{inc.description}</p>
                </div>

                <div className="text-right shrink-0">
                  <span
                    className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded font-medium ${
                      inc.status === 'Resolved'
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/30'
                        : inc.status === 'Escalated'
                        ? 'bg-rose-950 text-rose-300 border border-rose-500/40'
                        : inc.status === 'Assigned'
                        ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/40'
                        : 'bg-amber-950 text-amber-300 border border-amber-500/40'
                    }`}
                  >
                    {inc.status}
                  </span>
                  <div className="text-[10px] font-mono text-slate-500 mt-1 flex items-center justify-end">
                    <Clock className="w-2.5 h-2.5 mr-1" />
                    {new Date(inc.created_at).toLocaleTimeString()}
                  </div>
                </div>
              </div>

              {/* Location & Responder strip */}
              <div className="mt-2.5 pt-2 border-t border-slate-800/60 flex flex-wrap items-center justify-between text-[11px] font-mono text-slate-400 gap-1">
                <div className="flex items-center space-x-1 text-slate-300">
                  <MapPin className="w-3 h-3 text-cyan-400" />
                  <span className="truncate max-w-[200px]">{inc.location_name}</span>
                </div>

                <div className="flex items-center space-x-1 text-emerald-400">
                  <UserPlus className="w-3 h-3" />
                  <span>{inc.assigned_responder || 'Unassigned Unit'}</span>
                </div>
              </div>

              {/* Action buttons on card */}
              <div
                className="mt-2.5 pt-2 border-t border-slate-800/60 flex items-center justify-between gap-1"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center space-x-1">
                  {inc.status === 'New' && (
                    <button
                      onClick={() => handleAcknowledge(inc.id)}
                      disabled={actionLoading}
                      className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[10px] font-mono text-slate-200 cursor-pointer transition"
                    >
                      Acknowledge
                    </button>
                  )}

                  <button
                    onClick={() => setAssigningId(assigningId === inc.id ? null : inc.id)}
                    disabled={actionLoading}
                    className="px-2 py-1 rounded bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/30 text-[10px] font-mono text-cyan-300 cursor-pointer transition"
                  >
                    Assign Responder
                  </button>

                  {inc.status !== 'Escalated' && inc.status !== 'Resolved' && (
                    <button
                      onClick={() => handleEscalate(inc.id)}
                      disabled={actionLoading}
                      className="px-2 py-1 rounded bg-rose-950 hover:bg-rose-900 border border-rose-500/30 text-[10px] font-mono text-rose-300 cursor-pointer transition"
                    >
                      Escalate
                    </button>
                  )}
                </div>

                <div className="flex items-center space-x-1">
                  {inc.status !== 'Resolved' && (
                    <button
                      onClick={() => handleResolve(inc.id)}
                      disabled={actionLoading}
                      className="px-2 py-1 rounded bg-emerald-950 hover:bg-emerald-900 border border-emerald-500/30 text-[10px] font-mono text-emerald-300 cursor-pointer transition"
                    >
                      Resolve
                    </button>
                  )}

                  <button
                    onClick={() => handleFalsePositive(inc.id)}
                    disabled={actionLoading}
                    className="px-1.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-[10px] font-mono text-slate-400 cursor-pointer transition"
                    title="Mark False Positive"
                  >
                    False Pos
                  </button>
                </div>
              </div>

              {/* In-card responder assignment dropdown */}
              {assigningId === inc.id && (
                <div
                  className="mt-2 p-2 rounded bg-slate-950 border border-cyan-500/40 flex items-center space-x-2 text-xs font-mono"
                  onClick={(e) => e.stopPropagation()}
                >
                  <select
                    value={responderName}
                    onChange={(e) => setResponderName(e.target.value)}
                    className="flex-1 bg-slate-900 border border-slate-800 rounded px-2 py-1 text-slate-200 text-xs"
                  >
                    <option value="Sector 3 Quick Reaction Team">Sector 3 Quick Reaction Team</option>
                    <option value="Anti-Poaching Strike Force Alpha">Anti-Poaching Strike Force Alpha</option>
                    <option value="Dr. Sharma Mobile Vet Unit">Dr. Sharma Mobile Wildlife Vet Unit</option>
                    <option value="Village Wildlife Defense Committee">Village Wildlife Defense Committee</option>
                  </select>
                  <button
                    onClick={() => handleAssign(inc.id)}
                    disabled={actionLoading}
                    className="px-2.5 py-1 rounded bg-cyan-600 hover:bg-cyan-500 text-white font-bold cursor-pointer transition"
                  >
                    Dispatch
                  </button>
                </div>
              )}
            </div>
          );
        })}

        {filteredIncidents.length === 0 && (
          <div className="p-6 text-center text-slate-500 text-xs font-mono">
            No active incidents matching severity criteria.
          </div>
        )}
      </div>
    </div>
  );
};
