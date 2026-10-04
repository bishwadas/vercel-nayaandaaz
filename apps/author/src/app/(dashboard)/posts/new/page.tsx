import React from 'react';
import { notFound } from 'next/navigation';
import { getCategories, getPostById, getPostBySlug, getTags } from '@/db/repository';
import { getCurrentUser, hasPermission } from '@/lib/auth';
import { PostEditor } from '@/components/admin/PostEditor';
import type { Post } from '@/types';

export const dynamic = 'force-dynamic';

interface AuthorNewPostPageProps {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function AuthorNewPostPage({ searchParams }: AuthorNewPostPageProps) {
  const user = await getCurrentUser();
  if (!user) notFound();

  const sp = await searchParams;
  const postId = typeof sp?.postId === 'string' ? sp.postId : undefined;

  let initialPost: Post | null = null;
  if (postId) {
    initialPost = await getPostById(postId);
    if (!initialPost) {
      initialPost = await getPostBySlug(postId);
    }
    if (initialPost) {
      const isEditorOrAdmin = hasPermission(user.role, 'EDITOR');
      if (!isEditorOrAdmin && initialPost.authorId !== user.id) {
        notFound();
      }
    }
  }

  const [categories, tags] = await Promise.all([
    getCategories(),
    getTags(),
  ]);

  return (
    <PostEditor
      initialPost={initialPost}
      categories={categories}
      tags={tags}
      users={[user]}
      role="AUTHOR"
      backUrl="/posts/all-posts"
    />
  );
}
