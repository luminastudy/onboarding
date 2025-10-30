/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,

  // ESLint configuration
  eslint: {
    // Allow builds to complete even with ESLint errors
    // ESLint is run separately via pnpm lint
    ignoreDuringBuilds: true,
  },

  // Enable server-side rendering for all pages
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
    instrumentationHook: true,
  },

  // Transpile shared packages from monorepo
  transpilePackages: [
    '@lumina/env-config',
    '@lumina/knowledge-base-sdk',
    '@lumina/user-service-sdk',
  ],

  // Security headers
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
