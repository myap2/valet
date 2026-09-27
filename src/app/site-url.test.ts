import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getSafeSiteUrl, isLaunchReady } from "./site-url";

describe("site URL helpers", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("VERCEL_URL", "");
  });

  afterEach(() => vi.unstubAllEnvs());

  it("uses the deployment origin when the public URL is not configured", () => {
    vi.stubEnv("VERCEL_URL", "valet-preview.vercel.app");

    expect(getSafeSiteUrl().toString()).toBe("https://valet-preview.vercel.app/");
    expect(getSafeSiteUrl("javascript:alert(1)").toString()).toBe("https://valet-preview.vercel.app/");
  });

  it("prefers the configured public origin over the deployment URL", () => {
    vi.stubEnv("VERCEL_URL", "valet-preview.vercel.app");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://redrockvalet.com/contact");

    expect(getSafeSiteUrl().toString()).toBe("https://redrockvalet.com/");
  });

  it("falls back locally when the deployment hostname is malformed", () => {
    vi.stubEnv("VERCEL_URL", "not a hostname");

    expect(getSafeSiteUrl().toString()).toBe("http://localhost:3000/");
  });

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
