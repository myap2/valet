import type { NextConfig } from "next";
import { assertLaunchBuildReadiness } from "./scripts/check-release.mjs";

const pagesExport = process.env.PAGES_EXPORT === "true";
if (!pagesExport) assertLaunchBuildReadiness();

const nextConfig: NextConfig = {
  ...(pagesExport ? { output: "export", trailingSlash: true, images: { unoptimized: true } } : {}),
  distDir: process.env.VALET_E2E === "true" ? ".next-e2e" : ".next",
  turbopack: {
    root: process.cwd(),
  },
  ...(!pagesExport ? { async redirects() {
    return [
      { source: "/request-a-quote", destination: "/contact", permanent: true },
      { source: "/request-a-quote/:path*", destination: "/contact", permanent: true },
    ];
  } } : {}),
};

export default nextConfig;
