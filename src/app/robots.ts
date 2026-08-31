import type { MetadataRoute } from "next";

import { getSafeSiteUrl, isLaunchReady } from "./site-url";

export default function robots(): MetadataRoute.Robots {
  const base = getSafeSiteUrl();
  const launchReady = isLaunchReady();
  return {
    rules: launchReady ? { userAgent: "*", allow: "/" } : { userAgent: "*", disallow: "/" },
    sitemap: new URL("/sitemap.xml", base).toString(),
  };
}
