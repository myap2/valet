import type { MetadataRoute } from "next";

import { getSafeSiteUrl } from "./site-url";

const publicRoutes = ["/", "/services", "/how-it-works", "/about", "/request-a-quote", "/contact", "/privacy"];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSafeSiteUrl();
  return publicRoutes.map((route) => ({ url: new URL(route, base).toString() }));
}
