// SPDX-License-Identifier: Apache-2.0
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { open, rect } from "./helpers";

// The docs page holds several gauges per example. The first of a name is the one looked at.
const PAGES = {
  en: {
    url: "/en/docs/components/gauge-chart",
    overview: "ARR run rate",
    animation: "Cluster load",
    change: "Change value",
    replay: "Replay enter",
    linear: "Quota used",
    band: "Zones",
  },
  ar: {
    url: "/ar/docs/components/gauge-chart",
    overview: "معدل الإيراد السنوي",
    animation: "حمل العنقود",
    change: "تغيير القيمة",
    replay: "إعادة الحركة",
    linear: "الحصة المستخدمة",
    band: "المناطق",
  },
} as const;

const meter = (page: Page, name: string) => page.getByRole("meter", { name, exact: true }).first();

const chartOf = (page: Page, name: string) =>
  page.locator("[data-slot=gauge-chart]", { has: page.getByRole("meter", { name, exact: true }) });

/** The notches of a gauge that are lit now. */
const lit = (page: Page, name: string) =>
  meter(page, name).evaluate(
    (element) =>
      element.querySelectorAll("[data-slot=gauge-notch-fill]:not([fill-opacity='0'])").length,
  );

/** The errors the page logs or throws, a hydration mismatch among them. */
function errorsOf(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  return errors;
}

for (const locale of ["en", "ar"] as const) {
  const t = PAGES[locale];

  test.describe(`gauge chart (${locale})`, () => {
    test("the page loads without errors", async ({ page }) => {
      const errors = errorsOf(page);
      await open(page, t.url);
      await meter(page, t.overview).scrollIntoViewIfNeeded();
      await expect.poll(() => lit(page, t.overview)).toBeGreaterThan(0);
      expect(errors).toEqual([]);
    });

    test("it is a named meter with its value, and its drawing is hidden", async ({ page }) => {
      await open(page, t.url);
      const gauge = meter(page, t.overview);
      await expect(gauge).toHaveAttribute("aria-valuemin", "0");
      await expect(gauge).toHaveAttribute("aria-valuemax", "100");
      await expect(gauge).toHaveAttribute("aria-valuenow", "66");
      await expect(gauge).toHaveAttribute("aria-valuetext", /428/);
      await gauge.scrollIntoViewIfNeeded();
      await expect(gauge.locator("svg").first()).toHaveAttribute("aria-hidden", "true");
      await expect(gauge.locator("[tabindex]")).toHaveCount(0);
    });

    test("a new value is announced, and the fill goes on to it", async ({ page }) => {
      await open(page, t.url);
      const gauge = meter(page, t.animation);
      await gauge.scrollIntoViewIfNeeded();
      const live = chartOf(page, t.animation).first().locator("[role=status]");
      await expect(live).toBeEmpty();
      await expect.poll(() => lit(page, t.animation)).toBe(27);
      // The example draws its next value from Math.random.
      await page.evaluate(() => {
        Math.random = () => 0.9;
      });
      await page.getByRole("button", { name: t.change, exact: true }).click();
      await expect(gauge).toHaveAttribute("aria-valuenow", "86");
      await expect(live).toContainText(t.animation);
      await expect.poll(() => lit(page, t.animation)).toBe(62);
    });

    test("replaying mounts it again and the fill sweeps from nothing", async ({ page }) => {
      await open(page, t.url);
      await meter(page, t.animation).scrollIntoViewIfNeeded();
      await expect.poll(() => lit(page, t.animation)).toBe(27);
      await page.getByRole("button", { name: t.replay, exact: true }).click();
      await expect.poll(() => lit(page, t.animation), { intervals: [20] }).toBeLessThan(27);
      await expect.poll(() => lit(page, t.animation)).toBe(27);
    });

    test("the dial starts at the start side: left in English and right in Arabic", async ({
      page,
    }) => {
      await open(page, t.url);
      const gauge = meter(page, t.overview);
      await gauge.scrollIntoViewIfNeeded();
      const first = gauge.locator("[data-slot=gauge-notch-fill]").first();
      await expect(first).not.toHaveAttribute("fill-opacity", "0");
      const middle = await rect(gauge.locator("svg").first());
      const notch = await rect(first);
      expect(notch.y).toBeGreaterThan(middle.y);
      if (locale === "ar") expect(notch.x).toBeGreaterThan(middle.x);
      else expect(notch.x).toBeLessThan(middle.x);
    });

    test("a linear gauge fills from the start side and takes its box", async ({ page }) => {
      await open(page, t.url);
      const gauge = meter(page, t.linear);
      await gauge.scrollIntoViewIfNeeded();
      const first = gauge.locator("[data-slot=gauge-notch-fill]").first();
      await expect(first).not.toHaveAttribute("fill-opacity", "0");
      const track = await rect(gauge.locator("svg").first());
      expect(track.width).toBeGreaterThanOrEqual(200);
      const notch = await rect(first);
      if (locale === "ar") expect(notch.x).toBeGreaterThan(track.x);
      else expect(notch.x).toBeLessThan(track.x);
    });

    test("it has no axe violations, in both themes", async ({ page }) => {
      test.setTimeout(180_000);
      // The entrance fades the drawing in, so the colors are checked in their final state.
      await page.emulateMedia({ reducedMotion: "reduce" });
      for (const theme of ["light", "dark"] as const) {
        await page.addInitScript((value) => localStorage.setItem("ok-theme", value), theme);
        await open(page, t.url);
        const results = await new AxeBuilder({ page }).include("[data-slot=gauge-chart]").analyze();
        expect(results.violations).toEqual([]);
      }
    });
  });
}

test("reduced motion draws the fill at its value at once", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  await open(page, PAGES.en.url);
  await meter(page, PAGES.en.animation).scrollIntoViewIfNeeded();
  await expect.poll(() => lit(page, PAGES.en.animation)).toBe(27);
  await page.getByRole("button", { name: PAGES.en.replay, exact: true }).click();
  // No frame in between: the gauge that comes back is already full.
  expect(await lit(page, PAGES.en.animation)).toBe(27);
  await context.close();
});
