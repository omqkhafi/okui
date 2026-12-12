// SPDX-License-Identifier: Apache-2.0
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { open, rect } from "./helpers";

// The docs page holds one chart per example. The first is the sessions chart; the second drawn
// with a grid and labels on a half circle is the semicircle.
const PAGES = {
  en: {
    url: "/en/docs/components/ring-chart",
    name: "Sessions by channel",
    semicircle: "Daily activity rings",
    value: "Value",
    maximum: "Maximum",
    progress: "Progress",
    first: "Organic",
  },
  ar: {
    url: "/ar/docs/components/ring-chart",
    name: "الجلسات حسب القناة",
    semicircle: "حلقات النشاط اليومي",
    value: "القيمة",
    maximum: "الحد الأقصى",
    progress: "التقدم",
    first: "عضوي",
  },
} as const;

const chartOf = (page: Page, name: string) =>
  page
    .locator("[data-slot=ring-chart]")
    .and(page.getByRole("group", { name, exact: true }))
    .first();

for (const locale of ["en", "ar"] as const) {
  const t = PAGES[locale];

  test.describe(`ring chart (${locale})`, () => {
    test.beforeEach(async ({ page }) => {
      await open(page, t.url);
      await chartOf(page, t.name).scrollIntoViewIfNeeded();
    });

    test("it is one tab stop, named, with a summary and a hint to read", async ({ page }) => {
      const chart = chartOf(page, t.name);
      await expect(chart).toHaveAttribute("tabindex", "0");
      await expect(chart).toHaveAttribute("aria-roledescription", /.+/);
      const described = await chart.getAttribute("aria-describedby");
      expect(described?.split(" ")).toHaveLength(2);
      for (const id of described!.split(" ")) {
        await expect(page.locator(`[id="${id}"]`)).not.toBeEmpty();
      }
      await expect(chart.locator("svg").first()).toHaveAttribute("aria-hidden", "true");
    });

    test("every ring is a row of the table with its value, maximum and progress", async ({
      page,
    }) => {
      const table = chartOf(page, t.name).locator("table");
      await expect(table.locator("caption")).not.toBeEmpty();
      await expect(table.locator("tbody tr")).toHaveCount(6);
      await expect(table.locator("thead th")).toHaveText([/.+/, t.value, t.maximum, t.progress]);
      await expect(table.locator("tbody tr").first().locator("th")).toHaveText(t.first);
    });

    test("the arrow toward the end moves to the next ring, and each one is announced", async ({
      page,
    }) => {
      const chart = chartOf(page, t.name);
      const live = chart.locator("[aria-live=polite]");
      await chart.focus();
      await page.keyboard.press("Home");
      await expect(live).toContainText(/\b1\b/);
      await page.keyboard.press(locale === "ar" ? "ArrowLeft" : "ArrowRight");
      await expect(live).toContainText(/\b2\b/);
      await page.keyboard.press("End");
      await expect(live).toContainText(/\b6\b/);
      await page.keyboard.press("Escape");
      await expect(live).toBeEmpty();
    });

    test("the centre shows the ring in focus and goes back to the total", async ({ page }) => {
      const chart = chartOf(page, t.name);
      const centre = chart.locator("[data-slot=chart-stat-value]");
      const rest = await centre.textContent();
      await chart.focus();
      await page.keyboard.press("Home");
      await expect(centre).not.toHaveText(rest ?? "");
      await page.keyboard.press("Escape");
      await expect(centre).toHaveText(rest ?? "");
    });

    test("the list beside the chart and the rings share one hover", async ({ page }) => {
      const chart = chartOf(page, t.name);
      const centre = chart.locator("[data-slot=chart-stat-value]");
      const rest = await centre.textContent();
      const item = page.locator("li", { hasText: t.first }).first();
      await item.hover();
      await expect(centre).not.toHaveText(rest ?? "");
    });

    test("a half circle starts at the start edge: its first tick is at the left in English and the right in Arabic", async ({
      page,
    }) => {
      const semicircle = page
        .locator("[data-slot=ring-chart]")
        .and(page.getByRole("group", { name: t.semicircle, exact: true }))
        .nth(1);
      await semicircle.scrollIntoViewIfNeeded();
      const zero = semicircle.locator("svg text", { hasText: /^0[\u200e\s]*[%٪]/ }).first();
      await expect(zero).toBeVisible();
      const centre = await rect(semicircle.locator("svg").first());
      const tick = await rect(zero);
      if (locale === "ar") expect(tick.x).toBeGreaterThan(centre.x);
      else expect(tick.x).toBeLessThan(centre.x);
    });

    test("it has no axe violations, in both themes", async ({ page }) => {
      test.setTimeout(120_000);
      // The entrance fades the labels in, so the colors are checked in their final state.
      await page.emulateMedia({ reducedMotion: "reduce" });
      for (const theme of ["light", "dark"] as const) {
        await page.addInitScript((value) => localStorage.setItem("ok-theme", value), theme);
        await open(page, t.url);
        const results = await new AxeBuilder({ page }).include("[data-slot=ring-chart]").analyze();
        expect(results.violations).toEqual([]);
      }
    });
  });
}

test("reduced motion draws the rings at once", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  await open(page, PAGES.en.url);
  const chart = chartOf(page, PAGES.en.name);
  await chart.scrollIntoViewIfNeeded();
  await expect(chart.locator("svg path").first()).toBeVisible();
  await context.close();
});
