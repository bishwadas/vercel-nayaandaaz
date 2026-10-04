'use client';

import { useEffect } from 'react';
import { useCookieConsent } from '@/lib/cookie-consent';

const GA_ID = 'G-NAYAANDAAZ2026';

export function AnalyticsAndTrackingScripts() {
  const { consent } = useCookieConsent();

  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      // Ensure dataLayer & standard gtag function exist
      (window as any).dataLayer = (window as any).dataLayer || [];
      if (!(window as any).gtag) {
        (window as any).gtag = function () {
          (window as any).dataLayer.push(arguments);
        };
      }

      if (consent.analytics) {
        // Enable GA
        (window as any)[`ga-disable-${GA_ID}`] = false;

        (window as any).gtag('consent', 'update', {
          analytics_storage: 'granted',
        });

        // Inject Google Analytics script if not already present
        const scriptId = 'google-analytics-script';
        if (!document.getElementById(scriptId)) {
          const script = document.createElement('script');
          script.id = scriptId;
          script.async = true;
          script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
          document.head.appendChild(script);

          (window as any).gtag('js', new Date());
          (window as any).gtag('config', GA_ID, {
            anonymize_ip: true,
            cookie_flags: 'SameSite=Lax;Secure',
          });
        }
      } else {
        // Disable GA
        (window as any)[`ga-disable-${GA_ID}`] = true;
        (window as any).gtag('consent', 'update', {
          analytics_storage: 'denied',
        });
      }

      if (consent.marketing) {
        (window as any).gtag('consent', 'update', {
          ad_storage: 'granted',
          ad_user_data: 'granted',
          ad_personalization: 'granted',
        });
      } else {
        (window as any).gtag('consent', 'update', {
          ad_storage: 'denied',
          ad_user_data: 'denied',
          ad_personalization: 'denied',
        });
      }
    } catch {
      // Safe fallback
    }
  }, [consent.analytics, consent.marketing]);

  return null;
}
