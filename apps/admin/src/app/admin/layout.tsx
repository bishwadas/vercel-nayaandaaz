import { redirect } from 'next/navigation';
import { getCurrentUser, getAdminEmail } from '@/lib/auth';
import { AdminLayoutClient } from '@/components/admin/AdminLayoutClient';
import { getDashboardUrl, getFrontendUrl } from '@/lib/urls';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect(`${getFrontendUrl('/login')}?from=admin`);
  }

  const role = (user.role || '').toUpperCase();
  const userEmail = (user.email || '').toLowerCase().trim();
  const configuredAdminEmail = getAdminEmail();

  const isSuperOrAdmin =
    role === 'ADMIN' ||
    role === 'SUPERADMIN' ||
    (configuredAdminEmail !== null && userEmail === configuredAdminEmail);

  if (!isSuperOrAdmin) {
    redirect(getDashboardUrl(user.role));
  }

  const effectiveUser = isSuperOrAdmin ? { ...user, role: 'admin' as any } : user;

  return <AdminLayoutClient user={effectiveUser}>{children}</AdminLayoutClient>;
}
