// SPDX-License-Identifier: Apache-2.0
import { existsSync } from "node:fs";
import { join } from "node:path";

import { defineConfig, devices } from "@playwright/test";

const port = 3000;
const devPort = 3100;

// `OKUI_E2E_PREBUILT=on`: the build is already here (in CI, from the `site-build` job), so only start it. When
// it is not here, stop: building without a word would hide that the shared build did not arrive.
const prebuilt = process.env.OKUI_E2E_PREBUILT === "on";
if (prebuilt) {
  const missing = [".next/BUILD_ID", "public/r/registry.json"].filter(
    (file) => !existsSync(join(import.meta.dirname, file)),
  );
  if (missing.length > 0) {
    throw new Error(
      `OKUI_E2E_PREBUILT=on, but there is no site build here (missing ${missing.join(" and ")}). ` +
        "Run `bun run build` first, or unset OKUI_E2E_PREBUILT to let Playwright build the site.",
    );
  }
}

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
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        // Only for a machine whose Chromium is not the one this Playwright version installs.
        launchOptions: process.env.OKUI_CHROMIUM
          ? { executablePath: process.env.OKUI_CHROMIUM, args: ["--no-sandbox"] }
          : {},
      },
    },
    // Firefox runs the component specs only; the site specs stay on Chromium.
    {
      name: "firefox",
      testMatch: [
        "**/button*.e2e.ts",
        "**/input*.e2e.ts",
        "**/choice*.e2e.ts",
        "**/switch*.e2e.ts",
        "**/separator*.e2e.ts",
        "**/badge*.e2e.ts",
        "**/shape*.e2e.ts",
        "**/avatar*.e2e.ts",
        "**/card*.e2e.ts",
        "**/skeleton*.e2e.ts",
        "**/loader*.e2e.ts",
        "**/tooltip*.e2e.ts",
        "**/estedad*.e2e.ts",
        "**/looks*.e2e.ts",
      ],
      use: { ...devices["Desktop Firefox"] },
    },
  ],
  // The production build: it is what is deployed, it hydrates at once, and a page is not compiled
  // on first request, which made the dev server too slow for the clicks the specs make.
  webServer: [
    {
      command: `${prebuilt ? "" : "bun --bun next build && "}bun --bun next start --port ${port}`,
      url: `http://localhost:${port}/en`,
      reuseExistingServer: !process.env.CI,
      timeout: 240_000,
    },
    // Development warnings (a missing aria-label) do not exist in a production build, so the specs that
    // check them run against the dev server. CI groups without such a spec set OKUI_E2E_DEV_SERVER=off.
    ...(process.env.OKUI_E2E_DEV_SERVER === "off"
      ? []
      : [
          {
            command: `bun --bun next dev --port ${devPort}`,
            url: `http://localhost:${devPort}/en`,
            reuseExistingServer: !process.env.CI,
            timeout: 120_000,
          },
        ]),
  ],
});
