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
const SESSION_COOKIE_NAME = 'nayaandaaz_session_active';
const SESSION_DISMISS_KEY = 'nayaandaaz_cookie_consent_dismissed_session';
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

/**
 * Checks if this is a new browser session.
 * Session cookies (without Max-Age/Expires) are automatically deleted when the browser closes.
 * If the session cookie is missing, we clear any sessionStorage dismissal key to guarantee
 * the cookie consent popup appears again for the new browser session.
 */
function checkIsNewBrowserSession(): void {
  if (typeof window === 'undefined') return;
  try {
    const hasSessionCookie = document.cookie
      .split(';')
      .some((c) => c.trim().startsWith(`${SESSION_COOKIE_NAME}=`));

    if (!hasSessionCookie) {
      try {
        sessionStorage.removeItem(SESSION_DISMISS_KEY);
      } catch {}
      document.cookie = `${SESSION_COOKIE_NAME}=1; path=/; SameSite=Lax`;
    }
  } catch {}
}

/**
 * Clears any long-term persistent storage (localStorage & 1-year cookies) for rejection/dismissal.
 */
function clearPersistentConsentStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {}
  try {
    document.cookie = `${COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`;
  } catch {}
}

function readStoredConsent(): CookieConsentState | null {
  if (typeof window === 'undefined') return null;

  // Check and initialize browser session lifecycle
  checkIsNewBrowserSession();

  // 1. Read persistent consent from localStorage or persistent cookie (saved on "Accept All" or custom preferences)
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && parsed.version === CURRENT_VERSION && parsed.hasResponded) {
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

  // Fallback to persistent cookie
  try {
    const match = document.cookie.match(new RegExp('(^|;\\s*)' + COOKIE_NAME + '=([^;]*)'));
    if (match && match[2]) {
      const parsed = JSON.parse(decodeURIComponent(match[2]));
      if (parsed && typeof parsed === 'object' && parsed.hasResponded) {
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

  // 2. Check if user dismissed / declined in the CURRENT browser session
  try {
    const sessionDismissed = sessionStorage.getItem(SESSION_DISMISS_KEY);
    if (sessionDismissed) {
      return {
        version: CURRENT_VERSION,
        hasResponded: true, // banner stays closed during current browser session
        essential: true,
        analytics: false,
        personalization: false,
        marketing: false,
      };
    }
  } catch {}

  // No persistent acceptance and no session dismissal -> show banner
  return null;
}

function writeStoredConsent(state: CookieConsentState) {
  if (typeof window === 'undefined') return;

  // Remove any session dismissal key when explicit persistent consent is saved
  try {
    sessionStorage.removeItem(SESSION_DISMISS_KEY);
  } catch {}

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
    // 1 year expiration for accepted consent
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
      // First visit / new session: show the banner with a gentle delay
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
    // Dismiss banner for current browser session only
    setIsBannerOpen(false);
    try {
      sessionStorage.setItem(SESSION_DISMISS_KEY, 'dismiss');
    } catch {}
    clearPersistentConsentStorage();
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

    // Save dismissal in sessionStorage ONLY for current browser session
    try {
      sessionStorage.setItem(SESSION_DISMISS_KEY, 'decline');
    } catch {}

    // Clean up any long-term persistent storage
    clearPersistentConsentStorage();

    // Enforce script controls for non-consent
    applyConsentControls(updated);

    // Dispatch custom event
    try {
      window.dispatchEvent(
        new CustomEvent('nayaandaaz_consent_change', {
          detail: updated,
        })
      );
    } catch {}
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
