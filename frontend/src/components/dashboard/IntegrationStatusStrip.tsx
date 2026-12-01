import React from 'react';
import { Cpu, Camera, Radio, Navigation, CheckCircle2, AlertCircle } from 'lucide-react';
import { IntegrationItem } from '../../types';

interface IntegrationStatusStripProps {
  integrations: IntegrationItem[];
}

export const IntegrationStatusStrip: React.FC<IntegrationStatusStripProps> = ({ integrations }) => {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Cpu className="w-4 h-4 text-cyan-400" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-mono">
            Subsystem Hardware & AI Integration Health
          </h2>
        </div>
        <span className="text-[10px] font-mono text-slate-500">
          Stage 1 Architecture Ready
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {integrations.map((item) => {
          const isSimulated = item.status === 'Simulated';
          const isNotConfigured = item.status === 'Not Configured';

          return (
            <div
              key={item.id}
              className="p-3 rounded bg-slate-900/60 border border-slate-800 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-slate-200 font-mono truncate">
                    {item.name}
                  </span>
                  <span
                    className={`text-[9px] font-mono px-1.5 py-0.2 rounded font-semibold ${
                      isSimulated
                        ? 'bg-amber-950 text-amber-300 border border-amber-500/30'
                        : isNotConfigured
                        ? 'bg-slate-800 text-slate-400'
                        : 'bg-emerald-950 text-emerald-300'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 line-clamp-2 mt-1">{item.details}</p>
              </div>

              <div className="mt-2 pt-2 border-t border-slate-800/60 flex items-center justify-between text-[10px] font-mono text-slate-500">
                <span>{item.type.toUpperCase()}</span>
                <span className="truncate max-w-[120px]">{item.endpoint_or_port || 'Local bus'}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
