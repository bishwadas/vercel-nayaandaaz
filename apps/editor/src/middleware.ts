import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getFrontendUrl } from '@/lib/urls';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. If an auth page is accessed directly on the editor app, redirect to central web login with ?from=editor
  if (
    pathname === '/login' ||
    pathname === '/sign-in' ||
    pathname === '/register' ||
    pathname === '/sign-up' ||
    pathname === '/forgot-password' ||
    pathname === '/reset-password' ||
    pathname === '/verify-email'
  ) {
    const centralLogin = new URL(getFrontendUrl('/login'));
    centralLogin.searchParams.set('from', 'editor');
    return NextResponse.redirect(centralLogin);
  }

  // 2. Allow API routes, static assets, and internal requests to pass through
  if (
    pathname.startsWith('/api/') ||
    pathname.startsWith('/_next/') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  // 3. For any protected dashboard page, check if the session cookie exists
  const sessionCookie = request.cookies.get('sereia_session')?.value;
  if (!sessionCookie) {
    const centralLogin = new URL(getFrontendUrl('/login'));
    centralLogin.searchParams.set('from', 'editor');
    return NextResponse.redirect(centralLogin);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except static files and images
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
