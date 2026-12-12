// SPDX-License-Identifier: Apache-2.0
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { open, rect } from "./helpers";

// The pages of the chart utilities: each one draws without an error, and the parts that answer the
// pointer or the keyboard do.
const SLUGS = [
  "x-axis",
  "y-axis",
  "grid",
  "tooltip",
  "legend",
  "brush",
  "reference-area",
  "band",
  "weekends",
  "deadline",
  "trend-line",
  "projection-line",
  "markers",
  "callout",
  "background",
  "patterns",
  "dither",
  "use-chart",
  "custom-indicator",
] as const;

const urlOf = (locale: string, slug: string) =>
  `/${locale}/docs/components/chart-utilities/${slug}`;

/** The first chart of the page that holds a plot of this name. */
const chartOf = (page: Page, name: string) =>
  page
    .locator("[data-slot=chart]")
    .filter({ has: page.getByRole("group", { name, exact: true }) })
    .first();

/** The chart has its size and its series are drawn in. */
async function ready(page: Page, name: string) {
  const chart = chartOf(page, name);
  await chart.scrollIntoViewIfNeeded();
  await expect(chart.locator("[data-layer=series]")).toHaveAttribute("data-revealed", "");
  return chart;
}

for (const locale of ["en", "ar"] as const) {
  test.describe(`chart utility pages (${locale})`, () => {
    for (const slug of SLUGS) {
      test(`${slug} draws with no error and fits the page`, async ({ page }) => {
        const errors: string[] = [];
        page.on("pageerror", (error) => errors.push(error.message));
        page.on("console", (message) => {
          if (message.type() === "error") errors.push(message.text());
        });
        await open(page, urlOf(locale, slug));
        await expect(
          page.locator("main svg").locator("path, rect, circle, line").first(),
        ).toBeAttached();
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          ),
        ).toBeLessThanOrEqual(0);
        expect(errors).toEqual([]);
      });

      test(`${slug} has no axe violations in its charts, in both themes`, async ({ page }) => {
        for (const theme of ["light", "dark"] as const) {
          await page.addInitScript((value) => localStorage.setItem("ok-theme", value), theme);
          await open(page, urlOf(locale, slug));
          const results = await new AxeBuilder({ page }).include("[data-slot=chart]").analyze();
          expect(results.violations).toEqual([]);
        }
      });
    }
  });
}

const TEXT = {
  en: {
    traffic: "Traffic",
    visits: "Visits",
    deployments: "Deployments",
    start: "Start of the range",
    end: "End of the range",
    forward: "ArrowRight",
  },
  ar: {
    traffic: "حركة الزيارات",
    visits: "الزيارات",
    deployments: "عمليات النشر",
    start: "بداية المدى",
    end: "نهاية المدى",
    forward: "ArrowLeft",
  },
} as const;

for (const locale of ["en", "ar"] as const) {
  const t = TEXT[locale];

  test.describe(`chart utility parts (${locale})`, () => {
    test("the crosshair writes the value under the pointer beside the axis", async ({ page }) => {
      await open(page, urlOf(locale, "tooltip"));
      // The examples of the crosshair are the last on the page.
      const chart = page
        .locator("[data-slot=chart]")
        .filter({ has: page.locator("[data-slot=chart-plot]") })
        .last();
      const plot = chart.locator("[data-slot=chart-plot]");
      await plot.scrollIntoViewIfNeeded();
      await expect(chart.locator("[data-layer=series]")).toHaveAttribute("data-revealed", "");
      await plot.hover();
      await expect(page.locator("[data-slot=chart-value-pill]")).toContainText(/\d/);
    });

    test("the brush handles run from the start edge and narrow the chart", async ({ page }) => {
      await open(page, urlOf(locale, "brush"));
      const chart = await ready(page, t.visits);
      await expect(chart.locator("table tbody tr")).toHaveCount(90);
      const start = page.getByRole("slider", { name: t.start, exact: true }).first();
      const end = page.getByRole("slider", { name: t.end, exact: true }).first();
      const [from, to] = [await rect(start), await rect(end)];
      if (locale === "ar") expect(from.x).toBeGreaterThan(to.x);
      else expect(from.x).toBeLessThan(to.x);
      await start.focus();
      await page.keyboard.press("PageUp");
      await expect(start).toHaveAttribute("aria-valuenow", "9");
      await expect(chart.locator("table tbody tr")).toHaveCount(81);
      await page.keyboard.press(t.forward);
      await expect(start).toHaveAttribute("aria-valuenow", "10");
    });

    test("the markers of one day fan out under the pointer", async ({ page }) => {
      await open(page, urlOf(locale, "markers"));
      const chart = await ready(page, t.traffic);
      const count = chart.locator("[data-slot=chart-marker-count]").first();
      await expect(count).toHaveText("2");
      const fan = chart.locator("[data-slot=chart-marker-fan]");
      await expect(fan.first()).toBeHidden();
      await count.locator("..").hover();
      await expect(fan.first()).toBeVisible();
      await expect(fan).toHaveCount(2);
    });

    test("a callout writes its label on the plot and for a screen reader", async ({ page }) => {
      await open(page, urlOf(locale, "callout"));
      const chart = await ready(page, t.deployments);
      const label = chart.locator("[data-slot=chart-callout-label]").first();
      await expect(label).toBeVisible();
      const said = (await label.textContent())!;
      await expect(chart.locator("span.sr-only", { hasText: said })).toHaveCount(1);
      const [text, plot] = [await rect(label), await rect(chart)];
      expect(text.left).toBeGreaterThanOrEqual(plot.left - 1);
      expect(text.right).toBeLessThanOrEqual(plot.right + 1);
    });

    test("a band is listed in the tooltip as low to high", async ({ page }) => {
      await open(page, urlOf(locale, "band"));
      const chart = await ready(page, t.visits);
      await chart.getByRole("group", { name: t.visits, exact: true }).focus();
      await page.keyboard.press("Home");
      await expect(chart.locator("[data-slot=chart-tooltip]")).toContainText(/\d+ – \d+/);
    });
  });
}
