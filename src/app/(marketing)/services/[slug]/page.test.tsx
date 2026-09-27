import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import ServicePage, { generateMetadata } from "./page";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ notFound: () => { throw new Error("NEXT_HTTP_ERROR_FALLBACK;404"); } }));

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
});
afterEach(() => vi.unstubAllEnvs());

it("derives unique metadata and visible headings from the same service", async () => {
  const props = { params: Promise.resolve({ slug: "weddings" }) };
  const metadata = await generateMetadata(props);
  expect(metadata.alternates?.canonical).toBe("/services/weddings");
  expect(metadata.title).toBe("Weddings valet parking");
  expect(metadata.description).toContain("during your wedding");
  expect(metadata.twitter).toMatchObject({ description: metadata.description });
  render(await ServicePage(props));
  expect(screen.getByRole("heading", { level: 1, name: metadata.title as string })).toHaveAttribute("id", "service-title");
  expect(screen.getByRole("article")).toHaveAccessibleName("Weddings valet parking");
  expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeInTheDocument();
});

it("returns not-found for unknown services in metadata and page rendering", async () => {
  const props = { params: Promise.resolve({ slug: "unpublished-service" }) };
  await expect(generateMetadata(props)).rejects.toThrow("404");
  await expect(ServicePage(props)).rejects.toThrow("404");
});
