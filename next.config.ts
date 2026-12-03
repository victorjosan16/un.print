import type { NextConfig } from "next";

// GITHUB_PAGES=1 → export static (folderul out/) servit sub /un.print
const pages = process.env.GITHUB_PAGES === "1";
const base = pages ? "/un.print" : "";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  devIndicators: false,
  ...(pages && { output: "export", basePath: base}),
  env: { NEXT_PUBLIC_BASE_PATH: base },
};

export default nextConfig;
