import React from 'react';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { Block, sanitizeHtml } from '@/lib/blocks';
import {
  getCategories,
  getPostBySlug,
  getPosts,
  getTags,
  getPageBySlug,
  getSettings,
  getPrimaryMenuItems,
  incrementPostViews,
  getMostSearchedTerms,
} from '@/db/repository';
import { filterPostsForCategoryTree } from '@/lib/categories';
import { DEFAULT_SITE_SETTINGS, INITIAL_CATEGORIES, INITIAL_TAGS } from '@/lib/constants';
import { Category, Post, SiteSettings, Tag as TagType } from '@/types';
import {
  resolveSiteUrl,
  resolveSiteName,
  resolveSiteDescription,
  resolveSiteTitle,
  resolveDefaultOgImageUrl,
  DEFAULT_OG_IMAGE_WIDTH,
  DEFAULT_OG_IMAGE_HEIGHT,
  DEFAULT_OG_IMAGE_TYPE,
  resolveArticleMetadata,
  resolveCategoryMetadata,
  resolvePageMetadata,
  generatePageJsonLd,
  generateBreadcrumbJsonLd,
} from '@/lib/seo';
import { formatCanonicalUrl, cleanImageUrl } from '@/lib/sitemap-utils';
import { Tag, ArrowLeft } from 'lucide-react';
import ParentCategoryView from '@/components/public/ParentCategoryView';
import SubCategoryArchiveView from '@/components/public/SubCategoryArchiveView';
import { TagArchiveView } from '@/components/public/TagArchiveView';
import { MoreForYou } from '@/components/public/MoreForYou';
import { ArticleView } from '@/components/public/ArticleView';
import { Navbar } from '@/components/public/Navbar';
import { Footer } from '@/components/public/Footer';
import { PageContentRenderer } from '@/components/public/PageContentRenderer';
import { AboutUsDocument } from '@/components/public/document/AboutUsDocument';

export const dynamic = 'force-dynamic';

const RESERVED_ROUTES = [
  'admin',
  'api',
  'sitemap',
  'sitemap.xml',
  'robots.txt',
  'ads.txt',
  'page',
  'privacy-policy',
  'cookie-policy',
  'terms-and-conditions',
  'contact-us',
  'contact',
  'preview',
  'login',
  'register',
  'sign-in',
  'sign-up',
  'forgot-password',
  'reset-password',
  'verify-email',
  'search',
  'category',
  'article',
  'tags',
  'author',
  'editor',
  'subscribers',
  'profile',
  'account',
];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug: segments } = await params;
  const cleanSegments = (segments || []).map((segment) => segment.toLowerCase().trim());
  const cleanSlug = cleanSegments[0];

  if (!cleanSlug || cleanSegments.length > 3 || RESERVED_ROUTES.includes(cleanSlug)) {
    return {};
  }

  const [settings, categories] = await Promise.all([
    getSettings()
      .then((s) => (s ? (s as unknown as SiteSettings) : DEFAULT_SITE_SETTINGS))
      .catch(() => DEFAULT_SITE_SETTINGS),
    getCategories().catch(() => INITIAL_CATEGORIES),
  ]);

  const siteName = resolveSiteName(settings);
  const baseUrl = resolveSiteUrl(settings);
  const defaultOgImageUrl = resolveDefaultOgImageUrl(baseUrl);

  // 1. Check if it's an Article (Post)
  let post: any = null;
  if (cleanSegments.length === 1) {
    post = await getPostBySlug(segments[0]).catch(() => null);
  } else if (cleanSegments.length === 2) {
    post = await getPostBySlug(segments[1]).catch(() => null);
    if (!post) {
      post = await getPostBySlug(segments[0]).catch(() => null);
    }
  } else if (cleanSegments.length === 3) {
    post = await getPostBySlug(segments[2]).catch(() => null);
  }

  if (post) {
    return resolveArticleMetadata(post, settings);
  }

  // 2. Subcategory Archive (2 segments)
  if (cleanSegments.length === 2) {
    const parentCategory = categories.find((category) => {
      if (category.parentId) return false;
      const s = category.slug.toLowerCase().trim();
      if (cleanSegments[0] === 'food' || cleanSegments[0] === 'food-wine') {
        return (
          s === 'food' ||
          s === 'food-wine' ||
          category.id === 'cat_food' ||
          (category.name.toLowerCase().includes('food') && !category.parentId)
        );
      }
      if (cleanSegments[0] === 'relationships' || cleanSegments[0] === 'relationship') {
        return (
          s === 'relationships' ||
          s === 'relationship' ||
          category.id === 'cat_relationship'
        );
      }
      return s === cleanSegments[0];
    });
    const currentCategory = categories.find(
      (category) => category.parentId === parentCategory?.id && category.slug.toLowerCase().trim() === cleanSegments[1]
    );

    if (currentCategory && parentCategory) {
      return resolveCategoryMetadata(currentCategory, parentCategory, settings);
    }
  }

  // 3. Category Archive (1 segment)
  const currentCategory = categories.find((category) => {
    const s = category.slug.trim().toLowerCase();
    if (cleanSlug === 'food' || cleanSlug === 'food-wine') {
      return (
        s === 'food' ||
        s === 'food-wine' ||
        category.id === 'cat_food' ||
        (category.name.toLowerCase().includes('food') && !category.parentId)
      );
    }
    if (cleanSlug === 'relationships' || cleanSlug === 'relationship') {
      return (
        s === 'relationships' ||
        s === 'relationship' ||
        category.id === 'cat_relationship'
      );
    }
    return s === cleanSlug;
  });
  if (currentCategory) {
    const parentCategory = currentCategory.parentId
      ? categories.find((c) => c.id === currentCategory.parentId)
      : undefined;

    return resolveCategoryMetadata(currentCategory, parentCategory, settings);
  }

  // 4. About Us Page SEO
  if (cleanSlug === 'about-us' || cleanSlug === 'about') {
    const canonicalUrl = formatCanonicalUrl('/about-us', baseUrl);
    const customTitle = settings.aboutUs?.heroTitle?.trim();
    const seoTitle = customTitle
      ? `${customTitle} | ${siteName}`
      : `About ${siteName} – Our Stories, Values & Editorial Focus`;

    const contextualDesc =
      settings.aboutUs?.heroDescription?.trim() ||
      settings.aboutUs?.aboutSection?.description?.trim() ||
      `Learn about ${siteName}, our editorial focus and the stories we cover across entertainment, women and lifestyle, fashion, wellness, travel, food and more.`;

    return {
      title: { absolute: seoTitle },
      description: contextualDesc,
      openGraph: {
        type: 'website',
        siteName,
        title: seoTitle,
        description: contextualDesc,
        url: canonicalUrl,
        images: [
          {
            url: defaultOgImageUrl,
            width: DEFAULT_OG_IMAGE_WIDTH,
            height: DEFAULT_OG_IMAGE_HEIGHT,
            type: DEFAULT_OG_IMAGE_TYPE,
            alt: seoTitle,
          },
        ],
      },
      twitter: {
        card: 'summary_large_image',
        title: seoTitle,
        description: contextualDesc,
        images: [defaultOgImageUrl],
      },
      alternates: { canonical: canonicalUrl },
    };
  }

  // 5. Dynamic Page from database SEO (e.g. /contact-us, or custom CMS pages)
  const matchedPage = await getPageBySlug(cleanSlug).catch(() => null);
  if (matchedPage) {
    return resolvePageMetadata(matchedPage, settings);
  }

  return {};
}

export default async function CleanUrlResolverPage({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug: segments } = await params;
  const cleanSegments = (segments || []).map((segment) => segment.toLowerCase().trim());
  const cleanSlug = cleanSegments[0];

  // The catch-all route supports one-segment, two-segment, and three-segment URLs.
  if (cleanSegments.length > 3 || !cleanSlug) {
    notFound();
  }

  if (cleanSlug === 'contact') {
    permanentRedirect('/contact-us');
  }

  if (RESERVED_ROUTES.includes(cleanSlug)) {
    notFound();
  }

  // Handle legacy /food URLs by permanently redirecting to canonical /food-wine
  if (cleanSegments[0] === 'food') {
    if (cleanSegments.length === 1) {
      permanentRedirect('/food-wine');
    } else if (cleanSegments.length === 2) {
      permanentRedirect(`/food-wine/${cleanSegments[1]}`);
    }
  }

  // Handle legacy /relationship URLs by permanently redirecting to canonical /relationships
  if (cleanSegments[0] === 'relationship') {
    if (cleanSegments.length === 1) {
      permanentRedirect('/relationships');
    } else if (cleanSegments.length === 2) {
      permanentRedirect(`/relationships/${cleanSegments[1]}`);
    }
  }

  // Handle legacy nested paths for categories that are top-level
  if (cleanSegments[0] === 'women-lifestyle' && cleanSegments.length === 2) {
    if (cleanSegments[1] === 'relationship' || cleanSegments[1] === 'relationships') {
      permanentRedirect('/relationships');
    }
    if (cleanSegments[1] === 'style') {
      permanentRedirect('/style');
    }
    if (cleanSegments[1] === 'wellness') {
      permanentRedirect('/wellness');
    }
  }

  // 1. Check if it's an Article (Post)
  let post: any = null;
  
  if (cleanSegments.length === 1) {
    try {
      post = await getPostBySlug(segments[0]);
    } catch {
      post = null;
    }
    
    if (post) {
      const catSlug = post.subCategory?.slug || post.category?.slug || 'uncategorized';
      permanentRedirect(`/${catSlug}/${post.slug}`);
    }
  } else if (cleanSegments.length === 2) {
    try {
      post = await getPostBySlug(segments[1]);
    } catch {
      post = null;
    }
    
    if (post) {
      const catSlug = post.subCategory?.slug || post.category?.slug || 'uncategorized';
      if (cleanSegments[0] !== catSlug) {
         permanentRedirect(`/${catSlug}/${post.slug}`);
      }
    }
  } else if (cleanSegments.length === 3) {
    try {
      post = await getPostBySlug(segments[2]);
    } catch {
      post = null;
    }
    if (post) {
      const catSlug = post.subCategory?.slug || post.category?.slug || 'uncategorized';
      permanentRedirect(`/${catSlug}/${post.slug}`);
    }
  }

  if (post) {
    incrementPostViews(post.slug).catch(() => {});
    const [categories, settings, recentPosts, primaryMenuItems] = await Promise.all([
      getCategories().catch(() => INITIAL_CATEGORIES),
      getSettings().then((s) => (s ? (s as unknown as SiteSettings) : DEFAULT_SITE_SETTINGS)).catch(() => DEFAULT_SITE_SETTINGS),
      getPosts({ status: 'published', limit: 12 }).catch(() => [] as Post[]),
      getPrimaryMenuItems().catch(() => []),
    ]);
    const otherPosts = Array.from(
      new Map((recentPosts as Post[]).filter((p) => p.id !== post.id && p.slug !== post.slug).map((p) => [p.id, p])).values()
    ).slice(0, 4);

    return (
      <ArticleView
        post={post}
        recommendations={otherPosts}
        settings={settings}
        categories={categories}
        primaryMenuItems={primaryMenuItems}
        isPublicArticle={true}
      />
    );
  }

  // 2. Check if it's a Category or Sub-category
  const [categories, settings, allPosts, primaryMenuItems, tagsList, mostSearchedTerms] = await Promise.all([
    getCategories().catch(() => INITIAL_CATEGORIES),
    getSettings().then((s) => (s ? (s as unknown as SiteSettings) : DEFAULT_SITE_SETTINGS)).catch(() => DEFAULT_SITE_SETTINGS),
    getPosts({ status: 'published', limit: 250 }).catch(() => []),
    getPrimaryMenuItems().catch(() => []),
    getTags().catch(() => INITIAL_TAGS),
    getMostSearchedTerms().catch(() => []),
  ]);

  // Canonical nested subcategory archive: /{parent-slug}/{subcategory-slug}.
  if (cleanSegments.length === 2) {
    const parentCategory = categories.find((category) => {
      if (category.parentId) return false;
      const s = category.slug.toLowerCase().trim();
      if (cleanSegments[0] === 'food' || cleanSegments[0] === 'food-wine') {
        return (
          s === 'food' ||
          s === 'food-wine' ||
          category.id === 'cat_food' ||
          (category.name.toLowerCase().includes('food') && !category.parentId)
        );
      }
      return s === cleanSegments[0];
    });
    const currentCategory = categories.find(
      (category) => category.parentId === parentCategory?.id && category.slug.toLowerCase().trim() === cleanSegments[1]
    );

    if (!parentCategory || !currentCategory) notFound();

    return (
      <SubCategoryArchiveView
        currentCategory={currentCategory}
        parentCategory={parentCategory}
        categoryPosts={filterPostsForCategoryTree(currentCategory, categories, allPosts)}
        categories={categories}
        settings={settings}
        primaryMenuItems={primaryMenuItems}
        initialMostSearchedTerms={mostSearchedTerms}
      />
    );
  }

  const currentCategory = categories.find((category) => {
    const s = category.slug.trim().toLowerCase();
    if (cleanSlug === 'food' || cleanSlug === 'food-wine') {
      return (
        s === 'food' ||
        s === 'food-wine' ||
        category.id === 'cat_food' ||
        (category.name.toLowerCase().includes('food') && !category.parentId)
      );
    }
    if (cleanSlug === 'relationships' || cleanSlug === 'relationship') {
      return (
        s === 'relationships' ||
        s === 'relationship' ||
        category.id === 'cat_relationship'
      );
    }
    return s === cleanSlug;
  });

  if (currentCategory) {
    if (currentCategory.id === 'cat_food' || currentCategory.slug === 'food') {
      currentCategory.slug = 'food-wine';
    }
    if (currentCategory.id === 'cat_relationship' || currentCategory.slug === 'relationship') {
      currentCategory.slug = 'relationships';
    }
    const childCategories = categories.filter((c) => c.parentId === currentCategory?.id);
    const isParent = !currentCategory.parentId || childCategories.length > 0;
    const parentCat = currentCategory.parentId
      ? categories.find((c) => c.id === currentCategory?.parentId)
      : undefined;

    // Subcategories now live below their parent category. Preserve old
    // one-segment URLs as permanent redirects, without changing parent URLs.
    if (currentCategory.parentId && parentCat) {
      const parentSlug =
        parentCat.slug === 'food' || parentCat.slug === 'food-wine' || parentCat.id === 'cat_food' ? 'food-wine' : parentCat.slug;
      permanentRedirect(`/${parentSlug}/${currentCategory.slug}`);
    }

    // Filter posts for current category AND all descendant categories in its tree
    const categoryPosts = filterPostsForCategoryTree(currentCategory, categories, allPosts);

    if (isParent) {
      return (
        <ParentCategoryView
          currentCategory={currentCategory}
          childCategories={childCategories}
          categoryPosts={categoryPosts}
          categories={categories}
          settings={settings}
          primaryMenuItems={primaryMenuItems}
        />
      );
    } else {
      return (
        <SubCategoryArchiveView
          currentCategory={currentCategory}
          parentCategory={parentCat}
          categoryPosts={categoryPosts}
          categories={categories}
          settings={settings}
          primaryMenuItems={primaryMenuItems}
          initialMostSearchedTerms={mostSearchedTerms}
        />
      );
    }
  }

  // 3. Check if it's a Tag -> Redirect permanently to /tags/{slug}
  const matchedTag = tagsList.find((t) => t.slug.toLowerCase() === cleanSlug);
  if (matchedTag) {
    permanentRedirect(`/tags/${matchedTag.slug}`);
  }

  // 4. Check if it's a static/CMS Page -> Render or redirect
  if (cleanSlug === 'privacy-policy') {
    permanentRedirect('/privacy-policy');
  }

  if (
    cleanSlug === 'terms-and-conditions' ||
    cleanSlug === 'terms' ||
    cleanSlug === 'terms-of-service' ||
    cleanSlug === 'terms-conditions' ||
    cleanSlug === 'terms-and-condition'
  ) {
    permanentRedirect('/terms-and-conditions');
  }

  if (cleanSlug === 'about') {
    permanentRedirect('/about-us');
  }

  const siteName = resolveSiteName(settings);
  const baseUrl = resolveSiteUrl(settings);

  // 4A. ABOUT US PAGE
  if (cleanSlug === 'about-us') {
    const aboutPageSchema = {
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      name: `About ${siteName} – Our Stories, Values & Editorial Focus`,
      description: `Learn about ${siteName}, our editorial focus and the stories we cover across entertainment, women and lifestyle, fashion, wellness, travel, food and more.`,
      url: formatCanonicalUrl('/about-us', baseUrl),
      mainEntity: {
        '@type': 'NewsMediaOrganization',
        name: siteName,
        url: baseUrl,
        email: 'hello@nayaandaaz.com',
      },
    };

    const aboutBreadcrumbSchema = generateBreadcrumbJsonLd(
      [
        { name: 'Home', url: '/' },
        { name: 'About Us', url: '/about-us' },
      ],
      settings
    );

    return (
      <div className="min-h-screen bg-stone-50 text-stone-900 font-sans antialiased flex flex-col justify-between">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(aboutPageSchema),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(aboutBreadcrumbSchema),
          }}
        />
        <Navbar categories={categories} settings={settings} primaryMenuItems={primaryMenuItems} />
        <AboutUsDocument />
        <Footer settings={settings} categories={categories} />
      </div>
    );
  }

  // 4B. GENERIC DYNAMIC CMS PAGE (From Database, e.g. /contact-us or any custom page)
  const matchedPage = await getPageBySlug(cleanSlug).catch(() => null);
  if (matchedPage) {
    const sanitize = (text?: string | null) => {
      if (!text) return '';
      return text
        .replace(/Sereia/gi, siteName)
        .replace(/[a-zA-Z0-9._%+-]+@sereia\.news/gi, 'hello@nayaandaaz.com')
        .replace(/https?:\/\/sereia\.news/gi, baseUrl)
        .trim();
    };

    const cleanTitle = sanitize(matchedPage.title);
    const cleanContent = sanitize(matchedPage.content);

    const pageSchema = generatePageJsonLd({ ...matchedPage, title: cleanTitle, content: cleanContent }, settings);
    const breadcrumbSchema = generateBreadcrumbJsonLd(
      [
        { name: 'Home', url: '/' },
        { name: cleanTitle, url: `/${matchedPage.slug}` },
      ],
      settings
    );

    return (
      <div className="min-h-screen bg-stone-50 text-stone-900 font-sans antialiased flex flex-col justify-between">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(pageSchema),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(breadcrumbSchema),
          }}
        />
        <Navbar categories={categories} settings={settings} primaryMenuItems={primaryMenuItems} />

        <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 flex-1 w-full">
          <a
            href="/"
            className="inline-flex items-center gap-2 text-sm text-stone-600 hover:text-[#EC008C] mb-6 font-medium transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </a>

          <article className="bg-white border border-stone-200 rounded-2xl p-8 sm:p-12 shadow-2xs space-y-6">
            <header className="border-b border-stone-200 pb-6">
              <h1 className="text-3xl sm:text-4xl font-serif font-extrabold text-stone-950">
                {cleanTitle}
              </h1>
              <div className="text-xs text-stone-500 mt-2">
                Published on {new Date(matchedPage.publishedAt).toLocaleDateString()}
              </div>
            </header>

            {matchedPage.featuredImage && (
              <div className="rounded-xl overflow-hidden bg-stone-100 max-h-96">
                <img
                  src={matchedPage.featuredImage}
                  alt={cleanTitle}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="max-w-none font-serif text-stone-800 leading-relaxed">
              <PageContentRenderer content={cleanContent} />
            </div>
          </article>
        </main>

        <Footer settings={settings} categories={categories} />
      </div>
    );
  }

  notFound();
}
