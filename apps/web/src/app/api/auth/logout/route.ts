import { NextRequest, NextResponse } from 'next/server';
import { COOKIE_NAME, revokeSessionToken, revokeUserSessions, clearSessionCookie, applyClearSessionCookies, getCurrentSession } from '@/lib/auth';
import { getAppUrl } from '@/lib/urls';

export const dynamic = 'force-dynamic';

function setCORSAndCacheHeaders(response: NextResponse, req: NextRequest, host?: string) {
  response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0');
  response.headers.set('Pragma', 'no-cache');
  response.headers.set('Expires', '0');

  const origin = req.headers.get('origin') || (host ? `https://${host}` : undefined);
  if (origin) {
    response.headers.set('Access-Control-Allow-Origin', origin);
    response.headers.set('Access-Control-Allow-Credentials', 'true');
  }
}

export async function POST(req: NextRequest) {
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host') || undefined;

  // 1. Extract session token from cookie, Authorization header, or search params
  const token =
    req.cookies.get(COOKIE_NAME)?.value ||
    req.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ||
    req.nextUrl.searchParams.get('token') ||
    undefined;

  const session = await getCurrentSession(token);

  // 2. Invalidate / revoke the real token and session on the server
  if (token) {
    await revokeSessionToken(token);
  }
  if (session?.userId) {
    await revokeUserSessions(session.userId);
  }

  await clearSessionCookie(host);

  const response = NextResponse.json({
    success: true,
    message: 'Logged out successfully',
    redirectTo: getAppUrl('web', '/login'),
  });

  setCORSAndCacheHeaders(response, req, host);
  applyClearSessionCookies(response, host);

  return response;
}

export async function OPTIONS(req: NextRequest) {
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host') || undefined;
  const response = new NextResponse(null, { status: 204 });

  setCORSAndCacheHeaders(response, req, host);
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, Cache-Control, Pragma, Expires');

  return response;
}

export async function GET(req: NextRequest) {
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host') || undefined;
  const token =
    req.cookies.get(COOKIE_NAME)?.value ||
    req.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ||
    req.nextUrl.searchParams.get('token') ||
    undefined;

  const session = await getCurrentSession(token);

  if (token) {
    await revokeSessionToken(token);
  }
  if (session?.userId) {
    await revokeUserSessions(session.userId);
  }

  await clearSessionCookie(host);

  const url = new URL(getAppUrl('web', '/login'));
  const response = NextResponse.redirect(url, { status: 302 });

  setCORSAndCacheHeaders(response, req, host);
  applyClearSessionCookies(response, host);

  return response;
}
