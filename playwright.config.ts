import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end tests: a real browser drives the production build.
 *
 * Run from the project root:
 *   npm run build        (once, after code changes)
 *   npm run test:e2e
 *
 * The first time on a new computer, install the browser:
 *   npx playwright install chromium
 */
const PORT = 3300;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  // The map uses WebGL in a headless browser, which is slow on shared machines.
  timeout: 60_000,
  expect: { timeout: 15_000 },
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "off",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } }, testIgnore: /responsive/ },
    { name: "tablet", use: { ...devices["Desktop Chrome"], viewport: { width: 820, height: 1180 } }, testMatch: /responsive/ },
    { name: "phone", use: { ...devices["Desktop Chrome"], viewport: { width: 390, height: 844 } }, testMatch: /responsive/ },
  ],
  webServer: {
    command: `npm run start -- --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
