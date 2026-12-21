import { expect, test } from "@playwright/test";
import { openMap, searchAndSelect } from "./helpers";

/** Runs in the "tablet" (820 px) and "phone" (390 px) projects; see playwright.config.ts. */
test("layout adapts to the screen width", async ({ page }, testInfo) => {
  await openMap(page);
  const phone = testInfo.project.name === "phone";

  // Phones start with the explore panel closed; tablets with it open.
  await expect(page.getByTestId("explore-panel")).toHaveCount(phone ? 0 : 1);

  await searchAndSelect(page, "Chile");
  // Selecting a country folds the explore panel on both.
  await expect(page.getByTestId("explore-panel")).toHaveCount(0);

  const panel = page.getByTestId("country-panel");
  const box = await panel.boundingBox();
  const viewport = page.viewportSize()!;
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width);

  if (phone) {
    // Bottom sheet: about half the map, expandable.
    expect(box!.y).toBeGreaterThan(viewport.height / 3);
    await page.getByTestId("sheet-toggle").click();
    await expect.poll(async () => (await panel.boundingBox())!.height).toBeGreaterThan(viewport.height * 0.8);
  }

  // The navigation bar never overflows.
  const overflow = await page.locator("header").first().evaluate((el) => el.scrollWidth > el.clientWidth);
  expect(overflow).toBe(false);
});

test("profile has no horizontal scrolling", async ({ page }) => {
  await page.goto("/country/BRA");
  await expect(page.locator("h1:visible")).toBeVisible();
  const overflow = await page.locator("main").evaluate((el) => el.scrollWidth > el.clientWidth);
  expect(overflow).toBe(false);
});
