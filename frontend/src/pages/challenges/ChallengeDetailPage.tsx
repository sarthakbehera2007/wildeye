import React, { useEffect } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  ShieldAlert,
  FileText,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  BookOpen,
  Compass,
} from 'lucide-react';
import { challengesData, ChallengeItem } from '../../data/challengesData';

interface ChallengeDetailPageProps {
  slugOverride?: string;
}

export const ChallengeDetailPage: React.FC<ChallengeDetailPageProps> = ({ slugOverride }) => {
  const { slug } = useParams<{ slug: string }>();
  const activeSlug = slugOverride || slug;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeSlug]);

  const challenge: ChallengeItem | undefined = challengesData.find((c) => c.slug === activeSlug);

  if (!challenge) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen bg-[#06130F] text-[#F2F7F3] pt-24 pb-20 font-sans selection:bg-[#00D6A2] selection:text-[#06130F]">
      {/* 1. Breadcrumbs Navigation */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
        <nav className="flex items-center space-x-2 text-xs font-mono text-[#71877B]">
          <Link to="/" className="hover:text-[#00D6A2] transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link to="/#challenges" className="hover:text-[#00D6A2] transition-colors">
            The Challenges
          </Link>
          <span>/</span>
          <span className="text-[#A8B9B0] truncate max-w-[240px] sm:max-w-none">
            {challenge.headline}
          </span>
        </nav>
      </div>

      {/* 2. Hero Header Section */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
        <div className="flex items-center space-x-3 mb-5 font-mono">
          <span className="w-8 h-8 rounded-lg bg-[#0D2118] border border-[#16382C] text-[#00D6A2] font-bold text-xs flex items-center justify-center">
            {challenge.number}
          </span>
          <span className="text-xs uppercase tracking-widest font-bold text-[#00D6A2] bg-[#0D2118] border border-[#16382C] px-3 py-1 rounded-md">
            {challenge.category}
          </span>
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#F2F7F3] tracking-tight leading-tight mb-6">
          {challenge.headline}
        </h1>

        <p className="text-base sm:text-lg text-[#A8B9B0] leading-relaxed max-w-3xl">
          {challenge.explanation}
        </p>
      </div>

      {/* 3. Hero Visual Photo */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mb-14">
        <div className="relative rounded-2xl overflow-hidden border border-[#16382C] bg-[#0D2118] h-[360px] sm:h-[480px] shadow-2xl">
          <img
            src={challenge.photoUrl}
            alt={challenge.headline}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#06130F] via-transparent to-black/30 pointer-events-none" />
          <div className="absolute bottom-4 left-4 right-4 text-xs font-mono text-[#A8B9B0] bg-[#06130F]/90 border border-[#16382C] p-3 rounded-xl backdrop-blur-md">
            {challenge.photoCaption}
          </div>
        </div>
      </div>

      {/* 4. Detailed Editorial Grid */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Documented Evidence Block */}
        <section className="rounded-2xl bg-[#0D2118] border border-[#16382C] p-6 sm:p-8 shadow-xl">
          <div className="flex items-center space-x-2.5 text-[#00D6A2] mb-4 font-mono">
            <FileText className="w-5 h-5" />
            <h2 className="text-xs uppercase tracking-widest font-bold">
              Documented Evidence & Verified Baseline
            </h2>
          </div>

          <blockquote className="border-l-2 border-[#00D6A2] pl-4 my-4 text-base text-[#F2F7F3] italic leading-relaxed">
            "{challenge.evidence.statement}"
          </blockquote>

          <div className="mt-4 pt-4 border-t border-[#16382C] flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-[#71877B]">
            <div>
              <span className="text-[#A8B9B0] font-semibold">{challenge.evidence.sourceOrg}</span>
              <span className="mx-2">•</span>
              <span>Published {challenge.evidence.publicationDate}</span>
            </div>
            <a
              href={challenge.researchLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-1.5 text-[#00D6A2] hover:underline"
            >
              <span>View Source Document</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </section>

        {/* Problem Context & Findings */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Left: Problem Dynamics */}
          <div className="rounded-2xl bg-[#0D2118] border border-[#16382C] p-6 sm:p-8 space-y-4 shadow-xl">
            <div className="flex items-center space-x-2 text-xs font-mono text-[#F5A623] uppercase tracking-wider">
              <AlertTriangle className="w-4 h-4" />
              <span>FIELD DYNAMICS & RISK FACTORS</span>
            </div>
            <h3 className="text-lg font-bold text-[#F2F7F3]">
              Why Traditional Observation Lags
            </h3>
            <ul className="space-y-3 text-xs sm:text-sm text-[#A8B9B0]">
              {challenge.detailContent.problemContext.map((item, idx) => (
                <li key={idx} className="flex items-start space-x-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F5A623] mt-2 shrink-0" />
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right: Verified Findings */}
          <div className="rounded-2xl bg-[#0D2118] border border-[#16382C] p-6 sm:p-8 space-y-4 shadow-xl">
            <div className="flex items-center space-x-2 text-xs font-mono text-[#00D6A2] uppercase tracking-wider">
              <CheckCircle2 className="w-4 h-4" />
              <span>VERIFIED SCIENTIFIC FINDINGS</span>
            </div>
            <h3 className="text-lg font-bold text-[#F2F7F3]">
              Corroborated Research Insights
            </h3>
            <ul className="space-y-3 text-xs sm:text-sm text-[#A8B9B0]">
              {challenge.detailContent.verifiedFindings.map((item, idx) => (
                <li key={idx} className="flex items-start space-x-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00D6A2] mt-2 shrink-0" />
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Methodological Limitations */}
        <div className="rounded-2xl bg-[#0A1B14] border border-[#16382C] p-6 sm:p-7 shadow-lg">
          <div className="flex items-center space-x-2 text-xs font-mono text-[#71877B] uppercase tracking-wider mb-2">
            <Compass className="w-4 h-4 text-[#00D6A2]" />
            <span>METHODOLOGICAL RIGOR & DATA LIMITATIONS</span>
          </div>
          <p className="text-xs text-[#A8B9B0] leading-relaxed mb-3">
            To ensure scientific integrity, WildEye distinguishes verified empirical data from extrapolation:
          </p>
          <ul className="space-y-2 text-xs text-[#71877B] font-mono">
            {challenge.detailContent.methodologicalLimitations.map((lim, idx) => (
              <li key={idx} className="flex items-start space-x-2">
                <span className="text-[#00D6A2]">•</span>
                <span>{lim}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Peer-Reviewed Papers & Literature Citations */}
        {challenge.researchPapers && challenge.researchPapers.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center space-x-2 text-xs font-mono text-[#00D6A2] uppercase tracking-wider">
              <BookOpen className="w-4 h-4" />
              <span>PRIMARY RESEARCH CITATIONS</span>
            </div>

            <div className="space-y-4">
              {challenge.researchPapers.map((paper, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-[#0D2118] border border-[#16382C] p-6 space-y-3 shadow-xl"
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                    <h4 className="text-base font-bold text-[#F2F7F3]">
                      {paper.title}
                    </h4>
                    <span className="text-xs font-mono text-[#00D6A2] shrink-0">
                      {paper.year}
                    </span>
                  </div>

                  <p className="text-xs font-mono text-[#71877B]">
                    {paper.authors} — <em className="text-[#A8B9B0]">{paper.journal}</em>
                  </p>

                  <p className="text-xs sm:text-sm text-[#A8B9B0] leading-relaxed">
                    {paper.summary}
                  </p>

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono text-[#71877B] border-t border-[#16382C]">
                    <span>Limitations: {paper.limitations}</span>
                    <a
                      href={paper.doiUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-1 text-[#00D6A2] hover:underline shrink-0"
                    >
                      <span>Read Publication</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* HOW WILDEYE HELPS */}
        <section className="rounded-2xl bg-[#0A1B14] border border-[#00D6A2]/40 p-6 sm:p-8 space-y-4 shadow-[0_0_30px_rgba(0,214,162,0.1)]">
          <div className="flex items-center space-x-2 text-xs font-mono text-[#00D6A2] uppercase tracking-wider">
            <Cpu className="w-4 h-4" />
            <span>TECHNOLOGICAL APPLICATION</span>
          </div>

          <h3 className="text-2xl font-bold text-[#F2F7F3]">
            How WildEye Supports Field Teams
          </h3>

          <p className="text-xs sm:text-sm text-[#A8B9B0] leading-relaxed">
            WildEye provides field-tested telemetry tools designed to supplement authorized frontline ranger and community workflows:
          </p>

          <ul className="space-y-3 text-xs sm:text-sm text-[#F2F7F3] pt-2">
            {challenge.detailContent.howWildEyeHelps.map((point, idx) => (
              <li key={idx} className="flex items-start space-x-3">
                <div className="w-5 h-5 rounded-md bg-[#00D6A2]/20 border border-[#00D6A2]/40 text-[#00D6A2] flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold font-mono">
                  ✓
                </div>
                <span className="leading-relaxed text-[#A8B9B0]">{point}</span>
              </li>
            ))}
          </ul>

          <div className="pt-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-[#16382C]">
            <span className="text-xs font-mono text-[#71877B]">
              EXPLORE OUR MISSION TELEOPERATION & DETECTION DASHBOARD
            </span>
            <Link
              to="/app"
              className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-[#00D6A2] hover:bg-[#00BF90] text-[#06130F] text-xs font-mono font-bold transition shadow-md"
            >
              <span>Explore Platform</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        {/* Related Challenges */}
        <section className="pt-8 border-t border-[#16382C]">
          <h4 className="text-xs font-mono uppercase tracking-wider text-[#71877B] mb-4">
            Related Field Challenges
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {challenge.relatedChallenges.map((rel, idx) => (
              <Link
                key={idx}
                to={`/challenges/${rel.slug}`}
                className="p-5 rounded-2xl bg-[#0D2118] hover:bg-[#10291F] border border-[#16382C] hover:border-[#00D6A2]/40 transition-all flex items-center justify-between group shadow-lg"
              >
                <span className="text-sm font-bold text-[#F2F7F3] group-hover:text-[#00D6A2] transition-colors">
                  {rel.title}
                </span>
                <ArrowRight className="w-4 h-4 text-[#71877B] group-hover:text-[#00D6A2] transition-transform group-hover:translate-x-1" />
              </Link>
            ))}
          </div>
        </section>

        {/* Back Link */}
        <div className="pt-6">
          <Link
            to="/#challenges"
            className="inline-flex items-center space-x-2 text-xs font-mono text-[#00D6A2] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to All Challenges</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ChallengeDetailPage;
