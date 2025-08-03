/**
 * @type {import('next').NextConfig}
 */
const nextConfig = {
  images: {
    //coming from merged branch
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "8080",
        pathname: "/pkg/db/images/**",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "8080",
        pathname: "/uploads/**",
      },
    ],
    //
    domains: ["localhost"],
  },
  reactStrictMode: true,
};

module.exports = nextConfig;
