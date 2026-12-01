import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ArrowRight, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const PublicNavbar: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Scroll background effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // IntersectionObserver for scrollspy on homepage (highlight active sections)
  useEffect(() => {
    if (location.pathname !== '/') {
      setActiveSection('');
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-20% 0px -60% 0px' }
    );

    const challengesEl = document.getElementById('challenges');
    const featuresEl = document.getElementById('features');
    const contactEl = document.getElementById('contact');

    if (challengesEl) observer.observe(challengesEl);
    if (featuresEl) observer.observe(featuresEl);
    if (contactEl) observer.observe(contactEl);

    return () => observer.disconnect();
  }, [location.pathname]);

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'Technology', href: '/technology' },
    { name: 'Challenges', href: '/#challenges', isSection: true, targetId: 'challenges' },
    { name: 'Research', href: '/research' },
    { name: 'About', href: '/about' },
    { name: 'Contact', href: '/contact' },
  ];

  // Reusable, reliable handler for Challenges & other section links
  const handleLinkClick = (e: React.MouseEvent, link: typeof navLinks[0]) => {
    if (link.isSection && link.targetId) {
      e.preventDefault();
      setMobileMenuOpen(false);

      if (location.pathname === '/') {
        // Already on homepage: smooth scroll directly to section
        const element = document.getElementById(link.targetId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
          window.history.pushState(null, '', `#${link.targetId}`);
        }
      } else {
        // On another public page: navigate to homepage with hash target
        navigate(`/#${link.targetId}`);
      }
    } else {
      setMobileMenuOpen(false);
    }
  };

  const isLinkActive = (link: typeof navLinks[0]) => {
    if (link.isSection && link.targetId) {
      return location.pathname === '/' && activeSection === link.targetId;
    }
    if (link.href === '/') {
      return location.pathname === '/' && !activeSection;
    }
    return location.pathname.startsWith(link.href);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-[#06130F]/90 backdrop-blur-md border-b border-[#16382C] py-3.5 shadow-xl shadow-black/40'
          : 'bg-gradient-to-b from-[#06130F]/90 via-[#06130F]/50 to-transparent py-4 text-[#F2F7F3]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Brand Logo with transparent background preserved */}
        <Link to="/" className="flex items-center group transition-opacity hover:opacity-90" aria-label="WildEye — Home">
          <img
            src="/assets/wildeye-logo.png"
            alt="WildEye logo"
            className="h-9 sm:h-10 w-auto object-contain"
            style={{ maxWidth: '175px' }}
          />
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center space-x-7 text-xs font-medium tracking-wide">
          {navLinks.map((link) => {
            const active = isLinkActive(link);
            return (
              <a
                key={link.name}
                href={link.href}
                onClick={(e) => handleLinkClick(e, link)}
                className={`transition-colors cursor-pointer relative py-1 ${
                  active
                    ? 'text-[#00D6A2] font-semibold'
                    : 'text-[#A8B9B0] hover:text-[#F2F7F3]'
                }`}
              >
                <span>{link.name}</span>
                {active && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#00D6A2] rounded-full" />
                )}
              </a>
            );
          })}
        </nav>

        {/* Right Action Buttons */}
        <div className="hidden md:flex items-center space-x-3.5">
          {isAuthenticated ? (
            <Link
              to="/app"
              className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-[#00D6A2] hover:bg-[#00BF90] text-[#06130F] text-xs font-semibold transition-all shadow-[0_2px_12px_rgba(0,214,162,0.2)]"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Open Dashboard</span>
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="text-xs font-medium transition-colors px-3 py-2 rounded-lg text-[#A8B9B0] hover:text-[#F2F7F3]"
              >
                Sign In
              </Link>
              <Link
                to="/app"
                className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-[#00D6A2] hover:bg-[#00BF90] text-[#06130F] text-xs font-semibold transition-all shadow-[0_2px_12px_rgba(0,214,162,0.2)]"
              >
                <span>Launch Demo</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 rounded-lg text-[#F2F7F3] hover:text-[#00D6A2] transition-colors focus:outline-none focus:ring-2 focus:ring-[#00D6A2]"
          aria-label="Toggle Navigation Menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#06130F] text-[#F2F7F3] border-b border-[#16382C] px-5 pt-4 pb-6 space-y-3 shadow-2xl">
          {navLinks.map((link) => {
            const active = isLinkActive(link);
            return (
              <a
                key={link.name}
                href={link.href}
                onClick={(e) => handleLinkClick(e, link)}
                className={`block py-2.5 text-sm font-medium border-b border-[#16382C]/50 transition-colors ${
                  active ? 'text-[#00D6A2] font-semibold' : 'text-[#A8B9B0] hover:text-[#00D6A2]'
                }`}
              >
                {link.name}
              </a>
            );
          })}
          <div className="pt-3 flex flex-col space-y-2.5">
            {isAuthenticated ? (
              <Link
                to="/app"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2.5 rounded-xl bg-[#00D6A2] text-[#06130F] font-semibold text-xs transition"
              >
                Open Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2 text-[#A8B9B0] hover:text-white font-medium text-xs transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/app"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl bg-[#00D6A2] text-[#06130F] font-semibold text-xs transition"
                >
                  Launch Demo
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
