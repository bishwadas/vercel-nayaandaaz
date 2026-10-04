import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { getPostBySlug, getSettings } from '@/db/repository';
import { resolveArticleMetadata } from '@/lib/seo';
import { DEFAULT_SITE_SETTINGS } from '@/lib/constants';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [post, settings] = await Promise.all([
    getPostBySlug(slug).catch(() => null),
    getSettings().catch(() => DEFAULT_SITE_SETTINGS),
  ]);

  if (!post) {
    return {};
  }

  return resolveArticleMetadata(post, settings);
}

export default async function ArticleRedirectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPostBySlug(slug).catch(() => null);

  if (!post) {
    notFound();
  }

  const subCatSlug = post.subCategory?.slug || post.category?.slug || 'uncategorized';
  permanentRedirect(`/${subCatSlug}/${post.slug}`);
}

