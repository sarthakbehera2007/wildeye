import React, { useState, useEffect } from 'react';
import { AlertTriangle, Plus, Filter, RefreshCw } from 'lucide-react';
import { Incident } from '../types';
import { api } from '../services/api';
import { wsService } from '../services/websocket';
import { AlertsIncidentsPanel } from '../components/dashboard/AlertsIncidentsPanel';
import { NewIncidentModal } from '../components/dashboard/NewIncidentModal';

export const AlertsPage: React.FC = () => {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const loadIncidents = async () => {
    try {
      const data = await api.getIncidents();
      setIncidents(data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadIncidents();
    const unsub = wsService.on('incident.updated', () => loadIncidents());
    return () => unsub();
  }, []);

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-[1920px] mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-3 border-b border-slate-800 gap-2">
        <div>
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-rose-400" />
            <h1 className="text-lg font-bold uppercase tracking-wider text-white font-mono">
              Alerts & Incident Command Center
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Emergency Triage, Multi-Agency Ranger Dispatch & Escalation Protocols
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-mono font-bold cursor-pointer transition shadow"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Dispatch New Incident</span>
        </button>
      </div>

      <AlertsIncidentsPanel
        incidents={incidents}
        onIncidentUpdated={(updated) => {
          setIncidents((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
        }}
        onOpenNewIncidentModal={() => setIsModalOpen(true)}
      />

      <NewIncidentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onIncidentCreated={(created) => {
          setIncidents((prev) => [created, ...prev]);
        }}
      />
    </div>
  );
};
