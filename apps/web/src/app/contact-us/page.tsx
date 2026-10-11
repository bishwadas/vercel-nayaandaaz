import React from 'react';
import type { Metadata } from 'next';
import { getCategories, getSettings, getPrimaryMenuItems } from '@/db/repository';
import { SiteSettings } from '@/types';
import { DEFAULT_SITE_SETTINGS } from '@/lib/constants';
import {
  resolveSiteName,
  resolveSiteUrl,
  resolveDefaultOgImageUrl,
  DEFAULT_OG_IMAGE_WIDTH,
  DEFAULT_OG_IMAGE_HEIGHT,
  DEFAULT_OG_IMAGE_TYPE,
  generatePageJsonLd,
  generateBreadcrumbJsonLd,
} from '@/lib/seo';
import { formatCanonicalUrl } from '@/lib/sitemap-utils';
import { Navbar } from '@/components/public/Navbar';
import { Footer } from '@/components/public/Footer';
import { ContactUsView } from '@/components/public/ContactUsView';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings().catch(() => DEFAULT_SITE_SETTINGS);
  const siteName = resolveSiteName(settings);
  const baseUrl = resolveSiteUrl(settings);
  const defaultOgImageUrl = resolveDefaultOgImageUrl(baseUrl);

  const pageTitle = `Contact Us | ${siteName}`;
  const description = `Get in touch with the ${siteName} editorial desk, advertising team, and press office. Reach our team at hello@nayaandaaz.com.`;
  const canonicalUrl = formatCanonicalUrl('/contact-us', baseUrl);

  return {
    title: {
      absolute: pageTitle,
    },
    description,
    openGraph: {
      type: 'website',
      siteName,
      title: pageTitle,
      description,
      url: canonicalUrl,
      images: [
        {
          url: defaultOgImageUrl,
          width: DEFAULT_OG_IMAGE_WIDTH,
          height: DEFAULT_OG_IMAGE_HEIGHT,
          type: DEFAULT_OG_IMAGE_TYPE,
          alt: pageTitle,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: pageTitle,
      description,
      images: [defaultOgImageUrl],
    },
    alternates: {
      canonical: canonicalUrl,
    },
  };
}

export default async function ContactUsPage() {
  let categories: any[] = [];
  let settings: SiteSettings | null = null;
  let primaryMenuItems: any[] = [];

  try {
    const [fetchedSettings, fetchedCategories, fetchedMenuItems] = await Promise.all([
      getSettings().catch(() => null),
      getCategories().catch(() => []),
      getPrimaryMenuItems().catch(() => []),
    ]);
    settings = (fetchedSettings as unknown as SiteSettings) || null;
    categories = fetchedCategories || [];
    primaryMenuItems = fetchedMenuItems || [];
  } catch (err) {
    console.error('Failed to load Contact Us page data:', err);
  }

  const siteName = resolveSiteName(settings);
  const baseUrl = resolveSiteUrl(settings);

  const contactPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: `Contact Us | ${siteName}`,
    description: `Get in touch with ${siteName} editorial team, partnerships, and reader support.`,
    url: formatCanonicalUrl('/contact-us', baseUrl),
    mainEntity: {
      '@type': 'NewsMediaOrganization',
      name: siteName,
      url: baseUrl,
      email: 'hello@nayaandaaz.com',
      contactPoint: {
        '@type': 'ContactPoint',
        email: 'hello@nayaandaaz.com',
        contactType: 'customer support',
        areaServed: 'IN',
        availableLanguage: ['English', 'Hindi'],
      },
    },
  };

  const contactBreadcrumbSchema = generateBreadcrumbJsonLd(
    [
      { name: 'Home', url: '/' },
      { name: 'Contact Us', url: '/contact-us' },
    ],
    settings
  );

  return (
    <div className="min-h-screen bg-white text-stone-900 font-sans flex flex-col justify-between">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(contactPageSchema),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(contactBreadcrumbSchema),
        }}
      />
      <Navbar categories={categories} settings={settings} primaryMenuItems={primaryMenuItems} />

      <ContactUsView />

      <Footer settings={settings} categories={categories} />
    </div>
  );
}
