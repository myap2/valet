import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const publicRoutes = ["/", "/services", "/how-it-works", "/about", "/request-a-quote", "/contact", "/privacy"];
const localOrigin = "http://localhost:3000";

function futureEventDate() {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + 90);
  return date.toISOString().slice(0, 10);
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

async function reachQuoteParking(page: import("@playwright/test").Page) {
  await page.goto("/request-a-quote");
  await page.getByLabel("Name").fill("Jordan Lee");
  await page.getByLabel("Email").fill("jordan@example.com");
  await page.getByLabel("Phone").fill("555-0100");
  await page.getByLabel("Event or business address").fill("100 Main Street");
  await page.getByLabel("Service type").selectOption({ index: 1 });
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("Event date").fill(futureEventDate());
  await page.getByLabel("Start time").fill("18:00");
  await page.locator("#quote-endTime").fill("22:00");
  await page.getByLabel("Estimated vehicles").fill("20");
  await page.getByLabel("Estimated guests").fill("80");
  await page.getByRole("button", { name: "Continue" }).click();
}

test("all public routes render without serious accessibility violations", async ({ page }) => {
  for (const route of publicRoutes) {
    await page.goto(route);
    await expect(page.getByRole("main")).toBeVisible();
    await expectNoSeriousAxeViolations(page);
  }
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

test("contact validation and unavailable delivery preserve entered message", async ({ page }) => {
  await page.goto("/contact");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByLabel("Name")).toBeFocused();
  await expectNoSeriousAxeViolations(page);
  await page.getByLabel("Name").fill("Jordan Lee");
  await page.getByLabel("Email").fill("jordan@example.com");
  await page.getByLabel("Phone").fill("555-0100");
  await page.locator("#contact-message").fill("Please call about weekly service.");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText(/online contact submission is not connected/i)).toContainText(/not sent or stored/i);
  await expect(page.locator("#contact-message")).toHaveValue("Please call about weekly service.");
});

test("keyboard-only contact journey validates, submits, and retains the unavailable message", async ({ page }) => {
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

  await expect(page.getByText(/online contact submission is not connected/i)).toContainText(/not sent or stored/i);
  await expect(message).toHaveValue("Please call about weekly keyboard service.");
});

test("quote validation and unavailable delivery retain quote details", async ({ page }) => {
  await page.goto("/request-a-quote");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByLabel("Name")).toBeFocused();
  await reachQuoteParking(page);
  await page.getByLabel("Vehicle parking description").fill("North curbside arrival lane");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Submit quote request" }).click();
  await expect(page.getByText(/online quote submission is not connected/i)).toBeVisible();
  await page.getByRole("button", { name: "Edit parking" }).click();
  await expect(page.getByLabel("Vehicle parking description")).toHaveValue("North curbside arrival lane");
});

test("unsaved contact work opens the app-owned discard dialog", async ({ page }) => {
  await page.goto("/contact");
  await page.getByLabel("Name").fill("Jordan Lee");
  await page.getByRole("link", { name: "Request a quote" }).first().click();
  await expect(page.getByRole("dialog", { name: "Discard your message?" })).toBeVisible();
  await expectNoSeriousAxeViolations(page);
  await page.getByRole("button", { name: "Keep editing" }).click();
  await expect(page).toHaveURL(/\/contact$/);
  await page.getByRole("link", { name: "Request a quote" }).first().click();
  await page.getByRole("button", { name: "Discard and leave" }).click();
  await expect(page).toHaveURL(/\/request-a-quote$/);
});

test("quote attachments reject a fourth file before submission", async ({ page }) => {
  await reachQuoteParking(page);
  await page.getByLabel("Parking photos or map").setInputFiles([
    { name: "one.pdf", mimeType: "application/pdf", buffer: Buffer.from("one") },
    { name: "two.pdf", mimeType: "application/pdf", buffer: Buffer.from("two") },
    { name: "three.pdf", mimeType: "application/pdf", buffer: Buffer.from("three") },
    { name: "four.pdf", mimeType: "application/pdf", buffer: Buffer.from("four") },
  ]);
  await expect(page.getByText(/you can attach up to 3 files/i)).toBeVisible();
});

test("404 returns a real not-found response and offers branded recovery", async ({ page }) => {
  const response = await page.goto("/missing-route");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: /not on the route/i })).toBeVisible();
  await expect(page.getByRole("link", { name: "Home" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Request a valet quote" })).toBeVisible();
});

test("robots protects previews and sitemap enumerates public routes", async ({ page }) => {
  await page.goto("/robots.txt");
  await expect(page.locator("body")).toContainText("Disallow: /");
  await page.goto("/sitemap.xml");
  for (const route of publicRoutes) await expect(page.locator("body")).toContainText(route === "/" ? "localhost:3000" : route);
});

test("public metadata uses the current route while preview and status pages remain noindex", async ({ page }) => {
  await page.goto("/contact");
  await expect(page).toHaveTitle("Contact | Valet parking");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${localOrigin}/contact`);
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", `${localOrigin}/contact`);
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
  await tabUntilFocused(page, page.locator("#contact-message"));
  const geometry = await page.evaluate(() => {
    const field = document.querySelector("#contact-message");
    const actions = document.querySelector(".mobile-actions");
    return {
      fieldBottom: field?.getBoundingClientRect().bottom,
      actionsTop: actions?.getBoundingClientRect().top,
      position: actions && getComputedStyle(actions).position,
    };
  });
  expect(geometry.position).toBe("fixed");
  expect(geometry.fieldBottom).toBeLessThanOrEqual(geometry.actionsTop ?? 0);
});
