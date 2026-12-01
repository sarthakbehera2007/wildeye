import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Eye, EyeOff, Shield, Loader2, LogIn, ArrowLeft, Sparkles, CheckCircle2 } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login, quickDemoLogin, isAuthenticated, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDemoLoading, setIsDemoLoading] = useState(false);

  const from = (location.state as { from?: string })?.from || '/app';

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/app', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err: any) {
      setError(err.message || 'Invalid email or password. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setIsDemoLoading(true);
    try {
      await quickDemoLogin();
      navigate(from, { replace: true });
    } catch (err: any) {
      setError(err.message || 'Demo login failed. Please ensure the backend is running.');
    } finally {
      setIsDemoLoading(false);
    }
  };

  const isLoading = isSubmitting || isDemoLoading || authLoading;

  return (
    <div className="min-h-screen flex bg-[#06130F] text-[#F2F7F3]">
      {/* Left Column — Cinematic Brand/Visual Panel (hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-[#0A1B14] border-r border-[#16382C]">
        <img
          src="https://images.unsplash.com/photo-1518709766631-a6a7f45921c3?w=1200&q=80"
          alt="Aerial view of wildlife habitat"
          className="absolute inset-0 w-full h-full object-cover opacity-60"
        />
        {/* Soft Vignette Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#06130F] via-[#06130F]/70 to-[#06130F]/40" />

        <div className="relative z-10 flex flex-col justify-between p-12 xl:p-16 w-full">
          <div>
            <Link to="/" className="inline-block group" aria-label="WildEye — Home">
              <img
                src="/assets/wildeye-logo.png"
                alt="WildEye logo"
                className="h-10 w-auto object-contain transition-opacity group-hover:opacity-90"
                style={{ maxWidth: '180px' }}
              />
            </Link>
          </div>

          <div className="space-y-6 max-w-lg">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#0D2118] border border-[#16382C] text-[#00D6A2] text-xs font-mono tracking-widest uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00D6A2] animate-pulse" />
              <span>MISSION CONTROL ACCESS</span>
            </div>

            <h2 className="text-3xl xl:text-4xl font-extrabold text-[#F2F7F3] leading-tight">
              See the wild. Understand the risk. Protect what matters.
            </h2>

            <p className="text-[#A8B9B0] text-base leading-relaxed">
              Log in to the WildEye operational console to inspect live drone telemetry, review computer vision detections, and coordinate wildlife mitigation response.
            </p>

            <div className="pt-2 grid grid-cols-2 gap-4 font-mono text-xs">
              <div className="p-3.5 rounded-xl bg-[#0D2118]/80 border border-[#16382C]">
                <div className="text-[#00D6A2] font-bold">EDGE COMPUTER VISION</div>
                <div className="text-[#71877B] text-[11px] mt-0.5">Optical & Thermal YOLOv8</div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#0D2118]/80 border border-[#16382C]">
                <div className="text-[#00D6A2] font-bold">GIS RISK ZONING</div>
                <div className="text-[#71877B] text-[11px] mt-0.5">Corridor Buffer Analytics</div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs font-mono text-[#71877B]">
            <span>© {new Date().getFullYear()} WildEye Conservation</span>
            <Link to="/" className="hover:text-[#00D6A2] transition-colors flex items-center space-x-1">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Home</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Right Column — Login Form Surface */}
      <div className="w-full lg:w-1/2 flex items-center justify-center bg-[#06130F] px-6 py-12 sm:px-12 relative">
        {/* Subtle background glow */}
        <div className="absolute top-1/4 right-1/4 w-80 h-80 bg-[#00D6A2]/5 rounded-full blur-3xl pointer-events-none" />

        <div className="w-full max-w-md space-y-8 relative z-10">
          {/* Mobile Header with Logo */}
          <div className="lg:hidden flex items-center justify-between pb-4 border-b border-[#16382C]">
            <Link to="/" aria-label="WildEye — Home">
              <img
                src="/assets/wildeye-logo.png"
                alt="WildEye logo"
                className="h-8 w-auto object-contain"
                style={{ maxWidth: '140px' }}
              />
            </Link>
            <Link to="/" className="text-xs font-mono text-[#71877B] hover:text-[#00D6A2] flex items-center space-x-1">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
          </div>

          {/* Heading */}
          <div>
            <h1 className="text-3xl font-extrabold text-[#F2F7F3] tracking-tight">Operator Sign In</h1>
            <p className="mt-2 text-sm text-[#A8B9B0]">
              Enter your credentials to access the wildlife monitoring dashboard
            </p>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="bg-[#E05252]/10 border border-[#E05252]/30 text-[#E05252] text-xs rounded-xl p-3.5 flex items-center space-x-2">
              <Shield className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="email" className="block text-xs font-mono text-[#A8B9B0] uppercase mb-1.5">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="operator@wildeye.org"
                disabled={isLoading}
                className="w-full px-4 py-3 rounded-xl border border-[#16382C] bg-[#0A1B14] text-[#F2F7F3] placeholder-[#71877B] text-sm focus:outline-none focus:border-[#00D6A2] focus:ring-1 focus:ring-[#00D6A2] transition disabled:opacity-60"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password" className="block text-xs font-mono text-[#A8B9B0] uppercase">
                  Password
                </label>
              </div>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your security password"
                  disabled={isLoading}
                  className="w-full px-4 py-3 pr-12 rounded-xl border border-[#16382C] bg-[#0A1B14] text-[#F2F7F3] placeholder-[#71877B] text-sm focus:outline-none focus:border-[#00D6A2] focus:ring-1 focus:ring-[#00D6A2] transition disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#71877B] hover:text-[#F2F7F3] transition p-1"
                  tabIndex={-1}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center space-x-2 px-5 py-3.5 rounded-xl bg-[#00D6A2] hover:bg-[#00BF90] text-[#06130F] font-bold text-sm transition shadow-[0_2px_12px_rgba(0,214,162,0.2)] hover:shadow-[0_4px_20px_rgba(0,214,162,0.35)] disabled:opacity-60 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#06130F]" />
                  <span>Signing In…</span>
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>Sign In</span>
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Option */}
          <div className="pt-2">
            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-[#16382C]" />
              <span className="flex-shrink mx-4 text-xs font-mono text-[#71877B] uppercase">or explore without credentials</span>
              <div className="flex-grow border-t border-[#16382C]" />
            </div>

            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={isLoading}
              className="w-full mt-2 flex items-center justify-center space-x-2 px-5 py-3.5 rounded-xl border border-[#16382C] bg-[#0D2118] hover:bg-[#10291F] hover:border-[#00D6A2]/40 text-[#F2F7F3] font-semibold text-sm transition cursor-pointer disabled:opacity-60"
            >
              {isDemoLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#00D6A2]" />
                  <span>Configuring Demo Mission…</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-[#00D6A2]" />
                  <span>Launch Simulated Demo Account</span>
                </>
              )}
            </button>
          </div>

          {/* Register Link */}
          <p className="text-center text-xs text-[#A8B9B0] pt-2">
            Need an operational account?{' '}
            <Link to="/register" className="text-[#00D6A2] hover:underline font-semibold">
              Register Operator
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
