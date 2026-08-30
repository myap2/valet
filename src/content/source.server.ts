import "server-only";

import { unstable_cache } from "next/cache";

import { getOptionalPublicServerEnv } from "../lib/env";

import type { ContentSource } from "./types";

const PUBLIC_CONTENT_REVALIDATE_SECONDS = 300;

async function loadSupabaseContent(): Promise<unknown> {
  const { createPublicServerClient } = await import("../lib/supabase/public.server");
  const client = createPublicServerClient();
  const [settings, services, processSteps, faqs, testimonials, serviceAreas, trustItems] = await Promise.all([
    client.from("site_settings").select("*").limit(1),
    client.from("services").select("*"),
    client.from("process_steps").select("*"),
    client.from("faqs").select("*"),
    client.from("testimonials").select("*").eq("is_visible", true).eq("is_verified", true),
    client.from("service_areas").select("*"),
    client.from("trust_items").select("*").eq("is_visible", true).eq("is_verified", true),
  ]);
  const responses = [settings, services, processSteps, faqs, testimonials, serviceAreas, trustItems];
  const failure = responses.find((response) => response.error);

  if (failure?.error) {
    throw new Error("Public content query failed");
  }

  return {
    settings: settings.data?.[0],
    services: services.data ?? [],
    process_steps: processSteps.data ?? [],
    faqs: faqs.data ?? [],
    testimonials: testimonials.data ?? [],
    service_areas: serviceAreas.data ?? [],
    trust_items: trustItems.data ?? [],
  };
}

const loadCachedSupabaseContent = unstable_cache(loadSupabaseContent, ["public-site-content"], {
  revalidate: PUBLIC_CONTENT_REVALIDATE_SECONDS,
});

export function createSupabaseContentSource(): ContentSource | undefined {
  if (!getOptionalPublicServerEnv()) {
    return undefined;
  }

  return { load: loadCachedSupabaseContent };
}
