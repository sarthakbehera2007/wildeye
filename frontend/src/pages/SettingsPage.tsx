import React, { useState } from 'react';
import { Settings, Volume2, Shield, RefreshCw, Cpu, Database, Wifi, User, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export const SettingsPage: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [audioAlerts, setAudioAlerts] = useState(true);
  const [autoCenterMap, setAutoCenterMap] = useState(true);
  const [simSpeed, setSimSpeed] = useState('1.0x');
  const [resetMessage, setResetMessage] = useState('');

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleReset = async () => {
    if (confirm('Revert all demo records (drones, missions, incidents) back to clean initial state?')) {
      try {
        const res = await api.resetDemoData();
        setResetMessage(res.message);
        setTimeout(() => setResetMessage(''), 4000);
      } catch (e: any) {
        alert('Reset failed: ' + e.message);
      }
    }
  };

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-4xl mx-auto">
      <div className="flex items-center space-x-2 pb-3 border-b border-slate-800">
        <Settings className="w-5 h-5 text-cyan-400" />
        <h1 className="text-lg font-bold uppercase tracking-wider text-white font-mono">
          System Configuration & Ground Station Preferences
        </h1>
      </div>

      {/* Operator Profile */}
      <div className="command-card p-5 space-y-4">
        <div className="flex items-center space-x-2">
          <User className="w-4 h-4 text-cyan-400" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-200 font-mono">
            Authenticated Operator Profile
          </h2>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3 rounded bg-slate-950 border border-slate-800">
          <div className="flex items-center space-x-3.5">
            <div className="w-12 h-12 rounded-full bg-slate-800 border-2 border-cyan-500/40 flex items-center justify-center text-cyan-400 font-bold text-base">
              {user?.full_name ? user.full_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'OP'}
            </div>
            <div>
              <p className="text-sm font-semibold text-white">{user?.full_name || 'Operator'}</p>
              <p className="text-xs text-slate-400">{user?.email || 'N/A'}</p>
              <span className="inline-block mt-1 text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-emerald-950 border border-emerald-500/30 text-emerald-400">
                Role: {user?.role || 'Viewer'}
              </span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center justify-center space-x-2 px-4 py-2 rounded-lg bg-rose-950/40 border border-rose-500/30 text-rose-300 hover:bg-rose-900/40 text-xs font-mono font-medium transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out Session</span>
          </button>
        </div>
      </div>

      {resetMessage && (
        <div className="p-3 rounded bg-emerald-950 border border-emerald-500/40 text-emerald-300 font-mono text-xs">
          ✓ {resetMessage}
        </div>
      )}

      {/* Operator Preferences */}
      <div className="command-card p-5 space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-200 font-mono">
          Operator Console Preferences
        </h2>

        <div className="space-y-3 text-xs">
          <div className="flex items-center justify-between p-3 rounded bg-slate-950 border border-slate-800">
            <div>
              <span className="font-bold text-slate-200 block">Audible Siren On Critical Incidents</span>
              <span className="text-slate-400 text-[11px]">Play audio frequency when high-risk poaching/conflict alert triggers</span>
            </div>
            <input
              type="checkbox"
              checked={audioAlerts}
              onChange={(e) => setAudioAlerts(e.target.checked)}
              className="w-4 h-4 accent-cyan-500 rounded cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between p-3 rounded bg-slate-950 border border-slate-800">
            <div>
              <span className="font-bold text-slate-200 block">Auto-Center Map On Alert Focus</span>
              <span className="text-slate-400 text-[11px]">Smoothly pan map camera when clicking alert in incident board</span>
            </div>
            <input
              type="checkbox"
              checked={autoCenterMap}
              onChange={(e) => setAutoCenterMap(e.target.checked)}
              className="w-4 h-4 accent-cyan-500 rounded cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between p-3 rounded bg-slate-950 border border-slate-800">
            <div>
              <span className="font-bold text-slate-200 block">Telemetry Simulation Step Rate</span>
              <span className="text-slate-400 text-[11px]">Speed of waypoint movement in simulated mission engine</span>
            </div>
            <select
              value={simSpeed}
              onChange={(e) => setSimSpeed(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded px-2.5 py-1 text-slate-200 font-mono"
            >
              <option value="0.5x">0.5x (Real Time Slow)</option>
              <option value="1.0x">1.0x (Standard Simulation)</option>
              <option value="2.0x">2.0x (Accelerated Demo)</option>
            </select>
          </div>
        </div>
      </div>

      {/* API Endpoints & Health */}
      <div className="command-card p-5 space-y-3 font-mono text-xs">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
          Backend API & Service Endpoints
        </h2>

        <div className="space-y-2 text-slate-400">
          <div className="flex justify-between p-2 rounded bg-slate-950">
            <span>FastAPI Server:</span>
            <span className="text-emerald-400">http://localhost:8000/api/v1</span>
          </div>
          <div className="flex justify-between p-2 rounded bg-slate-950">
            <span>WebSocket Stream:</span>
            <span className="text-emerald-400">ws://localhost:8000/ws/dashboard</span>
          </div>
          <div className="flex justify-between p-2 rounded bg-slate-950">
            <span>Database Backend:</span>
            <span className="text-cyan-400">SQLite + SQLAlchemy Async Engine (wildeye.db)</span>
          </div>
          <div className="flex justify-between p-2 rounded bg-slate-950">
            <span>Interactive Docs:</span>
            <a
              href="http://localhost:8000/docs"
              target="_blank"
              rel="noreferrer"
              className="text-cyan-400 hover:underline"
            >
              http://localhost:8000/docs (Swagger UI)
            </a>
          </div>
        </div>
      </div>

      {/* Demo Reset Panel */}
      <div className="command-card p-5 space-y-3 border-amber-500/30">
        <div className="flex items-center space-x-2">
          <RefreshCw className="w-4 h-4 text-amber-400" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-amber-300 font-mono">
            Demo Environment Management
          </h2>
        </div>
        <p className="text-xs text-slate-400">
          WildEye Stage 1 operates in simulated demo mode. You can reset all database tables, drone positions, and test incidents back to initial seed data at any time.
        </p>

        <button
          onClick={handleReset}
          className="flex items-center space-x-1.5 px-4 py-2 rounded bg-amber-600 hover:bg-amber-500 text-slate-950 text-xs font-mono font-bold cursor-pointer transition shadow"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Reset All Demo Data to Factory Baseline</span>
        </button>
      </div>
    </div>
  );
};
