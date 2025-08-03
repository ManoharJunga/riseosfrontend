import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {}, // Correct way to enable server actions
  },
};

export default nextConfig;
