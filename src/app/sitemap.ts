import type { MetadataRoute } from "next";

import { getSafeSiteUrl } from "./site-url";

const publicRoutes = ["/", "/services", "/how-it-works", "/about", "/contact", "/privacy"];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSafeSiteUrl();
  return publicRoutes.map((route) => ({ url: new URL(route, base).toString() }));
}
