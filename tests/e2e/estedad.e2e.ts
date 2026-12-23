// SPDX-License-Identifier: Apache-2.0
import { expect, test } from "@playwright/test";

import { open } from "./helpers";

// Estedad is two families of the same files: the language of the element picks "Estedad AR" for
// Arabic script and "Estedad" for the rest. Where the words sit in a box is held, by their band, in
// geometry.e2e.ts for every control size.

test.describe("Estedad", () => {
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
    for (const [id, first] of [
      ["button-default-0", "Estedad"],
      ["input-1", "Estedad AR"],
      ["toggle-1", "Estedad AR"],
      ["badge-1", "Estedad AR"],
    ] as const) {
      const family = await page.getByTestId(id).evaluate((el) => getComputedStyle(el).fontFamily);
      // Firefox writes the family without its quotes.
      expect(family.split(",")[0]!.replaceAll('"', ""), id).toBe(first);
    }
  });

  test("the Arabic and Latin files are preloaded by the page, once each", async ({ page }) => {
    await open(page, "/lab/text");
    const hrefs = await page
      .locator('link[rel="preload"][as="font"]')
      .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
    expect(hrefs).toEqual(["/fonts/estedad-arabic.woff2", "/fonts/estedad-latin.woff2"]);
  });

  test("tabular figures share one width, no wider than the widest figure", async ({ page }) => {
    await open(page, "/lab/text");
    await page.evaluate(() => document.fonts.ready);
    for (const weight of [400, 600, 700]) {
      const { tabular, proportional } = await page.evaluate((fontWeight) => {
        const span = document.createElement("span");
        span.style.cssText = `position:absolute;font:${fontWeight} 200px Estedad`;
        document.body.append(span);
        const widths = (numeric: string) => {
          span.style.fontVariantNumeric = numeric;
          return [..."0123456789"].map((figure) => {
            span.textContent = figure.repeat(5);
            return span.getBoundingClientRect().width / 5;
          });
        };
        const result = {
          tabular: widths("tabular-nums"),
          proportional: widths("proportional-nums"),
        };
        span.remove();
        return result;
      }, weight);
      const widest = Math.max(...proportional);
      for (const width of tabular) expect(Math.abs(width - widest)).toBeLessThan(widest * 0.02);
    }
  });
});
