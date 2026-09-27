import { afterEach, beforeEach, expect, it, vi } from "vitest";
import robots from "./robots";
import sitemap from "./sitemap";

vi.mock("server-only", () => ({}));

beforeEach(() => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("VERCEL_ENV", "production");
  vi.stubEnv("SITE_LAUNCH_READY", "true");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://redrockvalet.com");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
});
afterEach(() => vi.unstubAllEnvs());

it("never opens preview deployments to crawlers even if the launch flag is copied", () => {
  vi.stubEnv("VERCEL_ENV", "preview");
  expect(robots().rules).toEqual({ userAgent: "*", disallow: "/" });
});

it("keeps confirmation pages crawlable so their noindex directive can be read", () => {
  expect(robots().rules).toEqual({ userAgent: "*", allow: "/", disallow: ["/api/"] });
});

it("lists existing public service URLs without inventing modification dates", async () => {
  const entries = await sitemap();
  expect(entries).toContainEqual({ url: "https://redrockvalet.com/services/weddings" });
  expect(entries.every((entry) => !entry.url.includes("thank-you") && !entry.lastModified)).toBe(true);
  expect(new Set(entries.map((entry) => entry.url)).size).toBe(entries.length);
});
