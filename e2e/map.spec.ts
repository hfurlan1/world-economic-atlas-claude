import { expect, test } from "@playwright/test";
import { openMap, searchAndSelect, visibleCount } from "./helpers";

test.describe("map explorer", () => {
  test("legend counts cover every entity", async ({ page }) => {
    await openMap(page);
    expect(await visibleCount(page)).toBe(242);
    const counts = await page
      .getByTestId("archetype-legend")
      .locator("[data-option]")
      .evaluateAll((rows) => rows.map((row) => Number(row.lastElementChild?.textContent)));
    expect(counts).toHaveLength(12); // 11 archetypes + unclassified
    expect(counts.reduce((a, b) => a + b, 0)).toBe(242);
  });

  test("filters combine: OR within a group, AND between groups, then reset", async ({ page }) => {
    await openMap(page);
    const rentier = page.locator('[data-testid=archetype-legend] [data-option="resource-rentier"]');
    const legendCount = Number(await rentier.locator(":scope > :last-child").innerText());
    await rentier.click();
    expect(await visibleCount(page)).toBe(legendCount);

    await page.getByTestId("include-secondary").check();
    const withSecondary = await visibleCount(page);
    expect(withSecondary).toBeGreaterThanOrEqual(legendCount);
    await page.getByTestId("include-secondary").uncheck();

    await page.getByTestId("section-political").getByRole("button", { name: /Political system/ }).click();
    await page.locator('[data-testid=filter-regimeTypes] [data-option="closed-autocracy"]').click();
    const combined = await visibleCount(page);
    expect(combined).toBeGreaterThan(0);
    expect(combined).toBeLessThan(legendCount);

    await page.getByTestId("reset-filters").click();
    expect(await visibleCount(page)).toBe(242);
  });

  test("search selects a country; the panel shows sourced values; Escape closes it", async ({ page }) => {
    await openMap(page);
    await searchAndSelect(page, "Brazil");
    const panel = page.getByTestId("country-panel");
    await expect(panel.locator("h2")).toHaveText("Brazil");
    await expect(page).toHaveURL(/\?country=BRA$/);
    await expect(panel.getByTestId("archetype-section")).toContainText("Commodity and Agro-Export Economy");
    // Every available indicator shows its year and source.
    await expect(panel.getByTestId("indicator-list")).toContainText("World Bank");
    await expect(panel.getByTestId("indicator-list")).toContainText("UNDP HDR");
    await page.keyboard.press("Escape");
    await expect(panel).toHaveCount(0);
    await expect(page).toHaveURL(/\/$/);
  });

  test("unclassified entities explain why", async ({ page }) => {
    await openMap(page);
    await searchAndSelect(page, "Antarctica");
    await expect(page.getByTestId("unclassified-reason")).toBeVisible();
  });

  test("a link with ?country= opens that country; the full profile returns to it", async ({ page }) => {
    await openMap(page, "/?country=CHL");
    await expect(page.getByTestId("country-panel").locator("h2")).toHaveText("Chile");
    await page.getByTestId("full-profile-link").click();
    await expect(page).toHaveURL(/\/country\/CHL$/);
    await expect(page.locator("h1:visible")).toHaveText("Chile");
    await page.getByTestId("back-to-map").click();
    await expect(page).toHaveURL(/\/\?country=CHL$/);
    await expect(page.getByTestId("country-panel").locator("h2")).toHaveText("Chile");
  });

  test("no console errors while exploring", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
    page.on("pageerror", (error) => errors.push(error.message));
    await openMap(page);
    await searchAndSelect(page, "Japan");
    await page.getByRole("button", { name: "Zoom out" }).click();
    await page.getByRole("button", { name: "Reset to global view" }).click();
    expect(errors).toEqual([]);
  });
});
