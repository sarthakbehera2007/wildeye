import React from 'react';
import { Link } from 'react-router-dom';
import { ChallengeItem } from '../../data/challengesData';
import { EvidencePanel } from './EvidencePanel';
import { SourceFooter } from './SourceFooter';

interface ChallengeCardProps {
  challenge: ChallengeItem;
  className?: string;
}

export const ChallengeCard: React.FC<ChallengeCardProps> = ({ challenge, className = '' }) => {
  return (
    <article
      className={`rounded-2xl bg-[#0D2118] border border-[#16382C] hover:border-[#00D6A2]/50 transition-all duration-300 flex flex-col justify-between overflow-hidden group shadow-xl ${className}`}
    >
      {/* 1. Wildlife Photograph with Subtle Zoom on Hover */}
      <div className="relative h-56 sm:h-64 w-full overflow-hidden bg-[#06130F]">
        <img
          src={challenge.photoUrl}
          alt={challenge.headline}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        {/* Soft Vignette Gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0D2118] via-[#0D2118]/20 to-black/30" />

        {/* Number Badge & Category Pill */}
        <div className="absolute top-4 left-4 flex items-center space-x-2.5 z-10 font-mono">
          <span className="w-8 h-8 rounded-lg bg-[#06130F]/90 border border-[#16382C] text-[#00D6A2] font-bold text-xs flex items-center justify-center backdrop-blur-md shadow-md">
            {challenge.number}
          </span>
          <span className="text-[10px] tracking-wider uppercase font-semibold text-[#F2F7F3] bg-[#06130F]/85 border border-[#16382C] px-3 py-1 rounded-md backdrop-blur-md">
            {challenge.category}
          </span>
        </div>
      </div>

      {/* 2. Text & Evidence Body */}
      <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between space-y-4">
        <div>
          {/* Problem Headline */}
          <h3 className="text-xl sm:text-2xl font-bold text-[#F2F7F3] group-hover:text-[#00D6A2] transition-colors leading-snug mb-3">
            <Link to={`/challenges/${challenge.slug}`}>
              {challenge.headline}
            </Link>
          </h3>

          {/* Concise Explanation */}
          <p className="text-[#A8B9B0] text-sm leading-relaxed mb-4">
            {challenge.explanation}
          </p>

          {/* 3. Documented Evidence Panel */}
          <EvidencePanel evidence={challenge.evidence} className="my-3" />
        </div>

        {/* 4. Source Footer with Read More & Read Research */}
        <SourceFooter challenge={challenge} />
      </div>
    </article>
  );
};
