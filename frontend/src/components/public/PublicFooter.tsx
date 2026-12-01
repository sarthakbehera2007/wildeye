import React from 'react';
import { Link } from 'react-router-dom';

export const PublicFooter: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#06130F] text-[#F2F7F3] border-t border-[#16382C]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link to="/" aria-label="WildEye — Home" className="inline-block mb-4">
              <img
                src="/assets/wildeye-logo.png"
                alt="WildEye logo"
                className="h-9 w-auto object-contain opacity-95 hover:opacity-100 transition-opacity duration-200"
                style={{ maxWidth: '165px' }}
              />
            </Link>
            <p className="text-xs text-[#A8B9B0] leading-relaxed">
              AI-assisted wildlife monitoring, geospatial risk intelligence and coordinated field response for a safer coexistence.
            </p>
            <p className="text-[11px] font-mono text-[#00D6A2] mt-3">Detect. Protect. Coexist.</p>
          </div>

          {/* Platform Links */}
          <div>
            <h4 className="text-xs font-mono font-bold text-[#F2F7F3] mb-4 uppercase tracking-wider">Platform</h4>
            <ul className="space-y-2.5 text-xs text-[#A8B9B0]">
              <li><a href="/#showcase" className="hover:text-[#00D6A2] transition">Product Showcase</a></li>
              <li><a href="/#challenges" className="hover:text-[#00D6A2] transition">Wildlife Challenges</a></li>
              <li><Link to="/technology" className="hover:text-[#00D6A2] transition">Technology Architecture</Link></li>
              <li><Link to="/research" className="hover:text-[#00D6A2] transition">Research Library</Link></li>
              <li><Link to="/about" className="hover:text-[#00D6A2] transition">About WildEye</Link></li>
            </ul>
          </div>

          {/* Account */}
          <div>
            <h4 className="text-xs font-mono font-bold text-[#F2F7F3] mb-4 uppercase tracking-wider">Operations</h4>
            <ul className="space-y-2.5 text-xs text-[#A8B9B0]">
              <li><Link to="/login" className="hover:text-[#00D6A2] transition">Sign In</Link></li>
              <li><Link to="/register" className="hover:text-[#00D6A2] transition">Register</Link></li>
              <li><Link to="/app" className="hover:text-[#00D6A2] transition">Command Center</Link></li>
              <li><Link to="/contact" className="hover:text-[#00D6A2] transition">Field Support & Contact</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-xs font-mono font-bold text-[#F2F7F3] mb-4 uppercase tracking-wider">Governance</h4>
            <ul className="space-y-2.5 text-xs text-[#A8B9B0]">
              <li><Link to="/privacy" className="hover:text-[#00D6A2] transition">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-[#00D6A2] transition">Terms of Use</Link></li>
              <li><span className="text-[#71877B] text-[11px] block mt-2">Open research standards for conservation biology.</span></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#16382C] flex flex-col sm:flex-row items-center justify-between text-[11px] font-mono text-[#71877B]">
          <p>© {currentYear} WildEye — Intelligence for Wildlife Conservation. All rights reserved.</p>
          <p className="mt-2 sm:mt-0 text-[#A8B9B0]">DESIGNED FOR CONSERVATION RESEARCH & FIELD DEFENSE</p>
        </div>
      </div>
    </footer>
  );
};
