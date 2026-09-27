import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("dynamic service metadata, head JSON-LD, and crawlable navigation agree", async ({ page, request }) => {
  await page.goto("/services");
  await page.getByRole("link", { name: "Weddings", exact: true }).click();
  await expect(page).toHaveURL(/\/services\/weddings$/);
  await expect(page).toHaveTitle("Weddings valet parking | Red Rock Valet");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "http://localhost:3100/services/weddings");
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", "http://localhost:3100/services/weddings");
  await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute("content", "Weddings valet parking | Red Rock Valet");
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute("content", "http://localhost:3100/opengraph-image.png");
  const data = JSON.parse(await page.locator('head script[type="application/ld+json"]').innerHTML());
  expect(data["@graph"].map((entry: { "@type": string }) => entry["@type"])).toEqual(["Organization", "WebSite"]);
  await expect(page.getByRole("main")).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.getByRole("navigation", { name: "Breadcrumb" }).locator('[aria-current="page"]')).toHaveText("Weddings");
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  await page.setViewportSize({ width: 320, height: 700 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.reload();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();

  const sitemap = await request.get("/sitemap.xml");
  expect(await sitemap.text()).toContain("/services/weddings</loc>");
  const unknown = await request.get("/services/unpublished-service");
  expect(unknown.status()).toBe(404);
  await page.goto("/services/unpublished-service");
  await expect(page.getByRole("main")).toHaveCount(1);
  await expect(page.locator('[id="main-content"]')).toHaveCount(1);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.goto("/contact/thank-you");
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
});

test("social crawlers receive metadata in the initial server HTML", async ({ request }) => {
  const response = await request.get("/services/weddings", { headers: { "User-Agent": "Twitterbot/1.0" } });
  const html = await response.text();
  const head = html.slice(0, html.indexOf("</head>"));
  expect(head).toContain('name="twitter:card" content="summary_large_image"');
  expect(head).toContain('property="og:title" content="Weddings valet parking | Red Rock Valet"');
  expect(head).toContain('id="site-structured-data"');
});
