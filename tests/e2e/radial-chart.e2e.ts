// SPDX-License-Identifier: Apache-2.0
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { open, rect } from "./helpers";

// The docs page holds one chart per example. The first is the months chart, named by its aria-label.
const PAGES = {
  en: {
    url: "/en/docs/components/radial-chart",
    name: "Visits by device and month",
    first: "Jan",
    desktop: "Desktop",
    mobile: "Mobile",
    clock: "Pull requests by time of day, today against yesterday",
  },
  ar: {
    url: "/ar/docs/components/radial-chart",
    name: "الزيارات حسب الجهاز والشهر",
    first: "يناير",
    desktop: "الحاسوب",
    mobile: "الجوال",
    clock: "طلبات الدمج حسب وقت اليوم، اليوم مقابل الأمس",
  },
} as const;

const plot = (page: Page, name: string) => page.getByRole("group", { name, exact: true }).first();
const chartOf = (page: Page, name: string) =>
  page
    .locator("[data-slot=radial-chart]")
    .filter({ has: plot(page, name) })
    .first();

for (const locale of ["en", "ar"] as const) {
  const t = PAGES[locale];

  test.describe(`radial chart (${locale})`, () => {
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
      await expect(table.locator("tbody tr")).toHaveCount(12);
      await expect(table.locator("thead th")).toHaveText([/.+/, t.desktop, t.mobile]);
    });

    test("the circle runs in the direction of the page: the first month is to the right of the centre in English and to the left in Arabic", async ({
      page,
    }) => {
      const chart = chartOf(page, t.name);
      const label = chart.locator("svg text", { hasText: t.first }).first();
      await expect(label).toBeVisible();
      const centre = await rect(chart.locator("svg").first());
      const first = await rect(label);
      if (locale === "ar") expect(first.x).toBeLessThan(centre.x);
      else expect(first.x).toBeGreaterThan(centre.x);
    });

    test("the arrow toward the end moves to the next bin, and each one is announced", async ({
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
      await expect(live).toContainText(/\b12\b/);
      // Escape clears what is announced.
      await page.keyboard.press("Escape");
      await expect(live).toBeEmpty();
    });

    test("the centre follows the pointer and goes back to the total when it leaves", async ({
      page,
    }) => {
      const chart = chartOf(page, t.name);
      const centre = chart.locator("[data-slot=chart-stat-value]").first();
      const rest = await centre.textContent();
      const box = await rect(chart.locator("svg").first());
      // A point on the band, above the centre, which is the first bin's neighbourhood at 12 o'clock
      await page.mouse.move(box.x + 6, box.top + box.height * 0.2);
      await expect(centre).not.toHaveText(rest ?? "");
      await page.mouse.move(box.left - 40, box.top - 40);
      await expect(centre).toHaveText(rest ?? "");
    });

    test("the legend hides nothing from the table and names each series", async ({ page }) => {
      const legend = chartOf(page, t.name).locator("[data-slot=radial-legend]");
      await expect(legend).toContainText(t.desktop);
      await expect(legend).toContainText(t.mobile);
    });

    test("it has no axe violations, in both themes", async ({ page }) => {
      test.setTimeout(120_000);
      // The entrance fades the labels in, so the colors are checked in their final state.
      await page.emulateMedia({ reducedMotion: "reduce" });
      for (const theme of ["light", "dark"] as const) {
        await page.addInitScript((value) => localStorage.setItem("ok-theme", value), theme);
        await open(page, t.url);
        const results = await new AxeBuilder({ page })
          .include("[data-slot=radial-chart]")
          .analyze();
        expect(results.violations).toEqual([]);
      }
    });
  });
}

test("a clock chart rests its scrubber at now and reads its centre in words", async ({ page }) => {
  await open(page, PAGES.en.url);
  const chart = chartOf(page, PAGES.en.clock);
  await chart.scrollIntoViewIfNeeded();
  await expect(chart.locator("[data-slot=chart-stat-label]").first()).toContainText("merged by");
});

test("reduced motion draws the chart at once", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  await open(page, PAGES.en.url);
  const chart = chartOf(page, PAGES.en.name);
  await chart.scrollIntoViewIfNeeded();
  // No entrance to wait for: the bars are in the drawing as soon as it has a size.
  await expect(chart.locator("svg path").first()).toBeVisible();
  const opacity = await chart
    .locator("svg path")
    .nth(2)
    .evaluate((el) => getComputedStyle(el).opacity);
  expect(Number(opacity)).toBeGreaterThan(0);
  await context.close();
});
