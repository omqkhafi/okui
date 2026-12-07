// SPDX-License-Identifier: Apache-2.0
import { defineConfig, devices } from "@playwright/test";

const port = 3000;

export default defineConfig({
  testDir: "./tests/e2e",
  testMatch: "**/*.e2e.ts",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: `http://localhost:${port}`,
    trace: "off",
    // Only for a machine whose Chromium is not the one this Playwright version installs.
    launchOptions: process.env.OKUI_CHROMIUM
      ? { executablePath: process.env.OKUI_CHROMIUM, args: ["--no-sandbox"] }
      : {},
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  // The production build: it is what is deployed, it hydrates at once, and a page is not compiled
  // on first request, which made the dev server too slow for the clicks the specs make.
  webServer: {
    command: `bun --bun next build && bun --bun next start --port ${port}`,
    url: `http://localhost:${port}/en`,
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
  },
});
