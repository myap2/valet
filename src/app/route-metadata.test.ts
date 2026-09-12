import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { metadata as contactMetadata } from "./(marketing)/contact/page";
import { metadata as servicesMetadata } from "./(marketing)/services/page";
import { metadata as contactStatusMetadata } from "./(marketing)/contact/thank-you/page";

describe("public route metadata", () => {
  it("assigns each marketing route its own canonical and Open Graph URL", () => {
    expect(servicesMetadata.alternates?.canonical).toBe("/services");
    expect(servicesMetadata.openGraph?.url).toBe("/services");
    expect(contactMetadata.alternates?.canonical).toBe("/contact");
    expect(contactMetadata.openGraph?.url).toBe("/contact");
  });

  it("preserves the shared placeholder-safe social description on child routes", () => {
    expect(servicesMetadata.openGraph?.description).toBe(
      "Red Rock Valet provides professional valet parking information for venues, events, and hospitality teams.",
    );
  });

  it("keeps thank-you status routes out of search", () => {
    expect(contactStatusMetadata.robots).toEqual({ index: false, follow: false });
  });
});
