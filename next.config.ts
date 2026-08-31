import type { NextConfig } from "next";
import { assertLaunchBuildReadiness } from "./scripts/check-release.mjs";

assertLaunchBuildReadiness();

const nextConfig: NextConfig = {
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
