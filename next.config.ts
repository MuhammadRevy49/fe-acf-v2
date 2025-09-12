// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Enable standalone output for production
  output: 'standalone',
  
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
  
  // API configuration for file uploads
  api: {
    bodyParser: {
      sizeLimit: '2mb', // Maximum file size for uploads
    },
  },
}

export default nextConfig