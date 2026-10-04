import React from 'react';
import type { Metadata } from 'next';
import { Navbar } from '@/components/public/Navbar';
import { Footer } from '@/components/public/Footer';
import FeaturedHero from '@/components/public/FeaturedHero';
import { CategorySection } from '@/components/public/CategorySection';
import {
  getCategories,
  getPosts,
  getSettings,
  getPrimaryMenuItems,
} from '@/db/repository';
import { filterPostsForCategoryTree } from '@/lib/categories';
import { DEFAULT_SITE_SETTINGS, INITIAL_CATEGORIES } from '@/lib/constants';
import {
  generateWebSiteJsonLd,
  generateOrganizationJsonLd,
  resolveSiteTitle,
  resolveSiteDescription,
  resolveDefaultOgImageUrl,
  resolveSiteUrl,
} from '@/lib/seo';
import { Category, Post, SiteSettings } from '@/types';

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings()
    .then((s) => (s ? (s as unknown as SiteSettings) : DEFAULT_SITE_SETTINGS))
    .catch(() => DEFAULT_SITE_SETTINGS);

  const title = resolveSiteTitle(settings);
  const description = resolveSiteDescription(settings);
  const siteUrl = resolveSiteUrl(settings);
  const ogImage = resolveDefaultOgImageUrl(siteUrl);

  return {
    title,
    description,
    metadataBase: new URL(siteUrl),
    alternates: {
      canonical: '/',
    },
    openGraph: {
      title,
      description,
      url: siteUrl,
      siteName: settings.siteName || 'Naya Andaaz',
      images: ogImage ? [{ url: ogImage, width: 1200, height: 630 }] : [],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ogImage ? [ogImage] : [],
    },
  };
}

export default async function HomePage() {
  const [settings, categories, posts, primaryMenuItems] = await Promise.all([
    getSettings()
      .then((s) => (s ? (s as unknown as SiteSettings) : DEFAULT_SITE_SETTINGS))
      .catch(() => DEFAULT_SITE_SETTINGS),
    getCategories().catch(() => INITIAL_CATEGORIES),
    getPosts({ status: 'published', limit: 50 }).catch(() => [] as Post[]),
    getPrimaryMenuItems().catch(() => undefined),
  ]);

  const websiteSchema = generateWebSiteJsonLd(settings);
  const organizationSchema = generateOrganizationJsonLd(settings);

  // Top-level parent categories for CategorySections
  const parentCategories = categories.filter((cat) => !cat.parentId);

  return (
    <div className="min-h-screen bg-white text-stone-900 font-sans antialiased flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(websiteSchema),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationSchema),
        }}
      />
      <Navbar categories={categories} settings={settings} primaryMenuItems={primaryMenuItems} />

      <main className="flex-grow max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-12 w-full">
        {/* Front-page Featured Hero */}
        <FeaturedHero posts={posts} categories={categories} />

        {/* Category Sections */}
        {parentCategories.map((category) => {
          const categoryPosts = filterPostsForCategoryTree(category, categories, posts).slice(0, 5);
          if (categoryPosts.length === 0) return null;

          return (
            <CategorySection
              key={category.id}
              title={category.name}
              categorySlug={category.slug}
              posts={categoryPosts}
              categories={categories}
            />
          );
        })}
      </main>

      <Footer settings={settings} categories={categories} />
    </div>
  );
}
