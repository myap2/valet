import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { fallbackContent } from "./defaults";
import { loadSiteContent } from "./load.server";

import type { SiteContent } from "./types";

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

  it("keeps fallback homepage content explicit about valet parking", () => {
    expect(fallbackContent.settings.homepageHeadline).toMatch(/professional valet parking/i);
    expect(fallbackContent.settings.homepageBody).toMatch(/park and return guest vehicles/i);
    expect(fallbackContent.settings.servicesIntro).toMatch(/valet parking/i);
    expect(fallbackContent.settings.processIntro).toMatch(/valet parking/i);
  });

  it("uses the company name while keeping unpublished contact placeholders", () => {
    expect(fallbackContent.settings.companyName).toBe("Red Rock Valet");
    expect(fallbackContent.settings.shortName).toBe("Red Rock Valet");
    expect(fallbackContent.settings.primaryServiceAreaSummary).toBe("Saint George, Utah");
    expect(fallbackContent.settings.isPlaceholderBranding).toBe(true);
    expect(fallbackContent.faqs.every((faq) => !/\bthe company\b/i.test(faq.answer))).toBe(true);
    expect(fallbackContent.faqs.filter((faq) => faq.answer.includes("Red Rock Valet")).length).toBeGreaterThan(0);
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
            id: "11111111-1111-4111-8111-111111111111",
            slug: "weddings",
            name: "Weddings",
            description: "Arrival support for wedding guests.",
            image_path: null,
            is_visible: true,
            sort_order: 20,
          },
          {
            id: "22222222-2222-4222-8222-222222222222",
            slug: "restaurants",
            name: "Restaurants",
            description: "Arrival support for restaurant guests.",
            image_path: null,
            is_visible: true,
            sort_order: 10,
          },
          {
            id: "33333333-3333-4333-8333-333333333333",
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

  it.each([
    {
      label: "process steps",
      value: {
        process_steps: [
          { title: "Return", description: "Guide retrieval.", is_visible: true, sort_order: 20 },
          { title: "Arrival", description: "Guide arrivals.", is_visible: true, sort_order: 10 },
          { title: "Hidden", description: "Do not display.", is_visible: false, sort_order: 0 },
        ],
      },
      select: (content: SiteContent) => content.processSteps.map((step) => step.title),
      expected: ["Arrival", "Return"],
    },
    {
      label: "FAQs",
      value: {
        faqs: [
          { question: "Later question?", answer: "Later answer.", is_visible: true, sort_order: 20 },
          { question: "First question?", answer: "First answer.", is_visible: true, sort_order: 10 },
          { question: "Hidden question?", answer: "Hidden answer.", is_visible: false, sort_order: 0 },
        ],
      },
      select: (content: SiteContent) => content.faqs.map((faq) => faq.question),
      expected: ["First question?", "Later question?"],
    },
    {
      label: "service areas",
      value: {
        service_areas: [
          { name: "Later area", description: null, is_primary: false, is_visible: true, sort_order: 20 },
          { name: "Primary area", description: null, is_primary: true, is_visible: true, sort_order: 10 },
          { name: "Hidden area", description: null, is_primary: false, is_visible: false, sort_order: 0 },
        ],
      },
      select: (content: SiteContent) => content.serviceAreas.map((area) => area.name),
      expected: ["Primary area", "Later area"],
    },
  ])("normalizes visible $label in editable sort order", async ({ value, select, expected }) => {
    const content = await loadSiteContent(source(value));

    expect(select(content)).toEqual(expected);
  });

  it("uses centralized defaults when a visible source row is malformed", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);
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
    expect(consoleError).toHaveBeenCalledWith("Public content unavailable", { cause: "ZodError" });
  });

  it("returns safe centralized defaults when content transport fails", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const unavailable = { load: vi.fn().mockRejectedValue(new Error("offline")) };

    await expect(loadSiteContent(unavailable)).resolves.toBe(fallbackContent);
    expect(consoleError).toHaveBeenCalledWith("Public content unavailable", { cause: "Error" });
  });

  it("returns fallback without logging when public content configuration is absent", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", undefined);
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", undefined);
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", undefined);

    await expect(loadSiteContent()).resolves.toBe(fallbackContent);
    expect(consoleError).not.toHaveBeenCalled();
  });
});
