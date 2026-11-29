export const dynamic = "force-static";
import type { MetadataRoute } from "next";

import { getSafeSiteUrl } from "./site-url";
import { PUBLIC_ROUTES } from "./route-metadata";
import { loadSiteContent } from "../content/load.server";
import { servicePath } from "../lib/seo/service-path";



export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSafeSiteUrl();
  const content = await loadSiteContent();
  const routes = new Set([...PUBLIC_ROUTES, ...content.services.map((service) => servicePath(service.slug))]);
  // No lastModified until the content source provides genuine publication dates.
  return [...routes].map((route) => ({ url: new URL(route, base).toString() }));
}
