// SPDX-License-Identifier: Apache-2.0
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { open, rect } from "./helpers";

// The docs page holds one chart per example. The first is the four-level revenue chart, with a
// breadcrumb; its focus is held by the example.
const PAGES = {
  en: {
    url: "/en/docs/components/sunburst-chart",
    name: "Sunburst chart of Revenue",
    path: "Drill-down path of Sunburst chart of Revenue",
    product: "Product",
    services: "Services",
    consulting: "Consulting",
    showing: "Showing",
    rest: "Click a segment to zoom in",
    zoomed: "Click the center to zoom out",
    root: "Revenue",
  },
  ar: {
    url: "/ar/docs/components/sunburst-chart",
    name: "مخطط شمسي لبيانات الإيرادات",
    path: "مسار التفصيل: مخطط شمسي لبيانات الإيرادات",
    product: "المنتجات",
    services: "الخدمات",
    consulting: "الاستشارات",
    showing: "يُعرض",
    rest: "انقر على قطعة للتكبير",
    zoomed: "انقر على المركز للتصغير",
    root: "الإيرادات",
  },
} as const;

const chartOf = (page: Page, name: string) =>
  page
    .locator("[data-slot=sunburst-chart]")
    .filter({ has: page.getByRole("group", { name, exact: true }) })
    .first();

const segment = (page: Page, name: string, ...path: string[]) =>
  chartOf(page, name).locator(`[data-segment="${path.join(" / ")}"]`);

// The shape of a segment: the group around it carries no paint of its own.
const shape = (page: Page, name: string, ...path: string[]) =>
  segment(page, name, ...path)
    .locator("path")
    .last();

// The labels fade in once every segment has arrived.
const settled = async (page: Page, name: string, label: string) => {
  const text = chartOf(page, name).locator("[data-slot=sunburst-labels] text", { hasText: label });
  await expect(text.first()).toHaveCSS("opacity", "1", { timeout: 15_000 });
};

// A point inside a segment of the outer edge of its shape is hard to guess, so the pointer is sent
// to the middle of its label, which lies on it and takes no pointer events.
const pointOf = async (page: Page, name: string, label: string) =>
  rect(
    chartOf(page, name)
      .locator("[data-slot=sunburst-labels] text")
      .filter({ hasText: new RegExp(`^${label}$`) }),
  );

for (const locale of ["en", "ar"] as const) {
  const t = PAGES[locale];

  test.describe(`sunburst chart (${locale})`, () => {
    test.beforeEach(async ({ page }) => {
      await open(page, t.url);
      await chartOf(page, t.name).scrollIntoViewIfNeeded();
      await settled(page, t.name, t.product);
    });

    test("it is one tab stop, named, with a summary and a hint to read", async ({ page }) => {
      const plot = chartOf(page, t.name).getByRole("group", { name: t.name, exact: true });
      await expect(plot).toHaveAttribute("tabindex", "0");
      await expect(plot).toHaveAttribute("aria-roledescription", /.+/);
      const described = await plot.getAttribute("aria-describedby");
      expect(described?.split(" ")).toHaveLength(2);
      for (const id of described!.split(" ")) {
        await expect(page.locator(`[id="${id}"]`)).not.toBeEmpty();
      }
      await expect(plot.locator("svg").first()).toHaveAttribute("aria-hidden", "true");
    });

    test("every segment is a row of the table", async ({ page }) => {
      const table = chartOf(page, t.name).locator("table");
      await expect(table.locator("caption")).not.toBeEmpty();
      await expect(table.locator("tbody tr")).toHaveCount(28);
    });

    test("the keyboard walks the tree, zooms with Enter and goes back with Escape", async ({
      page,
    }) => {
      const chart = chartOf(page, t.name);
      const plot = chart.getByRole("group", { name: t.name, exact: true });
      const live = chart.locator("[aria-live=polite]");
      const onward = locale === "ar" ? "ArrowLeft" : "ArrowRight";

      await plot.focus();
      await page.keyboard.press("Home");
      await expect(live).toContainText(t.product);
      await page.keyboard.press(onward);
      await expect(live).toContainText(t.services);
      await page.keyboard.press("ArrowDown");
      await expect(live).toContainText(t.consulting);
      await page.keyboard.press("ArrowUp");
      await expect(live).toContainText(t.services);

      await page.keyboard.press("Enter");
      await expect(live).toContainText(t.showing);
      const trail = chart.getByRole("navigation", { name: t.path });
      await expect(trail.locator("[aria-current=page]")).toHaveText(t.services);
      await expect(chart.locator("[data-slot=sunburst-center]")).toBeVisible();

      await page.keyboard.press("Escape");
      await expect(trail.locator("[aria-current=page]")).toHaveText(t.root);
      await page.keyboard.press("Escape");
      await expect(live).toBeEmpty();
    });

    test("a hover keeps its own branch lit, dims the others and names the path", async ({
      page,
    }) => {
      const at = await pointOf(page, t.name, t.services);
      await page.mouse.move(at.x, at.y);
      await expect(chartOf(page, t.name).locator("[data-slot=sunburst-hint]")).toContainText(
        t.services,
      );
      await expect(segment(page, t.name, t.root, t.product).locator("> g")).toHaveCSS(
        "opacity",
        "0.25",
      );
      await expect(segment(page, t.name, t.root, t.services).locator("> g")).toHaveCSS(
        "opacity",
        "1",
      );
      await page.mouse.move(0, 0);
      await expect(chartOf(page, t.name).locator("[data-slot=sunburst-hint]")).toContainText(
        t.rest,
      );
    });

    test("a click zooms in, the hub and the breadcrumb zoom out", async ({ page }) => {
      const chart = chartOf(page, t.name);
      const trail = chart.getByRole("navigation", { name: t.path });

      const at = await pointOf(page, t.name, t.services);
      await page.mouse.click(at.x, at.y);
      await expect(trail.locator("[aria-current=page]")).toHaveText(t.services);
      await expect(shape(page, t.name, t.root, t.product)).toHaveCount(0);

      await chart.locator("[data-slot=sunburst-center]").click();
      await expect(trail.locator("[aria-current=page]")).toHaveText(t.root);

      // A segment under the pointer hides the labels of the other branches.
      await page.mouse.move(0, 0);
      await settled(page, t.name, t.services);
      const again = await pointOf(page, t.name, t.services);
      await page.mouse.click(again.x, again.y);
      await trail.getByRole("button", { name: t.root, exact: true }).click();
      await expect(trail.locator("[aria-current=page]")).toHaveText(t.root);
    });

    test("the rings start at the start edge: an Arabic chart is the mirror image", async ({
      page,
    }) => {
      const svg = await rect(chartOf(page, t.name).locator("svg").last());
      const services = await pointOf(page, t.name, t.services);
      if (locale === "ar") expect(services.x).toBeLessThan(svg.x);
      else expect(services.x).toBeGreaterThan(svg.x);
    });

    test("it has no axe violations, in both themes", async ({ page }) => {
      test.setTimeout(120_000);
      // The entrance fades the labels in, so the colors are checked in their final state.
      await page.emulateMedia({ reducedMotion: "reduce" });
      for (const theme of ["light", "dark"] as const) {
        await page.addInitScript((value) => localStorage.setItem("ok-theme", value), theme);
        await open(page, t.url);
        const results = await new AxeBuilder({ page })
          .include("[data-slot=sunburst-chart]")
          .analyze();
        expect(results.violations).toEqual([]);
      }
    });
  });
}

test("reduced motion draws the rings and the labels at once, and zooms at once", async ({
  browser,
}) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  const t = PAGES.en;
  await open(page, t.url);
  const chart = chartOf(page, t.name);
  await chart.scrollIntoViewIfNeeded();
  await expect(shape(page, t.name, t.root, t.product)).toBeVisible({ timeout: 2000 });
  await expect(chart.locator("[data-slot=sunburst-labels] text").first()).toHaveCSS(
    "opacity",
    "1",
    {
      timeout: 2000,
    },
  );
  const at = await pointOf(page, t.name, t.services);
  await page.mouse.click(at.x, at.y);
  await expect(shape(page, t.name, t.root, t.product)).toHaveCount(0, { timeout: 500 });
  await context.close();
});
