import React from 'react';
import { X, Bell, AlertTriangle, Check, ArrowRight } from 'lucide-react';
import { Incident } from '../../types';

interface NotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  incidents: Incident[];
  onAcknowledgeIncident?: (id: number) => void;
  onSelectIncident?: (incident: Incident) => void;
}

export const NotificationModal: React.FC<NotificationModalProps> = ({
  isOpen,
  onClose,
  incidents,
  onAcknowledgeIncident,
  onSelectIncident,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end p-4 pt-16 bg-black/60 backdrop-blur-xs">
      <div className="w-full max-w-sm p-4 space-y-3 bg-[#0D2118] border border-[#16382C] rounded-2xl shadow-2xl animate-in fade-in slide-in-from-top-4 duration-200">
        <div className="flex items-center justify-between pb-2 border-b border-[#16382C]">
          <div className="flex items-center space-x-2">
            <Bell className="w-4 h-4 text-[#00D6A2]" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F2F7F3] font-mono">
              Live Alert Notifications
            </h3>
            <span className="px-1.5 py-0.2 rounded bg-[#E05252]/20 text-[#E05252] text-[10px] font-mono border border-[#E05252]/40">
              {incidents.length}
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-[#10291F] text-[#71877B] hover:text-[#F2F7F3] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
          {incidents.map((inc) => (
            <div
              key={inc.id}
              className="p-3 rounded-xl bg-[#0A1B14] border border-[#16382C] hover:border-[#00D6A2]/40 transition"
            >
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-mono text-[#00D6A2] font-bold">
                  {inc.incident_code}
                </span>
                <span
                  className={`text-[9px] font-mono px-1.5 py-0.2 rounded ${
                    inc.severity === 'Critical'
                      ? 'bg-[#E05252]/20 text-[#E05252] border border-[#E05252]/40'
                      : 'bg-[#F5A623]/20 text-[#F5A623] border border-[#F5A623]/40'
                  }`}
                >
                  {inc.severity}
                </span>
              </div>

              <h4 className="text-xs font-semibold text-[#F2F7F3] mt-1 line-clamp-1">{inc.title}</h4>
              <p className="text-[10px] text-[#A8B9B0] mt-0.5 line-clamp-2">{inc.description}</p>

              <div className="mt-2 pt-1.5 border-t border-[#16382C] flex items-center justify-between text-[10px] font-mono">
                <span className="text-[#71877B]">{new Date(inc.created_at).toLocaleTimeString()}</span>
                <div className="flex items-center space-x-2">
                  {inc.status === 'New' && onAcknowledgeIncident && (
                    <button
                      onClick={() => onAcknowledgeIncident(inc.id)}
                      className="text-[#00D6A2] hover:underline font-bold cursor-pointer"
                    >
                      Acknowledge
                    </button>
                  )}
                  {onSelectIncident && (
                    <button
                      onClick={() => {
                        onSelectIncident(inc);
                        onClose();
                      }}
                      className="text-[#00D6A2] hover:text-white flex items-center cursor-pointer"
                    >
                      Inspect <ArrowRight className="w-2.5 h-2.5 ml-0.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}

          {incidents.length === 0 && (
            <div className="py-6 text-center text-[#71877B] text-xs font-mono">
              No recent notifications.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
