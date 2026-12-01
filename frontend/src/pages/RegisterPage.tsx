import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Loader2, UserPlus, ArrowLeft, Shield } from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/app', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const validate = (): string | null => {
    if (!fullName.trim()) return 'Full name is required.';
    if (!email.trim()) return 'Email address is required.';
    if (password.length < 8) return 'Password must be at least 8 characters.';
    if (password !== confirmPassword) return 'Passwords do not match.';
    if (!termsAccepted) return 'You must accept the Terms of Use and Privacy Policy.';
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSubmitting(true);
    try {
      await register({ full_name: fullName, email, password });
      navigate('/app', { replace: true });
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#06130F] text-[#F2F7F3]">
      {/* Left Column — Brand / Vision (hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-[#0A1B14] border-r border-[#16382C]">
        <img
          src="https://images.unsplash.com/photo-1518709766631-a6a7f45921c3?w=1200&q=80"
          alt="Aerial view of wildlife habitat"
          className="absolute inset-0 w-full h-full object-cover opacity-60"
        />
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
              <span>CONSERVATION ALLIANCE REGISTRATION</span>
            </div>

            <h2 className="text-3xl xl:text-4xl font-extrabold text-[#F2F7F3] leading-tight">
              Join the Network for Wildlife Coexistence
            </h2>

            <p className="text-[#A8B9B0] text-base leading-relaxed">
              Create an operator or field researcher profile to access autonomous UAV telemetry streams, verified incident alerts, and veterinary rescue tracking.
            </p>

            <div className="p-4 rounded-xl bg-[#0D2118]/80 border border-[#16382C] font-mono text-xs text-[#A8B9B0] space-y-1">
              <div className="text-[#00D6A2] font-semibold">SECURITY STANDARD</div>
              <div>End-to-end encrypted telemetry and immutable incident audit logging.</div>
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

      {/* Right Column — Registration Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center bg-[#06130F] px-6 py-12 sm:px-12 relative overflow-y-auto">
        <div className="w-full max-w-md space-y-7 relative z-10">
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
            <h1 className="text-3xl font-extrabold text-[#F2F7F3] tracking-tight">Create Operator Account</h1>
            <p className="mt-2 text-sm text-[#A8B9B0]">
              Register to access mission telemetry and field risk intelligence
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
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="fullName" className="block text-xs font-mono text-[#A8B9B0] uppercase mb-1.5">
                Full Name
              </label>
              <input
                id="fullName"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Dr. Maya Lin"
                disabled={isSubmitting}
                className="w-full px-4 py-2.5 rounded-xl border border-[#16382C] bg-[#0A1B14] text-[#F2F7F3] placeholder-[#71877B] text-sm focus:outline-none focus:border-[#00D6A2] focus:ring-1 focus:ring-[#00D6A2] transition disabled:opacity-60"
              />
            </div>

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
                placeholder="maya@wildlife.org"
                disabled={isSubmitting}
                className="w-full px-4 py-2.5 rounded-xl border border-[#16382C] bg-[#0A1B14] text-[#F2F7F3] placeholder-[#71877B] text-sm focus:outline-none focus:border-[#00D6A2] focus:ring-1 focus:ring-[#00D6A2] transition disabled:opacity-60"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="password" className="block text-xs font-mono text-[#A8B9B0] uppercase mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 8 chars"
                    disabled={isSubmitting}
                    className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-[#16382C] bg-[#0A1B14] text-[#F2F7F3] placeholder-[#71877B] text-sm focus:outline-none focus:border-[#00D6A2] focus:ring-1 focus:ring-[#00D6A2] transition disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71877B] hover:text-[#F2F7F3] transition p-1"
                    tabIndex={-1}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-xs font-mono text-[#A8B9B0] uppercase mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    id="confirmPassword"
                    type={showConfirm ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    disabled={isSubmitting}
                    className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-[#16382C] bg-[#0A1B14] text-[#F2F7F3] placeholder-[#71877B] text-sm focus:outline-none focus:border-[#00D6A2] focus:ring-1 focus:ring-[#00D6A2] transition disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71877B] hover:text-[#F2F7F3] transition p-1"
                    tabIndex={-1}
                    aria-label={showConfirm ? 'Hide password' : 'Show password'}
                  >
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Terms Checkbox */}
            <div className="flex items-start space-x-2 pt-1">
              <input
                id="terms"
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                className="mt-1 w-4 h-4 accent-[#00D6A2] rounded cursor-pointer"
              />
              <label htmlFor="terms" className="text-xs text-[#A8B9B0] leading-relaxed cursor-pointer">
                I agree to the{' '}
                <Link to="/terms" className="text-[#00D6A2] hover:underline">
                  Terms of Use
                </Link>{' '}
                and{' '}
                <Link to="/privacy" className="text-[#00D6A2] hover:underline">
                  Privacy Policy
                </Link>
                .
              </label>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex items-center justify-center space-x-2 px-5 py-3.5 rounded-xl bg-[#00D6A2] hover:bg-[#00BF90] text-[#06130F] font-bold text-sm transition shadow-[0_2px_12px_rgba(0,214,162,0.2)] hover:shadow-[0_4px_20px_rgba(0,214,162,0.35)] disabled:opacity-60 cursor-pointer mt-3"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#06130F]" />
                  <span>Registering Account…</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>Create Account</span>
                </>
              )}
            </button>
          </form>

          {/* Sign In Link */}
          <p className="text-center text-xs text-[#A8B9B0] pt-2">
            Already registered?{' '}
            <Link to="/login" className="text-[#00D6A2] hover:underline font-semibold">
              Sign In Instead
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
