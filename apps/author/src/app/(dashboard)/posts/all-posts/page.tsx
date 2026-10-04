import React, { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { getPosts, getCategories } from '@/db/repository';
import { AuthorPostsClient } from '@/components/author/AuthorPostsClient';
import { Loader2 } from 'lucide-react';

import { getFrontendUrl } from '@/lib/urls';

export const dynamic = 'force-dynamic';

export default async function AuthorAllPostsPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect(`${getFrontendUrl('/login')}?from=author`);
  }

  const [initialPosts, categories] = await Promise.all([
    getPosts({ authorId: user.id, limit: 50 }),
    getCategories(),
  ]);

  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-20 text-stone-500 gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-[#EC008C]" />
          <span className="text-xs font-mono">Loading author articles...</span>
        </div>
      }
    >
      <AuthorPostsClient
        initialPosts={initialPosts}
        categories={categories}
        users={[user]}
        initialMode="all"
      />
    </Suspense>
  );
}
