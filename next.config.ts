import type { NextConfig } from "next";

const workerOrigin = (
  process.env.CLOUDFLARE_WORKER_URL ||
  "https://nd-shop-22-demo.nd-shop-22-cloudflare-demo.workers.dev"
).replace(/\/+$/, "");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  compress: true,
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 86400,
    remotePatterns: [
      {
        protocol: "https",
        hostname: new URL(workerOrigin).hostname,
      },
      {
        protocol: "https",
        hostname: "raw.githubusercontent.com",
        pathname: "/abdelmonaim057-eng/SHOP/nextjs-vercel-ready/public/assets/**",
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${workerOrigin}/api/:path*`,
      },
      {
        source: "/uploads/:path*",
        destination: `${workerOrigin}/uploads/:path*`,
      },
    ];
  },
};

export default nextConfig;
