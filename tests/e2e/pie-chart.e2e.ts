// SPDX-License-Identifier: Apache-2.0
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { open, rect } from "./helpers";

// The docs page holds one chart per example. The overview is the first, named by its aria-label.
const PAGES = {
  en: {
    url: "/en/docs/components/pie-chart",
    name: "Sales by Category",
    ticks: "Traffic by source",
    controlled: "Sales by region",
  },
  ar: {
    url: "/ar/docs/components/pie-chart",
    name: "المبيعات حسب الفئة",
    ticks: "الزيارات حسب المصدر",
    controlled: "المبيعات حسب المنطقة",
  },
} as const;

const plot = (page: Page, name: string) =>
  page.locator(`[data-slot=pie-chart-plot][aria-label="${name}"]`).first();
const chartOf = (page: Page, name: string) =>
  page
    .locator("[data-slot=pie-chart]")
    .filter({ has: plot(page, name) })
    .first();

for (const locale of ["en", "ar"] as const) {
  const t = PAGES[locale];

  test.describe(`pie chart (${locale})`, () => {
    test.beforeEach(async ({ page }) => {
      await open(page, t.url);
      await plot(page, t.name).scrollIntoViewIfNeeded();
    });

    test("it is one tab stop, named, with a summary and a hint to read", async ({ page }) => {
      const chart = plot(page, t.name);
      await expect(chart).toHaveAttribute("role", "group");
      await expect(chart).toHaveAttribute("tabindex", "0");
      await expect(chart).toHaveAttribute("aria-roledescription", /.+/);
      const described = await chart.getAttribute("aria-describedby");
      expect(described?.split(" ")).toHaveLength(2);
      for (const id of described!.split(" ")) {
        await expect(page.locator(`[id="${id}"]`)).not.toBeEmpty();
      }
      await expect(chart.locator("svg").first()).toHaveAttribute("aria-hidden", "true");
    });

    test("the data is in a table: a row for each slice with its value and share", async ({
      page,
    }) => {
      const table = plot(page, t.name).locator("table");
      await expect(table.locator("caption")).not.toBeEmpty();
      await expect(table.locator("tbody tr")).toHaveCount(5);
      await expect(table.locator("thead th")).toHaveCount(3);
    });

    test("slices start at the start edge and run in the direction of reading", async ({ page }) => {
      const hits = plot(page, t.name).locator("svg > g > g > path[fill=transparent]");
      await expect(hits).toHaveCount(5);
      const first = await rect(hits.first());
      const second = await rect(hits.nth(1));
      // The sweep starts at 9 o'clock (the left in English, mirrored to the right in Arabic) and runs
      // over the top, so the biggest slice is first and its box leans to the start side.
      const center = await rect(plot(page, t.name));
      if (locale === "ar") expect(first.x).toBeGreaterThan(center.x);
      else expect(first.x).toBeLessThan(center.x);
      // The second slice is at the end side, below the first.
      if (locale === "ar") expect(second.x).toBeLessThan(first.x);
      else expect(second.x).toBeGreaterThan(first.x);
    });

    test("the pointer pops a slice out, fades the others and lights its row in the legend", async ({
      page,
    }) => {
      const chart = chartOf(page, t.name);
      const parent = chart.locator("xpath=..");
      const hits = plot(page, t.name).locator("svg > g > g > path[fill=transparent]");
      const rows = parent.locator("[data-slot=chart-legend-item]");
      await expect(rows).toHaveCount(5);
      await hits.nth(1).hover({ force: true });
      await expect(rows.nth(1)).toHaveAttribute("data-hovered", "");
      const shapes = plot(page, t.name).locator("svg > g > g > path[pointer-events=none]");
      const opacities = () =>
        shapes.evaluateAll((nodes) =>
          nodes.map((node) => Number.parseFloat(getComputedStyle(node).opacity)),
        );
      await expect.poll(async () => Math.min(...(await opacities()))).toBeLessThan(1);
      await page.mouse.move(0, 0);
      await expect(rows.nth(1)).not.toHaveAttribute("data-hovered", "");
    });

    test("pointing at a legend row pops its slice out", async ({ page }) => {
      const parent = chartOf(page, t.name).locator("xpath=..");
      const rows = parent.locator("[data-slot=chart-legend-item]");
      await rows.nth(2).hover();
      const moved = plot(page, t.name).locator("svg > g > g").nth(2).locator("path").nth(1);
      await expect
        .poll(() => moved.evaluate((el) => getComputedStyle(el).transform))
        .not.toBe("none");
    });

    test("the arrow toward the end edge moves to the next slice, and each one is announced", async ({
      page,
    }) => {
      const chart = plot(page, t.name);
      const live = chart.locator("[aria-live=polite]");
      await chart.focus();
      await page.keyboard.press("Home");
      await expect(live).not.toBeEmpty();
      const first = await live.textContent();
      await page.keyboard.press(locale === "ar" ? "ArrowLeft" : "ArrowRight");
      await expect.poll(() => live.textContent()).not.toBe(first);
      const second = await live.textContent();
      await page.keyboard.press(locale === "ar" ? "ArrowRight" : "ArrowLeft");
      await expect.poll(() => live.textContent()).toBe(first);
      await page.keyboard.press("End");
      await expect.poll(() => live.textContent()).not.toBe(second);
      await page.keyboard.press("Escape");
      await expect(live).toBeEmpty();
    });

    test("a ring of ticks sweeps in, and the center reads the share of the hovered slice", async ({
      page,
    }) => {
      const chart = plot(page, t.ticks);
      await chart.scrollIntoViewIfNeeded();
      const ticks = chart.locator("svg line");
      await expect.poll(() => ticks.count()).toBeGreaterThan(80);
      const box = (await chart.boundingBox())!;
      // The first slice is at the top and runs toward the end edge: aim at the middle of its ticks.
      const x = locale === "ar" ? box.x + box.width * 0.2 : box.x + box.width * 0.8;
      await page.mouse.move(x, box.y + box.height * 0.5);
      await expect(chart.locator("[data-slot=chart-roll]")).toContainText(/\d/);
    });

    test("buttons beside the chart drive the active slice", async ({ page }) => {
      const chart = plot(page, t.controlled);
      await chart.scrollIntoViewIfNeeded();
      const buttons = chart
        .locator("xpath=ancestor::div[contains(@class,'flex-col')][1]")
        .locator("button");
      await expect(buttons).toHaveCount(4);
      await buttons.nth(1).click();
      await expect(chart.locator("[data-slot=chart-roll]")).toContainText(/30|٣٠/);
    });

    test("it has no axe violations, in both themes", async ({ page }) => {
      // The page holds a chart for each example, and each theme loads it and checks it all.
      test.setTimeout(120_000);
      for (const theme of ["light", "dark"] as const) {
        await page.addInitScript((value) => localStorage.setItem("ok-theme", value), theme);
        await open(page, t.url);
        const results = await new AxeBuilder({ page }).include("[data-slot=pie-chart]").analyze();
        expect(results.violations).toEqual([]);
      }
    });
  });
}

test("reduced motion draws the slices at once", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  await open(page, PAGES.en.url);
  const slice = plot(page, PAGES.en.name)
    .locator("svg > g > g > path[pointer-events=none]")
    .first();
  await slice.scrollIntoViewIfNeeded();
  await expect(slice).toHaveAttribute("d", /^M/);
  await context.close();
});
