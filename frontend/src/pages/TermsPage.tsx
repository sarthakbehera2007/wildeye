import React from 'react';
import { Link } from 'react-router-dom';
import { FileText } from 'lucide-react';

interface Section {
  title: string;
  content: React.ReactNode;
}

const sections: Section[] = [
  {
    title: 'Acceptance of Terms',
    content: (
      <p>
        By accessing or using the WildEye platform, you agree to be bound by these Terms of Use. If you do not agree to these terms, please do not use the platform. These terms apply to all operators, field researchers, and visitors accessing public and command-center pages.
      </p>
    ),
  },
  {
    title: 'Description of Service',
    content: (
      <div className="space-y-3">
        <p>
          WildEye provides an integrated software suite for wildlife monitoring, corridor security, and conflict mitigation. The platform provides:
        </p>
        <ul className="list-disc list-inside space-y-2 text-[#A8B9B0]">
          <li>AI-assisted wildlife species classification from optical and FLIR thermal feeds.</li>
          <li>Simulated UAV fleet management and waypoint telemetry interfaces.</li>
          <li>Real-time incident triage and geospatial conflict risk heatmaps.</li>
          <li>Veterinary rescue tracking and medical intervention documentation.</li>
          <li>GIS spatial risk mapping and corridor buffer alerts.</li>
        </ul>
      </div>
    ),
  },
  {
    title: 'Operator Accounts & Security',
    content: (
      <div className="space-y-3">
        <p>
          Operators are responsible for maintaining the confidentiality of their credentials and session tokens. You agree to notify administrators immediately upon identifying any potential security anomaly or unauthorized access.
        </p>
      </div>
    ),
  },
  {
    title: 'Ethical Wildlife Observation Guidelines',
    content: (
      <div className="space-y-3">
        <p>
          All users agree to observe wildlife monitoring ethics: avoiding harassment of endangered species, respecting national park flight boundaries, and adhering to designated buffer distances during UAV operations.
        </p>
      </div>
    ),
  },
];

export const TermsPage: React.FC = () => {
  return (
    <div className="bg-[#06130F] text-[#F2F7F3] min-h-screen pt-24 pb-24 font-sans selection:bg-[#00D6A2] selection:text-[#06130F]">
      {/* Header */}
      <section className="relative pt-12 pb-14 sm:pt-20 sm:pb-20 border-b border-[#16382C]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-[#0D2118] border border-[#16382C] flex items-center justify-center text-[#00D6A2]">
              <FileText className="w-5 h-5" />
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#F2F7F3] tracking-tight">Terms of Use</h1>
          </div>
          <p className="text-xs font-mono text-[#71877B]">
            LAST UPDATED: OCTOBER 2026 • CONSERVATION SYSTEMS USAGE TERMS
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="py-16 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="space-y-10">
            {sections.map((section, index) => (
              <div key={section.title} className="p-8 rounded-2xl bg-[#0D2118] border border-[#16382C] shadow-lg">
                <h2 className="text-xl font-bold text-[#F2F7F3] mb-4">
                  {index + 1}. {section.title}
                </h2>
                <div className="text-sm text-[#A8B9B0] leading-relaxed">
                  {section.content}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default TermsPage;
