import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    //coming from merged branch
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '8080',
        pathname: '/pkg/db/images/**',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '8080',
        pathname: '/uploads/**',
      },
    ],
    //
    domains: ['localhost'],
  },
};

export default nextConfig;