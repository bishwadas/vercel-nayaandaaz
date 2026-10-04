import React from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { SubscriberProfileClient } from '@/components/account/SubscriberProfileClient';

import { getFrontendUrl } from '@/lib/urls';

export const dynamic = 'force-dynamic';

export default async function AccountProfilePage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect(`${getFrontendUrl('/login')}?from=author`);
  }

  return <SubscriberProfileClient user={user} />;
}
