import type { NextConfig } from "next";

const apiTarget = process.env.API_PROXY_TARGET?.replace(/\/+$/, '');

const nextConfig: NextConfig = {
  ...(apiTarget ? {
    async rewrites() {
      return [{ source: '/api/v1/:path*/', destination: `${apiTarget}/:path*` }];
    },
  } : {}),
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
