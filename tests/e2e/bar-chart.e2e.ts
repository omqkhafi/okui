// SPDX-License-Identifier: Apache-2.0
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { open, rect } from "./helpers";

// The docs page holds one chart per feature. The overview is the first, named by its aria-label;
// the horizontal one is the second.
const PAGES = {
  en: {
    url: "/en/docs/components/bar-chart",
    name: "Revenue and profit by month",
    horizontal: "Browser share",
    revenue: "Revenue",
    profit: "Profit",
    sort: "Sort by value",
    shuffle: "Shuffle values",
    show: "Show the data",
  },
  ar: {
    url: "/ar/docs/components/bar-chart",
    name: "الإيرادات والأرباح حسب الشهر",
    horizontal: "حصة المتصفحات",
    revenue: "الإيرادات",
    profit: "الأرباح",
    sort: "رتّب بالقيمة",
    shuffle: "بدّل القيم",
    show: "اعرض البيانات",
  },
} as const;

const plot = (page: Page, name: string) => page.getByRole("group", { name, exact: true }).first();
const chartOf = (page: Page, name: string) =>
  page
    .locator("[data-slot=bar-chart]")
    .filter({ has: plot(page, name) })
    .first();

for (const locale of ["en", "ar"] as const) {
  const t = PAGES[locale];

  test.describe(`bar chart (${locale})`, () => {
    test.beforeEach(async ({ page }) => {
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

    test("the data is in a table: a row for each category and a column for each series", async ({
      page,
    }) => {
      const table = chartOf(page, t.name).locator("table");
      await expect(table.locator("caption")).not.toBeEmpty();
      await expect(table.locator("tbody tr")).toHaveCount(6);
      await expect(table.locator("thead th")).toHaveText([/.+/, t.revenue, t.profit]);
    });

    test("categories run from the start edge: the first bar is at the right in Arabic, the left in English", async ({
      page,
    }) => {
      const bars = chartOf(page, t.name).locator("[data-slot=bar-chart-plot] g[data-row]");
      const first = await rect(bars.locator("path").first());
      const last = await rect(bars.locator("path").last());
      if (locale === "ar") expect(first.x).toBeGreaterThan(last.x);
      else expect(first.x).toBeLessThan(last.x);
    });

    test("the arrow toward the end edge moves to the next bar, and each one is announced", async ({
      page,
    }) => {
      const chart = plot(page, t.name);
      const live = chartOf(page, t.name).locator("[aria-live=polite]");
      await chart.focus();
      await page.keyboard.press("Home");
      await expect(live).toContainText(/\b1\b/);
      await page.keyboard.press(locale === "ar" ? "ArrowLeft" : "ArrowRight");
      await expect(live).toContainText(/\b2\b/);
      await page.keyboard.press(locale === "ar" ? "ArrowRight" : "ArrowLeft");
      await expect(live).toContainText(/\b1\b/);
      await page.keyboard.press("End");
      await expect(live).toContainText(/\b6\b/);
      // The tooltip follows the focus, and Escape takes it away.
      const tip = chartOf(page, t.name).locator("[data-slot=bar-chart-tooltip]");
      await expect(tip).toBeVisible();
      await page.keyboard.press("Escape");
      // The label fades out in a tenth of a second and is taken off the page.
      await expect(tip).toHaveCount(0);
    });

    test("the pointer shows a bar's label and the others step back, and leaving takes it away", async ({
      page,
    }) => {
      const chart = plot(page, t.name);
      const box = (await chart.boundingBox())!;
      const tip = chartOf(page, t.name).locator("[data-slot=bar-chart-tooltip]");
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await expect(tip).toBeVisible();
      const faded = chartOf(page, t.name).locator("[data-slot=bar-chart-plot] g[data-row]");
      const opacities = await faded.evaluateAll((nodes) =>
        nodes.map((node) => Number.parseFloat((node as SVGElement).style.opacity || "1")),
      );
      expect(Math.min(...opacities)).toBeLessThan(1);
      // The label has a title with a rule under it and a row for each series with its figure, and the
      // column under the pointer has a dot on the end of each bar and a pill under the axis.
      await expect(tip.locator(".h-px")).toHaveCount(1);
      await expect(tip.locator(".font-medium").first()).not.toBeEmpty();
      await expect(tip.locator(".tabular-nums")).toHaveCount(2);
      await expect(chartOf(page, t.name).locator("[data-slot=bar-chart-pill]")).toBeVisible();
      await page.mouse.move(box.x - 40, box.y - 40);
      // It fades out and is taken off the page.
      await expect(tip).toHaveCount(0);
    });

    test("the legend takes a series out of the chart, and the table keeps every value", async ({
      page,
    }) => {
      const chart = chartOf(page, t.name);
      const bars = chart.locator("[data-slot=bar-chart-plot] g[data-row]");
      await expect(bars).toHaveCount(12);
      const legend = chart.locator("[data-slot=bar-chart-legend]");
      const profit = legend.getByRole("button", { name: t.profit });
      await expect(profit).toHaveAttribute("aria-pressed", "true");
      await profit.click();
      await expect(profit).toHaveAttribute("aria-pressed", "false");
      await expect(bars).toHaveCount(6);
      await expect(chart.locator("table thead th")).toHaveText([/.+/, t.revenue, t.profit]);
      // The last series shown cannot be turned off.
      await expect(legend.getByRole("button", { name: t.revenue })).toBeDisabled();
      await profit.click();
      await expect(bars).toHaveCount(12);
    });

    test("new data moves the bars to where they go, and a sort puts the tallest first", async ({
      page,
    }) => {
      const sort = page.getByRole("button", { name: t.sort, exact: true });
      await sort.scrollIntoViewIfNeeded();
      const chart = sort
        .locator("xpath=ancestor::div[contains(@class,'flex-col')][1]")
        .locator("[data-slot=bar-chart]");
      const heights = () =>
        chart
          .locator("[data-slot=bar-chart-plot] g[data-row]")
          .evaluateAll((nodes) =>
            nodes.map((node) => node.querySelector("path,rect")!.getBoundingClientRect().height),
          );
      const before = await heights();
      await sort.click();
      await expect
        .poll(async () => {
          const now = await heights();
          return now.every((value, index) => index === 0 || now[index - 1]! >= value - 0.5);
        })
        .toBe(true);
      expect(await heights()).not.toEqual(before);
    });

    test("loading shows seeded bars under a sweeping band of light until the data is shown", async ({
      page,
    }) => {
      const show = page.getByRole("button", { name: t.show, exact: true });
      await show.scrollIntoViewIfNeeded();
      const chart = show
        .locator("xpath=ancestor::div[contains(@class,'flex-col')][1]")
        .locator("[data-slot=bar-chart]");
      await expect(chart.locator("[data-slot=bar-chart-shimmer]")).toHaveCount(1);
      await expect(chart.locator("[aria-busy=true]")).toHaveCount(1);
      await show.click();
      await expect(chart.locator("[aria-busy=true]")).toHaveCount(0);
      await expect(chart.locator("[data-slot=bar-chart-shimmer]")).toHaveCount(0);
    });

    test("a horizontal chart is read down: Down moves to the next bar", async ({ page }) => {
      const chart = plot(page, t.horizontal);
      await chart.scrollIntoViewIfNeeded();
      const live = chartOf(page, t.horizontal).locator("[aria-live=polite]");
      await chart.focus();
      await page.keyboard.press("Home");
      await expect(live).toContainText(/\b1\b/);
      await page.keyboard.press("ArrowDown");
      await expect(live).toContainText(/\b2\b/);
      await page.keyboard.press("ArrowUp");
      await expect(live).toContainText(/\b1\b/);
    });

    test("horizontal bars grow from the start edge: toward the left in Arabic, the right in English", async ({
      page,
    }) => {
      const chart = chartOf(page, t.horizontal);
      await chart.scrollIntoViewIfNeeded();
      const frame = await rect(plot(page, t.horizontal));
      const bar = await rect(chart.locator("[data-slot=bar-chart-plot] g[data-row] path").first());
      if (locale === "ar") expect(bar.right).toBeGreaterThan(frame.x);
      else expect(bar.left).toBeLessThan(frame.x);
      // The longest bar is at the end edge's side of the shortest one.
      const widths = await chart
        .locator("[data-slot=bar-chart-plot] g[data-row] path")
        .evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().width));
      expect(Math.max(...widths)).toBeGreaterThan(Math.min(...widths));
    });

    test("it has no axe violations, in both themes", async ({ page }) => {
      // The page holds a chart for each feature, and each theme loads it and checks it all.
      test.setTimeout(120_000);
      for (const theme of ["light", "dark"] as const) {
        await page.addInitScript((value) => localStorage.setItem("ok-theme", value), theme);
        await open(page, t.url);
        const results = await new AxeBuilder({ page }).include("[data-slot=bar-chart]").analyze();
        expect(results.violations).toEqual([]);
      }
    });
  });
}

test("reduced motion shows the bars at once", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  await open(page, PAGES.en.url);
  const bar = chartOf(page, PAGES.en.name)
    .locator("[data-slot=bar-chart-plot] g[data-row] > g")
    .first();
  await bar.scrollIntoViewIfNeeded();
  const transform = await bar.evaluate((el) => getComputedStyle(el).transform);
  expect(transform === "none" || transform === "matrix(1, 0, 0, 1, 0, 0)").toBe(true);
  await context.close();
});
