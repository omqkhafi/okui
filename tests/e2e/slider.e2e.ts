// SPDX-License-Identifier: Apache-2.0
import { expect, test, type Page } from "@playwright/test";

import { open, rect } from "./helpers";

const PAGES = {
  en: { url: "/en/docs/components/slider", start: "Start of the range", end: "End of the range" },
  ar: { url: "/ar/docs/components/slider", start: "بداية المدى", end: "نهاية المدى" },
} as const;

// The first strip on the page that is on screen: the plain tint of the Strip section, at 25 to 75.
const strip = (page: Page) => page.locator("[data-variant=strip]:visible").first();
const values = async (page: Page) =>
  (await strip(page)
    .locator("input[type=range]")
    .evaluateAll((all) =>
      all.map((input) => Number((input as HTMLInputElement).value)),
    )) as number[];

for (const locale of ["en", "ar"] as const) {
  const t = PAGES[locale];

  test.describe(`slider strip (${locale})`, () => {
    test.beforeEach(async ({ page }) => {
      await open(page, t.url);
      await strip(page).scrollIntoViewIfNeeded();
    });

    test("it is a group of two named sliders with the track as tall as the strip", async ({
      page,
    }) => {
      const root = strip(page);
      await expect(root).toHaveAttribute("role", "group");
      await expect(root.getByRole("slider", { name: t.start })).toBeVisible();
      await expect(root.getByRole("slider", { name: t.end })).toBeVisible();
      const box = await rect(root.locator("[data-slot=slider-track]"));
      expect(box.height).toBeCloseTo(72, 0);
      expect(box.width).toBeGreaterThan(300);
    });

    test("the keys step a handle, and Home and End go to its bounds", async ({ page }) => {
      const root = strip(page);
      const startHandle = root.getByRole("slider", { name: t.start });
      await startHandle.focus();
      await page.keyboard.press("Home");
      expect((await values(page))[0]).toBe(0);
      await page.keyboard.press("PageUp");
      expect((await values(page))[0]).toBe(10);
      const endHandle = root.getByRole("slider", { name: t.end });
      await endHandle.focus();
      await page.keyboard.press("End");
      expect((await values(page))[1]).toBe(100);
    });

    test("a handle is dragged along the strip toward the end side", async ({ page }) => {
      const [, before] = await values(page);
      const box = await rect(strip(page).locator("[data-slot=slider-thumb]").nth(1));
      const sign = locale === "ar" ? -1 : 1;
      await page.mouse.move(box.x, box.y);
      await page.mouse.down();
      await page.mouse.move(box.x + sign * 40, box.y, { steps: 5 });
      await page.mouse.up();
      expect((await values(page))[1]).toBeGreaterThan(before!);
    });

    test("the selection is dragged to move it, and keeps its width", async ({ page }) => {
      const [low, high] = await values(page);
      const box = await rect(strip(page).locator("[data-slot=slider-strip-surface]"));
      const sign = locale === "ar" ? -1 : 1;
      const at = box.left + box.width / 2;
      await page.mouse.move(at, box.y);
      await page.mouse.down();
      await page.mouse.move(at + sign * 40, box.y, { steps: 5 });
      await page.mouse.up();
      const [nextLow, nextHigh] = await values(page);
      expect(nextLow!).toBeGreaterThan(low!);
      expect(nextHigh! - nextLow!).toBe(high! - low!);
    });

    test("a drag outside the selection picks a new range from the side the strip starts on", async ({
      page,
    }) => {
      const box = await rect(strip(page).locator("[data-slot=slider-strip-surface]"));
      const sign = locale === "ar" ? -1 : 1;
      // 4% and 14% along the strip, from its start edge, outside the selection at 25 to 75.
      const from = sign === 1 ? box.left + box.width * 0.04 : box.right - box.width * 0.04;
      await page.mouse.move(from, box.y);
      await page.mouse.down();
      await page.mouse.move(from + sign * box.width * 0.1, box.y, { steps: 5 });
      await page.mouse.up();
      const [low, high] = await values(page);
      expect(low!).toBeGreaterThanOrEqual(2);
      expect(low!).toBeLessThanOrEqual(6);
      expect(high!).toBeGreaterThanOrEqual(12);
      expect(high!).toBeLessThanOrEqual(16);
    });

    test("a plain press changes nothing", async ({ page }) => {
      const before = await values(page);
      const box = await rect(strip(page).locator("[data-slot=slider-strip-surface]"));
      await page.mouse.click(box.left + box.width * 0.05, box.y);
      expect(await values(page)).toEqual(before);
    });
  });
}
