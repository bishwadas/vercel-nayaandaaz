import React from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { AuthorProfileEdit } from '@/components/author/AuthorProfileEdit';

import { getFrontendUrl } from '@/lib/urls';

export const dynamic = 'force-dynamic';

export default async function AuthorProfileEditPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect(`${getFrontendUrl('/login')}?from=author`);
  }

  return <AuthorProfileEdit user={user} />;
}
