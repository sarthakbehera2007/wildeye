import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  TrendingUp,
  PieChart as PieIcon,
  Activity,
  Calendar,
  CheckCircle2,
  Clock,
  Plane,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  CartesianGrid,
} from 'recharts';
import { AnalyticsOverview } from '../types';
import { api } from '../services/api';

const COLORS = ['#10b981', '#06b6d4', '#f59e0b', '#ef4444', '#8b5cf6'];

export const AnalyticsPage: React.FC = () => {
  const [data, setData] = useState<AnalyticsOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getAnalyticsOverview()
      .then((res) => setData(res))
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <div className="p-8 text-center text-slate-500 font-mono text-xs">
        Compiling tactical analytics telemetry...
      </div>
    );
  }

  const reviewStats = [
    { name: 'Confirmed', count: data.confirmed_detections, fill: '#10b981' },
    { name: 'Pending', count: data.pending_detections, fill: '#06b6d4' },
    { name: 'Flagged', count: data.flagged_detections, fill: '#f59e0b' },
    { name: 'Rejected', count: data.rejected_detections, fill: '#ef4444' },
  ];

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-[1920px] mx-auto">
      {/* Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-3 border-b border-slate-800 gap-2">
        <div>
          <div className="flex items-center space-x-2">
            <BarChart3 className="w-5 h-5 text-cyan-400" />
            <h1 className="text-lg font-bold uppercase tracking-wider text-white font-mono">
              Wildlife Intelligence & Fleet Analytics
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Aggregated Sensor Metrics • AI Accuracy, Incident Triage Timeline & UAV Availability
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <span className="px-2.5 py-1 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300 font-mono text-xs">
            SIMULATED BENCHMARK DATA
          </span>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="command-card p-4 font-mono">
          <span className="text-[11px] text-slate-400 uppercase">Total AI Detections</span>
          <div className="text-2xl font-bold text-white mt-1">{data.total_detections}</div>
          <span className="text-[10px] text-emerald-400 mt-1 block">
            {data.confirmed_detections} Confirmed by Rangers
          </span>
        </div>

        <div className="command-card p-4 font-mono">
          <span className="text-[11px] text-slate-400 uppercase">Active Incidents</span>
          <div className="text-2xl font-bold text-amber-400 mt-1">{data.active_incidents}</div>
          <span className="text-[10px] text-slate-400 mt-1 block">
            {data.critical_incidents} Critical Priority
          </span>
        </div>

        <div className="command-card p-4 font-mono">
          <span className="text-[11px] text-slate-400 uppercase">Mean Resolution Time</span>
          <div className="text-2xl font-bold text-cyan-400 mt-1">
            {data.incident_resolution_avg_hours} hrs
          </div>
          <span className="text-[10px] text-slate-400 mt-1 block">Triage to Field Clearance</span>
        </div>

        <div className="command-card p-4 font-mono">
          <span className="text-[11px] text-slate-400 uppercase">Drone Fleet Availability</span>
          <div className="text-2xl font-bold text-emerald-400 mt-1">
            {data.drone_availability_pct}%
          </div>
          <span className="text-[10px] text-emerald-400 mt-1 block">
            {data.active_drones} of {data.total_drones} Ready for Sortie
          </span>
        </div>
      </div>

      {/* Chart Grid 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Weekly Alerts & Detection Trend */}
        <div className="command-card p-4 space-y-3">
          <h3 className="text-xs font-mono uppercase tracking-wider text-slate-300">
            7-Day Sensor Alert Volume & AI Sightings Trend
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.alerts_by_day}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="day" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0d1527',
                    borderColor: '#1e293b',
                    color: '#fff',
                    fontSize: '11px',
                    fontFamily: 'monospace',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="detections"
                  stroke="#10b981"
                  strokeWidth={2}
                  name="AI Detections"
                />
                <Line
                  type="monotone"
                  dataKey="incidents"
                  stroke="#ef4444"
                  strokeWidth={2}
                  name="Alert Incidents"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Species Distribution */}
        <div className="command-card p-4 space-y-3">
          <h3 className="text-xs font-mono uppercase tracking-wider text-slate-300">
            Species Sightings Distribution
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.species_distribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} interval={0} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0d1527',
                    borderColor: '#1e293b',
                    color: '#fff',
                    fontSize: '11px',
                    fontFamily: 'monospace',
                  }}
                />
                <Bar dataKey="count" fill="#06b6d4" radius={[4, 4, 0, 0]} name="Animal Count" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Chart Grid 2: Review Triage Status & Severity Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Confirmed vs Rejected vs Pending Review */}
        <div className="command-card p-4 space-y-3">
          <h3 className="text-xs font-mono uppercase tracking-wider text-slate-300">
            AI Detections Verification Status (Confirmed vs Rejected)
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={reviewStats} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis type="number" stroke="#64748b" fontSize={11} />
                <YAxis type="category" dataKey="name" stroke="#64748b" fontSize={11} width={80} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0d1527',
                    borderColor: '#1e293b',
                    color: '#fff',
                    fontSize: '11px',
                    fontFamily: 'monospace',
                  }}
                />
                <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                  {reviewStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Severity Distribution */}
        <div className="command-card p-4 space-y-3">
          <h3 className="text-xs font-mono uppercase tracking-wider text-slate-300">
            Incidents Breakdown by Severity
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.severity_distribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="severity" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0d1527',
                    borderColor: '#1e293b',
                    color: '#fff',
                    fontSize: '11px',
                    fontFamily: 'monospace',
                  }}
                />
                <Bar dataKey="count" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Incidents" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
