import { describe, expect, it } from "vitest";

import { getSafeSiteUrl, isLaunchReady } from "./site-url";

describe("site URL helpers", () => {
  it("falls back safely when no public site URL is configured", () => {
    expect(getSafeSiteUrl(undefined).toString()).toBe("http://localhost:3000/");
    expect(getSafeSiteUrl("javascript:alert(1)").toString()).toBe("http://localhost:3000/");
  });

  it("uses only valid HTTP site URLs and gates launch indexing explicitly", () => {
    expect(getSafeSiteUrl("https://valet.example").toString()).toBe("https://valet.example/");
    expect(getSafeSiteUrl("https://valet.example/a-preview-path?source=test").toString()).toBe("https://valet.example/");
    expect(isLaunchReady("true")).toBe(true);
    expect(isLaunchReady("TRUE")).toBe(false);
  });
});
