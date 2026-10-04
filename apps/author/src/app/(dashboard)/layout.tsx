import { redirect } from 'next/navigation';
import { getCurrentUser, getAdminEmail } from '@/lib/auth';
import { AuthorLayoutClient } from '@/components/author/AuthorLayoutClient';
import { getDashboardUrl, getFrontendUrl } from '@/lib/urls';

export const dynamic = 'force-dynamic';

export default async function AuthorDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect(`${getFrontendUrl('/login')}?from=author`);
  }

  const role = (user.role || '').toUpperCase();
  const userEmail = (user.email || '').toLowerCase().trim();
  const configuredAdminEmail = getAdminEmail();

  const isSuperOrAdmin =
    role === 'ADMIN' ||
    role === 'SUPERADMIN' ||
    (configuredAdminEmail !== null && userEmail === configuredAdminEmail);

  const isAuthor = role === 'AUTHOR' || role === 'EDITOR' || isSuperOrAdmin;

  if (!isAuthor) {
    redirect(getDashboardUrl(user.role));
  }

  return <AuthorLayoutClient user={user}>{children}</AuthorLayoutClient>;
}
