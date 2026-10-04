'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

export interface CookieConsentState {
  version: number;
  hasResponded: boolean;
  essential: true;
  analytics: boolean;
  personalization: boolean;
  marketing: boolean;
  updatedAt?: string;
}

const STORAGE_KEY = 'nayaandaaz_cookie_consent_v1';
const COOKIE_NAME = 'nayaandaaz_cookie_consent';
const CURRENT_VERSION = 1;

const DEFAULT_CONSENT: CookieConsentState = {
  version: CURRENT_VERSION,
  hasResponded: false,
  essential: true,
  analytics: false,
  personalization: false,
  marketing: false,
};

interface CookieConsentContextType {
  consent: CookieConsentState;
  isBannerOpen: boolean;
  isPreferencesOpen: boolean;
  openPreferences: () => void;
  closePreferences: () => void;
  openBanner: () => void;
  closeBanner: () => void;
  acceptAll: () => void;
  declineAll: () => void;
  savePreferences: (prefs: { analytics: boolean; personalization: boolean; marketing: boolean }) => void;
}

const CookieConsentContext = createContext<CookieConsentContextType | undefined>(undefined);

function readStoredConsent(): CookieConsentState | null {
  if (typeof window === 'undefined') return null;

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && parsed.version === CURRENT_VERSION) {
        return {
          version: CURRENT_VERSION,
          hasResponded: true,
          essential: true,
          analytics: Boolean(parsed.analytics),
          personalization: Boolean(parsed.personalization),
          marketing: Boolean(parsed.marketing),
          updatedAt: parsed.updatedAt,
        };
      }
    }
  } catch (err) {
    console.warn('Could not read cookie consent from localStorage:', err);
  }

  // Fallback to cookie check if available
  try {
    const match = document.cookie.match(new RegExp('(^|;\\s*)' + COOKIE_NAME + '=([^;]*)'));
    if (match && match[2]) {
      const parsed = JSON.parse(decodeURIComponent(match[2]));
      if (parsed && typeof parsed === 'object') {
        return {
          version: CURRENT_VERSION,
          hasResponded: true,
          essential: true,
          analytics: Boolean(parsed.analytics),
          personalization: Boolean(parsed.personalization),
          marketing: Boolean(parsed.marketing),
          updatedAt: parsed.updatedAt,
        };
      }
    }
  } catch {
    // Ignore cookie parse error
  }

  return null;
}

function writeStoredConsent(state: CookieConsentState) {
  if (typeof window === 'undefined') return;

  const payload = {
    version: CURRENT_VERSION,
    hasResponded: state.hasResponded,
    essential: true,
    analytics: state.analytics,
    personalization: state.personalization,
    marketing: state.marketing,
    updatedAt: new Date().toISOString(),
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (err) {
    console.warn('Could not save cookie consent to localStorage:', err);
  }

  try {
    const cookieVal = encodeURIComponent(JSON.stringify(payload));
    // 1 year expiration
    const maxAge = 60 * 60 * 24 * 365;
    document.cookie = `${COOKIE_NAME}=${cookieVal}; path=/; max-age=${maxAge}; SameSite=Lax`;
  } catch (err) {
    console.warn('Could not save cookie consent to cookie:', err);
  }

  // Apply real-time script and feature controls
  applyConsentControls(payload);

  // Dispatch custom event for real-time listeners across components
  try {
    window.dispatchEvent(
      new CustomEvent('nayaandaaz_consent_change', {
        detail: payload,
      })
    );
  } catch {
    // Ignore event dispatch error
  }
}

/**
 * Enforce actual cookie & script controls based on user selection.
 */
function applyConsentControls(state: { analytics: boolean; marketing: boolean; personalization: boolean }) {
  if (typeof window === 'undefined') return;

  try {
    const GA_ID = 'G-NAYAANDAAZ2026';

    // 1. Analytics Control (Google Analytics disable flag)
    if (state.analytics) {
      (window as any)[`ga-disable-${GA_ID}`] = false;
      if (typeof (window as any).gtag === 'function') {
        (window as any).gtag('consent', 'update', {
          analytics_storage: 'granted',
        });
      }
    } else {
      (window as any)[`ga-disable-${GA_ID}`] = true;
      if (typeof (window as any).gtag === 'function') {
        (window as any).gtag('consent', 'update', {
          analytics_storage: 'denied',
        });
      }
    }

    // 2. Marketing Control
    if (state.marketing) {
      if (typeof (window as any).gtag === 'function') {
        (window as any).gtag('consent', 'update', {
          ad_storage: 'granted',
          ad_user_data: 'granted',
          ad_personalization: 'granted',
        });
      }
    } else {
      if (typeof (window as any).gtag === 'function') {
        (window as any).gtag('consent', 'update', {
          ad_storage: 'denied',
          ad_user_data: 'denied',
          ad_personalization: 'denied',
        });
      }
    }
  } catch {
    // Safe fallback
  }
}

export function CookieConsentProvider({ children }: { children: React.ReactNode }) {
  const [consent, setConsent] = useState<CookieConsentState>(DEFAULT_CONSENT);
  const [isBannerOpen, setIsBannerOpen] = useState(false);
  const [isPreferencesOpen, setIsPreferencesOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const existing = readStoredConsent();
    if (existing) {
      setConsent(existing);
      setIsBannerOpen(false);
      applyConsentControls(existing);
    } else {
      // First visit: show the banner with a tiny gentle delay for clean entrance
      const timer = setTimeout(() => {
        setIsBannerOpen(true);
      }, 400);
      return () => clearTimeout(timer);
    }
  }, []);

  const openPreferences = useCallback(() => {
    setIsBannerOpen(false);
    setIsPreferencesOpen(true);
  }, []);

  const closePreferences = useCallback(() => {
    setIsPreferencesOpen(false);
  }, []);

  const openBanner = useCallback(() => {
    setIsPreferencesOpen(false);
    setIsBannerOpen(true);
  }, []);

  const closeBanner = useCallback(() => {
    // Dismiss without overriding explicit preferences, but hide banner
    setIsBannerOpen(false);
  }, []);

  const acceptAll = useCallback(() => {
    const updated: CookieConsentState = {
      version: CURRENT_VERSION,
      hasResponded: true,
      essential: true,
      analytics: true,
      personalization: true,
      marketing: true,
      updatedAt: new Date().toISOString(),
    };
    setConsent(updated);
    setIsBannerOpen(false);
    setIsPreferencesOpen(false);
    writeStoredConsent(updated);
  }, []);

  const declineAll = useCallback(() => {
    const updated: CookieConsentState = {
      version: CURRENT_VERSION,
      hasResponded: true,
      essential: true,
      analytics: false,
      personalization: false,
      marketing: false,
      updatedAt: new Date().toISOString(),
    };
    setConsent(updated);
    setIsBannerOpen(false);
    setIsPreferencesOpen(false);
    writeStoredConsent(updated);
  }, []);

  const savePreferences = useCallback(
    (prefs: { analytics: boolean; personalization: boolean; marketing: boolean }) => {
      const updated: CookieConsentState = {
        version: CURRENT_VERSION,
        hasResponded: true,
        essential: true,
        analytics: prefs.analytics,
        personalization: prefs.personalization,
        marketing: prefs.marketing,
        updatedAt: new Date().toISOString(),
      };
      setConsent(updated);
      setIsBannerOpen(false);
      setIsPreferencesOpen(false);
      writeStoredConsent(updated);
    },
    []
  );

  return (
    <CookieConsentContext.Provider
      value={{
        consent,
        isBannerOpen: mounted && isBannerOpen,
        isPreferencesOpen: mounted && isPreferencesOpen,
        openPreferences,
        closePreferences,
        openBanner,
        closeBanner,
        acceptAll,
        declineAll,
        savePreferences,
      }}
    >
      {children}
    </CookieConsentContext.Provider>
  );
}

export function useCookieConsent() {
  const context = useContext(CookieConsentContext);
  if (!context) {
    // Safe fallback if used outside provider
    return {
      consent: DEFAULT_CONSENT,
      isBannerOpen: false,
      isPreferencesOpen: false,
      openPreferences: () => {},
      closePreferences: () => {},
      openBanner: () => {},
      closeBanner: () => {},
      acceptAll: () => {},
      declineAll: () => {},
      savePreferences: () => {},
    };
  }
  return context;
}
