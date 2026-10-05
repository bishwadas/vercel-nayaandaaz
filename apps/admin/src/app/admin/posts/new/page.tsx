import React from 'react';
import { notFound } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { getCategories, getPostById, getPostBySlug, getTags, getAuthorUsers } from '@/db/repository';
import { PostEditor } from '@/components/admin/PostEditor';
import type { Post } from '@/types';

export const dynamic = 'force-dynamic';

interface NewPostPageProps {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function NewPostPage({ searchParams }: NewPostPageProps) {
  // 1. Authorize user server-side
  const user = await getCurrentUser();
  if (!user || user.role?.toUpperCase() !== 'ADMIN') {
    notFound();
  }

  const sp = await searchParams;
  const postId = typeof sp?.postId === 'string' ? sp.postId : undefined;

  let initialPost: Post | null = null;
  if (postId) {
    initialPost = await getPostById(postId);
    if (!initialPost) {
      initialPost = await getPostBySlug(postId);
    }
  }

  // 2. Load necessary relational lists
  const [categories, tags, users] = await Promise.all([
    getCategories(),
    getTags(),
    getAuthorUsers(),
  ]);

  return (
    <PostEditor
      initialPost={initialPost}
      categories={categories}
      tags={tags}
      users={users}
      role="ADMIN"
      backUrl="/admin/posts/all-posts"
    />
  );
}
