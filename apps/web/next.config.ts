import { networkInterfaces } from "node:os";
import type { NextConfig } from "next";

const API_ORIGIN = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

// The dev server refuses its scripts to unknown hosts, and without them no
// button works. This computer's own addresses are how a phone opens the site.
const lanAddresses = Object.values(networkInterfaces())
  .flat()
  .flatMap((net) => (net?.family === "IPv4" ? [net.address] : []));
const tunnelHost = process.env.DEV_TUNNEL_HOST;

const nextConfig: NextConfig = {
  allowedDevOrigins: tunnelHost ? [...lanAddresses, tunnelHost] : lanAddresses,
  images: {
    // Retailers already serve small photos. The optimizer also refuses hosts
    // that resolve to NAT64 addresses, as they do on some mobile networks.
    unoptimized: true,
  },
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API_ORIGIN}/:path*` }];
  },
};

export default nextConfig;
