import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  getPostById,
  getCategories,
  getSettings,
  getPosts,
  getPrimaryMenuItems,
} from '@/db/repository';
import { getCurrentUser } from '@/lib/auth';
import { DEFAULT_SITE_SETTINGS, INITIAL_CATEGORIES } from '@/lib/constants';
import { Post, SiteSettings } from '@/types';
import { ArticleView } from '@/components/public/ArticleView';
import { Eye, ShieldAlert } from 'lucide-react';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface PreviewPageProps {
  searchParams: Promise<{ id?: string }>;
}

export async function generateMetadata({ searchParams }: PreviewPageProps): Promise<Metadata> {
  const { id } = await searchParams;
  if (!id || typeof id !== 'string') {
    return {
      robots: { index: false, follow: false, nocache: true },
    };
  }

  const cleanId = id.trim();
  const post = await getPostById(cleanId).catch(() => null);
  if (!post || post.status !== 'draft' || (post as any).isTrashed) {
    return {
      title: 'Not Found',
      robots: { index: false, follow: false, nocache: true },
    };
  }

  return {
    title: `[Draft Preview] ${post.title || 'Untitled Draft'} | Naya Andaaz`,
    robots: {
      index: false,
      follow: false,
      nocache: true,
      googleBot: {
        index: false,
        follow: false,
        noimageindex: true,
      },
    },
  };
}

export default async function DraftPreviewPage({ searchParams }: PreviewPageProps) {
  const { id } = await searchParams;

  if (!id || typeof id !== 'string' || !id.trim()) {
    notFound();
  }

  const cleanId = id.trim();

  // 1. Authenticate & authorize the requester
  const currentUser = await getCurrentUser().catch(() => null);
  if (!currentUser) {
    notFound();
  }

  const userRole = (currentUser.role || '').toLowerCase().trim();
  const isPrivileged =
    userRole === 'admin' ||
    userRole === 'superadmin' ||
    userRole === 'editor' ||
    userRole === 'author';

  if (!isPrivileged) {
    notFound();
  }

  // 2. Fetch the draft post by ID
  const post = await getPostById(cleanId).catch(() => null);
  if (!post) {
    notFound();
  }

  // 3. Strict Draft-Only validation: ONLY status === 'draft' and non-trashed
  if (post.status !== 'draft' || (post as any).isTrashed) {
    notFound();
  }

  // 4. Strict Author Ownership Check: Authors can only preview their own drafts
  if (userRole === 'author') {
    const isOwner =
      post.authorId === currentUser.id ||
      post.author?.id === currentUser.id ||
      (post.author?.username && currentUser.username && post.author.username.toLowerCase() === currentUser.username.toLowerCase()) ||
      (post.author?.name && currentUser.name && post.author.name.toLowerCase() === currentUser.name.toLowerCase());

    if (!isOwner) {
      notFound();
    }
  }

  // 5. Load layout and article view dependencies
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
    <div className="relative">
      {/* Top Floating Preview Notice Banner */}
      <aside
        role="status"
        aria-label="Article Preview Banner"
        className="sticky top-0 z-50 bg-amber-500 text-stone-950 px-4 py-2 text-xs sm:text-sm font-semibold shadow-md flex items-center justify-between border-b border-amber-600"
      >
        <div className="max-w-[1440px] mx-auto w-full flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center p-1 rounded bg-amber-600 text-white shrink-0">
              <Eye className="w-3.5 h-3.5" />
            </span>
            <span>
              <strong>Draft Preview Mode:</strong> You are viewing an unreleased draft (ID: <code className="font-mono bg-amber-400/60 px-1 py-0.5 rounded">{post.id}</code>).
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-amber-950">
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
            <span>Not published &bull; Unindexed &bull; Authorized personnel only</span>
          </div>
        </div>
      </aside>

      {/* Identical Public Article View */}
      <ArticleView
        post={post}
        recommendations={otherPosts}
        settings={settings}
        categories={categories}
        primaryMenuItems={primaryMenuItems}
      />
    </div>
  );
}
