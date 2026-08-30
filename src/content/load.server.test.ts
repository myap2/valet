import { afterEach, describe, expect, it, vi } from "vitest";

import { fallbackContent } from "./defaults";
import { loadSiteContent } from "./load.server";

const source = (value: unknown) => ({ load: vi.fn().mockResolvedValue(value) });

describe("loadSiteContent", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("fails closed when proof records are unverified", async () => {
    const content = await loadSiteContent(
      source({ testimonials: [{ is_visible: true, is_verified: false }] }),
    );

    expect(content.proof).toEqual({ status: "hidden" });
  });

  it("publishes only verified and visible proof records", async () => {
    const content = await loadSiteContent(
      source({
        testimonials: [
          {
            quote: "The arrival process was well organized.",
            customer_name: "Event organizer",
            customer_context: null,
            is_visible: true,
            is_verified: true,
            sort_order: 2,
          },
          {
            quote: "Do not publish this.",
            customer_name: "Unverified person",
            customer_context: null,
            is_visible: true,
            is_verified: false,
            sort_order: 1,
          },
        ],
        trust_items: [
          {
            kind: "procedure",
            title: "Documented handoff",
            description: "A documented operating procedure.",
            image_path: null,
            is_visible: true,
            is_verified: true,
            sort_order: 1,
          },
          {
            kind: "insurance",
            title: "Do not publish this claim",
            description: "Unverified claim.",
            image_path: null,
            is_visible: true,
            is_verified: false,
            sort_order: 2,
          },
        ],
      }),
    );

    expect(content.proof).toEqual({
      status: "published",
      testimonials: [
        {
          quote: "The arrival process was well organized.",
          customerName: "Event organizer",
          customerContext: undefined,
          sortOrder: 2,
        },
      ],
      trustItems: [
        {
          kind: "procedure",
          title: "Documented handoff",
          description: "A documented operating procedure.",
          imagePath: undefined,
          sortOrder: 1,
        },
      ],
    });
  });

  it("orders visible services by their editable sort order", async () => {
    const content = await loadSiteContent(
      source({
        services: [
          {
            slug: "weddings",
            name: "Weddings",
            description: "Arrival support for wedding guests.",
            image_path: null,
            is_visible: true,
            sort_order: 20,
          },
          {
            slug: "restaurants",
            name: "Restaurants",
            description: "Arrival support for restaurant guests.",
            image_path: null,
            is_visible: true,
            sort_order: 10,
          },
          {
            slug: "hidden-service",
            name: "Hidden service",
            description: "This row should not reach visitors.",
            image_path: null,
            is_visible: false,
            sort_order: 0,
          },
        ],
      }),
    );

    expect(content.services.map((service) => service.slug)).toEqual([
      "restaurants",
      "weddings",
    ]);
  });

  it("uses centralized defaults when a visible source row is malformed", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const content = await loadSiteContent(
      source({
        services: [
          {
            slug: "restaurants",
            name: "Restaurants",
            is_visible: true,
            sort_order: 1,
          },
        ],
      }),
    );

    expect(content).toBe(fallbackContent);
  });

  it("returns safe centralized defaults when content transport fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const unavailable = { load: vi.fn().mockRejectedValue(new Error("offline")) };

    await expect(loadSiteContent(unavailable)).resolves.toBe(fallbackContent);
  });

  it("works without Supabase environment variables", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");

    await expect(loadSiteContent()).resolves.toBe(fallbackContent);
  });
});
