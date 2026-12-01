import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { ChallengeItem } from '../../data/challengesData';

interface SourceFooterProps {
  challenge: ChallengeItem;
  className?: string;
}

export const SourceFooter: React.FC<SourceFooterProps> = ({ challenge, className = '' }) => {
  return (
    <div
      className={`pt-4 border-t border-[#16382C] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono ${className}`}
    >
      {/* Publisher & Date Metadata */}
      <div className="space-y-0.5 text-[11px]">
        <div className="text-[#A8B9B0] font-medium truncate max-w-[280px]">
          {challenge.evidence.sourceOrg}
        </div>
        <div className="text-[#71877B] text-[10px]">
          Published {challenge.evidence.publicationDate}
        </div>
      </div>

      {/* Dual Actions: Read More & Read Research */}
      <div className="flex items-center space-x-4 shrink-0">
        <Link
          to={`/challenges/${challenge.slug}`}
          className="inline-flex items-center space-x-1.5 text-[#F2F7F3] hover:text-[#00D6A2] transition-colors font-sans font-semibold text-xs group"
        >
          <span>Read More</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#00D6A2] transition-transform group-hover:translate-x-1" />
        </Link>

        <a
          href={challenge.researchLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center space-x-1 text-[#71877B] hover:text-[#00D6A2] transition-colors text-[11px]"
          title="Open original verified research / official publication"
        >
          <span>Read Research</span>
          <ExternalLink className="w-3 h-3 text-[#00D6A2]" />
        </a>
      </div>
    </div>
  );
};
