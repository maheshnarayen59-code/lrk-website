import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fully static export: deploy the generated `out/` directory to any static host/CDN.
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
  reactStrictMode: true,
  // 95 statically generated routes; cap parallelism so modest CI / laptops
  // (e.g. 4–8 GB RAM) do not run out of memory during static generation.
  experimental: {
    cpus: 2,
    memoryBasedWorkersCount: true,
  },
};

export default nextConfig;
