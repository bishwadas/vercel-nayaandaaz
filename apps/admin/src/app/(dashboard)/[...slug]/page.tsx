import { redirect, notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function AdminCatchAllPage({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug = [] } = await params;
  const path = slug.join('/').toLowerCase();

  const redirects: Record<string, string> = {
    'posts': '/posts/all-posts',
    'posts/all': '/posts/all-posts',
    'posts/add': '/posts/add-post',
    'categories': '/posts/categories',
    'tags': '/posts/tags',
    'media': '/media',
    'pages': '/pages/all-pages',
    'pages/all': '/pages/all-pages',
    'pages/add': '/pages/new',
    'users': '/users',
    'users/all': '/users',
    'users/add': '/users/add-user',
    'comments': '/comments',
    'navigation': '/navigation',
    'videos': '/videos',
    'newsletter': '/newsletter',
    'advertisements': '/advertisements',
    'ads': '/advertisements',
    'activity_logs': '/activity-logs',
    'activity-logs': '/activity-logs',
    'notifications': '/notifications',
    'trash': '/trash',
    'profile': '/profile',
    'settings': '/settings',
    'dashboard': '/',
  };

  if (redirects[path]) {
    redirect(redirects[path]);
  }

  notFound();
}
