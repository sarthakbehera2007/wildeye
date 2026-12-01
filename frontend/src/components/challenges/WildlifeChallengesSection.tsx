import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Shield } from 'lucide-react';
import { challengesData } from '../../data/challengesData';
import { ChallengeCard } from './ChallengeCard';

export const WildlifeChallengesSection: React.FC = () => {
  return (
    <section
      id="challenges"
      className="py-24 sm:py-32 bg-[#0A1B14] text-[#F2F7F3] border-t border-[#16382C] scroll-mt-20 relative overflow-hidden"
    >
      {/* Background Subtle Gradient Accents */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#00D6A2]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-96 h-96 bg-[#00D6A2]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="max-w-3xl mb-16 sm:mb-20">
          {/* Eyebrow */}
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#0D2118] border border-[#16382C] text-[#00D6A2] text-xs font-mono tracking-widest uppercase mb-5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00D6A2] animate-pulse" />
            <span>WILDLIFE INTELLIGENCE & FIELD EVIDENCE</span>
          </div>

          {/* Heading */}
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#F2F7F3] mb-5">
            Critical Wildlife Challenges
          </h2>

          {/* Subtitle */}
          <p className="text-base sm:text-lg text-[#A8B9B0] leading-relaxed">
            Real-world threats impacting wildlife populations across India—and the research-backed evidence driving the urgent need for proactive monitoring, corridor safety and coordinated field intervention.
          </p>
        </div>

        {/* 6 Challenge Cards — Editorial Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-7 sm:gap-8 mb-16">
          {challengesData.map((challenge) => (
            <ChallengeCard key={challenge.id} challenge={challenge} />
          ))}
        </div>

        {/* Bottom Banner Linking to Full Research Library */}
        <div className="p-7 sm:p-9 rounded-2xl bg-[#0D2118] border border-[#16382C] flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-xs font-mono text-[#00D6A2] uppercase tracking-wider">
              <BookOpen className="w-4 h-4" />
              <span>RESEARCH & CONSERVATION REPOSITORY</span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-[#F2F7F3]">
              Peer-Reviewed Studies, PIB Government Records & Field Audits
            </h3>
            <p className="text-xs sm:text-sm text-[#A8B9B0] max-w-2xl leading-relaxed">
              Access the complete evidence database including Indian Railways mitigation records, corridor genetic connectivity papers, and national wildlife rescue SOPs.
            </p>
          </div>

          <Link
            to="/research"
            className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-[#00D6A2] hover:bg-[#00BF90] text-[#06130F] text-xs font-mono font-bold transition-all shrink-0 cursor-pointer shadow-md group"
          >
            <span>Explore Research Library</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
};
