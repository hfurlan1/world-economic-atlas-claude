import { expect, type Page } from "@playwright/test";

/** Opens the map and waits until it has finished its first render (the map controls appear then). */
export async function openMap(page: Page, path = "/") {
  await page.goto(path);
  await expect(page.getByRole("button", { name: "Zoom in" })).toBeVisible({ timeout: 45_000 });
}

/** Selects an entity through the search box, as a user would. */
export async function searchAndSelect(page: Page, query: string) {
  const openExplore = page.getByTestId("open-explore");
  if (await openExplore.isVisible()) await openExplore.click();
  await page.getByTestId("search-input").fill(query);
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("country-panel")).toBeVisible();
}

/** Number in "Showing 27 of 242 entities". */
export async function visibleCount(page: Page): Promise<number> {
  const text = await page.getByTestId("visible-count").innerText();
  return Number(/Showing\s+(\d+)/.exec(text)?.[1]);
}
