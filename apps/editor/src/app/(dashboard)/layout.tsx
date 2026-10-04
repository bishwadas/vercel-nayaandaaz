import { redirect } from 'next/navigation';
import { getCurrentUser, getAdminEmail } from '@/lib/auth';
import { getPosts } from '@/db/repository';
import { EditorLayoutClient } from '@/components/editor/EditorLayoutClient';
import { getDashboardUrl, getFrontendUrl } from '@/lib/urls';

export const dynamic = 'force-dynamic';

export default async function EditorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect(`${getFrontendUrl('/login')}?from=editor`);
  }

  const role = (user.role || '').toUpperCase();
  const userEmail = (user.email || '').toLowerCase().trim();
  const configuredAdminEmail = getAdminEmail();

  const isSuperOrAdmin =
    role === 'ADMIN' ||
    role === 'SUPERADMIN' ||
    (configuredAdminEmail !== null && userEmail === configuredAdminEmail);

  const isEditor = role === 'EDITOR' || isSuperOrAdmin;

  if (!isEditor) {
    redirect(getDashboardUrl(user.role));
  }

  const allPosts = await getPosts({ limit: 500 }).catch(() => []);
  const pendingReviewCount = Array.isArray(allPosts)
    ? allPosts.filter((p) => p.status === 'pending').length
    : 0;

  return (
    <EditorLayoutClient user={user} pendingReviewCount={pendingReviewCount}>
      {children}
    </EditorLayoutClient>
  );
}
