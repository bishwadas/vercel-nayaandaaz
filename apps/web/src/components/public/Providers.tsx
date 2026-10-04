'use client';

import React from 'react';
import { AuthProvider } from '@/lib/auth-client';
import { CookieConsentProvider } from '@/lib/cookie-consent';
import { CookieConsentModal } from '@/components/public/CookieConsentModal';
import { AnalyticsAndTrackingScripts } from '@/components/public/AnalyticsAndTrackingScripts';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <CookieConsentProvider>
        {children}
        <CookieConsentModal />
        <AnalyticsAndTrackingScripts />
      </CookieConsentProvider>
    </AuthProvider>
  );
}
