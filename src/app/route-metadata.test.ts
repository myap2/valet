import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { metadata as contactMetadata } from "./(marketing)/contact/page";
import { metadata as servicesMetadata } from "./(marketing)/services/page";
import { metadata as contactStatusMetadata } from "./(marketing)/contact/thank-you/page";
import { marketingMetadata } from "./route-metadata";

describe("public route metadata", () => {
  it("assigns each marketing route its own canonical and Open Graph URL", () => {
    expect(servicesMetadata.alternates?.canonical).toBe("/services");
    expect(servicesMetadata.openGraph?.url).toBe("/services");
    expect(contactMetadata.alternates?.canonical).toBe("/contact");
    expect(contactMetadata.openGraph?.url).toBe("/contact");
  });

  it("describes each public route consistently for search and sharing", () => {
    expect(servicesMetadata.openGraph?.description).toBe(
      servicesMetadata.description,
    );
    expect(servicesMetadata.description).toContain("Saint George, Utah");
    expect(contactMetadata.openGraph?.description).toBe(contactMetadata.description);
    expect(contactMetadata.description).not.toBe(servicesMetadata.description);
  });

  it("keeps thank-you status routes out of search", () => {
    expect(contactStatusMetadata.robots).toEqual({ index: false, follow: false });
    expect(contactStatusMetadata.alternates?.canonical).toBeNull();
  });

  it("keeps full social metadata when a child route overrides the root", () => {
    const metadata = marketingMetadata("/services", "Services");
    expect(metadata.twitter).toMatchObject({
      card: "summary_large_image",
      title: "Services | Red Rock Valet",
      description: metadata.description,
      images: [expect.objectContaining({ url: "/opengraph-image.png" })],
    });
    expect(metadata.openGraph).toMatchObject({ siteName: "Red Rock Valet", locale: "en_US" });
  });
});
