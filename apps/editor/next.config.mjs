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
      { source: '/dashboard', destination: '/editor/posts' },
      { source: '/posts', destination: '/editor/posts' },
      { source: '/posts/:path*', destination: '/editor/posts/:path*' },
      { source: '/categories', destination: '/editor/categories' },
      { source: '/tags', destination: '/editor/tags' },
      { source: '/media', destination: '/editor/media' },
      { source: '/settings/profile', destination: '/editor/settings/profile' },
      { source: '/settings/profile/:path*', destination: '/editor/settings/profile/:path*' },
    ];
  },
};

export default nextConfig;
