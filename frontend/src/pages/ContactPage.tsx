import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Mail,
  MessageSquare,
  HelpCircle,
  MapPin,
  Shield,
} from 'lucide-react';
import { api } from '../services/api';

const inquiryTypes = [
  'Project Enquiry',
  'Research Collaboration',
  'Conservation Partnership',
  'Technical Demonstration',
  'Other',
];

export const ContactPage: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    organization: '',
    inquiry_type: '',
    message: '',
    consent: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const validate = (): string | null => {
    if (!formData.name.trim()) return 'Please enter your name.';
    if (!formData.email.trim()) return 'Please enter your email address.';
    if (!formData.inquiry_type) return 'Please select an inquiry type.';
    if (!formData.message.trim()) return 'Please enter your message.';
    if (!formData.consent) return 'You must consent to data processing to submit this form.';
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSubmitStatus('idle');

    const validationError = validate();
    if (validationError) {
      setErrorMessage(validationError);
      setSubmitStatus('error');
      return;
    }

    setIsSubmitting(true);
    try {
      await api.submitContact({
        name: formData.name.trim(),
        email: formData.email.trim(),
        organization: formData.organization.trim() || undefined,
        inquiry_type: formData.inquiry_type,
        message: formData.message.trim(),
        consent: formData.consent,
      });
      setSubmitStatus('success');
      setFormData({
        name: '',
        email: '',
        organization: '',
        inquiry_type: '',
        message: '',
        consent: false,
      });
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to submit your message. Please try again.');
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-[#06130F] text-[#F2F7F3] min-h-screen pt-24 pb-24 font-sans selection:bg-[#00D6A2] selection:text-[#06130F]">
      {/* Hero */}
      <section className="relative pt-12 pb-16 sm:pt-20 sm:pb-24 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(13,33,24,0.7)_0%,rgba(6,19,15,1)_85%)] pointer-events-none" />
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#0D2118] border border-[#16382C] text-[#00D6A2] text-xs font-mono uppercase tracking-widest mb-6">
            <span>DIRECT FIELD & RESEARCH COMMUNICATIONS</span>
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#F2F7F3] tracking-tight mb-5">
            Contact & Collaboration
          </h1>
          <p className="text-base sm:text-lg text-[#A8B9B0] max-w-xl mx-auto leading-relaxed">
            Partner with WildEye on reserve deployment pilots, research evidence inquiries, or technical conservation integration.
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="py-8 sm:py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-3 gap-10 lg:gap-14">
            {/* Side Panel */}
            <div className="lg:col-span-1 order-2 lg:order-1">
              <div className="space-y-6">
                <div className="p-7 rounded-2xl bg-[#0D2118] border border-[#16382C] shadow-xl space-y-4">
                  <div className="flex items-center space-x-3 mb-2">
                    <div className="w-10 h-10 rounded-xl bg-[#0A1B14] border border-[#16382C] flex items-center justify-center text-[#00D6A2]">
                      <HelpCircle className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-bold text-[#F2F7F3]">Conservation Partnerships</h3>
                  </div>
                  <p className="text-[#A8B9B0] text-sm leading-relaxed">
                    We welcome inquiries from state forestry departments, wildlife research labs, railway divisions, and conservation non-profits exploring intelligent drone surveillance and early warning systems.
                  </p>
                </div>

                <div className="p-6 rounded-2xl bg-[#0D2118] border border-[#16382C] space-y-4 font-mono text-xs shadow-xl">
                  <div className="flex items-start space-x-3">
                    <Mail className="w-4 h-4 text-[#00D6A2] mt-0.5 shrink-0" />
                    <div>
                      <p className="font-bold text-[#F2F7F3]">Direct Registry Email</p>
                      <p className="text-[#71877B]">operations@wildeye.org</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <MapPin className="w-4 h-4 text-[#00D6A2] mt-0.5 shrink-0" />
                    <div>
                      <p className="font-bold text-[#F2F7F3]">Field Operations</p>
                      <p className="text-[#71877B]">Sector Alpha • Kaziranga Corridor Buffer</p>
                    </div>
                  </div>
                </div>

                <div className="p-6 rounded-2xl bg-[#0A1B14] border border-[#16382C] shadow-lg">
                  <p className="text-xs text-[#A8B9B0] leading-relaxed">
                    Looking to evaluate the interface?{' '}
                    <Link to="/app" className="text-[#00D6A2] hover:underline font-semibold">
                      Launch the Demo Console
                    </Link>{' '}
                    to test simulated telemetry and incident management workflows.
                  </p>
                </div>
              </div>
            </div>

            {/* Form */}
            <div className="lg:col-span-2 order-1 lg:order-2">
              <div className="p-8 sm:p-10 rounded-2xl bg-[#0D2118] border border-[#16382C] shadow-2xl">
                {submitStatus === 'success' ? (
                  <div className="bg-[#0A1B14] border border-[#00D6A2]/40 rounded-2xl p-8 sm:p-12 text-center space-y-4">
                    <CheckCircle2 className="w-12 h-12 text-[#00D6A2] mx-auto mb-2" />
                    <h3 className="text-2xl font-bold text-[#F2F7F3]">
                      Inquiry Transmitted Successfully
                    </h3>
                    <p className="text-sm text-[#A8B9B0] max-w-md mx-auto leading-relaxed">
                      Thank you for contacting WildEye. Your submission has been logged into our communications registry, and our technical conservation team will review it.
                    </p>
                    <button
                      onClick={() => setSubmitStatus('idle')}
                      className="mt-4 px-5 py-2.5 rounded-xl bg-[#00D6A2] text-[#06130F] font-bold text-xs cursor-pointer hover:bg-[#00BF90] transition"
                    >
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    {submitStatus === 'error' && errorMessage && (
                      <div className="bg-[#E05252]/10 border border-[#E05252]/30 text-[#E05252] text-xs rounded-xl p-3.5 flex items-center space-x-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{errorMessage}</span>
                      </div>
                    )}

                    <div className="grid sm:grid-cols-2 gap-5">
                      <div>
                        <label htmlFor="name" className="block text-xs font-mono text-[#A8B9B0] uppercase mb-1.5">
                          Full Name *
                        </label>
                        <input
                          id="name"
                          name="name"
                          type="text"
                          required
                          value={formData.name}
                          onChange={handleChange}
                          placeholder="Dr. Maya Lin"
                          disabled={isSubmitting}
                          className="w-full px-4 py-3 rounded-xl border border-[#16382C] bg-[#06130F] text-[#F2F7F3] placeholder-[#71877B] text-sm focus:outline-none focus:border-[#00D6A2] focus:ring-1 focus:ring-[#00D6A2] transition"
                        />
                      </div>

                      <div>
                        <label htmlFor="email" className="block text-xs font-mono text-[#A8B9B0] uppercase mb-1.5">
                          Email Address *
                        </label>
                        <input
                          id="email"
                          name="email"
                          type="email"
                          required
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="maya@conservation.org"
                          disabled={isSubmitting}
                          className="w-full px-4 py-3 rounded-xl border border-[#16382C] bg-[#06130F] text-[#F2F7F3] placeholder-[#71877B] text-sm focus:outline-none focus:border-[#00D6A2] focus:ring-1 focus:ring-[#00D6A2] transition"
                        />
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-5">
                      <div>
                        <label htmlFor="organization" className="block text-xs font-mono text-[#A8B9B0] uppercase mb-1.5">
                          Organization (Optional)
                        </label>
                        <input
                          id="organization"
                          name="organization"
                          type="text"
                          value={formData.organization}
                          onChange={handleChange}
                          placeholder="Wildlife Trust / Forestry Dept"
                          disabled={isSubmitting}
                          className="w-full px-4 py-3 rounded-xl border border-[#16382C] bg-[#06130F] text-[#F2F7F3] placeholder-[#71877B] text-sm focus:outline-none focus:border-[#00D6A2] focus:ring-1 focus:ring-[#00D6A2] transition"
                        />
                      </div>

                      <div>
                        <label htmlFor="inquiry_type" className="block text-xs font-mono text-[#A8B9B0] uppercase mb-1.5">
                          Inquiry Type *
                        </label>
                        <select
                          id="inquiry_type"
                          name="inquiry_type"
                          required
                          value={formData.inquiry_type}
                          onChange={handleChange}
                          disabled={isSubmitting}
                          className="w-full px-4 py-3 rounded-xl border border-[#16382C] bg-[#06130F] text-[#F2F7F3] text-sm focus:outline-none focus:border-[#00D6A2] focus:ring-1 focus:ring-[#00D6A2] transition"
                        >
                          <option value="">Select an inquiry type</option>
                          {inquiryTypes.map((type) => (
                            <option key={type} value={type}>
                              {type}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="message" className="block text-xs font-mono text-[#A8B9B0] uppercase mb-1.5">
                        Message & Scope Requirements *
                      </label>
                      <textarea
                        id="message"
                        name="message"
                        rows={5}
                        required
                        value={formData.message}
                        onChange={handleChange}
                        placeholder="Detail your reserve terrain, species monitoring objectives, or questions about WildEye telemetry..."
                        disabled={isSubmitting}
                        className="w-full px-4 py-3 rounded-xl border border-[#16382C] bg-[#06130F] text-[#F2F7F3] placeholder-[#71877B] text-sm focus:outline-none focus:border-[#00D6A2] focus:ring-1 focus:ring-[#00D6A2] transition"
                      />
                    </div>

                    <div className="flex items-start space-x-2 pt-1">
                      <input
                        id="consent"
                        name="consent"
                        type="checkbox"
                        checked={formData.consent}
                        onChange={handleChange}
                        disabled={isSubmitting}
                        className="mt-1 w-4 h-4 accent-[#00D6A2] rounded cursor-pointer"
                      />
                      <label htmlFor="consent" className="text-xs text-[#A8B9B0] leading-relaxed cursor-pointer">
                        I consent to the collection and processing of my information for responding to this inquiry according to the{' '}
                        <Link to="/privacy" className="text-[#00D6A2] hover:underline">
                          Privacy Policy
                        </Link>
                        .
                      </label>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full flex items-center justify-center space-x-2 px-6 py-3.5 rounded-xl bg-[#00D6A2] hover:bg-[#00BF90] text-[#06130F] font-bold text-sm transition shadow-[0_2px_12px_rgba(0,214,162,0.2)] hover:shadow-[0_4px_20px_rgba(0,214,162,0.35)] disabled:opacity-60 cursor-pointer mt-4"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-[#06130F]" />
                          <span>Transmitting Message…</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          <span>Send Message</span>
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ContactPage;
