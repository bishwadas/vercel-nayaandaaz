/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  compress: true,
  poweredByHeader: false,
  output: 'standalone',
  transpilePackages: ['@repo/ui', '@repo/auth', '@repo/config', '@repo/db'],
  serverExternalPackages: ['drizzle-orm', 'pg'],
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [360, 420, 640, 750, 828, 1080, 1200, 1920],
    imageSizes: [64, 96, 128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 30, // 30 days
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  env: {
    NEXT_PUBLIC_SITE_URL:
      process.env.NEXT_PUBLIC_SITE_URL ||
      process.env.SITE_URL ||
      process.env.NEXT_PUBLIC_APP_URL ||
      process.env.APP_URL ||
      '',
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '10mb',
    },
  },
  async rewrites() {
    return [
      { source: '/dashboard', destination: '/admin/dashboard' },
      { source: '/posts', destination: '/admin/posts' },
      { source: '/posts/:path*', destination: '/admin/posts/:path*' },
      { source: '/media', destination: '/admin/media' },
      { source: '/users', destination: '/admin/users' },
      { source: '/users/:path*', destination: '/admin/users/:path*' },
      { source: '/comments', destination: '/admin/comments' },
      { source: '/pages', destination: '/admin/pages' },
      { source: '/pages/:path*', destination: '/admin/pages/:path*' },
      { source: '/navigation', destination: '/admin/navigation' },
      { source: '/settings', destination: '/admin/settings' },
      { source: '/advertisements', destination: '/admin/advertisements' },
      { source: '/newsletter', destination: '/admin/newsletter' },
      { source: '/videos', destination: '/admin/videos' },
      { source: '/notifications', destination: '/admin/notifications' },
      { source: '/activity-logs', destination: '/admin/activity-logs' },
      { source: '/trash', destination: '/admin/trash' },
      { source: '/profile', destination: '/admin/profile' },
    ];
  },
};

export default nextConfig;
