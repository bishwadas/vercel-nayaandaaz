import React from 'react';
import { DocumentPageLayout } from './DocumentPageLayout';

export function PrivacyPolicyDocument() {
  return (
    <DocumentPageLayout
      breadcrumbTitle="Privacy Policy"
      title="Privacy Policy"
      lastUpdated="Last Updated: October 2026"
      introSummary="Naya Andaaz is committed to respecting and protecting the privacy of our readers and contributors. This Privacy Policy outlines how we collect, process, and protect your information under India's Digital Personal Data Protection Act, 2023 (DPDP Act) and applicable law."
    >
      {/* 1. Introduction & Legal Framework */}
      <section className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
          1. Introduction &amp; Legal Framework
        </h2>
        <p>
          This Privacy Policy applies to all visitors, readers, subscribers, and registered authors or contributors accessing Naya Andaaz (&ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;) via{' '}
          <a href="https://www.nayaandaaz.com" className="text-[#EC008C] hover:underline font-medium">
            www.nayaandaaz.com
          </a>{' '}
          and its associated services.
        </p>
        <p>
          We operate as an independent digital lifestyle and culture publication based in India. We collect and process personal data in compliance with the Information Technology Act, 2000, the Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021, and the Digital Personal Data Protection Act, 2023 (DPDP Act).
        </p>
      </section>

      {/* 2. Information We Collect */}
      <section className="space-y-3 pt-6 border-t border-stone-200/80">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
          2. Information We Collect
        </h2>
        <p>
          We collect personal data only for lawful, transparent purposes directly related to operating our digital publication:
        </p>
        <ul className="list-disc pl-6 space-y-1.5 text-stone-700">
          <li><strong>Information Provided Directly:</strong> Details submitted during account registration, Google OAuth sign-in, OTP verification, newsletter subscription, author article submission, or direct editorial correspondence.</li>
          <li><strong>Automatically Logged Technical Data:</strong> Standard HTTP request logs, anonymized device parameters, and cookie-based telemetry collected as you browse articles.</li>
        </ul>
        <p className="text-stone-600 text-sm">
          <em>Note on Public Interactions:</em> On-site reader commenting is not enabled or supported on Naya Andaaz. We do not collect or store public discussion or comment data.
        </p>
      </section>

      {/* 3. Information You Provide to Us */}
      <section className="space-y-3 pt-6 border-t border-stone-200/80">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
          3. Information You Provide to Us
        </h2>
        <p>
          You can read public articles on Naya Andaaz without creating an account. When using specific features, we process the following information:
        </p>
        <ul className="list-disc pl-6 space-y-2 text-stone-700">
          <li><strong>Account &amp; OAuth Authentication:</strong> When registering or signing in via email or Google OAuth, we collect your name, email address, profile picture (if provided via Google), and cryptographically hashed credentials.</li>
          <li><strong>One-Time Password (OTP) Verification:</strong> When verifying your email, signing in, or resetting your password, temporary 6-digit One-Time Passwords are generated and sent to your email address.</li>
          <li><strong>Email Newsletter Subscriptions:</strong> When subscribing to curated newsletters or updating your account communication preferences, we store your email address and subscription preferences.</li>
          <li><strong>Author &amp; Contributor Submissions:</strong> For staff and guest writers submitting articles or pitches through our author portal, we collect your author bio, byline name, avatar, and article submissions.</li>
          <li><strong>Editorial Inquiries:</strong> Correspondence sent to our editorial desk via email or contact forms includes your name, email address, and message contents.</li>
        </ul>
      </section>

      {/* 4. Automatically Collected Information */}
      <section className="space-y-3 pt-6 border-t border-stone-200/80">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
          4. Automatically Collected Technical Data
        </h2>
        <p>
          When accessing our pages, web servers automatically log standard network parameters, including:
        </p>
        <ul className="list-disc pl-6 space-y-1.5 text-stone-700">
          <li>Internet Protocol (IP) address (truncated/anonymized in analytics logs)</li>
          <li>Browser user agent, version, and system language</li>
          <li>Device classification, screen viewport dimensions, and operating system</li>
          <li>Referring website URL or search query string</li>
          <li>Articles viewed, page scroll depth, and timestamp of request</li>
        </ul>
        <p>
          This technical data is processed in the aggregate to ensure network security, prevent DDoS attacks, monitor system health, and understand content trends.
        </p>
      </section>

      {/* 5. Cookies & Consent Management */}
      <section className="space-y-3 pt-6 border-t border-stone-200/80">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
          5. Cookies &amp; Consent Management
        </h2>
        <p>
          Naya Andaaz utilizes cookies and browser local storage to operate the platform safely and effectively:
        </p>
        <ul className="list-disc pl-6 space-y-1.5 text-stone-700">
          <li><strong>Strictly Necessary Cookies:</strong> Used for secure authentication session tokens (<code className="text-xs bg-stone-100 px-1 py-0.5 rounded font-mono">auth_token</code>), OTP session state, and remembering your cookie consent preferences (<code className="text-xs bg-stone-100 px-1 py-0.5 rounded font-mono">na_cookie_consent</code>).</li>
          <li><strong>Analytics Cookies:</strong> Applied via Google Analytics (<code className="text-xs bg-stone-100 px-1 py-0.5 rounded font-mono">G-NAYAANDAAZ2026</code>) to gather aggregated reading metrics when you consent to analytics.</li>
          <li><strong>Advertising Cookies:</strong> Applied via Google AdSense (<code className="text-xs bg-stone-100 px-1 py-0.5 rounded font-mono">ca-pub-7628127742506455</code>) to deliver contextual and non-intrusive advertisements when you consent to marketing cookies.</li>
        </ul>
        <p>
          You may modify or revoke your cookie choices at any time through our on-site Cookie Preferences panel or via your browser settings.
        </p>
      </section>

      {/* 6. Purpose & Use of Personal Data */}
      <section className="space-y-3 pt-6 border-t border-stone-200/80">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
          6. Purpose &amp; Use of Personal Data
        </h2>
        <p>
          Personal data is processed strictly for the following legitimate purposes:
        </p>
        <ul className="list-disc pl-6 space-y-1.5 text-stone-700">
          <li>Rendering editorial articles, categories, and media efficiently on your device.</li>
          <li>Authenticating registered accounts and securing subscriber and author dashboards.</li>
          <li>Dispatching requested email digests, newsletter updates, and account verification OTPs.</li>
          <li>Processing and publishing approved contributor articles and editorial submissions.</li>
          <li>Detecting, preventing, and mitigating security threats, unauthorized access, and spam.</li>
        </ul>
      </section>

      {/* 7. Analytics and Measurement */}
      <section className="space-y-3 pt-6 border-t border-stone-200/80">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
          7. Analytics and Readership Measurement
        </h2>
        <p>
          We use Google Analytics to measure aggregate readership, traffic sources, and article performance. Google Analytics operates with IP anonymization enabled. Analytics cookies are deployed only when you grant explicit consent in our cookie preference center.
        </p>
      </section>

      {/* 8. Advertising & Brand Partnerships */}
      <section className="space-y-3 pt-6 border-t border-stone-200/80">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
          8. Advertising &amp; Brand Partnerships
        </h2>
        <p>
          Naya Andaaz incorporates Google AdSense auto-ads and sponsored editorial features to maintain open, free access to our publication. Advertising partners do not receive your private personal details. Sponsored posts or commercial collaborations are conspicuously marked as <em>&ldquo;Sponsored&rdquo;</em> or <em>&ldquo;Brand Partner&rdquo;</em>.
        </p>
      </section>

      {/* 9. Third-Party Embeds & Services */}
      <section className="space-y-3 pt-6 border-t border-stone-200/80">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
          9. Third-Party Embeds &amp; External Links
        </h2>
        <p>
          Our articles may contain embedded video content (such as YouTube), image delivery CDNs (Cloudinary), or outbound links to external websites. Embedded third-party elements execute directly from the third-party providers, which governed by their respective privacy terms.
        </p>
      </section>

      {/* 10. Data Protection & Security Safeguards */}
      <section className="space-y-3 pt-6 border-t border-stone-200/80">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
          10. Data Protection &amp; Security Safeguards
        </h2>
        <p>
          We employ robust technical and organizational security measures—including TLS/HTTPS encryption, salted bcrypt password hashing, and role-based administrative access controls—to safeguard data from unauthorized disclosure, alteration, or destruction.
        </p>
      </section>

      {/* 11. Data Retention & Erasure */}
      <section className="space-y-3 pt-6 border-t border-stone-200/80">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
          11. Data Retention &amp; Erasure
        </h2>
        <p>
          Personal data is retained only for the duration necessary to satisfy the specific purpose for which it was collected or to comply with applicable legal obligations. Account holders may request account deletion and complete erasure of personal data at any time.
        </p>
      </section>

      {/* 12. Your Data Rights (DPDP Act, 2023) */}
      <section className="space-y-3 pt-6 border-t border-stone-200/80">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
          12. Your Rights Under the DPDP Act, 2023
        </h2>
        <p>
          Under India&apos;s Digital Personal Data Protection Act, 2023, Data Principals possess the following statutory rights:
        </p>
        <ul className="list-disc pl-6 space-y-1.5 text-stone-700">
          <li><strong>Right to Access Summary:</strong> Request a summary of personal data being processed by us.</li>
          <li><strong>Right to Correction &amp; Erasure:</strong> Request correction of inaccurate data or complete erasure of your personal data.</li>
          <li><strong>Right to Withdraw Consent:</strong> Withdraw consent for non-essential processing (such as newsletters) at any time.</li>
          <li><strong>Right of Grievance Redressal:</strong> Submit a grievance to our designated Grievance Officer.</li>
        </ul>
      </section>

      {/* 13. Children's Privacy */}
      <section className="space-y-3 pt-6 border-t border-stone-200/80">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
          13. Children&apos;s Privacy (Minors Under 18)
        </h2>
        <p>
          Naya Andaaz is a general-audience publication intended for adults and young adults aged 18 and older. In accordance with the Digital Personal Data Protection Act, 2023, we do not knowingly collect, process, or target personal data from children under 18 years of age without verifiable parental or legal guardian consent. If we discover that personal data of a minor has been collected without verifiable consent, we immediately purge it from our systems.
        </p>
      </section>

      {/* 14. Jurisdiction & International Transfers */}
      <section className="space-y-3 pt-6 border-t border-stone-200/80">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
          14. Jurisdiction &amp; Governing Law
        </h2>
        <p>
          Naya Andaaz is published and operated from India. All data processing activities, rights disputes, and legal matters are governed by the laws of India, subject to the exclusive jurisdiction of the competent courts in India.
        </p>
      </section>

      {/* 15. Policy Revisions */}
      <section className="space-y-3 pt-6 border-t border-stone-200/80">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
          15. Updates to This Privacy Policy
        </h2>
        <p>
          We may update this Privacy Policy periodically to reflect legal, regulatory, or technical changes. Any revisions will be published on this page with an updated &ldquo;Last Updated&rdquo; date.
        </p>
      </section>

      {/* 16. Grievance Officer & Contact Desk */}
      <section className="space-y-3 pt-6 border-t border-stone-200/80">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
          16. Grievance Officer &amp; Contact Desk
        </h2>
        <p>
          In accordance with the Information Technology Rules, 2021 and DPDP Act, 2023, you may contact our Grievance Officer regarding any data privacy concerns or rights requests:
        </p>
        <div className="bg-stone-50 border border-stone-200/90 rounded-2xl p-5 space-y-1.5 text-sm">
          <p className="font-semibold text-stone-900">Grievance Officer &amp; Compliance Desk</p>
          <p className="text-stone-700">Naya Andaaz Digital Publication</p>
          <p className="text-stone-700">
            <strong>Email:</strong>{' '}
            <a href="mailto:hello@nayaandaaz.com" className="text-[#EC008C] hover:underline font-medium">
              hello@nayaandaaz.com
            </a>
          </p>
          <p className="text-stone-700"><strong>Jurisdiction:</strong> India</p>
          <p className="text-stone-500 text-xs pt-1">
            Grievances are acknowledged within 48 business hours and addressed within 15 days as prescribed by applicable law.
          </p>
        </div>
      </section>
    </DocumentPageLayout>
  );
}
