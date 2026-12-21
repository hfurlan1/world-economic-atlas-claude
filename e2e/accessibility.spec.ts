import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { openMap, searchAndSelect } from "./helpers";

/** WCAG 2.1 A/AA rules plus axe best practices; any violation fails the test. */
const audit = (page: Page) =>
  new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"]).analyze();

test.describe("accessibility (axe)", () => {
  test("map with a selected country", async ({ page }) => {
    await openMap(page);
    expect((await audit(page)).violations).toEqual([]);
    await searchAndSelect(page, "Brazil");
    expect((await audit(page)).violations).toEqual([]);
  });

  test("full profile", async ({ page }) => {
    await page.goto("/country/BRA");
    await expect(page.locator("h1:visible")).toBeVisible();
    expect((await audit(page)).violations).toEqual([]);
  });

  test("methodology", async ({ page }) => {
    await page.goto("/about");
    expect((await audit(page)).violations).toEqual([]);
  });

  test("keyboard: skip link first, then search before the map", async ({ page }) => {
    await openMap(page);
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to main content" })).toBeFocused();
    // Navigation links, then the explore panel's search comes before the map canvas.
    for (let i = 0; i < 5; i++) await page.keyboard.press("Tab");
    await expect(page.getByTestId("search-input")).toBeFocused();
  });
});
