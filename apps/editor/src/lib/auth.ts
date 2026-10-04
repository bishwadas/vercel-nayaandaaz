import { SignJWT, jwtVerify } from 'jose';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { cookies } from 'next/headers';
import { User, Role } from '@/types';
import { getUserById, getSettings, updateSettings } from '@/db/repository';
import { getCookieDomain, getBaseSiteUrl, parseSiteDomain } from './urls';

export const COOKIE_NAME = 'sereia_session';

function getSessionSecret(): Uint8Array {
  const secret =
    process.env.SESSION_SECRET ||
    process.env.AUTH_SECRET ||
    'sereia_default_secure_session_secret_2026_fallback';
  return new TextEncoder().encode(secret);
}

export function secureCompare(a: string, b: string): boolean {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const aBuf = Buffer.from(a, 'utf8');
  const bBuf = Buffer.from(b, 'utf8');
  if (aBuf.length !== bBuf.length) {
    const aHash = crypto.createHash('sha256').update(aBuf).digest();
    const bHash = crypto.createHash('sha256').update(bBuf).digest();
    crypto.timingSafeEqual(aHash, bHash);
    return false;
  }
  return crypto.timingSafeEqual(aBuf, bBuf);
}

export function getAdminEmail(): string | null {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  return email && email.length > 0 ? email : null;
}

export function getAdminPass(): string | null {
  const pass = process.env.ADMIN_PASS;
  return pass && pass.length > 0 ? pass : null;
}

export function verifyAdminCredentials(emailInput: string, passwordInput: string): boolean {
  const configuredAdminEmail = getAdminEmail();
  const configuredAdminPass = getAdminPass();

  if (!configuredAdminEmail || !configuredAdminPass) {
    return false;
  }

  const cleanInputEmail = (emailInput || '').trim().toLowerCase();
  if (cleanInputEmail !== configuredAdminEmail) {
    return false;
  }

  return secureCompare(passwordInput || '', configuredAdminPass);
}

export interface SessionPayload {
  userId: string;
  email: string;
  role: Role;
  name: string;
  lastActive?: number; // Unix timestamp in milliseconds
}

export const PRIVILEGED_INACTIVITY_TIMEOUT_MS = 10 * 60 * 1000; // 10 minutes

export function isPrivilegedRole(role?: string | null): boolean {
  if (!role) return false;
  const r = role.toLowerCase().trim();
  return r === 'admin' || r === 'superadmin' || r === 'editor' || r === 'author';
}

export function sanitizeUser(user: any): User {
  if (!user) return user;
  const { passwordHash, ...safeUser } = user;
  return safeUser as User;
}

// ----------------------------------------------------
// SERVER-SIDE SESSION TOKEN REVOCATION
// ----------------------------------------------------
const revokedTokensMemory: Map<string, number> = ((globalThis as any)._sereiaRevokedTokens =
  (globalThis as any)._sereiaRevokedTokens || new Map<string, number>());

const userLastLogoutMemory: Map<string, number> = ((globalThis as any)._sereiaUserLastLogout =
  (globalThis as any)._sereiaUserLastLogout || new Map<string, number>());

export async function revokeSessionToken(token: string): Promise<void> {
  if (!token || typeof token !== 'string') return;
  try {
    const cleanToken = token.trim();
    if (!cleanToken) return;

    const tokenHash = crypto.createHash('sha256').update(cleanToken).digest('hex');
    const now = Date.now();
    const expiresAt = now + 7 * 24 * 60 * 60 * 1000; // 7 days (matching session lifespan)

    revokedTokensMemory.set(tokenHash, expiresAt);

    let extractedUserId: string | null = null;
    let extractedJti: string | null = null;

    try {
      const secret = getSessionSecret();
      const { payload } = await jwtVerify(cleanToken, secret);
      if (payload.jti) {
        extractedJti = String(payload.jti);
        revokedTokensMemory.set(extractedJti, expiresAt);
      }
      if (payload.userId) {
        extractedUserId = String(payload.userId);
        userLastLogoutMemory.set(extractedUserId, now);
      }
    } catch {
      // Even if token verification fails, the raw tokenHash remains revoked
    }

    // Persist to site settings store if possible for cross-process synchronization
    try {
      const existingSettings: any = await getSettings().catch(() => ({}));
      const storedRevocations = Array.isArray(existingSettings?.revoked_tokens)
        ? existingSettings.revoked_tokens
        : [];

      const updatedList = [
        ...storedRevocations.filter((item: any) => item && typeof item.exp === 'number' && item.exp > now),
        { hash: tokenHash, jti: extractedJti, userId: extractedUserId, exp: expiresAt, loggedOutAt: now }
      ].slice(-500);

      await updateSettings({ revoked_tokens: updatedList }).catch(() => {});
    } catch {}

    // Periodic cleanup of in-memory cache
    if (revokedTokensMemory.size > 1000) {
      for (const [key, exp] of revokedTokensMemory.entries()) {
        if (exp < now) revokedTokensMemory.delete(key);
      }
    }
  } catch (err) {
    console.warn('Error in revokeSessionToken:', err);
  }
}

export async function revokeUserSessions(userId: string): Promise<void> {
  if (!userId) return;
  const now = Date.now();
  userLastLogoutMemory.set(String(userId), now);
  try {
    const existingSettings: any = await getSettings().catch(() => ({}));
    const storedRevocations = Array.isArray(existingSettings?.revoked_tokens)
      ? existingSettings.revoked_tokens
      : [];
    const updatedList = [
      ...storedRevocations.filter((item: any) => item && typeof item.exp === 'number' && item.exp > now),
      { hash: '', jti: null, userId: String(userId), exp: now + 7 * 24 * 60 * 60 * 1000, loggedOutAt: now }
    ].slice(-500);
    await updateSettings({ revoked_tokens: updatedList }).catch(() => {});
  } catch {}
}

export async function isSessionTokenRevoked(token: string, payload?: SessionPayload): Promise<boolean> {
  if (!token || typeof token !== 'string') return true;
  try {
    const cleanToken = token.trim();
    if (!cleanToken) return true;

    const now = Date.now();
    const tokenHash = crypto.createHash('sha256').update(cleanToken).digest('hex');

    // 1. Check in-memory token hash
    if (revokedTokensMemory.has(tokenHash)) {
      const exp = revokedTokensMemory.get(tokenHash)!;
      if (exp > now) return true;
      revokedTokensMemory.delete(tokenHash);
    }

    // 2. Check payload specific checks (jti, user logout timestamp)
    if (payload) {
      if ((payload as any).jti && revokedTokensMemory.has(String((payload as any).jti))) {
        const exp = revokedTokensMemory.get(String((payload as any).jti))!;
        if (exp > now) return true;
        revokedTokensMemory.delete(String((payload as any).jti));
      }

      if (payload.userId) {
        const lastLogout = userLastLogoutMemory.get(String(payload.userId));
        if (lastLogout && typeof (payload as any).iat === 'number') {
          const tokenIssuedMs = (payload as any).iat * 1000;
          if (tokenIssuedMs <= lastLogout) {
            return true;
          }
        }
      }
    }

    // 3. Fallback check from persisted settings if not found in local memory
    try {
      const settings = await getSettings().catch(() => null);
      if (settings?.revoked_tokens && Array.isArray(settings.revoked_tokens)) {
        for (const record of settings.revoked_tokens) {
          if (!record || typeof record.exp !== 'number' || record.exp <= now) continue;
          if (record.hash && record.hash === tokenHash) {
            revokedTokensMemory.set(tokenHash, record.exp);
            return true;
          }
          if (payload && (payload as any).jti && record.jti === (payload as any).jti) {
            revokedTokensMemory.set(String((payload as any).jti), record.exp);
            return true;
          }
          if (payload && payload.userId && record.userId === String(payload.userId)) {
            if (record.loggedOutAt && typeof (payload as any).iat === 'number') {
              const tokenIssuedMs = (payload as any).iat * 1000;
              if (tokenIssuedMs <= record.loggedOutAt) {
                userLastLogoutMemory.set(String(payload.userId), record.loggedOutAt);
                return true;
              }
            }
          }
        }
      }
    } catch {}

    return false;
  } catch {
    return false;
  }
}

export async function createSessionToken(
  user: { id: string; email: string; role: Role; name: string },
  lastActive?: number
): Promise<string> {
  const secret = getSessionSecret();
  const now = Date.now();
  const jti = crypto.randomUUID();
  const iatSeconds = Math.floor(now / 1000);
  return new SignJWT({
    userId: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
    lastActive: typeof lastActive === 'number' ? lastActive : now,
    jti,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt(iatSeconds)
    .setExpirationTime('7d')
    .sign(secret);
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  if (!token || typeof token !== 'string') return null;
  try {
    // Quick check: has the raw token string hash been revoked?
    if (await isSessionTokenRevoked(token)) {
      return null;
    }

    const secret = getSessionSecret();
    const { payload } = await jwtVerify(token, secret);
    const session = payload as unknown as SessionPayload;

    // Detailed check: verify jti and userLastLogout
    if (await isSessionTokenRevoked(token, session)) {
      return null;
    }

    // Check 10-minute inactivity timeout ONLY for privileged roles (ADMIN, SUPERADMIN, EDITOR, AUTHOR)
    if (isPrivilegedRole(session.role)) {
      const now = Date.now();
      const lastActive = typeof session.lastActive === 'number' ? session.lastActive : null;

      // If lastActive is missing or older than 10 minutes of inactivity, privileged session is expired
      if (!lastActive || now - lastActive > PRIVILEGED_INACTIVITY_TIMEOUT_MS) {
        return null;
      }
    }

    return session;
  } catch (error) {
    return null;
  }
}

export function getSessionCookieOptions(hostOrUrl?: string, isProduction?: boolean) {
  const isProd = isProduction !== undefined ? isProduction : process.env.NODE_ENV === 'production';
  const domain = getCookieDomain(hostOrUrl);
  const options: {
    httpOnly: boolean;
    secure: boolean;
    sameSite: 'lax';
    path: string;
    maxAge: number;
    domain?: string;
  } = {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7, // 7 days
  };

  if (domain) {
    options.domain = domain;
  }

  return options;
}

export function getClearSessionCookieOptions(hostOrUrl?: string, isProduction?: boolean) {
  const options = getSessionCookieOptions(hostOrUrl, isProduction);
  return {
    ...options,
    maxAge: 0,
    expires: new Date(0),
  };
}

/**
 * Generates an array of Set-Cookie header strings to completely wipe the session cookie
 * across all domain scope variants (dot-prefixed parent domain, bare parent domain,
 * all known app subdomains, current request host, and host-only).
 */
export function getClearSessionCookieHeaders(
  hostOrUrl?: string,
  isProduction?: boolean
): string[] {
  const isProd = isProduction !== undefined ? isProduction : process.env.NODE_ENV === 'production';
  const headers: string[] = [];
  const secureFlag = isProd ? '; Secure' : '';
  const baseCookie = `${COOKIE_NAME}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Max-Age=0; HttpOnly; SameSite=Lax${secureFlag}`;

  // 1. Host-only (no Domain attribute) - universally required for host-only cookies
  headers.push(baseCookie);

  const candidateUrls: string[] = [];
  if (hostOrUrl) candidateUrls.push(hostOrUrl);
  if (process.env.NEXT_PUBLIC_SITE_URL) candidateUrls.push(process.env.NEXT_PUBLIC_SITE_URL);
  if (process.env.SITE_URL) candidateUrls.push(process.env.SITE_URL);
  if (process.env.NEXT_PUBLIC_APP_URL) candidateUrls.push(process.env.NEXT_PUBLIC_APP_URL);
  if (process.env.APP_URL) candidateUrls.push(process.env.APP_URL);
  candidateUrls.push(getBaseSiteUrl());

  const processedDomains = new Set<string>();

  for (const raw of candidateUrls) {
    if (!raw) continue;
    const { apexHost } = parseSiteDomain(raw);
    if (
      apexHost &&
      apexHost !== 'localhost' &&
      apexHost !== '127.0.0.1' &&
      !apexHost.includes('localhost') &&
      !/^(\d{1,3}\.){3}\d{1,3}$/.test(apexHost)
    ) {
      const cleanApex = apexHost.replace(/^\./, '');
      const domainVariants = [
        `.${cleanApex}`,
        cleanApex,
        `admin.${cleanApex}`,
        `editor.${cleanApex}`,
        `author.${cleanApex}`,
        `www.${cleanApex}`,
      ];
      for (const d of domainVariants) {
        if (!processedDomains.has(d)) {
          processedDomains.add(d);
          headers.push(`${baseCookie}; Domain=${d}`);
        }
      }
    }

    const rawClean = raw.replace(/^https?:\/\//i, '').split('/')[0].split(':')[0].trim();
    if (
      rawClean &&
      rawClean !== 'localhost' &&
      rawClean !== '127.0.0.1' &&
      !rawClean.includes('localhost') &&
      !/^(\d{1,3}\.){3}\d{1,3}$/.test(rawClean)
    ) {
      const bare = rawClean.replace(/^\./, '');
      if (!processedDomains.has(`.${bare}`)) {
        processedDomains.add(`.${bare}`);
        headers.push(`${baseCookie}; Domain=.${bare}`);
      }
      if (!processedDomains.has(bare)) {
        processedDomains.add(bare);
        headers.push(`${baseCookie}; Domain=${bare}`);
      }
    }
  }

  if (process.env.COOKIE_DOMAIN) {
    const cd = process.env.COOKIE_DOMAIN.trim().replace(/^\./, '');
    if (cd && !processedDomains.has(`.${cd}`)) {
      processedDomains.add(`.${cd}`);
      headers.push(`${baseCookie}; Domain=.${cd}`);
    }
    if (cd && !processedDomains.has(cd)) {
      processedDomains.add(cd);
      headers.push(`${baseCookie}; Domain=${cd}`);
    }
  }

  return Array.from(new Set(headers));
}

/**
 * Attaches multiple Set-Cookie deletion headers to a response to ensure
 * the session cookie is removed from the parent domain and all subdomain scopes.
 */
export function applyClearSessionCookies<T extends { headers: Headers }>(
  response: T,
  hostOrUrl?: string,
  isProduction?: boolean
): T {
  const clearHeaders = getClearSessionCookieHeaders(hostOrUrl, isProduction);
  for (const header of clearHeaders) {
    response.headers.append('Set-Cookie', header);
  }
  return response;
}

export async function setSessionCookie(token: string, hostOrUrl?: string) {
  const cookieStore = await cookies();
  const options = getSessionCookieOptions(hostOrUrl);
  cookieStore.set(COOKIE_NAME, token, options);
}

export async function clearSessionCookie(hostOrUrl?: string) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (token) {
      await revokeSessionToken(token);
    }
    cookieStore.delete(COOKIE_NAME);

    const siteUrl = hostOrUrl || getBaseSiteUrl() || '';
    const { apexHost } = parseSiteDomain(siteUrl);
    if (
      apexHost &&
      apexHost !== 'localhost' &&
      apexHost !== '127.0.0.1' &&
      !apexHost.includes('localhost') &&
      !/^(\d{1,3}\.){3}\d{1,3}$/.test(apexHost)
    ) {
      const cleanApex = apexHost.replace(/^\./, '');
      const domains = [`.${cleanApex}`, cleanApex, `admin.${cleanApex}`, `editor.${cleanApex}`, `author.${cleanApex}`, `www.${cleanApex}`];
      for (const d of domains) {
        try {
          cookieStore.delete({ name: COOKIE_NAME, domain: d, path: '/' });
        } catch {}
      }
    }
  } catch {}
}

export async function getCurrentSession(providedToken?: string): Promise<SessionPayload | null> {
  try {
    let token = providedToken;
    if (!token) {
      try {
        const cookieStore = await cookies();
        token = cookieStore.get(COOKIE_NAME)?.value;
      } catch {}
    }
    if (!token) {
      try {
        const { headers } = await import('next/headers');
        const headerList = await headers();
        const authHeader = headerList.get('authorization');
        if (authHeader && authHeader.startsWith('Bearer ')) {
          token = authHeader.substring(7).trim();
        }
      } catch {}
    }
    if (!token) return null;
    return await verifySessionToken(token);
  } catch (error) {
    return null;
  }
}

export async function getCurrentUser(providedToken?: string): Promise<User | null> {
  const session = await getCurrentSession(providedToken);
  if (!session?.userId) return null;
  const configuredAdminEmail = getAdminEmail();
  const sessionEmail = (session.email || '').toLowerCase().trim();
  const isAdminSession = (configuredAdminEmail && sessionEmail === configuredAdminEmail) || session.role === 'admin' || session.role === 'ADMIN';

  try {
    let user = await getUserById(session.userId);

    if (user && user.isActive) {
      if (isAdminSession) {
        user.role = 'admin' as any;
      }
      return sanitizeUser(user);
    }

    // If database user is not found but session is a verified admin session
    if (isAdminSession) {
      return {
        id: session.userId || 'admin_user',
        name: session.name || 'Administrator',
        username: session.email?.split('@')[0] || 'admin',
        email: session.email,
        role: 'admin' as any,
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
        isActive: true,
        emailVerified: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      } as unknown as User;
    }

    return null;
  } catch (error) {
    if (isAdminSession) {
      return {
        id: session.userId || 'admin_user',
        name: session.name || 'Administrator',
        username: session.email?.split('@')[0] || 'admin',
        email: session.email,
        role: 'admin' as any,
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
        isActive: true,
        emailVerified: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      } as unknown as User;
    }
    return null;
  }
}

export async function hashPassword(plainText: string): Promise<string> {
  return bcrypt.hash(plainText, 10);
}

export async function verifyPassword(plainText: string, hashed: string): Promise<boolean> {
  if (!plainText || !hashed || typeof plainText !== 'string' || typeof hashed !== 'string') {
    return false;
  }

  // Bcrypt comparison against stored hash
  if (hashed.startsWith('$2a$') || hashed.startsWith('$2b$') || hashed.startsWith('$2y$')) {
    try {
      return await bcrypt.compare(plainText, hashed);
    } catch {
      return false;
    }
  }

  return false;
}

// RBAC Hierarchy
const ROLE_HIERARCHY: Record<string, number> = {
  ADMIN: 4,
  SUPERADMIN: 4,
  EDITOR: 3,
  AUTHOR: 2,
  SUBSCRIBER: 1,
  admin: 4,
  superadmin: 4,
  editor: 3,
  author: 2,
  subscriber: 1,
};

export function hasPermission(userRole: Role, requiredRole: Role): boolean {
  const userLevel = ROLE_HIERARCHY[userRole] || ROLE_HIERARCHY[(userRole || '').toUpperCase()] || 0;
  const requiredLevel = ROLE_HIERARCHY[requiredRole] || ROLE_HIERARCHY[(requiredRole || '').toUpperCase()] || 0;
  return userLevel >= requiredLevel;
}

export async function authorizeRequest(requiredRole: Role = 'SUBSCRIBER'): Promise<{
  authorized: boolean;
  user: SessionPayload | null;
  error?: string;
  statusCode?: 401 | 403;
}> {
  const session = await getCurrentSession();
  if (!session) {
    return {
      authorized: false,
      user: null,
      error: 'Authentication required. Please sign in.',
      statusCode: 401,
    };
  }

  if (!hasPermission(session.role, requiredRole)) {
    return {
      authorized: false,
      user: session,
      error: `Forbidden: Requires ${requiredRole} role or higher.`,
      statusCode: 403,
    };
  }

  return { authorized: true, user: session };
}

