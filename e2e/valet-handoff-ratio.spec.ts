import { expect, test } from "@playwright/test";

const viewports = [
  { name: "320px", width: 320, height: 700 },
  { name: "390px", width: 390, height: 844 },
  { name: "desktop", width: 1440, height: 900 },
] as const;

async function expectThreeByTwoHandoff(page: import("@playwright/test").Page) {
  const photo = page.getByRole("img", { name: "A valet attendant exchanging car keys and a claim ticket beside a sedan." });
  await expect(photo).toBeVisible();

  const box = await photo.boundingBox();
  expect(box, "the handoff photo should have rendered dimensions").not.toBeNull();
  expect(box!.width / box!.height).toBeCloseTo(1.5, 2);
}

for (const viewport of viewports) {
  test(`keeps the valet handoff photo wide at ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto("/");

    await expectThreeByTwoHandoff(page);
  });
}

test("keeps the valet handoff photo wide at 200% text size", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });

  await expectThreeByTwoHandoff(page);
});
