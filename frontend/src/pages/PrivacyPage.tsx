import React from 'react';
import { Link } from 'react-router-dom';
import { Shield } from 'lucide-react';

interface Section {
  title: string;
  content: React.ReactNode;
}

const sections: Section[] = [
  {
    title: 'Information We Collect',
    content: (
      <div className="space-y-3">
        <p>When you use WildEye, we may collect the following types of information:</p>
        <ul className="list-disc list-inside space-y-2 text-[#A8B9B0]">
          <li>
            <strong className="text-[#F2F7F3]">Account Information:</strong> Your name, email address, 
            and password (stored securely as a cryptographic hash) when you create an operator account.
          </li>
          <li>
            <strong className="text-[#F2F7F3]">Contact Submissions:</strong> Name, email, organization, 
            inquiry type, and message content submitted through the communications portal.
          </li>
          <li>
            <strong className="text-[#F2F7F3]">Demo Interaction Telemetry:</strong> Actions performed within 
            the platform dashboard during demonstration or authenticated sessions, including detection reviews, 
            mission teleoperations, and incident triage activities.
          </li>
          <li>
            <strong className="text-[#F2F7F3]">Technical Telemetry:</strong> Connection metadata such 
            as timestamps, WebSocket ping heartbeats, and session tokens necessary for system security.
          </li>
        </ul>
      </div>
    ),
  },
  {
    title: 'How We Use Information',
    content: (
      <div className="space-y-3">
        <p>Information collected is used for the following purposes:</p>
        <ul className="list-disc list-inside space-y-2 text-[#A8B9B0]">
          <li>To provide and maintain your operational access to the WildEye platform.</li>
          <li>To respond to technical collaboration and research inquiry submissions.</li>
          <li>To authenticate operator identity and manage secure WebSocket sessions.</li>
          <li>To benchmark computer vision detection accuracy and false-positive rates.</li>
          <li>
            To demonstrate integrated wildlife monitoring architectures in research and conservation contexts.
          </li>
        </ul>
        <p className="text-[#A8B9B0]">
          We do not sell, rent, or distribute personal information to external commercial parties.
        </p>
      </div>
    ),
  },
  {
    title: 'Data Storage and Security',
    content: (
      <div className="space-y-3">
        <p>
          We employ industry-standard security safeguards to protect operator data from unauthorized access, alteration, or disclosure. User credentials are encrypted at rest, and telemetry communication is handled over authenticated TLS and secure WebSocket connections.
        </p>
      </div>
    ),
  },
  {
    title: 'Contact',
    content: (
      <p>
        If you have any questions or concerns regarding this Privacy Policy or conservation data practices, please reach out via the{' '}
        <Link to="/contact" className="text-[#00D6A2] hover:underline font-medium">
          Contact page
        </Link>.
      </p>
    ),
  },
];

export const PrivacyPage: React.FC = () => {
  return (
    <div className="bg-[#06130F] text-[#F2F7F3] min-h-screen pt-24 pb-24 font-sans selection:bg-[#00D6A2] selection:text-[#06130F]">
      {/* Header */}
      <section className="relative pt-12 pb-14 sm:pt-20 sm:pb-20 border-b border-[#16382C]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-[#0D2118] border border-[#16382C] flex items-center justify-center text-[#00D6A2]">
              <Shield className="w-5 h-5" />
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#F2F7F3] tracking-tight">Privacy Policy</h1>
          </div>
          <p className="text-xs font-mono text-[#71877B]">
            LAST UPDATED: OCTOBER 2026 • CONSERVATION TELEMETRY GOVERNANCE
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="py-16 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          {/* Preamble */}
          <div className="mb-12 p-8 rounded-2xl bg-[#0D2118] border border-[#16382C] text-[#A8B9B0] text-base leading-relaxed space-y-4 shadow-xl">
            <p>
              WildEye is an engineering and research platform designed for intelligent wildlife monitoring and human-wildlife conflict mitigation. This Privacy Policy details what data is processed and how operational telemetry is secured.
            </p>
            <p>
              The platform is architected for academic and conservation evaluation. All camera streams and telemetry data are handled with rigorous adherence to ethical biodiversity research standards.
            </p>
          </div>

          {/* Sections */}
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

export default PrivacyPage;
