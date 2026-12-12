// SPDX-License-Identifier: Apache-2.0
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

import { open } from "./helpers";

// The docs page holds one chart for each feature; the overview is the first with its name.
const PAGES = {
  en: {
    url: "/en/docs/components/heatmap-chart",
    name: "Contributions over the year",
    word: /contribution/,
  },
  ar: {
    url: "/ar/docs/components/heatmap-chart",
    name: "المساهمات خلال السنة",
    word: /مساهم/,
  },
} as const;

const plot = (page: Page, name: string) => page.getByRole("group", { name, exact: true }).first();
const chartOf = (page: Page, name: string) =>
  page
    .locator("[data-slot=heatmap-chart]")
    .filter({ has: plot(page, name) })
    .first();
const cellsOf = (chart: Locator) => chart.locator("[data-slot=heatmap-chart-cell]");
/** The smallest opacity of any cell, as drawn. */
const faintest = (chart: Locator) =>
  cellsOf(chart).evaluateAll((list) =>
    Math.min(...list.map((cell) => Number.parseFloat(getComputedStyle(cell).opacity))),
  );

for (const locale of ["en", "ar"] as const) {
  const t = PAGES[locale];

  test.describe(`heatmap chart (${locale})`, () => {
    test.beforeEach(async ({ page }) => {
      // The overview is a real year, and a calendar that ends today or later hides the days outside
      // its window: a fixed date past its end draws all of it, on whatever day the test runs.
      await page.clock.setFixedTime(new Date(2027, 0, 15));
      await open(page, t.url);
      await plot(page, t.name).scrollIntoViewIfNeeded();
    });

    test("it is one tab stop, named, with a summary and a hint to read", async ({ page }) => {
      const chart = plot(page, t.name);
      await expect(chart).toHaveAttribute("tabindex", "0");
      await expect(chart).toHaveAttribute("aria-roledescription", /.+/);
      const described = await chart.getAttribute("aria-describedby");
      expect(described?.split(" ")).toHaveLength(2);
      for (const id of described!.split(" ")) {
        await expect(page.locator(`[id="${id}"]`)).not.toBeEmpty();
      }
      await expect(chartOf(page, t.name).locator("svg").first()).toHaveAttribute(
        "aria-hidden",
        "true",
      );
    });

    test("every day is a cell and a row of a table", async ({ page }) => {
      const chart = chartOf(page, t.name);
      await expect(cellsOf(chart)).toHaveCount(350);
      const table = chart.locator("table");
      await expect(table.locator("caption")).not.toBeEmpty();
      await expect(table.locator("tbody tr")).toHaveCount(350);
      await expect(table.locator("thead th")).toHaveCount(2);
    });

    test("the weeks sweep in, and every cell ends at full strength", async ({ page }) => {
      await expect.poll(() => faintest(chartOf(page, t.name)), { timeout: 8000 }).toBe(1);
    });

    test("time runs from the start edge: the first week is at the right in Arabic", async ({
      page,
    }) => {
      const chart = chartOf(page, t.name);
      const first = (await chart.locator("[data-column='0']").first().boundingBox())!;
      const later = (await chart.locator("[data-column='20']").first().boundingBox())!;
      if (locale === "ar") expect(first.x).toBeGreaterThan(later.x);
      else expect(first.x).toBeLessThan(later.x);
      // The names of the days sit at the start of the grid.
      const day = (await chart.locator("[data-slot=heatmap-chart-y-label]").first().boundingBox())!;
      if (locale === "ar") expect(day.x).toBeGreaterThan(first.x);
      else expect(day.x).toBeLessThan(first.x);
      await expect(chart.locator("[data-slot=heatmap-chart-x-label]").first()).not.toBeEmpty();
    });

    test("the pointer shows the day and dims the others, and leaving takes it away", async ({
      page,
    }) => {
      const chart = chartOf(page, t.name);
      const tip = chart.locator("[data-slot=heatmap-chart-tooltip]");
      await expect.poll(() => faintest(chart), { timeout: 8000 }).toBe(1);
      await chart.locator("[data-column='10'][data-row='3']").hover();
      await expect(tip).toBeVisible();
      await expect(tip).toContainText(t.word);
      await expect.poll(() => faintest(chart)).toBeCloseTo(0.3, 1);
      const frame = (await plot(page, t.name).boundingBox())!;
      await page.mouse.move(frame.x + 4, frame.y - 60);
      await expect(tip).toHaveCount(0);
      await expect.poll(() => faintest(chart)).toBe(1);
    });

    test("the tooltip stays inside the chart at both ends", async ({ page }) => {
      const chart = chartOf(page, t.name);
      const tip = chart.locator("[data-slot=heatmap-chart-tooltip]");
      for (const column of [1, 48]) {
        await chart.locator(`[data-column='${column}'][data-row='3']`).hover();
        await expect(tip).toBeVisible();
        await expect
          .poll(async () => {
            const box = (await tip.boundingBox())!;
            const frame = (await chart.boundingBox())!;
            return box.x >= frame.x - 1 && box.x + box.width <= frame.x + frame.width + 1;
          })
          .toBe(true);
      }
    });

    test("a level of the legend dims the days of the other levels", async ({ page }) => {
      const chart = chartOf(page, t.name);
      await expect.poll(() => faintest(chart), { timeout: 8000 }).toBe(1);
      const legend = page.locator("[data-slot=heatmap-chart-legend]").first();
      await legend.locator("[data-level='4']").hover();
      await expect.poll(() => faintest(chart)).toBeCloseTo(0.3, 1);
    });

    test("the arrows walk the grid in reading order, Escape leaves, and each day is announced", async ({
      page,
    }) => {
      const chart = plot(page, t.name);
      const live = chartOf(page, t.name).locator("[aria-live=polite]");
      const tip = chartOf(page, t.name).locator("[data-slot=heatmap-chart-tooltip]");
      const ring = chartOf(page, t.name).locator("[data-slot=heatmap-chart-focus]");
      const onward = locale === "ar" ? "ArrowLeft" : "ArrowRight";
      const back = locale === "ar" ? "ArrowRight" : "ArrowLeft";
      await chart.focus();
      await page.keyboard.press("Home");
      await expect(live).toContainText(t.word);
      await expect(tip).toBeVisible();
      await expect(ring).toHaveCount(1);
      const first = await live.textContent();
      const at = (await ring.boundingBox())!;
      await page.keyboard.press(onward);
      await expect(live).not.toHaveText(first!);
      // A week onward is further from the start edge.
      const next = (await ring.boundingBox())!;
      if (locale === "ar") expect(next.x).toBeLessThan(at.x);
      else expect(next.x).toBeGreaterThan(at.x);
      await page.keyboard.press(back);
      await expect(live).toHaveText(first!);
      await page.keyboard.press("ArrowDown");
      await expect(live).not.toHaveText(first!);
      await page.keyboard.press("End");
      await expect(live).not.toHaveText(first!);
      await page.keyboard.press("Escape");
      await expect(tip).toHaveCount(0);
      await expect(ring).toHaveCount(0);
    });

    test("less motion draws the grid at once", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await open(page, t.url);
      const chart = chartOf(page, t.name);
      await expect(cellsOf(chart)).toHaveCount(350);
      await expect.poll(() => faintest(chart), { timeout: 1000 }).toBe(1);
    });

    test("it has no axe violations, in both themes", async ({ page }) => {
      // The page holds a chart for each feature, and each theme loads it and checks it all.
      test.setTimeout(120_000);
      for (const theme of ["light", "dark"] as const) {
        await page.addInitScript((value) => localStorage.setItem("ok-theme", value), theme);
        await open(page, t.url);
        const results = await new AxeBuilder({ page })
          .include("[data-slot=heatmap-chart]")
          .include("[data-slot=heatmap-chart-legend]")
          .analyze();
        expect(results.violations).toEqual([]);
      }
    });
  });
}

// A chart given a list of days and no children: each example is found by the file its code shows.
for (const locale of ["en", "ar"] as const) {
  const t = PAGES[locale];
  const example = (page: Page, file: string) => {
    const name = locale === "ar" ? `${file}.ar.tsx` : `${file}.tsx`;
    return page.locator(".stage").filter({ has: page.locator(`[aria-label$=": ${name}"]`) });
  };
  const show = async (page: Page, file: string) => {
    const stage = example(page, file);
    await stage.scrollIntoViewIfNeeded();
    const chart = stage.locator("[data-slot=heatmap-chart]").first();
    await expect(cellsOf(chart).first()).toBeVisible();
    return chart;
  };

  test.describe(`heatmap chart calendar (${locale})`, () => {
    test.beforeEach(async ({ page }) => {
      await page.clock.setFixedTime(new Date(2027, 0, 15));
      await open(page, t.url);
    });

    test("with no children it draws the days, their names, the label and the key", async ({
      page,
    }) => {
      const chart = await show(page, "calendar");
      await expect(cellsOf(chart)).toHaveCount(365);
      await expect(chart.locator("[data-slot=heatmap-chart-y-label]")).toHaveCount(7);
      await expect(chart.locator("[data-slot=heatmap-chart-quarter]")).toHaveCount(4);
      await expect(chart.locator("[data-slot=heatmap-chart-legend] [data-level]")).toHaveCount(5);
      await chart.locator("[data-date='2026-03-18']").hover();
      await expect(chart.locator("[data-slot=heatmap-chart-tooltip]")).toContainText("2026");
    });

    test("selectable days are buttons with one tab stop, moved between with the arrows", async ({
      page,
    }) => {
      const chart = await show(page, "selectable");
      const days = chart.locator("[data-slot=heatmap-chart-days] > [data-date]");
      await expect(days).toHaveCount(181);
      await expect(chart.locator("[data-slot=heatmap-chart-days] > [tabindex='0']")).toHaveCount(1);
      const day = (date: string) =>
        chart.locator(`[data-slot=heatmap-chart-days] > [data-date='${date}']`);
      await day("2026-03-11").click();
      await expect(day("2026-03-11")).toHaveAttribute("aria-pressed", "true");
      await page.keyboard.press("ArrowDown");
      await expect(day("2026-03-12")).toBeFocused();
      await page.keyboard.press(locale === "ar" ? "ArrowLeft" : "ArrowRight");
      await expect(day("2026-03-19")).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(day("2026-03-19")).toHaveAttribute("aria-pressed", "true");
      await expect(day("2026-03-11")).toHaveAttribute("aria-pressed", "false");
      await page.keyboard.press("Enter");
      await expect(day("2026-03-19")).toHaveAttribute("aria-pressed", "false");
      await page.keyboard.press("End");
      await expect(day("2026-06-30")).toBeFocused();
    });

    test("a fixed cell size scrolls, and the weekday names stay where they are", async ({
      page,
    }) => {
      await page.setViewportSize({ width: 600, height: 900 });
      const chart = await show(page, "scroll");
      const box = chart.locator("[data-slot=heatmap-chart-scroll] > .overflow-x-auto");
      expect(await box.evaluate((node) => node.scrollWidth - node.clientWidth)).toBeGreaterThan(
        100,
      );
      const name = chart.locator("[data-slot=heatmap-chart-y-label]").first();
      const before = (await name.boundingBox())!;
      await box.evaluate((node, rtl) => node.scrollBy({ left: rtl ? -200 : 200 }), locale === "ar");
      await expect
        .poll(() => box.evaluate((node) => Math.abs(node.scrollLeft)))
        .toBeGreaterThan(100);
      expect((await name.boundingBox())!.x).toBeCloseTo(before.x, 0);
    });

    test("values are written in their days, and a function writes the label", async ({ page }) => {
      const values = await show(page, "values");
      await expect(values.locator("[data-slot=heatmap-chart-value]").first()).not.toBeEmpty();
      const custom = await show(page, "tooltip-content");
      await custom.locator("[data-date='2026-03-18']").hover();
      await expect(custom.locator("[data-slot=heatmap-chart-tooltip]")).toBeVisible();
    });

    test("a diverging calendar colors the two sides apart and has no key", async ({ page }) => {
      const chart = await show(page, "diverging");
      const hues = await cellsOf(chart).evaluateAll(
        (cells) => new Set(cells.map((cell) => getComputedStyle(cell).fill)).size,
      );
      expect(hues).toBeGreaterThan(5);
      await expect(chart.locator("[data-slot=heatmap-chart-legend]")).toHaveCount(0);
    });

    test("it hydrates cleanly on a day the server did not build it", async ({ page }) => {
      const problems: string[] = [];
      page.on("pageerror", (error) => problems.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") problems.push(message.text());
      });
      await open(page, t.url);
      await show(page, "calendar");
      expect(problems.filter((text) => /hydrat|#418|did not match/i.test(text))).toEqual([]);
    });
  });
}
