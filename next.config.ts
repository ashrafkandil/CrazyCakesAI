import path from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

const root = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  devIndicators: false,
  images: {
    localPatterns: [{ pathname: "/assets/crazy/**" }],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "pub-346af2c7a28648b99cfa8445741dbdb8.r2.dev",
        pathname: "/**",
      },
    ],
  },
  turbopack: { root },
};

export default nextConfig;
