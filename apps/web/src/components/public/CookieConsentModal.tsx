'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { X, Shield, BarChart3, User, Megaphone } from 'lucide-react';
import { useCookieConsent } from '@/lib/cookie-consent';

function CookieIllustration() {
  return (
    <div className="relative w-24 h-24 sm:w-28 sm:h-28 shrink-0 flex items-center justify-center">
      {/* Soft pink glow background */}
      <div className="absolute inset-0 bg-pink-100/70 rounded-full scale-105" />

      {/* Sparkles */}
      <svg
        className="absolute top-1 right-2 w-4 h-4 text-pink-500 animate-pulse"
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        <path d="M12 0L14.59 9.41L24 12L14.59 14.59L12 24L9.41 14.59L0 12L9.41 9.41L12 0Z" />
      </svg>
      <svg
        className="absolute bottom-3 left-1 w-3 h-3 text-pink-400"
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        <path d="M12 0L14.59 9.41L24 12L14.59 14.59L12 24L9.41 14.59L0 12L9.41 9.41L12 0Z" />
      </svg>
      <svg
        className="absolute top-4 left-2 w-2.5 h-2.5 text-pink-400"
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        <path d="M12 0L14.59 9.41L24 12L14.59 14.59L12 24L9.41 14.59L0 12L9.41 9.41L12 0Z" />
      </svg>

      {/* Cookie SVG Graphic */}
      <svg className="w-20 h-20 sm:w-24 sm:h-24 relative z-10 drop-shadow-md" viewBox="0 0 100 100" fill="none">
        {/* Cookie Body */}
        <circle cx="50" cy="50" r="42" fill="#E8A86B" />
        <circle cx="50" cy="50" r="40" fill="#F4B87D" />

        {/* Bite mark on top right */}
        <circle cx="82" cy="24" r="13" fill="#FFE8F1" />
        <circle cx="84" cy="20" r="10" fill="#FFE8F1" />

        {/* Choco Chips */}
        <circle cx="34" cy="38" r="4.5" fill="#6B3A1C" />
        <circle cx="54" cy="30" r="4" fill="#6B3A1C" />
        <circle cx="30" cy="62" r="4" fill="#6B3A1C" />
        <circle cx="48" cy="52" r="4.5" fill="#6B3A1C" />
        <circle cx="68" cy="46" r="3.5" fill="#6B3A1C" />
        <circle cx="46" cy="74" r="4" fill="#6B3A1C" />
        <circle cx="66" cy="68" r="3.5" fill="#6B3A1C" />

        {/* Texture speckles */}
        <circle cx="24" cy="46" r="1.5" fill="#D28F54" />
        <circle cx="58" cy="62" r="1.5" fill="#D28F54" />
        <circle cx="40" cy="24" r="1.5" fill="#D28F54" />
        <circle cx="38" cy="48" r="1.5" fill="#D28F54" />
      </svg>

      {/* Shield Badge with Checkmark */}
      <div className="absolute -bottom-1 -right-1 z-20 bg-white rounded-full p-1 shadow-md">
        <div className="w-8 h-8 rounded-full bg-[#EC008C] text-white flex items-center justify-center shadow-xs">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
      </div>
    </div>
  );
}

interface ToggleSwitchProps {
  id: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}

function ToggleSwitch({ id, checked, disabled = false, onChange, label }: ToggleSwitchProps) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => {
        if (!disabled) onChange(!checked);
      }}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#EC008C] focus:ring-offset-2 ${
        disabled
          ? 'cursor-not-allowed bg-stone-200 opacity-70'
          : checked
          ? 'bg-[#EC008C]'
          : 'bg-stone-200'
      }`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  );
}

export function CookieConsentModal() {
  const {
    consent,
    isBannerOpen,
    isPreferencesOpen,
    openPreferences,
    closePreferences,
    closeBanner,
    acceptAll,
    declineAll,
    savePreferences,
  } = useCookieConsent();

  // Local state for the preferences panel toggles
  const [localAnalytics, setLocalAnalytics] = useState(false);
  const [localPersonalization, setLocalPersonalization] = useState(false);
  const [localMarketing, setLocalMarketing] = useState(false);

  // Sync local toggle state when preferences panel opens
  useEffect(() => {
    if (isPreferencesOpen) {
      setLocalAnalytics(consent.hasResponded ? consent.analytics : true);
      setLocalPersonalization(consent.hasResponded ? consent.personalization : true);
      setLocalMarketing(consent.hasResponded ? consent.marketing : false);
    }
  }, [isPreferencesOpen, consent]);

  // Handle escape key to close modals
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isPreferencesOpen) closePreferences();
        else if (isBannerOpen) closeBanner();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPreferencesOpen, isBannerOpen, closePreferences, closeBanner]);

  if (!isBannerOpen && !isPreferencesOpen) {
    return null;
  }

  return (
    <>
      {/* 1. MAIN COOKIE CONSENT BANNER POPUP */}
      {isBannerOpen && !isPreferencesOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-banner-title"
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-stone-900/60 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div className="bg-white rounded-3xl shadow-2xl border border-stone-200/80 max-w-xl w-full p-6 sm:p-8 relative text-stone-900 font-sans">
            {/* Top Close (X) Button */}
            <button
              type="button"
              onClick={closeBanner}
              aria-label="Close cookie consent banner"
              className="absolute top-5 right-5 p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-full transition"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Main Content Layout */}
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 sm:gap-6 pt-1 sm:pt-2">
              <CookieIllustration />

              <div className="flex-1 text-center sm:text-left">
                <h2
                  id="cookie-banner-title"
                  className="text-2xl sm:text-[26px] font-bold text-stone-900 tracking-tight leading-snug"
                >
                  We use cookies
                </h2>
                <p className="text-stone-600 text-sm leading-relaxed mt-2.5">
                  We use cookies and similar technologies to improve your browsing experience,
                  personalize content, analyze traffic and show relevant recommendations.
                </p>
                <p className="text-stone-600 text-sm leading-relaxed mt-2">
                  Learn more in our{' '}
                  <Link
                    href="/privacy-policy"
                    className="text-[#EC008C] hover:text-[#d6007f] font-semibold underline underline-offset-2"
                  >
                    Privacy Policy
                  </Link>{' '}
                  and{' '}
                  <Link
                    href="/cookie-policy"
                    className="text-[#EC008C] hover:text-[#d6007f] font-semibold underline underline-offset-2"
                  >
                    Cookie Policy
                  </Link>
                  .
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-7 pt-4 border-t border-stone-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5 sm:gap-3">
              <button
                type="button"
                id="cookie-customize-btn"
                onClick={openPreferences}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-stone-300 hover:border-stone-400 bg-white hover:bg-stone-50 text-stone-800 font-semibold text-sm transition text-center shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#EC008C]"
              >
                Customize
              </button>
              <button
                type="button"
                id="cookie-decline-btn"
                onClick={declineAll}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-stone-300 hover:border-stone-400 bg-white hover:bg-stone-50 text-stone-800 font-semibold text-sm transition text-center shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#EC008C]"
              >
                Decline All
              </button>
              <button
                type="button"
                id="cookie-accept-btn"
                onClick={acceptAll}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#EC008C] hover:bg-[#d6007f] text-white font-semibold text-sm transition text-center shadow-xs focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#EC008C]"
              >
                Accept All
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. COOKIE PREFERENCES PANEL MODAL */}
      {isPreferencesOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-preferences-title"
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-stone-900/60 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div className="bg-white rounded-3xl shadow-2xl border border-stone-200/80 max-w-lg w-full p-6 sm:p-8 relative text-stone-900 font-sans max-h-[92vh] flex flex-col">
            {/* Header */}
            <div className="flex items-start justify-between pb-4 border-b border-stone-100 shrink-0">
              <div className="pr-6">
                <h2
                  id="cookie-preferences-title"
                  className="text-2xl font-bold text-stone-900 tracking-tight leading-snug"
                >
                  Cookie Preferences
                </h2>
                <p className="text-stone-600 text-xs sm:text-sm leading-relaxed mt-1.5">
                  We use cookies and similar technologies to provide a better browsing experience,
                  personalize content, analyze traffic and show relevant recommendations.
                </p>
              </div>
              <button
                type="button"
                onClick={closePreferences}
                aria-label="Close cookie preferences modal"
                className="p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-full transition shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Categories Body */}
            <div className="space-y-4 py-5 overflow-y-auto pr-1">
              {/* Category 1: Essential Cookies */}
              <div className="p-4 rounded-2xl bg-stone-50/70 border border-stone-200/70 flex items-start justify-between gap-3">
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-pink-50 text-[#EC008C] flex items-center justify-center shrink-0 border border-pink-100 mt-0.5">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center flex-wrap gap-2">
                      <span className="font-bold text-stone-900 text-sm sm:text-base">
                        Essential Cookies
                      </span>
                      <span className="bg-pink-100 text-[#EC008C] text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                        Always Active
                      </span>
                    </div>
                    <p className="text-xs text-stone-500 mt-1 leading-normal">
                      Required for the website to function properly. These cannot be disabled.
                    </p>
                  </div>
                </div>

                <div className="shrink-0 pt-0.5">
                  <ToggleSwitch
                    id="toggle-essential-cookies"
                    label="Essential Cookies (Always active)"
                    checked={true}
                    disabled={true}
                    onChange={() => {}}
                  />
                </div>
              </div>

              {/* Category 2: Analytics Cookies */}
              <div className="p-4 rounded-2xl bg-stone-50/70 border border-stone-200/70 flex items-start justify-between gap-3">
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-pink-50 text-[#EC008C] flex items-center justify-center shrink-0 border border-pink-100 mt-0.5">
                    <BarChart3 className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="font-bold text-stone-900 text-sm sm:text-base block">
                      Analytics Cookies
                    </span>
                    <p className="text-xs text-stone-500 mt-1 leading-normal">
                      Help us understand how visitors use our website so we can improve performance
                      and content.
                    </p>
                  </div>
                </div>

                <div className="shrink-0 pt-0.5">
                  <ToggleSwitch
                    id="toggle-analytics-cookies"
                    label="Analytics Cookies"
                    checked={localAnalytics}
                    onChange={setLocalAnalytics}
                  />
                </div>
              </div>

              {/* Category 3: Personalization Cookies */}
              <div className="p-4 rounded-2xl bg-stone-50/70 border border-stone-200/70 flex items-start justify-between gap-3">
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-pink-50 text-[#EC008C] flex items-center justify-center shrink-0 border border-pink-100 mt-0.5">
                    <User className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="font-bold text-stone-900 text-sm sm:text-base block">
                      Personalization Cookies
                    </span>
                    <p className="text-xs text-stone-500 mt-1 leading-normal">
                      Remember your preferences and provide a more personalized experience.
                    </p>
                  </div>
                </div>

                <div className="shrink-0 pt-0.5">
                  <ToggleSwitch
                    id="toggle-personalization-cookies"
                    label="Personalization Cookies"
                    checked={localPersonalization}
                    onChange={setLocalPersonalization}
                  />
                </div>
              </div>

              {/* Category 4: Marketing Cookies */}
              <div className="p-4 rounded-2xl bg-stone-50/70 border border-stone-200/70 flex items-start justify-between gap-3">
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-pink-50 text-[#EC008C] flex items-center justify-center shrink-0 border border-pink-100 mt-0.5">
                    <Megaphone className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="font-bold text-stone-900 text-sm sm:text-base block">
                      Marketing Cookies
                    </span>
                    <p className="text-xs text-stone-500 mt-1 leading-normal">
                      Used to show relevant ads and measure campaign effectiveness.
                    </p>
                  </div>
                </div>

                <div className="shrink-0 pt-0.5">
                  <ToggleSwitch
                    id="toggle-marketing-cookies"
                    label="Marketing Cookies"
                    checked={localMarketing}
                    onChange={setLocalMarketing}
                  />
                </div>
              </div>
            </div>

            {/* Bottom Buttons */}
            <div className="pt-4 border-t border-stone-100 flex flex-col sm:flex-row items-stretch gap-3 shrink-0">
              <button
                type="button"
                id="cookie-save-preferences-btn"
                onClick={() => {
                  savePreferences({
                    analytics: localAnalytics,
                    personalization: localPersonalization,
                    marketing: localMarketing,
                  });
                }}
                className="flex-1 py-3 px-4 rounded-xl border border-stone-300 hover:border-stone-400 bg-white hover:bg-stone-50 text-stone-800 font-bold text-sm transition text-center shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#EC008C]"
              >
                Save Preferences
              </button>
              <button
                type="button"
                id="cookie-preferences-accept-all-btn"
                onClick={acceptAll}
                className="flex-1 py-3 px-4 rounded-xl bg-[#EC008C] hover:bg-[#d6007f] text-white font-bold text-sm transition text-center shadow-xs focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#EC008C]"
              >
                Accept All
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
