import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["localhost", "*", "192.168.0.97", "192.168.0.114"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "3001",
        pathname: "/uploads/**",
      },
      // Product photos from the retailers the collector scrapes.
      { protocol: "https", hostname: "src.zakaz.atbmarket.com" },
      { protocol: "https", hostname: "*.zakaz.ua" },
      { protocol: "https", hostname: "images.silpo.ua" },
      {
        protocol: "https",
        hostname: "blyzenko.ua",
        pathname: "/wp-content/uploads/**",
      },
    ],
  },
};

export default nextConfig;
