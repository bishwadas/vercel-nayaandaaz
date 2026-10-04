import { NextRequest, NextResponse } from 'next/server';
import {
  getCurrentSession,
  createSessionToken,
  isPrivilegedRole,
  sanitizeUser,
  getAdminEmail,
  COOKIE_NAME,
  getSessionCookieOptions,
  applyClearSessionCookies,
} from '@/lib/auth';
import { getUserById } from '@/db/repository';

export const dynamic = 'force-dynamic';

function setResponseHeaders(response: NextResponse, req?: NextRequest, host?: string) {
  // Prevent any browser or intermediary caching
  response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0');
  response.headers.set('Pragma', 'no-cache');
  response.headers.set('Expires', '0');

  // Handle cross-origin request credentials
  const origin = req?.headers?.get('origin') || (host ? `https://${host}` : undefined);
  if (origin) {
    response.headers.set('Access-Control-Allow-Origin', origin);
    response.headers.set('Access-Control-Allow-Credentials', 'true');
  }
}

async function handleMeRequest(req?: NextRequest) {
  const host = req?.headers?.get('x-forwarded-host') || req?.headers?.get('host') || undefined;
  try {
    const token =
      req?.cookies.get(COOKIE_NAME)?.value ||
      req?.headers?.get('authorization')?.replace(/^Bearer\s+/i, '');
    const session = await getCurrentSession(token);
    if (!session?.userId) {
      const response = NextResponse.json({ user: null });
      setResponseHeaders(response, req, host);
      applyClearSessionCookies(response, host);
      return response;
    }

    const configuredAdminEmail = getAdminEmail();
    const sessionEmail = (session.email || '').toLowerCase().trim();
    const isAdminSession =
      (configuredAdminEmail && sessionEmail === configuredAdminEmail) ||
      session.role === 'admin' ||
      session.role === 'ADMIN';

    let user: any = await getUserById(session.userId).catch(() => null);

    if (user && user.isActive) {
      if (isAdminSession) {
        user.role = 'admin';
      }
    } else if (isAdminSession) {
      user = {
        id: session.userId || 'admin_primary',
        name: session.name || 'Administrator',
        username: session.email?.split('@')[0] || 'admin',
        email: session.email,
        role: 'admin',
        avatar:
          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
        isActive: true,
        emailVerified: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    }

    if (!user || !user.isActive) {
      const response = NextResponse.json({ user: null });
      setResponseHeaders(response, req, host);
      applyClearSessionCookies(response, host);
      return response;
    }

    const safeUser = sanitizeUser(user);
    const response = NextResponse.json({ user: safeUser });
    setResponseHeaders(response, req, host);

    // For active privileged users (ADMIN, SUPERADMIN, EDITOR, AUTHOR), refresh the lastActive timestamp
    if (isPrivilegedRole(session.role)) {
      const refreshedToken = await createSessionToken(
        {
          id: user.id,
          email: user.email,
          role: user.role,
          name: user.name,
        },
        Date.now()
      );

      response.cookies.set(COOKIE_NAME, refreshedToken, getSessionCookieOptions(host));
    }

    return response;
  } catch (error) {
    const response = NextResponse.json({ user: null });
    setResponseHeaders(response, req, host);
    applyClearSessionCookies(response, host);
    return response;
  }
}

export async function GET(req: NextRequest) {
  return handleMeRequest(req);
}

export async function POST(req: NextRequest) {
  return handleMeRequest(req);
}

export async function OPTIONS(req: NextRequest) {
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host') || undefined;
  const response = new NextResponse(null, { status: 204 });
  setResponseHeaders(response, req, host);
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, Cache-Control, Pragma, Expires');
  return response;
}
