import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  // Force webpack build (Turbopack not compatible with OpenNext Cloudflare)
  bundlePagesRouterDependencies: true,
};

export default nextConfig;
