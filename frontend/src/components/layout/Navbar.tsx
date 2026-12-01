import React, { useState, useEffect } from 'react';
import {
  Shield,
  Radio,
  Bell,
  RefreshCw,
  UserCheck,
  CheckCircle2,
  AlertTriangle,
  Wifi,
  WifiOff,
  Clock,
  Sparkles,
  LogOut
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { wsService, WebSocketStatus } from '../../services/websocket';
import { api } from '../../services/api';

interface NavbarProps {
  onResetDemo?: () => void;
  unreadCount?: number;
  onOpenNotifications?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onResetDemo,
  unreadCount = 3,
  onOpenNotifications,
}) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [wsStatus, setWsStatus] = useState<WebSocketStatus>('disconnected');
  const [currentTime, setCurrentTime] = useState<string>('');
  const [isResetting, setIsResetting] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  useEffect(() => {
    const unsub = wsService.onStatusChange((status) => {
      setWsStatus(status);
    });

    const updateClock = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString('en-US', {
          hour12: false,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }) + ' UTC'
      );
    };

    updateClock();
    const interval = setInterval(updateClock, 1000);

    return () => {
      unsub();
      clearInterval(interval);
    };
  }, []);

  const handleResetClick = async () => {
    if (confirm('Reset all demo data back to baseline state? This will re-seed missions, drones, and incidents.')) {
      setIsResetting(true);
      try {
        await api.resetDemoData();
        setResetSuccess(true);
        if (onResetDemo) onResetDemo();
        setTimeout(() => setResetSuccess(false), 3000);
      } catch (err) {
        alert('Failed to reset demo data. Ensure backend is running.');
      } finally {
        setIsResetting(false);
      }
    }
  };

  return (
    <header className="h-16 border-b border-[#16382C] bg-[#0A1B14]/95 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between z-30 sticky top-0">
      {/* Brand & Tagline */}
      <div className="flex items-center space-x-3.5">
        <Link to="/" aria-label="WildEye — Home" className="flex items-center">
          <img
            src="/assets/wildeye-logo.png"
            alt="WildEye logo"
            className="h-8 w-auto object-contain"
            style={{ maxWidth: '140px' }}
          />
        </Link>
        <div className="hidden sm:block pl-3 border-l border-[#16382C]">
          <div className="flex items-center space-x-2">
            <span className="text-[10px] uppercase font-mono font-semibold px-2 py-0.5 rounded bg-[#0D2118] border border-[#00D6A2]/30 text-[#00D6A2] tracking-wider">
              OPERATIONAL CONSOLE
            </span>
          </div>
          <p className="text-[10px] font-mono text-[#71877B] tracking-wide mt-0.5">
            SECTOR ALPHA COMMAND • 26.578°N, 93.172°E
          </p>
        </div>
      </div>

      {/* Center status badges */}
      <div className="hidden md:flex items-center space-x-3">
        {/* Operating Mode: DEMO MODE Badge */}
        <div className="flex items-center space-x-1.5 px-3 py-1 rounded-lg bg-[#0D2118] border border-[#F5A623]/40 text-[#F5A623] text-xs font-mono font-medium shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-[#F5A623] animate-pulse" />
          <span>SIMULATED DEMO DATA</span>
        </div>

        {/* Real-Time WebSocket Telemetry Link */}
        <div
          className={`flex items-center space-x-1.5 px-3 py-1 rounded-lg border text-xs font-mono transition-colors ${
            wsStatus === 'connected'
              ? 'bg-[#0D2118] border-[#00D6A2]/40 text-[#00D6A2]'
              : wsStatus === 'connecting'
              ? 'bg-[#0D2118] border-[#F5A623]/40 text-[#F5A623]'
              : 'bg-[#0D2118] border-[#E05252]/40 text-[#E05252]'
          }`}
        >
          {wsStatus === 'connected' ? (
            <Wifi className="w-3.5 h-3.5 text-[#00D6A2]" />
          ) : (
            <WifiOff className="w-3.5 h-3.5 text-[#E05252]" />
          )}
          <span className="uppercase text-[11px]">
            {wsStatus === 'connected' ? 'Telemetry Live' : wsStatus}
          </span>
        </div>

        {/* Clock */}
        <div className="flex items-center space-x-1 px-3 py-1 rounded-lg bg-[#0D2118] border border-[#16382C] text-[#A8B9B0] text-xs font-mono">
          <Clock className="w-3.5 h-3.5 text-[#71877B]" />
          <span>{currentTime || '00:00:00 UTC'}</span>
        </div>
      </div>

      {/* Right controls: Reset Demo, Notifications, Operator Profile */}
      <div className="flex items-center space-x-2 sm:space-x-3">
        {/* Reset Demo Data Button */}
        <button
          onClick={handleResetClick}
          disabled={isResetting}
          title="Reset Demo Dataset to baseline"
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#0D2118] hover:bg-[#10291F] border border-[#16382C] hover:border-[#00D6A2]/40 text-[#A8B9B0] hover:text-[#00D6A2] text-xs font-mono font-medium transition cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isResetting ? 'animate-spin text-[#00D6A2]' : ''}`} />
          <span className="hidden sm:inline">
            {resetSuccess ? 'Restored!' : isResetting ? 'Resetting...' : 'Reset Demo'}
          </span>
        </button>

        {/* Notification Bell */}
        <button
          onClick={onOpenNotifications}
          className="relative p-2 rounded-lg bg-[#0D2118] hover:bg-[#10291F] border border-[#16382C] text-[#A8B9B0] hover:text-[#F2F7F3] transition cursor-pointer"
          title="Incident Alerts"
          aria-label="Incident Alerts"
        >
          <Bell className="w-4 h-4 text-[#A8B9B0]" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#E05252] text-[9px] font-bold text-white shadow-md">
              {unreadCount}
            </span>
          )}
        </button>

        {/* Operator Profile */}
        <div className="flex items-center space-x-2 pl-2 border-l border-[#16382C]">
          <div className="w-8 h-8 rounded-full bg-[#0D2118] border border-[#00D6A2]/40 flex items-center justify-center text-[#00D6A2] font-bold text-xs font-mono">
            {user?.full_name ? user.full_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'OP'}
          </div>
          <div className="hidden lg:block text-left leading-tight">
            <p className="text-xs font-medium text-[#F2F7F3]">{user?.full_name || 'Operator'}</p>
            <p className="text-[10px] text-[#00D6A2] font-mono">{user?.role || 'Duty Officer'}</p>
          </div>
          <button
            onClick={handleLogout}
            title="Sign out"
            aria-label="Sign out"
            className="p-1.5 rounded-lg hover:bg-[#0D2118] text-[#71877B] hover:text-[#E05252] transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
