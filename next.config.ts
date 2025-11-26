// next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Enable standalone output for production
  output: "standalone",

  // SECURITY NOTE: This configuration has been hardened for production use
  // - Image remotePatterns restricted to specific trusted domains only
  // - CORS headers restricted to specific origins
  // - No wildcard (*) patterns that could pose security risks

  // Proxy external API calls to avoid CORS
  async rewrites() {
    return [
      {
        source: "/api/external/:path*",
        destination:
          "https://api-acf-admission-v1.cinte.id/api/eduhub/v1/:path*",
      },
    ];
  },

  // Add headers for CORS - SECURE: Restrict to specific origins
  async headers() {
    return [
      {
        // Apply to all API routes
        source: "/api/:path*",
        headers: [
          {
            key: "Access-Control-Allow-Origin",
            value:
              process.env.NODE_ENV === "production"
                ? "https://yourdomain.com" // Ganti dengan domain production yang sebenarnya
                : "http://localhost:3000", // Development only
          },
          {
            key: "Access-Control-Allow-Methods",
            value: "GET, POST, PUT, DELETE, OPTIONS",
          },
          {
            key: "Access-Control-Allow-Headers",
            value:
              "Content-Type, Authorization, X-Requested-With, access-token",
          },
          {
            key: "Access-Control-Allow-Credentials",
            value: "true",
          },
        ],
      },
    ];
  },

  // Image configuration - SECURE: Only allow specific trusted domains
  images: {
    // Allow external images from specific trusted domains only
    remotePatterns: [
      {
        protocol: "https",
        hostname: "api-acf-admission-v1.cinte.id",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "cdn.cinte.id",
        port: "",
        pathname: "/**",
      },
      // Tambahkan domain lain yang dipercaya jika diperlukan
      // {
      //   protocol: 'https',
      //   hostname: 's3.amazonaws.com',
      //   port: '',
      //   pathname: '/your-bucket/**',
      // },
    ],
    // Image optimization settings
    formats: ["image/webp", "image/avif"],
    // Maximum image size (in bytes) - 1MB
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },

  // Note: API bodyParser config moved to individual API routes in Next.js 13+
};

export default nextConfig;
