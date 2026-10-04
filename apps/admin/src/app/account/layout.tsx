import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { ShieldCheck, UserCheck, ArrowLeft } from 'lucide-react';

import { getFrontendUrl } from '@/lib/urls';

export const dynamic = 'force-dynamic';

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect(`${getFrontendUrl('/login')}?from=admin`);
  }

  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-stone-900 selection:bg-rose-100 selection:text-stone-900">
      <header className="border-b border-stone-200 bg-white/80 backdrop-blur-md sticky top-0 z-30 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 hover:text-stone-900 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Admin Panel</span>
            </Link>
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-stone-500">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Account Security & Preferences</span>
          </div>
        </div>
      </header>

      <main className="flex-1 py-10 px-4 sm:px-6 max-w-5xl mx-auto w-full">
        {children}
      </main>

      <footer className="border-t border-stone-200 py-6 text-center text-xs text-stone-400 bg-white">
        Naya Andaaz Administration — Account Management
      </footer>
    </div>
  );
}

