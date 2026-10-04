import React, { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import {
  getUserNewsletterPreferences,
  getUserBookmarks,
  getUserReadingHistory,
  getCategories,
} from '@/db/repository';
import { UnifiedAccountClient } from '@/components/account/UnifiedAccountClient';
import { Loader2 } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login?callbackUrl=/account/profile');
  }

  const [newsletterPrefs, bookmarks, history, categories] = await Promise.all([
    getUserNewsletterPreferences(user.id, user.email),
    getUserBookmarks(user.id),
    getUserReadingHistory(user.id),
    getCategories().catch(() => []),
  ]);

  return (
    <Suspense
      fallback={
        <div className="py-24 flex items-center justify-center text-stone-400">
          <Loader2 className="w-8 h-8 animate-spin text-[#d80064]" />
        </div>
      }
    >
      <UnifiedAccountClient
        user={user}
        initialNewsletterPreferences={newsletterPrefs}
        initialBookmarks={bookmarks}
        initialHistory={history}
        categories={categories}
      />
    </Suspense>
  );
}
