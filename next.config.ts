// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Enable standalone output for production
  output: 'standalone',
  
  // Proxy external API calls to avoid CORS
  async rewrites() {
    return [
      {
        source: '/api/external/:path*',
        destination: 'https://api-acf-admission-v1.cinte.id/api/eduhub/v1/:path*'
      }
    ];
  },
  
  // Add headers for CORS
  async headers() {
    return [
      {
        // Apply to all API routes
        source: '/api/:path*',
        headers: [
          {
            key: 'Access-Control-Allow-Origin',
            value: '*',
          },
          {
            key: 'Access-Control-Allow-Methods',
            value: 'GET, POST, PUT, DELETE, OPTIONS',
          },
          {
            key: 'Access-Control-Allow-Headers',
            value: 'Content-Type, Authorization, X-Requested-With, access-token',
          },
        ],
      },
    ];
  },
  
  // Image configuration
  images: {
    // Allow external images from specific domains
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
      {
        protocol: 'http',
        hostname: '**',
      },
    ],
    // Image optimization settings
    formats: ['image/webp', 'image/avif'],
    // Maximum image size (in bytes) - 1MB
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
  
  // Note: API bodyParser config moved to individual API routes in Next.js 13+
}

export default nextConfig