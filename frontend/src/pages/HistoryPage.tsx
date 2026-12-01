import React from 'react';
import { History, Clock, FileText, CheckCircle2, ShieldCheck, AlertCircle } from 'lucide-react';

export const HistoryPage: React.FC = () => {
  const missionLogs = [
    {
      id: 'LOG-MSN-089',
      mission: 'MSN-ALPHA-01 (Buffer Zone Sweep)',
      drone: 'DRONE-01 (WildEye Raptor Alpha)',
      duration: '42 mins',
      date: 'Today, 18:05 UTC',
      sightings: '1 Elephant (Bull), 1 Leopard',
      outcome: 'Normal Waypoint Patrol Completed',
      status: 'Archived',
    },
    {
      id: 'LOG-MSN-088',
      mission: 'MSN-BRAVO-02 (Perimeter Night Thermal)',
      drone: 'DRONE-04 (NightHawk Delta)',
      duration: '55 mins',
      date: 'Yesterday, 22:30 UTC',
      sightings: '2 Human Intrusion Signatures',
      outcome: 'Alert Relayed to Strike Force Alpha',
      status: 'Escalated to Strike Team',
    },
    {
      id: 'LOG-MSN-087',
      mission: 'MSN-GAMMA-01 (Wetland Aerial Mapping)',
      drone: 'DRONE-03 (Kestrel Gamma)',
      duration: '68 mins',
      date: 'Oct 19, 14:15 UTC',
      sightings: '12 Water Buffalo, 4 Rhinoceros',
      outcome: 'High-Resolution Orthomosaic Generated',
      status: 'Archived',
    },
  ];

  const auditEvents = [
    { time: '18:50:12', user: 'Capt. Sarah Vance', action: 'ACKNOWLEDGE_INCIDENT', target: 'INC-2026-101' },
    { time: '18:42:04', user: 'Capt. Sarah Vance', action: 'REVIEW_CONFIRMED', target: 'DET-2026-001 (Asian Elephant)' },
    { time: '18:30:00', user: 'System Telemetry', action: 'TAKEOFF_MISSION', target: 'MSN-ALPHA-01' },
    { time: '18:15:22', user: 'Dr. P. Sharma', action: 'UPDATE_VET_STAGE', target: 'VET-2026-088 -> Approval Pending' },
  ];

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-[1920px] mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-3 border-b border-slate-800 gap-2">
        <div>
          <div className="flex items-center space-x-2">
            <History className="w-5 h-5 text-cyan-400" />
            <h1 className="text-lg font-bold uppercase tracking-wider text-white font-mono">
              Mission Sortie History & System Audit Log
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Archived Flight Paths, Ranger Review Records & Operator Command Traceability
          </p>
        </div>

        <span className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-slate-300 font-mono text-xs">
          Immutable SQLite Audit Log
        </span>
      </div>

      {/* Flight Logs */}
      <div className="command-card p-5 space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-200 font-mono flex items-center">
          <Clock className="w-4 h-4 text-cyan-400 mr-2" /> Recent Autonomous Sortie Logs
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-950/70 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-3">Log ID & Sortie</th>
                <th className="py-2.5 px-2">Assigned Drone</th>
                <th className="py-2.5 px-2">Duration</th>
                <th className="py-2.5 px-2">Date / Time</th>
                <th className="py-2.5 px-2">Key Sightings</th>
                <th className="py-2.5 px-3">Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {missionLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-900/50">
                  <td className="py-3 px-3">
                    <span className="font-bold text-white">{log.id}</span>
                    <span className="text-cyan-400 block text-[11px]">{log.mission}</span>
                  </td>
                  <td className="py-3 px-2 text-slate-300">{log.drone}</td>
                  <td className="py-3 px-2 text-slate-300">{log.duration}</td>
                  <td className="py-3 px-2 text-slate-400">{log.date}</td>
                  <td className="py-3 px-2 text-emerald-400">{log.sightings}</td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px]">
                      {log.outcome}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* System Audit Log Table */}
      <div className="command-card p-5 space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-200 font-mono flex items-center">
          <ShieldCheck className="w-4 h-4 text-emerald-400 mr-2" /> Command Audit Trail
        </h2>

        <div className="space-y-2">
          {auditEvents.map((ev, idx) => (
            <div
              key={idx}
              className="p-2.5 rounded bg-slate-950 border border-slate-800 flex items-center justify-between text-xs font-mono"
            >
              <div className="flex items-center space-x-3">
                <span className="text-slate-500">{ev.time} UTC</span>
                <span className="text-cyan-400 font-bold">{ev.user}</span>
                <span className="text-slate-200">{ev.action}</span>
              </div>
              <span className="text-slate-400">{ev.target}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
