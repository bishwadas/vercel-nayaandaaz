import React from 'react';
import type { Metadata } from 'next';
import Script from 'next/script';
import { Mukta } from 'next/font/google';
import NextTopLoader from 'nextjs-toploader';
import { Providers } from '@/components/public/Providers';
import { getSettings } from '@/db/repository';
import { DEFAULT_SITE_SETTINGS } from '@/lib/constants';
import {
  resolveSiteUrl,
  resolveSiteName,
  resolveSiteDescription,
  resolveSiteTitle,
  resolveDefaultOgImageUrl,
  DEFAULT_OG_IMAGE_WIDTH,
  DEFAULT_OG_IMAGE_HEIGHT,
  DEFAULT_OG_IMAGE_TYPE,
  generateOrganizationJsonLd,
} from '@/lib/seo';
import '@/index.css';

const mukta = Mukta({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-mukta',
  preload: true,
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings().catch(() => DEFAULT_SITE_SETTINGS);
  const siteName = resolveSiteName(settings);
  const siteDesc = resolveSiteDescription(settings);
  const siteTitle = resolveSiteTitle(settings);
  const baseUrl = resolveSiteUrl(settings);
  const ogImage = resolveDefaultOgImageUrl(baseUrl);
  const canonicalRoot = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const verificationCode = settings?.searchConsoleVerification || 'googlea42932e85653f824';

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: siteTitle,
      template: `%s | ${siteName}`,
    },
    description: siteDesc,
    applicationName: siteName,
    icons: {
      icon: [
        { url: '/favicon.ico', sizes: 'any' },
      ],
      shortcut: '/favicon.ico',
      apple: '/favicon.ico',
    },
    verification: {
      google: verificationCode,
    },
    openGraph: {
      type: 'website',
      siteName: siteName,
      title: siteTitle,
      description: siteDesc,
      url: canonicalRoot,
      images: [
        {
          url: ogImage,
          width: DEFAULT_OG_IMAGE_WIDTH,
          height: DEFAULT_OG_IMAGE_HEIGHT,
          type: DEFAULT_OG_IMAGE_TYPE,
          alt: siteTitle || siteName,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: siteTitle,
      description: siteDesc,
      images: [ogImage],
    },
    alternates: {
      canonical: canonicalRoot,
    },
    other: {
      'google-adsense-account': 'ca-pub-7628127742506455',
    },
  };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = DEFAULT_SITE_SETTINGS;
  const organizationSchema = generateOrganizationJsonLd(settings);

  return (
    <html lang="en" suppressHydrationWarning className={`h-full bg-[#fbfaf8] text-[#1c1917] antialiased ${mukta.variable}`}>
      <head>
        <meta name="google-adsense-account" content="ca-pub-7628127742506455" />
        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7628127742506455"
          strategy="afterInteractive"
          crossOrigin="anonymous"
        />
      </head>
      <body suppressHydrationWarning className="min-h-full font-sans text-stone-900 flex flex-col">
        <NextTopLoader
          color="#4285F4"
          initialPosition={0.08}
          crawlSpeed={200}
          height={3}
          crawl={true}
          showSpinner={false}
          easing="ease"
          speed={200}
          shadow="0 0 10px #4285F4,0 0 5px #4285F4"
          zIndex={100000}
          showAtBottom={false}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema),
          }}
        />
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
