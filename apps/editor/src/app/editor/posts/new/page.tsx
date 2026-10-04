import React from 'react';
import { notFound } from 'next/navigation';
import { getCurrentUser, hasPermission } from '@/lib/auth';
import { getCategories, getPostById, getPostBySlug, getTags, getUsers } from '@/db/repository';
import { PostEditor } from '@/components/admin/PostEditor';
import type { Post } from '@/types';

export const dynamic = 'force-dynamic';

interface EditorNewPostPageProps {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function EditorNewPostPage({ searchParams }: EditorNewPostPageProps) {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user.role, 'EDITOR')) notFound();

  const sp = await searchParams;
  const postId = typeof sp?.postId === 'string' ? sp.postId : undefined;

  let initialPost: Post | null = null;
  if (postId) {
    initialPost = await getPostById(postId);
    if (!initialPost) {
      initialPost = await getPostBySlug(postId);
    }
  }

  const [categories, tags, users] = await Promise.all([
    getCategories(),
    getTags(),
    getUsers(),
  ]);

  return (
    <PostEditor
      initialPost={initialPost}
      categories={categories}
      tags={tags}
      users={users}
      role="EDITOR"
      backUrl="/editor/posts/all-posts"
    />
  );
}
