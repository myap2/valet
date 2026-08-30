import "server-only";

import { fallbackContent } from "./defaults";
import { normalizeSiteContent, siteContentSourceSchema } from "./schema";
import { createSupabaseContentSource } from "./source.server";

import type { ContentSource, SiteContent } from "./types";

export type { ContentSource } from "./types";

export async function loadSiteContent(source?: ContentSource): Promise<SiteContent> {
  try {
    const contentSource = source ?? createSupabaseContentSource();

    if (!contentSource) {
      return fallbackContent;
    }

    return normalizeSiteContent(siteContentSourceSchema.parse(await contentSource.load()), fallbackContent);
  } catch (error) {
    console.error("Public content unavailable", {
      cause: error instanceof Error ? error.name : "unknown",
    });
    return fallbackContent;
  }
}
