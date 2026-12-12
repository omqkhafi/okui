// SPDX-License-Identifier: Apache-2.0
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { open, rect } from "./helpers";

// The docs page holds one chart per feature. The overview is the first, named by its aria-label;
// the usage example is the second.
const PAGES = {
  en: {
    url: "/en/docs/components/radar-chart",
    name: "Campaign performance by metric",
    usage: "Player comparison",
    metrics: ["Engagement", "Pages/Session", "Session Duration", "Conversion", "Retention"],
    campaigns: ["Google Search", "Display Ads", "Newsletter", "Social"],
  },
  ar: {
    url: "/ar/docs/components/radar-chart",
    name: "أداء الحملات حسب المقياس",
    usage: "مقارنة اللاعبين",
    metrics: ["التفاعل", "الصفحات/الجلسة", "مدة الجلسة", "التحويل", "الاحتفاظ"],
    campaigns: ["بحث جوجل", "إعلانات العرض", "النشرة البريدية", "التواصل الاجتماعي"],
  },
} as const;

const plot = (page: Page, name: string) => page.getByRole("group", { name, exact: true }).first();
const chartOf = (page: Page, name: string) =>
  page
    .locator("[data-slot=radar-chart]")
    .filter({ has: plot(page, name) })
    .first();
// The enter takes about two seconds in all: the grid, the spokes, then the polygons one by one.
const settled = (page: Page, name: string) =>
  expect(chartOf(page, name).locator("[data-slot=radar-area] path").first()).toHaveAttribute(
    "d",
    /Z$/,
  );

for (const locale of ["en", "ar"] as const) {
  const t = PAGES[locale];

  for (const theme of ["dark", "light"] as const) {
    test.describe(`radar chart (${locale}, ${theme})`, () => {
      test.beforeEach(async ({ page }) => {
        await page.addInitScript((value) => localStorage.setItem("ok-theme", value), theme);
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

      test("the data is in a table: a row for each campaign and a column for each metric", async ({
        page,
      }) => {
        const table = chartOf(page, t.name).locator("table");
        await expect(table.locator("caption")).not.toBeEmpty();
        await expect(table.locator("tbody tr")).toHaveCount(4);
        await expect(table.locator("thead th")).toHaveText([/.+/, ...t.metrics]);
        await expect(table.locator("tbody th")).toHaveText([...t.campaigns]);
      });

      test("the first metric is at the top, and the second is at the right in English and the left in Arabic", async ({
        page,
      }) => {
        await settled(page, t.name);
        const chart = chartOf(page, t.name);
        const label = (name: string) => rect(chart.locator("text", { hasText: name }).first());
        const first = await label(t.metrics[0]);
        const second = await label(t.metrics[1]);
        const last = await label(t.metrics[4]);
        // The first metric is straight above the center, above the others.
        const plotBox = await rect(chart.locator("[data-slot=radar-chart-plot]"));
        expect(Math.abs(first.x - plotBox.x)).toBeLessThan(2);
        expect(first.y).toBeLessThan(second.y);
        // The whole circle mirrors: the second metric is on the side the text runs toward.
        if (locale === "ar") {
          expect(second.x).toBeLessThan(plotBox.x);
          expect(last.x).toBeGreaterThan(plotBox.x);
        } else {
          expect(second.x).toBeGreaterThan(plotBox.x);
          expect(last.x).toBeLessThan(plotBox.x);
        }
      });

      test("the arrows move between campaigns, each is announced, and Escape lets go", async ({
        page,
      }) => {
        const chart = plot(page, t.name);
        const live = chartOf(page, t.name).locator("[aria-live=polite]");
        const areas = chartOf(page, t.name).locator("[data-slot=radar-area]");
        await chart.focus();
        await page.keyboard.press("Home");
        await expect(live).toContainText(t.campaigns[0]);
        await expect(live).toContainText(/\b1\b/);
        // The others step back while one is highlighted.
        await expect
          .poll(() =>
            areas.nth(1).evaluate((el) => Number.parseFloat(getComputedStyle(el).opacity)),
          )
          .toBeLessThan(0.6);
        await page.keyboard.press(locale === "ar" ? "ArrowLeft" : "ArrowRight");
        await expect(live).toContainText(t.campaigns[1]);
        await page.keyboard.press(locale === "ar" ? "ArrowRight" : "ArrowLeft");
        await expect(live).toContainText(t.campaigns[0]);
        await page.keyboard.press("End");
        await expect(live).toContainText(t.campaigns[3]);
        await page.keyboard.press("Escape");
        await expect
          .poll(() =>
            areas.nth(1).evaluate((el) => Number.parseFloat(getComputedStyle(el).opacity)),
          )
          .toBeGreaterThan(0.95);
      });

      test("the pointer highlights a campaign, the legend follows it and leaving lets go", async ({
        page,
      }) => {
        await settled(page, t.name);
        const chart = chartOf(page, t.name);
        const areas = chart.locator("[data-slot=radar-area]");
        const fill = areas.nth(2).locator("path").first();
        const before = await fill.getAttribute("fill-opacity");
        // The row of the legend beside the chart brings its polygon forward.
        const row = page.getByRole("button", { name: new RegExp(t.campaigns[2]) }).first();
        await row.hover();
        await expect(fill).toHaveAttribute("fill-opacity", "0.35");
        await expect
          .poll(() =>
            areas.nth(0).evaluate((el) => Number.parseFloat(getComputedStyle(el).opacity)),
          )
          .toBeLessThan(0.6);
        // And the other way: every polygon holds the center, so the one drawn last is under the pointer there.
        // (Scrolled to the middle of the window, clear of the sticky header.)
        await chart
          .locator("[data-slot=radar-chart-plot]")
          .evaluate((el) => el.scrollIntoView({ block: "center" }));
        const center = await rect(chart.locator("[data-slot=radar-chart-plot]"));
        await page.mouse.move(center.x, center.y);
        await expect(areas.nth(3).locator("path").first()).toHaveAttribute("fill-opacity", "0.35");
        await page.mouse.move(2, 2);
        await expect(fill).toHaveAttribute("fill-opacity", before ?? "0.15");
      });

      test("it has no axe violations", async ({ page }) => {
        await settled(page, t.name);
        const results = await new AxeBuilder({ page }).include("[data-slot=radar-chart]").analyze();
        expect(results.violations).toEqual([]);
      });
    });
  }

  test.describe(`radar chart extras (${locale})`, () => {
    test.beforeEach(async ({ page }) => {
      await open(page, PAGES[locale].url);
    });

    test("every chart on the page draws, and none logs an error", async ({ page }) => {
      const errors: string[] = [];
      page.on("console", (message) => {
        if (message.type() === "error" || message.type() === "warning") {
          errors.push(message.text());
        }
      });
      await page.reload();
      await page.locator("html[data-hydrated]").waitFor({ state: "attached" });
      const charts = page.locator("[data-slot=radar-chart]");
      const count = await charts.count();
      expect(count).toBeGreaterThanOrEqual(10);
      for (let index = 0; index < count; index += 1) {
        const chart = charts.nth(index);
        await chart.scrollIntoViewIfNeeded();
        await expect(chart.locator("[data-slot=radar-chart-plot]")).toBeVisible();
        const size = await rect(chart.locator("[data-slot=radar-chart-plot]"));
        expect(size.width).toBeGreaterThan(100);
      }
      expect(errors.filter((text) => !/hydrat/i.test(text) || /radar/i.test(text))).toEqual([]);
    });

    test("with fixed size the chart is the size asked for", async ({ page }) => {
      const box = await rect(
        chartOf(page, PAGES[locale].usage).locator("[data-slot=radar-chart-plot]"),
      );
      expect(box.width).toBe(400);
      expect(box.height).toBe(400);
    });
  });
}

test("reduced motion draws the polygons at once, in place", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  await open(page, PAGES.en.url);
  const chart = chartOf(page, PAGES.en.name);
  await chart.scrollIntoViewIfNeeded();
  // No wait for the enter: the first read is already the final path, and the first spoke is full length.
  await expect(chart.locator("[data-slot=radar-area] path").first()).toHaveAttribute("d", /Z$/, {
    timeout: 500,
  });
  const spoke = chart.locator("line").first();
  await expect(spoke).toHaveAttribute("y2", /-140/, { timeout: 500 });
  await context.close();
});
