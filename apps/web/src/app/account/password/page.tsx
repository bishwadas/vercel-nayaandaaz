import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default function AccountPasswordRedirect() {
  redirect('/account?tab=security-password');
}
