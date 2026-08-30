import { afterEach, describe, expect, it, vi } from "vitest";

const mocked = vi.hoisted(() => ({
  createPublicServerClient: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ unstable_cache: (operation: () => unknown) => operation }));
vi.mock("../lib/supabase/public.server", () => mocked);

import { loadSiteContent } from "./load.server";
import { createSupabaseContentSource } from "./source.server";

describe("createSupabaseContentSource", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("requests only verified visible proof and returns it through the public loader", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://valet.example");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://project.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon-key");
    const testimonialsVisibleEq = vi.fn();
    const testimonialsVerifiedEq = vi.fn();
    const trustItemsVisibleEq = vi.fn();
    const trustItemsVerifiedEq = vi.fn();
    const response = { data: [], error: null };
    const client = {
      from: vi.fn((table: string) => {
        if (table === "site_settings") {
          return { select: vi.fn(() => ({ limit: vi.fn().mockResolvedValue(response) })) };
        }

        if (table === "testimonials") {
          testimonialsVerifiedEq.mockResolvedValue({
            data: [
              {
                quote: "Guests were welcomed clearly.",
                customer_name: "Verified organizer",
                customer_context: null,
                is_visible: true,
                is_verified: true,
                sort_order: 1,
              },
            ],
            error: null,
          });
          testimonialsVisibleEq.mockReturnValue({ eq: testimonialsVerifiedEq });
          return {
            select: vi.fn(() => ({ eq: testimonialsVisibleEq })),
          };
        }

        if (table === "trust_items") {
          trustItemsVerifiedEq.mockResolvedValue({
            data: [
              {
                kind: "procedure",
                title: "Documented handoff",
                description: "A verified procedure.",
                image_path: null,
                is_visible: true,
                is_verified: true,
                sort_order: 1,
              },
            ],
            error: null,
          });
          trustItemsVisibleEq.mockReturnValue({ eq: trustItemsVerifiedEq });
          return {
            select: vi.fn(() => ({ eq: trustItemsVisibleEq })),
          };
        }

        return { select: vi.fn().mockResolvedValue(response) };
      }),
    };
    mocked.createPublicServerClient.mockReturnValue(client);

    const content = await loadSiteContent(createSupabaseContentSource());

    expect(content.proof).toMatchObject({
      status: "published",
      testimonials: [{ customerName: "Verified organizer" }],
      trustItems: [{ title: "Documented handoff" }],
    });
    expect(testimonialsVisibleEq).toHaveBeenCalledWith("is_visible", true);
    expect(testimonialsVerifiedEq).toHaveBeenCalledWith("is_verified", true);
    expect(trustItemsVisibleEq).toHaveBeenCalledWith("is_visible", true);
    expect(trustItemsVerifiedEq).toHaveBeenCalledWith("is_verified", true);
  });
});
