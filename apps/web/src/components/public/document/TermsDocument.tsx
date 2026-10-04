import React from 'react';
import { DocumentPageLayout } from './DocumentPageLayout';
import {
  ShieldCheck,
  FileText,
  AlertCircle,
  ExternalLink,
  Mail,
  Sparkles,
  Scale,
  BookOpen,
  CheckCircle2,
} from 'lucide-react';

export function TermsDocument() {
  const sections = [
    { id: 'acceptance', title: '1. Acceptance of Terms & Agreement' },
    { id: 'about', title: '2. About Naya Andaaz & Services' },
    { id: 'use-of-site', title: '3. Permitted & Acceptable Use Policy' },
    { id: 'disclaimers', title: '4. Editorial & Content Disclaimers' },
    { id: 'intellectual-property', title: '5. Intellectual Property & Copyright' },
    { id: 'fair-use', title: '6. Fair Use & Social Sharing Guidelines' },
    { id: 'user-contributions', title: '7. Contributor Submissions & Editorial Content' },
    { id: 'advertising', title: '8. Advertising, Sponsored Content & Affiliates' },
    { id: 'third-party', title: '9. Third-Party Links & External Platforms' },
    { id: 'editorial-independence', title: '10. Editorial Independence & Corrections' },
    { id: 'dmca', title: '11. Copyright Infringement & Takedown Policy' },
    { id: 'disclaimer-warranties', title: '12. Disclaimer of Warranties' },
    { id: 'limitation-liability', title: '13. Limitation of Liability' },
    { id: 'indemnification', title: '14. Indemnification' },
    { id: 'privacy-ref', title: '15. Privacy & Data Protection' },
    { id: 'modifications', title: '16. Changes & Amendments to Terms' },
    { id: 'governing-law', title: '17. Governing Law & Dispute Resolution' },
    { id: 'contact', title: '18. Grievance Redressal & Contact Desk' },
  ];

  return (
    <DocumentPageLayout
      breadcrumbTitle="Terms & Conditions"
      title="Terms & Conditions"
      lastUpdated="Last Updated: October 2026"
      introSummary="Welcome to Naya Andaaz. These Terms & Conditions govern your access to and use of our digital publication, website features, and editorial content. Please read these terms carefully before accessing our platform."
      showContactBox={false}
    >
      {/* Quick Navigation / Table of Contents */}
      <nav aria-label="Table of contents" className="my-8 bg-stone-50 border border-stone-200/90 rounded-2xl p-5 sm:p-7">
        <div className="flex items-center gap-2.5 mb-4">
          <BookOpen className="w-5 h-5 text-[#EC008C]" />
          <h2 className="text-base sm:text-lg font-serif font-bold text-stone-900">
            Quick Navigation &amp; Table of Contents
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
          {sections.map((sec) => (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              className="text-stone-600 hover:text-[#EC008C] hover:underline transition-colors py-0.5 truncate block"
            >
              {sec.title}
            </a>
          ))}
        </div>
      </nav>

      {/* 1. Acceptance of Terms */}
      <section id="acceptance" className="space-y-4 pt-4 scroll-mt-24">
        <div className="flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-pink-50 text-[#EC008C] font-mono text-sm font-bold flex items-center justify-center shrink-0 border border-pink-100">
            01
          </span>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
            Acceptance of Terms &amp; Agreement
          </h2>
        </div>
        <p>
          These Terms &amp; Conditions (&ldquo;Terms&rdquo;) constitute a legally binding agreement between you (&ldquo;User&rdquo;, &ldquo;Visitor&rdquo;, or &ldquo;Reader&rdquo;) and Naya Andaaz (&ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;), governing your access to and use of the Naya Andaaz digital publication accessible via{' '}
          <a href="https://www.nayaandaaz.com" className="text-[#EC008C] hover:underline font-semibold">
            www.nayaandaaz.com
          </a>{' '}
          and its associated subdomains, mobile views, newsletters, and account services.
        </p>
        <p>
          By visiting, browsing, or interacting with Naya Andaaz, you acknowledge that you have read, understood, and agree to be bound by these Terms, as well as our{' '}
          <a href="/privacy-policy" className="text-[#EC008C] hover:underline font-medium">
            Privacy Policy
          </a>
          . If you do not agree to these Terms, you must discontinue your use of our platform immediately.
        </p>
      </section>

      {/* 2. About Naya Andaaz */}
      <section id="about" className="space-y-4 pt-8 border-t border-stone-200/80 scroll-mt-24">
        <div className="flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-pink-50 text-[#EC008C] font-mono text-sm font-bold flex items-center justify-center shrink-0 border border-pink-100">
            02
          </span>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
            About Naya Andaaz &amp; Services
          </h2>
        </div>
        <p>
          Naya Andaaz is an independent contemporary digital publication dedicated to modern narratives, lifestyle insights, cultural commentary, wellness, entertainment, fashion, beauty, relationships, food, travel, and personal growth.
        </p>
        <p>
          Our platform delivers curated journalism, feature stories, trend analyses, editorial essays, and creative multimedia journalism intended solely for informational, cultural, and leisure enjoyment.
        </p>
      </section>

      {/* 3. Permitted & Acceptable Use Policy */}
      <section id="use-of-site" className="space-y-4 pt-8 border-t border-stone-200/80 scroll-mt-24">
        <div className="flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-pink-50 text-[#EC008C] font-mono text-sm font-bold flex items-center justify-center shrink-0 border border-pink-100">
            03
          </span>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
            Permitted &amp; Acceptable Use Policy
          </h2>
        </div>
        <p>
          You are granted a limited, personal, non-exclusive, non-transferable, and revocable license to access and read content on Naya Andaaz for your private, non-commercial purposes. As a condition of your use of the platform, you expressly agree that you will NOT:
        </p>
        <ul className="space-y-2.5 text-stone-700 pl-1">
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <span>Engage in automated scraping, data extraction, programmatic harvesting, or systematic crawling of our editorial narratives or images without prior written consent.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <span>Bypass, circumvent, disable, or interfere with security features, rate limiters, or digital rights management mechanisms.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <span>Transmit any viruses, malware, spyware, trojans, or harmful code that could damage our website, servers, or readers.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <span>Impersonate any journalist, editor, employee, contributor, or representative of Naya Andaaz.</span>
          </li>
        </ul>
      </section>

      {/* 4. Editorial & Content Disclaimers */}
      <section id="disclaimers" className="space-y-4 pt-8 border-t border-stone-200/80 scroll-mt-24">
        <div className="flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-pink-50 text-[#EC008C] font-mono text-sm font-bold flex items-center justify-center shrink-0 border border-pink-100">
            04
          </span>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
            Editorial &amp; Content Disclaimers
          </h2>
        </div>
        <p>
          All articles, guides, essays, recipes, reviews, and commentaries published on Naya Andaaz are created in good faith for general cultural, educational, lifestyle, and entertainment purposes.
        </p>

        {/* Highlight Box for Wellness, Health & Finance Disclaimer */}
        <div className="bg-amber-50/70 border border-amber-200/90 rounded-2xl p-5 sm:p-6 text-amber-950 space-y-3">
          <div className="flex items-center gap-2 font-serif font-bold text-amber-900 text-base sm:text-lg">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
            <span>Important Advisory Notice on Health, Wellness &amp; Financial Content</span>
          </div>
          <p className="text-sm sm:text-[15px] leading-relaxed text-amber-900">
            Articles covering health, fitness, beauty regimes, holistic wellness, career advancement, investments, or personal finance represent journalistic perspectives and informative lifestyle commentary.
          </p>
          <p className="text-sm sm:text-[15px] leading-relaxed text-amber-900">
            <strong>Nothing published on Naya Andaaz constitutes professional medical, diagnostic, psychiatric, legal, or licensed financial advice.</strong> Always consult qualified physicians, healthcare practitioners, or certified advisors before undertaking any new dietary program, fitness regimen, beauty treatment, or financial decision.
          </p>
        </div>
      </section>

      {/* 5. Intellectual Property & Copyright */}
      <section id="intellectual-property" className="space-y-4 pt-8 border-t border-stone-200/80 scroll-mt-24">
        <div className="flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-pink-50 text-[#EC008C] font-mono text-sm font-bold flex items-center justify-center shrink-0 border border-pink-100">
            05
          </span>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
            Intellectual Property &amp; Copyright
          </h2>
        </div>
        <p>
          All materials and assets appearing on Naya Andaaz—including written journalism, original photography, editorial graphics, visual compositions, illustrations, brand trademarks, logos, page layouts, and software code—are the exclusive intellectual property of Naya Andaaz or its licensed contributors and are protected under Indian and international copyright laws.
        </p>
        <p>
          Except where explicitly permitted by law or granted in writing by Naya Andaaz, you may not reproduce, copy, republish, syndicate, sell, license, broadcast, or create derivative works from any part of our publication.
        </p>
      </section>

      {/* 6. Fair Use & Social Sharing Guidelines */}
      <section id="fair-use" className="space-y-4 pt-8 border-t border-stone-200/80 scroll-mt-24">
        <div className="flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-pink-50 text-[#EC008C] font-mono text-sm font-bold flex items-center justify-center shrink-0 border border-pink-100">
            06
          </span>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
            Fair Use &amp; Social Sharing Guidelines
          </h2>
        </div>
        <p>
          We encourage readers to share stories and spark meaningful conversations. You are welcome to quote brief excerpts of our articles (up to 75 words) on personal blogs, social media platforms, or academic work, provided that:
        </p>
        <ul className="list-disc pl-6 space-y-1.5 text-stone-700">
          <li>You provide clear and prominent attribution to <strong>Naya Andaaz</strong> and the author.</li>
          <li>You include an active, direct hyperlink to the original article on <code className="text-xs bg-stone-100 px-1.5 py-0.5 rounded font-mono">www.nayaandaaz.com</code>.</li>
          <li>You do not modify the excerpt in any way that distorts its original meaning or context.</li>
        </ul>
      </section>

      {/* 7. Contributor Submissions & Editorial Content */}
      <section id="user-contributions" className="space-y-4 pt-8 border-t border-stone-200/80 scroll-mt-24">
        <div className="flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-pink-50 text-[#EC008C] font-mono text-sm font-bold flex items-center justify-center shrink-0 border border-pink-100">
            07
          </span>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
            Contributor Submissions &amp; Editorial Content
          </h2>
        </div>
        <p>
          Staff authors and guest contributors submitting articles, pitches, photography, or editorial drafts to Naya Andaaz represent and warrant that their submissions are their original creations and do not infringe any third-party copyright, trademark, or privacy rights.
        </p>
        <p>
          All submitted drafts undergo mandatory editorial review before publication. Naya Andaaz reserves full creative discretion to edit, curate, publish, or decline submitted material.
        </p>
      </section>

      {/* 8. Advertising, Sponsored Content & Affiliates */}
      <section id="advertising" className="space-y-4 pt-8 border-t border-stone-200/80 scroll-mt-24">
        <div className="flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-pink-50 text-[#EC008C] font-mono text-sm font-bold flex items-center justify-center shrink-0 border border-pink-100">
            08
          </span>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
            Advertising, Sponsored Content &amp; Affiliates
          </h2>
        </div>
        <p>
          To maintain an accessible, high-quality publication, Naya Andaaz displays Google AdSense auto-ads, brand collaborations, and sponsored editorial stories.
        </p>
        <p>
          All sponsored narratives and commercial partnerships are conspicuously labeled with designations such as <em>&ldquo;Sponsored&rdquo;</em> or <em>&ldquo;Brand Partner&rdquo;</em> in compliance with advertising regulations.
        </p>
      </section>

      {/* 9. Third-Party Links & External Platforms */}
      <section id="third-party" className="space-y-4 pt-8 border-t border-stone-200/80 scroll-mt-24">
        <div className="flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-pink-50 text-[#EC008C] font-mono text-sm font-bold flex items-center justify-center shrink-0 border border-pink-100">
            09
          </span>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
            Third-Party Links &amp; External Platforms
          </h2>
        </div>
        <p>
          Our articles may contain hyperlinks to external third-party websites, social networks, or informational resources. Naya Andaaz does not control, endorse, or assume legal liability for the content, privacy policies, or practices of external destinations.
        </p>
      </section>

      {/* 10. Editorial Independence & Corrections */}
      <section id="editorial-independence" className="space-y-4 pt-8 border-t border-stone-200/80 scroll-mt-24">
        <div className="flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-pink-50 text-[#EC008C] font-mono text-sm font-bold flex items-center justify-center shrink-0 border border-pink-100">
            10
          </span>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
            Editorial Independence &amp; Corrections
          </h2>
        </div>
        <p>
          Naya Andaaz adheres to standards of journalistic authenticity and factual verification. Our editorial desk exercises complete creative independence from commercial sponsors.
        </p>
        <p>
          If a factual error occurs, we correct verified inaccuracies promptly. Readers who identify factual discrepancies may notify our editorial desk at{' '}
          <a href="mailto:hello@nayaandaaz.com" className="text-[#EC008C] hover:underline font-medium">
            hello@nayaandaaz.com
          </a>
          .
        </p>
      </section>

      {/* 11. Copyright Infringement & Takedown Policy */}
      <section id="dmca" className="space-y-4 pt-8 border-t border-stone-200/80 scroll-mt-24">
        <div className="flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-pink-50 text-[#EC008C] font-mono text-sm font-bold flex items-center justify-center shrink-0 border border-pink-100">
            11
          </span>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
            Copyright Infringement &amp; Takedown Policy
          </h2>
        </div>
        <p>
          Naya Andaaz complies with the Copyright Act, 1957 (India) and Section 79 of the Information Technology Act, 2000 (Intermediary Due Diligence Rules). For international copyright holders, we also accommodate DMCA-compatible takedown notices.
        </p>
        <p>
          If you believe in good faith that any content or photography on our platform infringes your copyright, please submit a written notification containing:
        </p>
        <ol className="list-decimal pl-6 space-y-1.5 text-stone-700 text-sm sm:text-base">
          <li>Identification of the copyrighted work claimed to have been infringed.</li>
          <li>Identification of the material claimed to be infringing, including the specific URL on Naya Andaaz.</li>
          <li>Your contact information (name, postal address, telephone number, and email address).</li>
          <li>A statement that you have a good faith belief that the disputed use is not authorized by the copyright owner, its agent, or the law.</li>
          <li>A statement under penalty of perjury that the notification details are accurate and that you are authorized to act on behalf of the owner.</li>
          <li>An electronic or physical signature of the copyright owner or authorized representative.</li>
        </ol>
        <p className="text-sm text-stone-600 bg-stone-50 border border-stone-200 rounded-xl p-4">
          Please submit copyright notices to our legal desk:{' '}
          <a href="mailto:hello@nayaandaaz.com?subject=Copyright%20Infringement%20Notice" className="text-[#EC008C] font-semibold hover:underline">
            hello@nayaandaaz.com
          </a>{' '}
          with the subject line <em>&ldquo;Copyright Infringement Notice&rdquo;</em>.
        </p>
      </section>

      {/* 12. Disclaimer of Warranties */}
      <section id="disclaimer-warranties" className="space-y-4 pt-8 border-t border-stone-200/80 scroll-mt-24">
        <div className="flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-pink-50 text-[#EC008C] font-mono text-sm font-bold flex items-center justify-center shrink-0 border border-pink-100">
            12
          </span>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
            Disclaimer of Warranties
          </h2>
        </div>
        <p>
          The website and content provided on Naya Andaaz are made available on an &ldquo;AS IS&rdquo; and &ldquo;AS AVAILABLE&rdquo; basis without warranties of any kind, whether express, implied, or statutory.
        </p>
      </section>

      {/* 13. Limitation of Liability */}
      <section id="limitation-liability" className="space-y-4 pt-8 border-t border-stone-200/80 scroll-mt-24">
        <div className="flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-pink-50 text-[#EC008C] font-mono text-sm font-bold flex items-center justify-center shrink-0 border border-pink-100">
            13
          </span>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
            Limitation of Liability
          </h2>
        </div>
        <p>
          To the maximum extent permitted by applicable Indian law, Naya Andaaz, its editors, writers, and technical operators shall not be liable for any indirect, incidental, or consequential damages arising out of your access to or use of the website or reliance on published content.
        </p>
      </section>

      {/* 14. Indemnification */}
      <section id="indemnification" className="space-y-4 pt-8 border-t border-stone-200/80 scroll-mt-24">
        <div className="flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-pink-50 text-[#EC008C] font-mono text-sm font-bold flex items-center justify-center shrink-0 border border-pink-100">
            14
          </span>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
            Indemnification
          </h2>
        </div>
        <p>
          You agree to defend, indemnify, and hold harmless Naya Andaaz and its editorial team from any third-party claims, liabilities, or expenses arising from your breach of these Terms or violation of third-party intellectual property or legal rights.
        </p>
      </section>

      {/* 15. Privacy & Data Protection */}
      <section id="privacy-ref" className="space-y-4 pt-8 border-t border-stone-200/80 scroll-mt-24">
        <div className="flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-pink-50 text-[#EC008C] font-mono text-sm font-bold flex items-center justify-center shrink-0 border border-pink-100">
            15
          </span>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
            Privacy &amp; Data Protection
          </h2>
        </div>
        <p>
          Data collection and processing practices are governed by our dedicated{' '}
          <a href="/privacy-policy" className="text-[#EC008C] hover:underline font-semibold">
            Privacy Policy
          </a>
          , which forms an integral part of these Terms.
        </p>
      </section>

      {/* 16. Changes & Amendments */}
      <section id="modifications" className="space-y-4 pt-8 border-t border-stone-200/80 scroll-mt-24">
        <div className="flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-pink-50 text-[#EC008C] font-mono text-sm font-bold flex items-center justify-center shrink-0 border border-pink-100">
            16
          </span>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
            Changes &amp; Amendments to Terms
          </h2>
        </div>
        <p>
          We reserve the right to modify these Terms &amp; Conditions at any time. Any updates will be published on this page with a revised &ldquo;Last Updated&rdquo; date.
        </p>
      </section>

      {/* 17. Governing Law & Dispute Resolution */}
      <section id="governing-law" className="space-y-4 pt-8 border-t border-stone-200/80 scroll-mt-24">
        <div className="flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-pink-50 text-[#EC008C] font-mono text-sm font-bold flex items-center justify-center shrink-0 border border-pink-100">
            17
          </span>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
            Governing Law &amp; Dispute Resolution
          </h2>
        </div>
        <p>
          These Terms &amp; Conditions shall be governed by and construed in accordance with the laws of India. Any legal disputes or proceedings shall be subject to the exclusive jurisdiction of the competent courts in India.
        </p>
      </section>

      {/* 18. Grievance Redressal & Contact Desk */}
      <section id="contact" className="space-y-4 pt-8 border-t border-stone-200/80 scroll-mt-24">
        <div className="flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-pink-50 text-[#EC008C] font-mono text-sm font-bold flex items-center justify-center shrink-0 border border-pink-100">
            18
          </span>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
            Grievance Redressal &amp; Contact Desk
          </h2>
        </div>
        <p>
          In accordance with the Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021 and DPDP Act, 2023, grievances regarding content or terms may be submitted directly to our Grievance Officer:
        </p>
        <div className="bg-stone-50 border border-stone-200/90 rounded-2xl p-6 space-y-2 text-sm sm:text-base">
          <p className="font-semibold text-stone-900">Grievance Officer &amp; Legal Desk</p>
          <p className="text-stone-700">Naya Andaaz Digital Publication</p>
          <p className="text-stone-700">
            <strong>Email:</strong>{' '}
            <a href="mailto:hello@nayaandaaz.com" className="text-[#EC008C] hover:underline font-medium">
              hello@nayaandaaz.com
            </a>
          </p>
          <p className="text-stone-700">
            <strong>Official Portal:</strong>{' '}
            <a href="https://www.nayaandaaz.com" className="text-[#EC008C] hover:underline font-medium">
              www.nayaandaaz.com
            </a>
          </p>
          <p className="text-stone-500 text-xs sm:text-sm pt-2">
            Grievances are acknowledged within 48 business hours and resolved within 15 days as prescribed by law.
          </p>
        </div>
      </section>
    </DocumentPageLayout>
  );
}

