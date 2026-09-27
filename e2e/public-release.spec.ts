import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const publicRoutes = ["/", "/services", "/how-it-works", "/about", "/contact", "/privacy"];
const localOrigin = "http://localhost:3100";

async function mockAcceptedContact(page: import("@playwright/test").Page) {
  await page.route("**/api/contact-submissions", (route) => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({ status: "success", reference: "VC-20300612-A1B2C3D4" }),
  }));
}

async function expectNoSeriousAxeViolations(page: import("@playwright/test").Page) {
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical")).toEqual([]);
}

async function tabUntilFocused(
  page: import("@playwright/test").Page,
  target: import("@playwright/test").Locator,
  maxTabs = 40,
) {
  for (let count = 0; count < maxTabs; count += 1) {
    await page.keyboard.press("Tab");
    if (await target.evaluate((element) => document.activeElement === element)) return;
  }
  throw new Error(`Keyboard focus did not reach ${await target.evaluate((element) => element.outerHTML)}`);
}

async function expectNoHorizontalOverflow(page: import("@playwright/test").Page) {
  const dimensions = await page.evaluate(() => ({
    viewport: window.innerWidth,
    document: document.documentElement.scrollWidth,
    offenders: Array.from(document.querySelectorAll("body *"))
      .filter((element) => element.getBoundingClientRect().right > window.innerWidth + 1)
      .slice(0, 5)
      .map((element) => ({ className: element.className, right: Math.ceil(element.getBoundingClientRect().right) })),
  }));
  if (dimensions.document > dimensions.viewport) throw new Error(`Horizontal overflow: ${JSON.stringify(dimensions)}`);
}

test("all public routes render without serious accessibility violations", async ({ page }) => {
  for (const route of publicRoutes) {
    await page.goto(route);
    await expect(page.getByRole("main")).toBeVisible();
    await expectNoSeriousAxeViolations(page);
  }
});

test("mobile menu overlays the page instead of pushing content down", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");

  const heading = page.getByRole("heading", { level: 1 });
  const before = await heading.boundingBox();
  await page.getByRole("button", { name: "Open navigation" }).click();
  const after = await heading.boundingBox();

  expect(before, "the homepage heading should have rendered").not.toBeNull();
  expect(after, "the homepage heading should remain rendered").not.toBeNull();
  expect(after!.y).toBeCloseTo(before!.y, 0);
  await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toBeVisible();
});

test("desktop and mobile navigation preserve access to public routes", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await expect(page.getByRole("navigation", { name: "Desktop navigation" })).toBeVisible();
  await page.getByRole("navigation", { name: "Desktop navigation" }).getByRole("link", { name: "Services" }).click();
  await expect(page).toHaveURL(/\/services$/);

  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("link", { name: "Contact" }).click();
  await expect(page).toHaveURL(/\/contact$/);
  await expect(page.getByRole("complementary", { name: "Quick actions" })).toBeVisible();
});

test("narrow and enlarged-text public pages do not horizontally overflow", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  for (const route of publicRoutes) {
    await page.goto(route);
    await expectNoHorizontalOverflow(page);
  }
  await page.goto("/contact");
  await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
  await expectNoHorizontalOverflow(page);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  expect(await page.locator(".arrival-ticket__route").evaluate((element) =>
    getComputedStyle(element, "::before").animationName,
  )).toBe("none");
});

test("contact validation and an accepted API response confirm the inquiry", async ({ page }) => {
  await mockAcceptedContact(page);
  await page.goto("/contact");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByLabel("Name")).toBeFocused();
  await expectNoSeriousAxeViolations(page);
  await page.getByLabel("Name").fill("Jordan Lee");
  await page.getByLabel("Email").fill("jordan@example.com");
  await page.getByLabel("Phone").fill("555-0100");
  await page.locator("#contact-message").fill("Please call about weekly service.");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page).toHaveURL(/\/contact\/thank-you\?reference=VC-/);
  await expect(page.getByRole("heading", { name: /thank you for contacting us/i })).toBeVisible();
  await expect(page.getByText(/VC-\d{8}-[A-Z0-9]{8}/)).toBeVisible();
});

test("keyboard-only contact journey validates, submits, and confirms message", async ({ page }) => {
  await mockAcceptedContact(page);
  await page.goto("/contact");
  const name = page.locator("#contact-name");
  const email = page.locator("#contact-email");
  const phone = page.locator("#contact-phone");
  const message = page.locator("#contact-message");
  const submit = page.getByRole("button", { name: "Send message" });

  await tabUntilFocused(page, submit);
  await page.keyboard.press("Enter");
  await expect(name).toBeFocused();

  await page.keyboard.type("Jordan Lee");
  await page.keyboard.press("Tab");
  await expect(email).toBeFocused();
  await page.keyboard.type("jordan@example.com");
  await page.keyboard.press("Tab");
  await expect(phone).toBeFocused();
  await page.keyboard.type("555-0100");
  await page.keyboard.press("Tab");
  await expect(message).toBeFocused();
  await page.keyboard.type("Please call about weekly keyboard service.");
  await page.keyboard.press("Tab");
  await expect(submit).toBeFocused();
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL(/\/contact\/thank-you\?reference=VC-/);
  await expect(page.getByRole("heading", { name: /thank you for contacting us/i })).toBeVisible();
});


test("retired quote routes redirect to contact", async ({ page }) => {
  await page.goto("/request-a-quote");
  await expect(page).toHaveURL(/\/contact$/);
  await expect(page.getByRole("heading", { name: /^contact$/i })).toBeVisible();

  await page.goto("/request-a-quote/thank-you");
  await expect(page).toHaveURL(/\/contact$/);
});

test("unsaved contact work opens the app-owned discard dialog", async ({ page }) => {
  await page.goto("/contact");
  await page.getByLabel("Name").fill("Jordan Lee");
  await page.getByRole("navigation", { name: "Desktop navigation" }).getByRole("link", { name: "Services" }).click();
  await expect(page.getByRole("dialog", { name: "Discard your message?" })).toBeVisible();
  await expectNoSeriousAxeViolations(page);
  await page.getByRole("button", { name: "Keep editing" }).click();
  await expect(page).toHaveURL(/\/contact$/);
  await page.getByRole("navigation", { name: "Desktop navigation" }).getByRole("link", { name: "Services" }).click();
  await page.getByRole("button", { name: "Discard and leave" }).click();
  await expect(page).toHaveURL(/\/services$/);
});

test("404 returns a real not-found response and offers branded recovery", async ({ page }) => {
  const response = await page.goto("/missing-route");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: /not on the route/i })).toBeVisible();
  await expect(page.getByRole("link", { name: "Home" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Contact" })).toBeVisible();
});

test("robots protects previews and sitemap enumerates public routes", async ({ page }) => {
  await page.goto("/robots.txt");
  await expect(page.locator("body")).toContainText("Disallow: /");
  await page.goto("/sitemap.xml");
  for (const route of publicRoutes) await expect(page.locator("body")).toContainText(route === "/" ? "localhost:3100" : route);
  await expect(page.locator("body")).not.toContainText("/request-a-quote");
});

test("public metadata uses the current route while preview and status pages remain noindex", async ({ page }) => {
  await page.goto("/contact");
  await expect(page).toHaveTitle("Contact | Red Rock Valet");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${localOrigin}/contact`);
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", `${localOrigin}/contact`);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", `${localOrigin}/opengraph-image.png`);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");

  await page.goto("/contact/thank-you");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
});

test("keyboard paths and mobile sticky actions keep the next action usable", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main-content$/);
  await tabUntilFocused(page, page.getByRole("navigation", { name: "Desktop navigation" }).getByRole("link", { name: "Services" }));
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/services$/);

  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/contact");
  await expect(page.getByRole("complementary", { name: "Quick actions" })).toBeVisible();
  await tabUntilFocused(page, page.locator("#contact-message"));
  await expect(page.locator(".mobile-actions")).toBeHidden();
  const field = await page.locator("#contact-message").boundingBox();
  expect(field).not.toBeNull();
  expect(field!.y + field!.height).toBeLessThanOrEqual(700);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Send message" })).toBeFocused();
  await expect(page.getByRole("button", { name: "Send message" })).toBeInViewport();
  await page.getByRole("heading", { name: /^contact$/i }).click();
  await expect(page.locator(".mobile-actions")).toBeVisible();
});

test("rotating an open mobile menu restores desktop scrolling and does not reopen it", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open navigation" }).click();
  await expect(page.locator("body")).toHaveCSS("overflow", "hidden");
  await page.setViewportSize({ width: 812, height: 375 });
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
  await expect(page.getByRole("navigation", { name: "Desktop navigation" })).toBeVisible();
  await page.setViewportSize({ width: 375, height: 812 });
  await expect(page.getByRole("button", { name: "Open navigation" })).toHaveAttribute("aria-expanded", "false");
});

test("the real request API rejects a message when storage is not configured", async ({ page }) => {
  await page.goto("/contact");
  await page.getByLabel("Name").fill("Jordan Lee");
  await page.getByLabel("Email").fill("jordan@example.com");
  await page.getByLabel("Phone").fill("555-0100");
  await page.locator("#contact-message").fill("Please call about weekly service.");
  const response = page.waitForResponse("**/api/contact-submissions");
  await page.getByRole("button", { name: "Send message" }).click();
  expect((await response).status()).toBe(503);
  await expect(page.getByRole("region", { name: "Contact form" }).getByRole("alert")).toBeVisible();
  await expect(page).toHaveURL(/\/contact$/);
  await expect(page.locator("#contact-message")).toHaveValue("Please call about weekly service.");
});
