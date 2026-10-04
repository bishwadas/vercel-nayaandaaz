import { Category, Post, Tag, User } from '@/types';
import { getCategoryUrl } from './categories';

/**
 * Build canonical public URL for a tag: /tags/{tag-slug}
 * Ensures lowercase, hyphens instead of spaces, no encoded characters.
 */
export function getTagUrl(tag: Pick<Tag, 'slug' | 'name'> | string): string {
  if (!tag) return '/tags';
  const raw = typeof tag === 'string' ? tag : tag.slug || tag.name || '';
  const cleanSlug = raw
    .toLowerCase()
    .trim()
    .replace(/^#+/, '')
    .replace(/[\s_]+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/^-+|-+$/g, '');
  return `/tags/${cleanSlug || 'all'}`;
}

/**
 * Build canonical public URL for an author: /author/{author-slug}
 * Generates SEO-friendly slug from name (preferred) or username.
 */
export function getAuthorUrl(
  author?: { username?: string; name?: string; id?: string; role?: string } | string | null
): string {
  if (!author) return '/';
  if (typeof author === 'object' && author.role) {
    const r = author.role.toUpperCase();
    if (r !== 'ADMIN' && r !== 'SUPERADMIN' && r !== 'EDITOR' && r !== 'AUTHOR') {
      return '/account';
    }
  }
  const raw =
    typeof author === 'string'
      ? author
      : author.name || author.username || author.id || '';
  const cleanSlug = raw
    .toLowerCase()
    .trim()
    .replace(/\./g, '-')
    .replace(/[\s_]+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/^-+|-+$/g, '');
  
  return `/author/${cleanSlug || 'profile'}`;
}

export type AppType = 'web' | 'admin' | 'author' | 'editor';

/**
 * Resolves the base root site URL from environment variables, window location, or fallback.
 * Priority:
 * 1. process.env.NEXT_PUBLIC_SITE_URL
 * 2. process.env.SITE_URL
 * 3. process.env.NEXT_PUBLIC_APP_URL
 * 4. process.env.APP_URL
 * 5. window.location (in browser)
 * 6. Fallback: http://localhost:3000
 *
 * Guarantees no trailing slash.
 */
export function getBaseSiteUrl(): string {
  const envVal =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.SITE_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.APP_URL;

  if (envVal && typeof envVal === 'string') {
    const trimmed = envVal.trim().replace(/\/+$/, '');
    if (trimmed) {
      return trimmed.startsWith('http') ? trimmed : `https://${trimmed}`;
    }
  }

  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin.replace(/\/+$/, '');
  }

  return 'http://localhost:3000';
}

/**
 * Parse any URL (e.g. "https://nayaandaaz.com", "http://localhost:3000")
 * and extract: protocol, port, and apex host (stripping www. and known subdomain prefixes).
 */
export function parseSiteDomain(rawUrl: string): { protocol: string; port: string; apexHost: string } {
  let trimmed = (rawUrl || '').trim().replace(/\/+$/, '');
  if (!trimmed) {
    return { protocol: 'https:', port: '', apexHost: 'localhost' };
  }
  if (!/^https?:\/\//i.test(trimmed)) {
    trimmed = `https://${trimmed}`;
  }

  try {
    const url = new URL(trimmed);
    const protocol = url.protocol; // "https:" or "http:"
    const port = url.port ? `:${url.port}` : '';
    // Strip www. and known subdomains to extract canonical root apex host
    const apexHost = url.hostname
      .replace(/^www\./i, '')
      .replace(/^(admin|author|editor)\./i, '');
    return { protocol, port, apexHost };
  } catch {
    return { protocol: 'https:', port: '', apexHost: trimmed.replace(/^www\./i, '') };
  }
}

/**
 * Dynamic URL generator for the 4 monorepo apps:
 * 1. apps/web    → {SITE_URL}
 * 2. apps/admin  → admin.{SITE_URL}
 * 3. apps/author → author.{SITE_URL}
 * 4. apps/editor → editor.{SITE_URL}
 *
 * Handles:
 * - Trailing slashes in SITE_URL (never produces double slashes "//")
 * - Port numbers in local development:
 *     web    → localhost:3000
 *     admin  → localhost:3001
 *     author → localhost:3002
 *     editor → localhost:3003
 * - Optional path argument (with or without leading slash)
 * - Optional explicit app override env vars (e.g. NEXT_PUBLIC_ADMIN_URL, NEXT_PUBLIC_EDITOR_URL)
 */
export function getAppUrl(app: AppType = 'web', path: string = ''): string {
  const appOverrides: Record<AppType, string | undefined> = {
    web: process.env.NEXT_PUBLIC_WEB_URL || process.env.WEB_URL,
    admin: process.env.NEXT_PUBLIC_ADMIN_URL || process.env.ADMIN_URL,
    author: process.env.NEXT_PUBLIC_AUTHOR_URL || process.env.AUTHOR_URL,
    editor: process.env.NEXT_PUBLIC_EDITOR_URL || process.env.EDITOR_URL,
  };

  const override = appOverrides[app]?.trim()?.replace(/\/+$/, '');
  let baseUrl = '';

  if (override) {
    baseUrl = override.startsWith('http') ? override : `https://${override}`;
  } else {
    const baseSiteUrl = getBaseSiteUrl();
    const { protocol, port, apexHost } = parseSiteDomain(baseSiteUrl);

    // If local development (apexHost is localhost or 127.0.0.1 or includes localhost)
    const isLocal =
      apexHost === 'localhost' ||
      apexHost === '127.0.0.1' ||
      apexHost.includes('localhost');

    if (isLocal) {
      const localPortMap: Record<AppType, string> = {
        web: ':3000',
        admin: ':3001',
        author: ':3002',
        editor: ':3003',
      };
      baseUrl = `${protocol}//${apexHost}${localPortMap[app]}`;
    } else {
      let host = apexHost;
      if (app === 'admin') {
        host = `admin.${apexHost}`;
      } else if (app === 'author') {
        host = `author.${apexHost}`;
      } else if (app === 'editor') {
        host = `editor.${apexHost}`;
      } else {
        // web: root {SITE_URL}
        host = apexHost;
      }

      baseUrl = `${protocol}//${host}${port}`;
    }
  }

  if (!path || path === '/') return baseUrl;
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${baseUrl}${cleanPath}`;
}

/**
 * Convenience helper to get the public frontend / web site URL.
 */
export function getFrontendUrl(path: string = ''): string {
  return getAppUrl('web', path);
}

/**
 * Get dashboard URL based on user role
 */
export function getDashboardUrl(role?: string): string {
  const normalized = role?.toUpperCase() || 'SUBSCRIBER';
  switch (normalized) {
    case 'ADMIN':
    case 'SUPERADMIN':
      return getAppUrl('admin');
    case 'EDITOR':
      return getAppUrl('editor');
    case 'AUTHOR':
      return getAppUrl('author');
    default:
      return getFrontendUrl('/account/profile');
  }
}

/**
 * Get human-readable dashboard label based on user role
 */
export function getDashboardLabel(role?: string): string {
  const normalized = role?.toUpperCase() || 'SUBSCRIBER';
  switch (normalized) {
    case 'ADMIN':
    case 'SUPERADMIN':
      return 'Admin Dashboard';
    case 'EDITOR':
      return 'Editor Dashboard';
    case 'AUTHOR':
      return 'Author Dashboard';
    default:
      return 'My Account Profile';
  }
}

/**
 * Resolves the parent cookie domain dynamically for sharing sessions across subdomains.
 * E.g.
 * - "https://nayaandaaz.com" -> ".nayaandaaz.com"
 * - "https://admin.nayaandaaz.com" -> ".nayaandaaz.com"
 * - "http://localhost:3000" -> undefined (browser default handles port sharing without domain)
 * - "127.0.0.1" -> undefined
 */
export function getCookieDomain(hostOrUrl?: string): string | undefined {
  if (process.env.COOKIE_DOMAIN) {
    const cd = process.env.COOKIE_DOMAIN.trim();
    if (cd) return cd.startsWith('.') ? cd : `.${cd}`;
  }

  let candidate = hostOrUrl;
  if (!candidate) {
    candidate =
      process.env.NEXT_PUBLIC_SITE_URL ||
      process.env.SITE_URL ||
      process.env.NEXT_PUBLIC_APP_URL ||
      process.env.APP_URL;
  }
  if (!candidate && typeof window !== 'undefined' && window.location?.host) {
    candidate = window.location.host;
  }
  if (!candidate) {
    candidate = getBaseSiteUrl();
  }

  const { apexHost } = parseSiteDomain(candidate);

  // For localhost, IP addresses, or bare public suffixes like "run.app", omit domain attribute
  if (
    !apexHost ||
    apexHost === 'localhost' ||
    apexHost === '127.0.0.1' ||
    apexHost.includes('localhost') ||
    apexHost === 'run.app' ||
    /^(\d{1,3}\.){3}\d{1,3}$/.test(apexHost)
  ) {
    return undefined;
  }

  const clean = apexHost.replace(/^\./, '');
  return `.${clean}`;
}

export { getCategoryUrl };
