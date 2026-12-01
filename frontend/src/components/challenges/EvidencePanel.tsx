import React from 'react';
import { FileText } from 'lucide-react';
import { ChallengeEvidence } from '../../data/challengesData';

interface EvidencePanelProps {
  evidence: ChallengeEvidence;
  className?: string;
}

export const EvidencePanel: React.FC<EvidencePanelProps> = ({ evidence, className = '' }) => {
  return (
    <div
      className={`rounded-xl bg-[#0A1B14] border border-[#16382C] p-4 text-xs font-mono relative overflow-hidden ${className}`}
    >
      {/* Top Header Row with Icon & Label */}
      <div className="flex items-center space-x-2 mb-2 text-[#00D6A2]">
        <FileText className="w-3.5 h-3.5 shrink-0" />
        <span className="font-bold tracking-wider uppercase text-[10px]">
          DOCUMENTED EVIDENCE
        </span>
      </div>

      {/* Statement */}
      <p className="text-[#F2F7F3] font-sans text-xs leading-relaxed mb-3">
        "{evidence.statement}"
      </p>

      {/* Metadata Tags */}
      <div className="space-y-1 text-[10px] text-[#71877B] border-t border-[#16382C] pt-2">
        <div className="flex flex-wrap justify-between gap-1">
          <span className="text-[#A8B9B0]">SCOPE: {evidence.geographicScope}</span>
          <span className="text-[#00D6A2]/90 font-semibold">{evidence.reportingPeriod}</span>
        </div>
      </div>
    </div>
  );
};
