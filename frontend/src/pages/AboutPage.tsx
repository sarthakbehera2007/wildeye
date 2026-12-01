import React from 'react';
import { Link } from 'react-router-dom';
import {
  Radar,
  Brain,
  ShieldAlert,
  Radio,
  HeartPulse,
  Leaf,
  ArrowRight,
  Fingerprint,
  Eye,
} from 'lucide-react';

const capabilities = [
  {
    icon: Radar,
    title: 'Drone-Assisted Monitoring',
    description:
      'Autonomous aerial surveillance using simulated UAV platforms for wide-area wildlife observation and early detection of potential conflict situations across remote terrain.',
  },
  {
    icon: Brain,
    title: 'AI-Powered Detection',
    description:
      'Computer vision models trained to identify and classify wildlife species from optical camera feeds and drone thermal imagery, enabling rapid situational awareness.',
  },
  {
    icon: ShieldAlert,
    title: 'Risk Assessment & GIS',
    description:
      'Real-time conflict risk categorization and incident management to prioritise field responses, track severity levels, and coordinate appropriate interventions.',
  },
  {
    icon: Radio,
    title: 'Coordinated Response',
    description:
      'Integrated communication workflows connecting field rangers, veterinary response squads, and railway control towers for timely, informed decision-making.',
  },
];

export const AboutPage: React.FC = () => {
  return (
    <div className="bg-[#06130F] text-[#F2F7F3] min-h-screen pt-24 pb-24 font-sans selection:bg-[#00D6A2] selection:text-[#06130F]">
      {/* Hero Banner */}
      <section className="relative pt-12 pb-20 sm:pt-20 sm:pb-28 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(13,33,24,0.7)_0%,rgba(6,19,15,1)_85%)] pointer-events-none" />
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#0D2118] border border-[#16382C] text-[#00D6A2] text-xs font-mono uppercase tracking-widest mb-6">
            <span>ABOUT THE CONSERVATION PLATFORM</span>
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#F2F7F3] tracking-tight mb-5">
            About Wild<span className="text-[#00D6A2]">Eye</span>
          </h1>
          <p className="text-lg sm:text-xl text-[#A8B9B0] font-medium">
            Detect. Protect. Coexist.
          </p>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-16 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="p-8 sm:p-10 rounded-2xl bg-[#0D2118] border border-[#16382C] shadow-xl space-y-6">
            <div className="flex items-center space-x-3 mb-2">
              <div className="w-11 h-11 rounded-xl bg-[#0A1B14] border border-[#16382C] flex items-center justify-center text-[#00D6A2]">
                <Eye className="w-5 h-5" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#F2F7F3]">Our Mission</h2>
            </div>
            <div className="space-y-4 text-[#A8B9B0] text-base sm:text-lg leading-relaxed">
              <p>
                WildEye is engineered to address one of the most pressing challenges in wildlife conservation: the need for proactive, early observation where human settlements and wildlife corridors intersect. By uniting aerial drone surveillance, edge-deployed species detection, and structured triage workflows, the platform enables conservation managers to transition from reactive crisis response to proactive conflict prevention.
              </p>
              <p>
                Our objective is not to replace human field rangers and veterinary biologists, but to augment their capabilities—giving frontline teams longer visibility horizons, automated early sirens, and an immutable operational record for evidence-based conservation.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities Section */}
      <section className="py-16 sm:py-20 bg-[#0A1B14] border-y border-[#16382C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#00D6A2] bg-[#0D2118] border border-[#16382C] px-3.5 py-1.5 rounded-full inline-block mb-3">
              INTEGRATED DISCIPLINES
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#F2F7F3]">Core Capabilities</h2>
          </div>

          <div className="grid sm:grid-cols-2 gap-7">
            {capabilities.map((item) => (
              <div
                key={item.title}
                className="bg-[#0D2118] rounded-2xl p-8 border border-[#16382C] hover:border-[#00D6A2]/50 transition-all duration-300 shadow-xl group"
              >
                <div className="w-12 h-12 rounded-xl bg-[#0A1B14] border border-[#16382C] flex items-center justify-center mb-6 text-[#00D6A2] transition-transform group-hover:scale-105">
                  <item.icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-[#F2F7F3] mb-3 group-hover:text-[#00D6A2] transition-colors">{item.title}</h3>
                <p className="text-[#A8B9B0] text-sm leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Responsible Technology & Conservation Ethics */}
      <section className="py-20 sm:py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-12">
          {/* Section 1 */}
          <div className="p-8 sm:p-10 rounded-2xl bg-[#0D2118] border border-[#16382C] shadow-xl space-y-4">
            <div className="flex items-center space-x-3 mb-2">
              <div className="w-11 h-11 rounded-xl bg-[#0A1B14] border border-[#16382C] flex items-center justify-center text-[#00D6A2]">
                <Fingerprint className="w-5 h-5" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#F2F7F3]">Responsible Conservation Technology</h2>
            </div>
            <p className="text-[#A8B9B0] text-base leading-relaxed">
              WildEye adheres strictly to responsible AI principles in conservation biology. Detection models are designed as decision-support tools for qualified human duty officers. Every automated intrusion alert undergoes operational validation before irreversible field actions are triggered.
            </p>
            <p className="text-[#A8B9B0] text-base leading-relaxed">
              We practice telemetry minimization, non-invasive UAV loitering heights that avoid disturbing breeding or foraging behaviors, and transparent documentation differentiating demonstration simulations from verified field telemetry.
            </p>
          </div>

          {/* Section 2 */}
          <div className="p-8 sm:p-10 rounded-2xl bg-[#0D2118] border border-[#16382C] shadow-xl space-y-4">
            <div className="flex items-center space-x-3 mb-2">
              <div className="w-11 h-11 rounded-xl bg-[#0A1B14] border border-[#16382C] flex items-center justify-center text-[#00D6A2]">
                <HeartPulse className="w-5 h-5" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#F2F7F3]">Veterinary Response & Animal Welfare</h2>
            </div>
            <p className="text-[#A8B9B0] text-base leading-relaxed">
              Animal welfare is woven into the operational fabric of the platform. Through an eight-stage veterinary triage tracking workflow, wildlife veterinarians receive early alerts regarding snare entanglements, train impacts, or electrocution injuries, ensuring medical interventions occur within critical therapeutic windows.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 sm:py-20 text-center border-t border-[#16382C]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#F2F7F3] mb-4">
            Ready to Explore the Platform?
          </h2>
          <p className="text-[#A8B9B0] text-base sm:text-lg mb-8 max-w-xl mx-auto">
            Learn more about the systems architecture behind WildEye, or launch the interactive demonstration console.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/technology"
              className="inline-flex items-center space-x-2 px-7 py-3.5 rounded-xl border border-[#16382C] bg-[#0D2118] hover:bg-[#10291F] text-[#F2F7F3] font-semibold transition"
            >
              <span>Explore Technology</span>
              <ArrowRight className="w-4 h-4 text-[#00D6A2]" />
            </Link>
            <Link
              to="/app"
              className="inline-flex items-center space-x-2 px-7 py-3.5 rounded-xl bg-[#00D6A2] hover:bg-[#00BF90] text-[#06130F] font-bold transition shadow-lg"
            >
              <span>Launch Demo Console</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
