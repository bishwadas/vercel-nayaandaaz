'use client';

import React, { useState } from 'react';
import {
  Mail,
  Megaphone,
  Handshake,
  MapPin,
  Send,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  Loader2,
} from 'lucide-react';

export function ContactUsView() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    inquiryType: '',
    message: '',
  });

  const [formRenderedAt] = useState(() => Date.now());
  const [honeypot, setHoneypot] = useState('');
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [serverMessage, setServerMessage] = useState('');

  const validate = () => {
    const errors: { [key: string]: string } = {};

    if (!formData.name.trim()) {
      errors.name = 'Your name is required';
    } else if (formData.name.trim().length < 2) {
      errors.name = 'Please enter a valid name (at least 2 characters)';
    }

    if (!formData.email.trim()) {
      errors.email = 'Your email address is required';
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email.trim())) {
        errors.email = 'Please enter a valid email address';
      }
    }

    if (!formData.subject.trim()) {
      errors.subject = 'Subject is required';
    } else if (formData.subject.trim().length < 3) {
      errors.subject = 'Subject must be at least 3 characters long';
    }

    if (!formData.inquiryType.trim()) {
      errors.inquiryType = 'Please select an inquiry type';
    }

    if (!formData.message.trim()) {
      errors.message = 'Message cannot be empty';
    } else if (formData.message.trim().length < 10) {
      errors.message = 'Please provide a more descriptive message (at least 10 characters)';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerMessage('');

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          honeypot,
          formRenderedAt,
        }),
      });

      const data = await res.json().catch(() => null);

      if (res.ok && data?.success) {
        setSubmitStatus('success');
        setServerMessage(
          data.message ||
            'Thank you for reaching out! Your message has been received. Our team will review your inquiry and get back to you within 2–3 business days.'
        );
        setFormData({
          name: '',
          email: '',
          subject: '',
          inquiryType: '',
          message: '',
        });
      } else {
        setSubmitStatus('error');
        setServerMessage(
          data?.error ||
            'We encountered an issue submitting your message. Please reach us directly at hello@nayaandaaz.com.'
        );
      }
    } catch (err: any) {
      console.error('Contact submission error:', err);
      setSubmitStatus('error');
      setServerMessage(
        'Unable to send message right now due to a network error. Please email us directly at hello@nayaandaaz.com.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full bg-white text-stone-900 font-sans">
      {/* 1. SOFT PALE-PINK TITLE SECTION */}
      <section className="w-full bg-[#fdf2f4] border-b border-[#fce4ec]/60">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-12 lg:py-16">
          {/* Breadcrumb: Home > Contact Us */}
          <nav
            aria-label="Breadcrumb"
            className="text-xs sm:text-sm text-stone-600 font-medium mb-3 sm:mb-4 flex items-center gap-2"
          >
            <a
              href="/"
              className="text-stone-600 hover:text-[#e1127a] transition-colors font-medium"
            >
              Home
            </a>
            <span className="text-stone-400 select-none">&gt;</span>
            <span className="text-stone-800 font-medium" aria-current="page">
              Contact Us
            </span>
          </nav>

          {/* Heading: Contact Us (Contact in black, Us in brand pink) */}
          <h1 className="font-editorial-serif text-5xl sm:text-6xl md:text-7xl lg:text-[76px] font-extrabold tracking-tight leading-none text-stone-950">
            <span>Contact </span>
            <span className="text-[#e1127a]">Us</span>
          </h1>
        </div>
      </section>

      {/* 2. MAIN TWO-COLUMN CONTENT AREA */}
      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
        <div className="flex flex-col lg:flex-row gap-10 lg:gap-14 xl:gap-16 items-start">
          {/* LEFT COLUMN: CONTACT INFORMATION (~52% width) */}
          <section className="w-full lg:w-[52%] shrink-0">
            <h2 className="font-editorial-serif text-3xl sm:text-4xl text-stone-950 font-bold tracking-tight">
              Get in Touch
            </h2>
            {/* Short brand pink underline */}
            <div className="w-12 h-1 bg-[#e1127a] mt-2.5 mb-7 sm:mb-9 rounded-full" />

            {/* Four Contact Items */}
            <div className="space-y-4 sm:space-y-5 lg:space-y-8">
              {/* Item 1: Editorial & Reader Queries */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#fdf4f7] border border-[#f8d7e3] lg:bg-transparent lg:border-0 lg:p-0 lg:rounded-none flex items-start gap-4 sm:gap-5 transition-colors">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#fce7f0] text-[#e1127a] flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5 sm:w-6 sm:h-6 text-[#e1127a]" strokeWidth={2} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-stone-900 text-base sm:text-[17px] leading-snug">
                    Editorial &amp; Reader Queries
                  </h3>
                  <a
                    href="mailto:hello@nayaandaaz.com"
                    className="text-[#e1127a] hover:underline font-semibold text-sm sm:text-base block mt-0.5 tracking-tight"
                  >
                    hello@nayaandaaz.com
                  </a>
                  <p className="text-stone-600 text-xs sm:text-sm mt-0.5 leading-relaxed">
                    Story ideas, feedback, corrections, reader support.
                  </p>
                </div>
              </div>

              {/* Item 2: Advertising & Collaborations */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#fdf4f7] border border-[#f8d7e3] lg:bg-transparent lg:border-0 lg:p-0 lg:rounded-none flex items-start gap-4 sm:gap-5 transition-colors">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#fce7f0] text-[#e1127a] flex items-center justify-center shrink-0">
                  <Megaphone className="w-5 h-5 sm:w-6 sm:h-6 text-[#e1127a]" strokeWidth={2} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-stone-900 text-base sm:text-[17px] leading-snug">
                    Advertising &amp; Collaborations
                  </h3>
                  <a
                    href="mailto:hello@nayaandaaz.com"
                    className="text-[#e1127a] hover:underline font-semibold text-sm sm:text-base block mt-0.5 tracking-tight"
                  >
                    hello@nayaandaaz.com
                  </a>
                  <p className="text-stone-600 text-xs sm:text-sm mt-0.5 leading-relaxed">
                    Brand collaborations, advertising, media kits.
                  </p>
                </div>
              </div>

              {/* Item 3: Business & Partnerships */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#fdf4f7] border border-[#f8d7e3] lg:bg-transparent lg:border-0 lg:p-0 lg:rounded-none flex items-start gap-4 sm:gap-5 transition-colors">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#fce7f0] text-[#e1127a] flex items-center justify-center shrink-0">
                  <Handshake className="w-5 h-5 sm:w-6 sm:h-6 text-[#e1127a]" strokeWidth={2} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-stone-900 text-base sm:text-[17px] leading-snug">
                    Business &amp; Partnerships
                  </h3>
                  <a
                    href="mailto:hello@nayaandaaz.com"
                    className="text-[#e1127a] hover:underline font-semibold text-sm sm:text-base block mt-0.5 tracking-tight"
                  >
                    hello@nayaandaaz.com
                  </a>
                  <p className="text-stone-600 text-xs sm:text-sm mt-0.5 leading-relaxed">
                    Partnership opportunities, events, special projects.
                  </p>
                </div>
              </div>

              {/* Item 4: Our Location */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#fdf4f7] border border-[#f8d7e3] lg:bg-transparent lg:border-0 lg:p-0 lg:rounded-none flex items-start gap-4 sm:gap-5 transition-colors">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#fce7f0] text-[#e1127a] flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5 sm:w-6 sm:h-6 text-[#e1127a]" strokeWidth={2} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-stone-900 text-base sm:text-[17px] leading-snug">
                    Our Location
                  </h3>
                  <a
                    href="mailto:hello@nayaandaaz.com"
                    className="text-[#e1127a] hover:underline font-semibold text-sm sm:text-base block mt-0.5 tracking-tight"
                  >
                    hello@nayaandaaz.com
                  </a>
                  <p className="text-stone-700 text-xs sm:text-sm mt-0.5 font-medium">
                    India (Digital Media Publication)
                  </p>
                  <p className="text-stone-500 text-xs sm:text-sm mt-0.5 leading-relaxed">
                    We are an online magazine and do not have a physical walk-in office.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* RIGHT COLUMN: CONTACT FORM (~48% width) */}
          <section className="w-full lg:w-[48%] flex-1">
            <div className="bg-white border border-stone-200/90 rounded-2xl sm:rounded-3xl p-5 sm:p-7 md:p-9 lg:p-10 shadow-sm">
              <h2 className="font-editorial-serif text-2xl sm:text-3xl text-stone-950 font-bold tracking-tight">
                Send Us a Message
              </h2>
              <p className="text-stone-500 text-sm sm:text-[15px] mt-1.5 mb-6 sm:mb-7 leading-relaxed">
                Fill out the form below and we’ll get back to you soon.
              </p>

              {/* Status Notifications */}
              {submitStatus === 'success' && (
                <div
                  role="status"
                  className="mb-6 p-4 sm:p-5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-start gap-3.5"
                >
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="text-sm leading-relaxed">
                    <p className="font-bold text-emerald-950">Thank you for your message!</p>
                    <p className="mt-1 text-emerald-800">{serverMessage}</p>
                    <button
                      type="button"
                      onClick={() => setSubmitStatus('idle')}
                      className="mt-3 text-xs font-semibold text-emerald-700 underline hover:text-emerald-900 cursor-pointer"
                    >
                      Send another message
                    </button>
                  </div>
                </div>
              )}

              {submitStatus === 'error' && (
                <div
                  role="alert"
                  className="mb-6 p-4 sm:p-5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 flex items-start gap-3.5"
                >
                  <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <div className="text-sm leading-relaxed">
                    <p className="font-bold text-rose-950">Could not send message</p>
                    <p className="mt-1 text-rose-800">{serverMessage}</p>
                    <p className="mt-2 text-xs text-rose-700">
                      You can also reach our editorial desk directly at{' '}
                      <a href="mailto:hello@nayaandaaz.com" className="font-semibold underline">
                        hello@nayaandaaz.com
                      </a>
                      .
                    </p>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-4 sm:space-y-5">
                {/* Honeypot field for bot spam trap (hidden from real users) */}
                <div className="hidden" aria-hidden="true" style={{ display: 'none' }}>
                  <label htmlFor="contact-website-trap">Leave this blank</label>
                  <input
                    id="contact-website-trap"
                    type="text"
                    name="honeypot"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                {/* Desktop: 2-column Name & Email; Mobile: stacked vertically */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-4.5">
                  {/* Your Name */}
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs sm:text-[13px] font-semibold text-stone-800 mb-1.5"
                    >
                      Your Name <span className="text-[#e1127a]">*</span>
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      value={formData.name}
                      onChange={handleChange}
                      disabled={isSubmitting}
                      placeholder="Enter your name"
                      className={`w-full px-3.5 py-2.5 sm:px-4 sm:py-2.5 rounded-lg border ${
                        formErrors.name
                          ? 'border-rose-400 ring-1 ring-rose-300'
                          : 'border-stone-200 focus:border-transparent focus:ring-2 focus:ring-[#e1127a]'
                      } bg-white text-stone-900 placeholder-stone-400 text-sm focus:outline-none transition shadow-2xs`}
                    />
                    {formErrors.name && (
                      <p className="text-rose-600 text-xs mt-1">{formErrors.name}</p>
                    )}
                  </div>

                  {/* Your Email */}
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs sm:text-[13px] font-semibold text-stone-800 mb-1.5"
                    >
                      Your Email <span className="text-[#e1127a]">*</span>
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      disabled={isSubmitting}
                      placeholder="Enter your email address"
                      className={`w-full px-3.5 py-2.5 sm:px-4 sm:py-2.5 rounded-lg border ${
                        formErrors.email
                          ? 'border-rose-400 ring-1 ring-rose-300'
                          : 'border-stone-200 focus:border-transparent focus:ring-2 focus:ring-[#e1127a]'
                      } bg-white text-stone-900 placeholder-stone-400 text-sm focus:outline-none transition shadow-2xs`}
                    />
                    {formErrors.email && (
                      <p className="text-rose-600 text-xs mt-1">{formErrors.email}</p>
                    )}
                  </div>
                </div>

                {/* Subject */}
                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs sm:text-[13px] font-semibold text-stone-800 mb-1.5"
                  >
                    Subject <span className="text-[#e1127a]">*</span>
                  </label>
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    value={formData.subject}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    placeholder="Brief subject of your message"
                    className={`w-full px-3.5 py-2.5 sm:px-4 sm:py-2.5 rounded-lg border ${
                      formErrors.subject
                        ? 'border-rose-400 ring-1 ring-rose-300'
                        : 'border-stone-200 focus:border-transparent focus:ring-2 focus:ring-[#e1127a]'
                    } bg-white text-stone-900 placeholder-stone-400 text-sm focus:outline-none transition shadow-2xs`}
                  />
                  {formErrors.subject && (
                    <p className="text-rose-600 text-xs mt-1">{formErrors.subject}</p>
                  )}
                </div>

                {/* Inquiry Type */}
                <div>
                  <label
                    htmlFor="contact-inquiry-type"
                    className="block text-xs sm:text-[13px] font-semibold text-stone-800 mb-1.5"
                  >
                    Inquiry Type <span className="text-[#e1127a]">*</span>
                  </label>
                  <div className="relative">
                    <select
                      id="contact-inquiry-type"
                      name="inquiryType"
                      value={formData.inquiryType}
                      onChange={handleChange}
                      disabled={isSubmitting}
                      className={`w-full appearance-none px-3.5 py-2.5 sm:px-4 sm:py-2.5 pr-10 rounded-lg border ${
                        formErrors.inquiryType
                          ? 'border-rose-400 ring-1 ring-rose-300'
                          : 'border-stone-200 focus:border-transparent focus:ring-2 focus:ring-[#e1127a]'
                      } bg-white text-stone-900 text-sm focus:outline-none transition shadow-2xs cursor-pointer ${
                        !formData.inquiryType ? 'text-stone-400' : 'text-stone-900'
                      }`}
                    >
                      <option value="" disabled>
                        Select an option
                      </option>
                      <option value="General Inquiry">General Inquiry</option>
                      <option value="Editorial & Reader Queries">
                        Editorial &amp; Reader Queries
                      </option>
                      <option value="Advertising & Collaborations">
                        Advertising &amp; Collaborations
                      </option>
                      <option value="Business & Partnerships">
                        Business &amp; Partnerships
                      </option>
                      <option value="Feedback or Corrections">
                        Feedback or Corrections
                      </option>
                      <option value="Other">Other</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-stone-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                  {formErrors.inquiryType && (
                    <p className="text-rose-600 text-xs mt-1">{formErrors.inquiryType}</p>
                  )}
                </div>

                {/* Message */}
                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs sm:text-[13px] font-semibold text-stone-800 mb-1.5"
                  >
                    Message <span className="text-[#e1127a]">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    value={formData.message}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    placeholder="Write your message here..."
                    className={`w-full px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-lg border ${
                      formErrors.message
                        ? 'border-rose-400 ring-1 ring-rose-300'
                        : 'border-stone-200 focus:border-transparent focus:ring-2 focus:ring-[#e1127a]'
                    } bg-white text-stone-900 placeholder-stone-400 text-sm focus:outline-none transition shadow-2xs resize-y min-h-[110px]`}
                  />
                  {formErrors.message && (
                    <p className="text-rose-600 text-xs mt-1">{formErrors.message}</p>
                  )}
                </div>

                {/* Submit Button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 px-6 rounded-full bg-[#e1127a] hover:bg-[#c90f6c] active:bg-[#b00d5e] text-white font-semibold text-sm sm:text-base transition-all duration-200 flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed hover:shadow-md"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Sending Message...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 -rotate-12 stroke-[2.2]" />
                        <span>Send Message</span>
                      </>
                    )}
                  </button>

                  <p className="text-xs sm:text-[13px] text-stone-500 text-center mt-3.5 leading-normal">
                    We aim to respond to all genuine inquiries within 2–3 business days.
                  </p>
                </div>
              </form>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
