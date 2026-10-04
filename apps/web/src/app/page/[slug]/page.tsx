import { permanentRedirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

/**
 * Backward compatibility 301/308 permanent redirect for legacy /page/[slug] URLs.
 * Every public CMS page that previously used /page/[slug] is permanently redirected to /[slug].
 */
export default async function LegacyPageRedirect({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cleanSlug = (slug || '').toLowerCase().trim().replace(/^\/+/, '');

  if (!cleanSlug) {
    permanentRedirect('/');
  }

  if (cleanSlug === 'privacy-policy' || cleanSlug === 'privacy') {
    permanentRedirect('/privacy-policy');
  }

  if (cleanSlug === 'cookie-policy' || cleanSlug === 'cookies' || cleanSlug === 'cookie') {
    permanentRedirect('/cookie-policy');
  }

  if (cleanSlug === 'about-us' || cleanSlug === 'about') {
    permanentRedirect('/about-us');
  }

  if (
    cleanSlug === 'terms-and-conditions' ||
    cleanSlug === 'terms' ||
    cleanSlug === 'terms-of-service' ||
    cleanSlug === 'terms-conditions' ||
    cleanSlug === 'terms-and-condition'
  ) {
    permanentRedirect('/terms-and-conditions');
  }

  if (cleanSlug === 'contact' || cleanSlug === 'contact-us') {
    permanentRedirect('/contact-us');
  }

  permanentRedirect(`/${cleanSlug}`);
}
