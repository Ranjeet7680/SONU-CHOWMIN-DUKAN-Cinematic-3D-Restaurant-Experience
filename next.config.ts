import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: process.cwd(),
  },
  images: {
    formats: ["image/avif", "image/webp"],
    unoptimized: false,
  },
  transpilePackages: ["three"],
};

export default nextConfig;
