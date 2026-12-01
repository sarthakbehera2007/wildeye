import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Crosshair,
  Plane,
  Eye,
  MapPin,
  AlertTriangle,
  ShieldAlert,
  HeartPulse,
  BarChart3,
  History,
  Settings,
  ChevronRight,
} from 'lucide-react';

interface SidebarProps {
  alertCount?: number;
  detectionCount?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ alertCount = 3, detectionCount = 5 }) => {
  const navItems = [
    { name: 'Overview', path: '/app', icon: LayoutDashboard },
    { name: 'Live Mission', path: '/app/live-mission', icon: Crosshair, highlight: true },
    { name: 'Drone Fleet', path: '/app/fleet', icon: Plane },
    { name: 'Wildlife Detection', path: '/app/detections', icon: Eye, badge: detectionCount },
    { name: 'Risk Map', path: '/app/risk-map', icon: MapPin },
    { name: 'Alerts & Incidents', path: '/app/incidents', icon: AlertTriangle, badge: alertCount, badgeColor: 'bg-[#E05252]/20 text-[#E05252] border border-[#E05252]/40' },
    { name: 'Anti-Poaching Review', path: '/app/anti-poaching', icon: ShieldAlert },
    { name: 'Veterinary Response', path: '/app/veterinary', icon: HeartPulse },
    { name: 'Analytics', path: '/app/analytics', icon: BarChart3 },
    { name: 'Mission History', path: '/app/history', icon: History },
    { name: 'Settings', path: '/app/settings', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-[#0A1B14] border-r border-[#16382C] flex flex-col shrink-0 min-h-[calc(100vh-4rem)] z-20">
      <div className="p-3 text-[11px] font-mono uppercase tracking-wider text-[#71877B] px-4">
        Command Navigation
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/app'}
              className={({ isActive }) =>
                `flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition group ${
                  isActive
                    ? 'bg-[#0D2118] border border-[#00D6A2]/40 text-[#00D6A2] shadow-sm font-semibold'
                    : 'text-[#A8B9B0] hover:text-[#F2F7F3] hover:bg-[#0D2118]/70 border border-transparent'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="flex items-center space-x-3">
                    <Icon
                      className={`w-4 h-4 transition-colors ${
                        isActive
                          ? 'text-[#00D6A2]'
                          : 'text-[#71877B] group-hover:text-[#00D6A2]'
                      }`}
                    />
                    <span>{item.name}</span>
                  </div>

                  <div className="flex items-center space-x-1.5">
                    {item.badge !== undefined && item.badge > 0 && (
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                          item.badgeColor || 'bg-[#0D2118] text-[#00D6A2] border border-[#00D6A2]/30'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                    {isActive && (
                      <ChevronRight className="w-3.5 h-3.5 text-[#00D6A2] opacity-80" />
                    )}
                  </div>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Sector Station info box */}
      <div className="p-3.5 m-3 rounded-xl bg-[#0D2118] border border-[#16382C] text-[11px] text-[#A8B9B0]">
        <div className="flex items-center justify-between mb-1">
          <span className="font-semibold text-[#F2F7F3]">Station Alpha</span>
          <span className="w-2 h-2 rounded-full bg-[#00D6A2]"></span>
        </div>
        <p className="text-[#71877B] truncate">Kaziranga Buffer Sector 4</p>
        <p className="font-mono text-[10px] text-[#00D6A2] mt-1">LAT 26.5775° N | LON 93.1711° E</p>
      </div>
    </aside>
  );
};
