import { expect, test } from "@playwright/test";

test.describe("full country profile", () => {
  test("Brazil shows all eight sections, charts and trade lists", async ({ page }) => {
    await page.goto("/country/BRA");
    await expect(page.locator("h1:visible")).toHaveText("Brazil");
    await expect(page.locator("section[data-testid^=profile-]")).toHaveCount(8);
    await expect(page.getByTestId("sector-chart").locator(".recharts-bar-rectangle")).toHaveCount(3);
    await expect(page.getByTestId("export-composition-chart").locator(".recharts-bar-rectangle")).toHaveCount(5);
    await expect(page.getByTestId("trade-lists")).toContainText(/soybeans/i);
    await expect(page.getByTestId("trade-lists")).toContainText("CIA World Factbook");
    await expect(page.getByTestId("historical-planned")).toBeVisible();
    await expect(page).toHaveTitle("Brazil — World Economic Atlas");
  });

  test("structural notes come with their evidence", async ({ page }) => {
    await page.goto("/country/NGA");
    const note = page.locator('[data-note="fuel-export-concentration"]');
    await expect(note).toBeVisible();
    await expect(note).toContainText("World Bank");
    await expect(note).toContainText("threshold");
  });

  test("missing data is stated, never invented", async ({ page }) => {
    await page.goto("/country/ATA");
    await expect(page.getByText("Sector data unavailable")).toBeVisible();
    await expect(page.getByTestId("trade-lists")).toContainText("Not reported by the source");
    await expect(page.locator(".recharts-bar-rectangle")).toHaveCount(0);
  });

  test("a territory links to its sovereign state", async ({ page }) => {
    await page.goto("/country/GRL");
    await page.getByTestId("sovereignty").getByRole("link", { name: "Denmark" }).click();
    await expect(page.locator("h1:visible")).toHaveText("Denmark");
  });

  test("an unknown id shows the not-found page, hidden from search engines", async ({ page }) => {
    // The HTTP status may be 404 or 200 depending on whether streaming had begun (TD-021).
    await page.goto("/country/XYZ");
    await expect(page.getByText("This page could not be found.")).toBeVisible();
    await expect(page.locator('meta[name="robots"][content*="noindex"]').first()).toBeAttached();
  });
});

test("methodology page lists the configuration", async ({ page }) => {
  await page.goto("/about");
  await expect(page.locator("[data-archetype]")).toHaveCount(12);
  await expect(page.locator("[data-indicator-row]")).toHaveCount(27);
  await expect(page.getByTestId("structural-rule-catalog").locator("tbody tr")).toHaveCount(16);
});
