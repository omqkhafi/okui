// SPDX-License-Identifier: Apache-2.0
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { open, rect } from "./helpers";

// The docs page holds one chart for each feature; the overview is the first, named by its aria-label.
const PAGES = {
  en: {
    url: "/en/docs/components/sankey-chart",
    name: "Traffic from sources to pages to outcomes",
    blog: "Blog",
  },
  ar: {
    url: "/ar/docs/components/sankey-chart",
    name: "الزيارات من المصادر إلى الصفحات إلى النتائج",
    blog: "المدونة",
  },
} as const;

const plot = (page: Page, name: string) => page.getByRole("group", { name, exact: true }).first();
const chartOf = (page: Page, name: string) =>
  page
    .locator("[data-slot=sankey-chart]")
    .filter({ has: plot(page, name) })
    .first();

for (const locale of ["en", "ar"] as const) {
  const t = PAGES[locale];

  test.describe(`sankey chart (${locale})`, () => {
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

    test("every flow is in a table of three columns", async ({ page }) => {
      const table = chartOf(page, t.name).locator("table");
      await expect(table.locator("caption")).not.toBeEmpty();
      await expect(table.locator("tbody tr")).toHaveCount(33);
      await expect(table.locator("thead th")).toHaveCount(3);
    });

    test("the flow runs from the start edge: the first column is at the right in Arabic, the left in English", async ({
      page,
    }) => {
      const nodes = chartOf(page, t.name).locator("[data-slot=sankey-node] rect");
      await expect(nodes).toHaveCount(14);
      const xs = await nodes.evaluateAll((list) =>
        list.map((node) => node.getBoundingClientRect().left),
      );
      // The sources are the first six nodes and the outcomes the last three.
      const sources = xs.slice(0, 6);
      const outcomes = xs.slice(11);
      if (locale === "ar") expect(Math.min(...sources)).toBeGreaterThan(Math.max(...outcomes));
      else expect(Math.max(...sources)).toBeLessThan(Math.min(...outcomes));
    });

    test("the pointer lights a node and its flows, shows a tooltip, and leaving takes it away", async ({
      page,
    }) => {
      const chart = chartOf(page, t.name);
      const tip = chart.locator("[data-slot=sankey-chart-tooltip]");
      const node = chart.locator("[data-slot=sankey-node] rect").nth(6);
      await node.hover();
      await expect(tip).toBeVisible();
      await expect(tip).toContainText(t.blog);
      // The nodes that are not joined to it step back.
      await expect
        .poll(async () => {
          const opacities = await chart
            .locator("[data-slot=sankey-node] rect")
            .evaluateAll((list) =>
              list.map((item) => Number.parseFloat(getComputedStyle(item).opacity || "1")),
            );
          return Math.min(...opacities);
        })
        .toBeLessThan(0.9);
      const frame = (await plot(page, t.name).boundingBox())!;
      await page.mouse.move(frame.x - 40, frame.y - 40);
      await expect(tip).toHaveCount(0);
    });

    test("the arrow along the flow follows it, Escape leaves, and each stop is announced", async ({
      page,
    }) => {
      const chart = plot(page, t.name);
      const live = chartOf(page, t.name).locator("[aria-live=polite]");
      const tip = chartOf(page, t.name).locator("[data-slot=sankey-chart-tooltip]");
      const along = locale === "ar" ? "ArrowLeft" : "ArrowRight";
      const against = locale === "ar" ? "ArrowRight" : "ArrowLeft";
      await chart.focus();
      await page.keyboard.press("Home");
      await expect(live).toContainText(/\b1\b/);
      await expect(tip).toBeVisible();
      const first = await live.textContent();
      // A node goes to its biggest flow, and the flow to the node it enters.
      await page.keyboard.press(along);
      await expect(live).not.toHaveText(first!);
      const flow = await live.textContent();
      await page.keyboard.press(along);
      await expect(live).not.toHaveText(flow!);
      await page.keyboard.press(against);
      await expect(live).toHaveText(flow!);
      await page.keyboard.press("End");
      await expect(live).toContainText(/\b14\b/);
      await page.keyboard.press("Escape");
      await expect(tip).toHaveCount(0);
    });

    test("the chart draws on the page's direction: text runs the way of the page", async ({
      page,
    }) => {
      const label = chartOf(page, t.name).locator("[data-slot=sankey-node] text").first();
      const direction = await label.evaluate((el) => getComputedStyle(el).direction);
      expect(direction).toBe(locale === "ar" ? "rtl" : "ltr");
      const frame = await rect(chartOf(page, t.name));
      expect(frame.width).toBeGreaterThan(300);
    });

    test("it has no axe violations, in both themes", async ({ page }) => {
      // The page holds a chart for each feature, and each theme loads it and checks it all.
      test.setTimeout(120_000);
      for (const theme of ["light", "dark"] as const) {
        await page.addInitScript((value) => localStorage.setItem("ok-theme", value), theme);
        await open(page, t.url);
        const results = await new AxeBuilder({ page })
          .include("[data-slot=sankey-chart]")
          .analyze();
        expect(results.violations).toEqual([]);
      }
    });
  });
}

test("reduced motion shows the nodes and flows at once", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  await open(page, PAGES.en.url);
  const chart = chartOf(page, PAGES.en.name);
  await chart.scrollIntoViewIfNeeded();
  const node = chart.locator("[data-slot=sankey-node]").first();
  await expect(node).toBeVisible();
  const opacity = await node.evaluate((el) => getComputedStyle(el).opacity);
  expect(Number.parseFloat(opacity)).toBe(1);
  await context.close();
});
