import type { NextConfig } from "next";
import { assertLaunchBuildReadiness } from "./scripts/check-release.mjs";

assertLaunchBuildReadiness();

const nextConfig: NextConfig = {
  turbopack: {
    root: process.cwd(),
  },
  async redirects() {
    return [
      { source: "/request-a-quote", destination: "/contact", permanent: true },
      { source: "/request-a-quote/:path*", destination: "/contact", permanent: true },
    ];
  },
};

export default nextConfig;
