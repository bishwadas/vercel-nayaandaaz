import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  getCategories,
  getSettings,
  getPrimaryMenuItems,
  getMostSearchedTerms,
  getAuthorBySlug,
  getUsers,
} from '@/db/repository';
import { AuthorArchiveView } from '@/components/public/AuthorArchiveView';
import { SiteSettings } from '@/types';
import { DEFAULT_SITE_SETTINGS } from '@/lib/constants';
import { resolveSiteName, resolveAuthorMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

function isEligibleAuthorRole(role?: string): boolean {
  const r = (role || '').toUpperCase();
  return r === 'ADMIN' || r === 'SUPERADMIN' || r === 'EDITOR' || r === 'AUTHOR';
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [authorData, settings] = await Promise.all([
    getAuthorBySlug(slug),
    getSettings().then((s) => (s ? (s as unknown as SiteSettings) : DEFAULT_SITE_SETTINGS)).catch(() => DEFAULT_SITE_SETTINGS),
  ]);

  if (!authorData || !authorData.author || !isEligibleAuthorRole(authorData.author.role)) {
    const siteName = resolveSiteName(settings);
    return {
      title: `Author Not Found | ${siteName}`,
      robots: { index: false, follow: false },
    };
  }

  return resolveAuthorMetadata(authorData.author, settings);
}

export default async function PublicAuthorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const authorData = await getAuthorBySlug(slug);

  if (!authorData || !authorData.author || !isEligibleAuthorRole(authorData.author.role)) {
    notFound();
  }

  const [categories, settings, primaryMenuItems, mostSearchedTerms, allUsers] = await Promise.all([
    getCategories(),
    getSettings().then((s) => s as unknown as SiteSettings),
    getPrimaryMenuItems(),
    getMostSearchedTerms(),
    getUsers(),
  ]);

  // Filter users to only those who are valid authors (Admin, Editor, Author)
  // Subscribers / regular users are strictly excluded from public Author listings
  const validAuthors = allUsers.filter((u) => isEligibleAuthorRole(u.role));

  return (
    <AuthorArchiveView
      author={authorData.author}
      posts={authorData.posts}
      categories={categories}
      settings={settings}
      primaryMenuItems={primaryMenuItems}
      initialMostSearchedTerms={mostSearchedTerms}
      allAuthors={validAuthors}
    />
  );
}
