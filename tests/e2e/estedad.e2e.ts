// SPDX-License-Identifier: Apache-2.0
import { expect, test } from "@playwright/test";

import { inkOffset, open } from "./helpers";

// The words of a control sit in the middle of its box, in the font of the site, in Latin and in
// Arabic. The last row has marks above and below the letters, which pull the ink away from the middle.
const ROWS = [
  { index: 0, limit: 1.25 },
  { index: 1, limit: 1.25 },
  { index: 2, limit: 1.25 },
  { index: 3, limit: 1.5 },
] as const;
const CONTROLS = [
  "button-sm",
  "button-default",
  "button-lg",
  "button-outline",
  "input",
  "toggle",
  "badge",
  "badge-lg",
] as const;

test.describe("Estedad", () => {
  test.use({ deviceScaleFactor: 4 });

  test("is the font of the page and of every control, and it loads in both scripts", async ({
    page,
  }) => {
    await open(page, "/lab/text");
    await page.evaluate(() => document.fonts.ready);
    const loaded = await page.evaluate(() =>
      [...document.fonts].filter((f) => f.family.includes("Estedad") && f.status === "loaded"),
    );
    // The Arabic file and the Latin one: each is fetched only when a character of it is drawn.
    expect(loaded.length).toBeGreaterThanOrEqual(2);
    for (const id of ["button-default-0", "input-1", "toggle-1", "badge-1"]) {
      const family = await page.getByTestId(id).evaluate((el) => getComputedStyle(el).fontFamily);
      expect(family.startsWith("Estedad"), id).toBe(true);
    }
  });

  test("the Arabic and Latin files are preloaded by the page, once each", async ({ page }) => {
    await open(page, "/lab/text");
    const hrefs = await page
      .locator('link[rel="preload"][as="font"]')
      .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
    expect(hrefs).toEqual(["/fonts/estedad-arabic.woff2", "/fonts/estedad-latin.woff2"]);
  });

  test("the words sit in the middle of buttons, inputs, toggles and badges", async ({ page }) => {
    await open(page, "/lab/text");
    await page.evaluate(() => document.fonts.ready);
    for (const { index, limit } of ROWS) {
      for (const control of CONTROLS) {
        const id = `${control}-${index}`;
        const offset = await inkOffset(page, page.getByTestId(id));
        expect(Number.isFinite(offset), id).toBe(true);
        expect(Math.abs(offset), id).toBeLessThanOrEqual(limit);
      }
    }
  });
});
