import { expect, test } from "@playwright/test";

const viewports = [
  { name: "320px", width: 320, height: 700 },
  { name: "390px", width: 390, height: 844 },
  { name: "desktop", width: 1440, height: 900 },
] as const;

async function expectWideHandoffBanner(page: import("@playwright/test").Page) {
  const photo = page.getByRole("img", { name: "A valet attendant exchanging car keys and a claim ticket beside a sedan." });
  const ticket = page.getByRole("article", { name: /valet claim ticket/i });
  await expect(photo).toBeVisible();

  const photoBox = await photo.boundingBox();
  const ticketBox = await ticket.boundingBox();
  expect(photoBox, "the handoff photo should have rendered dimensions").not.toBeNull();
  expect(ticketBox, "the claim ticket should have rendered dimensions").not.toBeNull();
  expect(photoBox!.width / photoBox!.height).toBeGreaterThanOrEqual(1.95);
  expect(photoBox!.x).toBeGreaterThanOrEqual(ticketBox!.x - 1);
  expect(photoBox!.x + photoBox!.width).toBeLessThanOrEqual(ticketBox!.x + ticketBox!.width + 1);
}

for (const viewport of viewports) {
  test(`keeps the valet handoff photo as a wide banner at ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto("/");

    await expectWideHandoffBanner(page);
  });
}

test("keeps the valet handoff photo as a wide banner at 200% text size", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });

  await expectWideHandoffBanner(page);
});

test("keeps the mobile handoff photo above the sticky actions", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");

  const photo = page.getByRole("img", { name: "A valet attendant exchanging car keys and a claim ticket beside a sedan." });
  const actions = page.getByRole("complementary", { name: "Quick actions" });
  const photoBox = await photo.boundingBox();
  const actionsBox = await actions.boundingBox();

  expect(photoBox, "the handoff photo should have rendered dimensions").not.toBeNull();
  expect(actionsBox, "sticky actions should have rendered dimensions").not.toBeNull();
  expect(photoBox!.y + photoBox!.height).toBeLessThanOrEqual(actionsBox!.y + 1);
});
