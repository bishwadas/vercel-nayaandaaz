'use client';

import React from 'react';
import { Mail, Cookie } from 'lucide-react';
import { DocumentPageLayout } from './DocumentPageLayout';
import { useCookieConsent } from '@/lib/cookie-consent';

export function CookiePolicyDocument() {
  const { openPreferences } = useCookieConsent();

  return (
    <DocumentPageLayout
      breadcrumbTitle="Cookie Policy"
      title="Cookie Policy"
      lastUpdated="Last Updated: September 27, 2026"
      introSummary="This Cookie Policy explains how Naya Andaaz uses cookies and similar technologies to recognize you when you visit our website and how you can manage your preferences."
    >
      {/* 1. Introduction */}
      <section className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
          1. Introduction
        </h2>
        <p>
          Naya Andaaz uses cookies and similar technologies to provide a better browsing experience, improve our content and understand how visitors use our website. This Policy explains what cookies are, how we use them and the choices you have.
        </p>
      </section>

      {/* 2. What Are Cookies? */}
      <section className="space-y-3 pt-6 border-t border-stone-200/80">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
          2. What Are Cookies?
        </h2>
        <p>
          Cookies are small text files that are stored on your device (computer, smartphone or other device) when you visit a website. They help the website remember your preferences, understand how you use the site and provide a better, more personalized experience.
        </p>
      </section>

      {/* 3. How We Use Cookies */}
      <section className="space-y-3 pt-6 border-t border-stone-200/80">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
          3. How We Use Cookies
        </h2>
        <p>
          We use cookies and similar technologies for the following purposes:
        </p>
        <ul className="list-disc pl-6 space-y-1.5 text-stone-700 marker:text-[#EC008C]">
          <li>To make our website work properly and keep it secure.</li>
          <li>To understand how visitors use our website and improve our content.</li>
          <li>To remember your preferences and provide a more relevant experience.</li>
          <li>To show relevant content or ads where applicable.</li>
        </ul>
      </section>

      {/* 4. Types of Cookies We Use */}
      <section className="space-y-3 pt-6 border-t border-stone-200/80">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
          4. Types of Cookies We Use
        </h2>
        <p>
          We may use the following types of cookies on our website:
        </p>
        <ul className="list-disc pl-6 space-y-2 text-stone-700 marker:text-[#EC008C]">
          <li>
            <strong className="text-stone-900">Essential Cookies</strong> &ndash; Required for core website functionality, security and login.
          </li>
          <li>
            <strong className="text-stone-900">Analytics Cookies</strong> &ndash; Help us understand how visitors use our website and improve our content.
          </li>
          <li>
            <strong className="text-stone-900">Personalization Cookies</strong> &ndash; Remember your preferences (such as language, region, etc.).
          </li>
          <li>
            <strong className="text-stone-900">Advertising Cookies</strong> &ndash; Used to show relevant ads and measure campaign effectiveness (only where applicable).
          </li>
        </ul>
      </section>

      {/* 5. Essential Cookies */}
      <section className="space-y-3 pt-6 border-t border-stone-200/80">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
          5. Essential Cookies
        </h2>
        <p>
          Essential cookies are strictly necessary for the website to function. On Naya Andaaz, these include secure session authentication tokens (<code className="text-xs bg-stone-100 px-1 py-0.5 rounded font-mono">auth_token</code>), OTP session state, security verification, and remembering your cookie consent preference center choices (<code className="text-xs bg-stone-100 px-1 py-0.5 rounded font-mono">na_cookie_consent</code>). Essential cookies cannot be disabled as the platform cannot function without them.
        </p>
      </section>

      {/* 6. Analytics and Performance Cookies */}
      <section className="space-y-3 pt-6 border-t border-stone-200/80">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
          6. Analytics and Performance Cookies
        </h2>
        <p>
          We use Google Analytics (<code className="text-xs bg-stone-100 px-1 py-0.5 rounded font-mono">G-NAYAANDAAZ2026</code>) to collect aggregated, anonymous measurement data regarding page views, traffic sources, and site performance. Analytics scripts and cookies (<code className="text-xs bg-stone-100 px-1 py-0.5 rounded font-mono">_ga</code>) execute only after you grant Analytics consent in our cookie banner.
        </p>
      </section>

      {/* 7. Personalization Cookies */}
      <section className="space-y-3 pt-6 border-t border-stone-200/80">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
          7. Personalization Cookies
        </h2>
        <p>
          These cookies remember your preferences—such as dark/light display preferences or bookmark lists—to deliver a seamless reading experience across visits.
        </p>
      </section>

      {/* 8. Advertising and Marketing Cookies */}
      <section className="space-y-3 pt-6 border-t border-stone-200/80">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
          8. Advertising and Marketing Cookies
        </h2>
        <p>
          Naya Andaaz integrates Google AdSense (<code className="text-xs bg-stone-100 px-1 py-0.5 rounded font-mono">ca-pub-7628127742506455</code>) to display non-intrusive advertisements. AdSense advertising cookies (<code className="text-xs bg-stone-100 px-1 py-0.5 rounded font-mono">__gads</code>, <code className="text-xs bg-stone-100 px-1 py-0.5 rounded font-mono">__gpi</code>) are loaded only when you enable Marketing cookies in our preference center.
        </p>
      </section>

      {/* 9. Third-Party Cookies */}
      <section className="space-y-3 pt-6 border-t border-stone-200/80">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
          9. Third-Party Embed Cookies
        </h2>
        <p>
          Embedded media content (such as YouTube videos or social sharing buttons) may set cookies governed by those third-party providers. We recommend consulting their respective cookie policies.
        </p>
      </section>

      {/* 10. Managing Your Cookie Preferences */}
      <section className="space-y-3 pt-6 border-t border-stone-200/80">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
          10. Managing Your Cookie Preferences
        </h2>
        <p>
          You can update or customize your cookie consent preferences at any time using our on-site Cookie Preference Modal. You can enable or disable Analytics and Marketing cookies individually.
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={openPreferences}
            className="inline-flex items-center gap-2 px-4 py-2 bg-stone-100 hover:bg-pink-50 border border-stone-300 hover:border-[#EC008C] text-stone-800 hover:text-[#EC008C] rounded-xl text-sm font-semibold transition cursor-pointer"
          >
            <Cookie className="w-4 h-4 text-[#EC008C]" />
            <span>Open Cookie Preference Center</span>
          </button>
        </div>
      </section>

      {/* 11. Disabling Cookies */}
      <section className="space-y-3 pt-6 border-t border-stone-200/80">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
          11. Disabling Cookies
        </h2>
        <p>
          You can also disable cookies through your browser settings. Please note that blocking certain cookies may affect the functionality and performance of our website.
        </p>
      </section>

      {/* 12. Cookie Retention */}
      <section className="space-y-3 pt-6 border-t border-stone-200/80">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
          12. Cookie Retention
        </h2>
        <p>
          Cookies are stored on your device for different periods depending on their purpose. Some cookies are session cookies (deleted when you close your browser) and some are persistent cookies (stored for a longer period).
        </p>
      </section>

      {/* 13. Changes to This Cookie Policy */}
      <section className="space-y-3 pt-6 border-t border-stone-200/80">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
          13. Changes to This Cookie Policy
        </h2>
        <p>
          We may update this Cookie Policy from time to time to reflect changes in technology, legal requirements or our practices. The updated version will be posted on this page with a revised effective date.
        </p>
      </section>

      {/* 14. Contact Us */}
      <section className="space-y-3 pt-6 border-t border-stone-200/80">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
          14. Contact Us
        </h2>
        <p>
          If you have any questions about this Cookie Policy, you can contact us at:
        </p>
        <div className="pt-1">
          <a
            href="mailto:hello@nayaandaaz.com"
            className="inline-flex items-center gap-2 text-[#EC008C] hover:underline font-semibold text-base"
          >
            <Mail className="w-4 h-4 text-[#EC008C]" />
            <span>hello@nayaandaaz.com</span>
          </a>
        </div>
      </section>
    </DocumentPageLayout>
  );
}
