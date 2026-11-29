export const dynamic = "force-static";
import type { MetadataRoute } from "next";

import { canIndexSite, getSafeSiteUrl } from "./site-url";

export default function robots(): MetadataRoute.Robots {
  const base = getSafeSiteUrl();
  const launchReady = canIndexSite();
  return {
    // Leave status pages crawlable in production so bots can read their noindex.
    rules: launchReady ? { userAgent: "*", allow: "/", disallow: ["/api/"] } : { userAgent: "*", disallow: "/" },
    sitemap: new URL("/sitemap.xml", base).toString(),
  };
}
