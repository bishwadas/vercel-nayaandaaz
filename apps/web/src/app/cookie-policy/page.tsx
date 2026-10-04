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
import { CookiePolicyDocument } from '@/components/public/document/CookiePolicyDocument';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings().catch(() => DEFAULT_SITE_SETTINGS);
  const siteName = resolveSiteName(settings);
  const baseUrl = resolveSiteUrl(settings);
  const defaultOgImageUrl = resolveDefaultOgImageUrl(baseUrl);

  const pageTitle = `Cookie Policy | ${siteName}`;
  const description = `Read the Cookie Policy for ${siteName}. Learn what cookies and similar technologies we use, why we use them, and how you can manage your preferences.`;
  const canonicalUrl = formatCanonicalUrl('/cookie-policy', baseUrl);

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

export default async function CookiePolicyPage() {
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
    console.error('Failed to load cookie policy data:', err);
  }

  const siteName = resolveSiteName(settings);
  const cookiePageSchema = generatePageJsonLd(
    {
      title: 'Cookie Policy',
      slug: 'cookie-policy',
      metaDescription: `Read the Cookie Policy for ${siteName}. Learn what cookies and similar technologies we use, why we use them, and how you can manage your preferences.`,
    },
    settings
  );

  const cookieBreadcrumbSchema = generateBreadcrumbJsonLd(
    [
      { name: 'Home', url: '/' },
      { name: 'Cookie Policy', url: '/cookie-policy' },
    ],
    settings
  );

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-sans flex flex-col justify-between">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(cookiePageSchema),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(cookieBreadcrumbSchema),
        }}
      />
      <Navbar categories={categories} settings={settings} primaryMenuItems={primaryMenuItems} />

      <CookiePolicyDocument />

      <Footer settings={settings} categories={categories} />
    </div>
  );
}
