import "server-only";
import { cache } from "react";
import { loadSiteContent } from "./load.server";

// React cache shares non-fetch Supabase reads between metadata and page rendering.
export const getServiceContent = cache(async (slug: string) => {
  const content = await loadSiteContent();
  const service = content.services.find((entry) => entry.slug === slug);
  return service ? { service, settings: content.settings } : undefined;
});
