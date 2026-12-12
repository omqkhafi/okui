// SPDX-License-Identifier: Apache-2.0
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

import { open } from "./helpers";

// The docs page holds one map for each feature, in this order.
const CHART = {
  overview: 0,
  analytics: 2,
  patterns: 6,
  clickToZoom: 7,
  dotGrid: 8,
  custom: 11,
} as const;
const CHARTS = 13;

const PAGES = {
  en: {
    url: "/en/docs/components/choropleth-chart",
    first: ["United States", "Germany"],
    visitors: "Visitors",
    district: "Highlands",
    sales: "Sales",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
  },
  ar: {
    url: "/ar/docs/components/choropleth-chart",
    first: ["الولايات المتحدة", "ألمانيا"],
    visitors: "الزوار",
    district: "المرتفعات",
    sales: "المبيعات",
    zoomIn: "تكبير",
    zoomOut: "تصغير",
  },
} as const;

const charts = (page: Page) => page.locator("[data-slot=choropleth-chart]");
const plotOf = (chart: Locator) => chart.locator("[data-slot=choropleth-chart-plot]");
const regionsOf = (chart: Locator) => chart.locator("path[data-feature]");
/** The group the camera moves, which holds the group the drag zoom moves. */
const cameraOf = (chart: Locator) =>
  chart.locator("[data-slot=choropleth-chart-plot] svg[focusable=false] > g > g").last();

/** Opens the page and brings one map into view, with its data loaded and its reveal done. */
async function chartAt(page: Page, url: string, index: number) {
  await open(page, url);
  // The world is loaded when the examples are on screen, so every map is there before one is picked.
  await expect(charts(page)).toHaveCount(CHARTS, { timeout: 20_000 });
  const chart = charts(page).nth(index);
  await chart.scrollIntoViewIfNeeded();
  await expect(regionsOf(chart).first()).toBeAttached();
  return chart;
}

for (const locale of ["en", "ar"] as const) {
  const t = PAGES[locale];

  test.describe(`choropleth chart (${locale})`, () => {
    test("it is one tab stop, named, with a summary and a hint to read", async ({ page }) => {
      const chart = await chartAt(page, t.url, CHART.overview);
      const plot = plotOf(chart);
      await expect(plot).toHaveAttribute("tabindex", "0");
      await expect(plot).toHaveAttribute("aria-label", /.+/);
      await expect(plot).toHaveAttribute("aria-roledescription", /.+/);
      const described = await plot.getAttribute("aria-describedby");
      expect(described?.split(" ")).toHaveLength(2);
      for (const id of described!.split(" ")) {
        await expect(page.locator(`[id="${id}"]`)).not.toBeEmpty();
      }
      await expect(plot.locator("svg").first()).toHaveAttribute("aria-hidden", "true");
    });

    test("every country is a row of a table, named in the language of the page", async ({
      page,
    }) => {
      const chart = await chartAt(page, t.url, CHART.analytics);
      const table = chart.locator("table").first();
      await expect(table.locator("caption")).not.toBeEmpty();
      await expect(table.locator("tbody tr")).toHaveCount(177);
      await expect(table.locator("thead th").nth(1)).toHaveText(t.visitors);
      // Highest first, and Western digits in Arabic too.
      await expect(table.locator("tbody tr").nth(0).locator("th")).toHaveText(t.first[0]);
      await expect(table.locator("tbody tr").nth(0).locator("td")).toHaveText("18");
      await expect(table.locator("tbody tr").nth(1).locator("th")).toHaveText(t.first[1]);
      // The box round the table is the hidden one: a table ignores a one pixel box.
      const box = (await chart.locator("[data-slot=choropleth-chart-table]").boundingBox())!;
      expect(box.width).toBeLessThanOrEqual(1);
      expect(box.height).toBeLessThanOrEqual(1);
    });

    test("the pointer names the region, dims the others, and leaving takes it away", async ({
      page,
    }) => {
      const chart = await chartAt(page, t.url, CHART.custom);
      const tip = chart.locator("[data-slot=choropleth-chart-tooltip]");
      // The maps above it may still be settling, so the pointer comes back until it is on the first
      // district.
      await expect(async () => {
        await page.mouse.move(0, 0);
        await regionsOf(chart).first().hover();
        await expect(tip).toContainText(t.district, { timeout: 1000 });
      }).toPass();
      await expect(tip).toBeVisible();
      await expect(tip).toContainText(t.sales);
      await expect(tip).toContainText("42");
      await expect(
        chart.locator("[data-slot=choropleth-chart-features] > g[opacity='0.4']"),
      ).toHaveCount(1);
      // The panel stays inside the chart.
      await expect
        .poll(async () => {
          const box = (await tip.boundingBox())!;
          const frame = (await chart.boundingBox())!;
          return box.x >= frame.x - 1 && box.x + box.width <= frame.x + frame.width + 1;
        })
        .toBe(true);
      const frame = (await chart.boundingBox())!;
      await page.mouse.move(frame.x + 4, frame.y - 40);
      await expect(tip).toHaveCount(0);
    });

    test("the arrows walk the map as drawn, Escape leaves, and each place is announced", async ({
      page,
    }) => {
      const chart = await chartAt(page, t.url, CHART.custom);
      const plot = plotOf(chart);
      const live = chart.locator("[role=status]");
      const outline = chart.locator("[data-slot=choropleth-chart-keyboard-outline]");
      await plot.focus();
      await page.keyboard.press("Home");
      await expect(live).not.toBeEmpty();
      await expect(outline).toHaveCount(1);
      await expect(chart.locator("[data-slot=choropleth-chart-tooltip]")).toBeVisible();
      // West is left in any language: walking left ends at the leftmost district.
      await page.keyboard.press("ArrowLeft");
      await page.keyboard.press("ArrowLeft");
      const west = (await outline.boundingBox())!;
      await page.keyboard.press("ArrowRight");
      await expect.poll(async () => (await outline.boundingBox())!.x).toBeGreaterThan(west.x);
      const before = await live.textContent();
      await page.keyboard.press("ArrowDown");
      await expect(live).not.toHaveText(before!);
      await page.keyboard.press("Escape");
      await expect(outline).toHaveCount(0);
      await expect(chart.locator("[data-slot=choropleth-chart-tooltip]")).toHaveCount(0);
    });

    test("the map is not mirrored: London is left of Tokyo in either language", async ({
      page,
    }) => {
      const chart = await chartAt(page, t.url, CHART.clickToZoom);
      const markers = chart.locator("[data-slot=choropleth-chart-marker]");
      await expect(markers).toHaveCount(5);
      const london = (await markers.nth(0).boundingBox())!;
      const tokyo = (await markers.nth(2).boundingBox())!;
      expect(london.x).toBeLessThan(tokyo.x);
    });

    test("a click flies to a marker, and Escape flies back", async ({ page }) => {
      const chart = await chartAt(page, t.url, CHART.clickToZoom);
      const marker = chart.locator("[data-slot=choropleth-chart-marker] > g").first();
      await marker.click();
      await expect(cameraOf(chart)).toHaveAttribute("transform", /scale\(4\)/);
      await page.keyboard.press("Escape");
      await expect
        .poll(async () => (await cameraOf(chart).getAttribute("transform")) ?? "")
        .toBe("");
    });

    test("Enter zooms to the place the keyboard is on, and says so", async ({ page }) => {
      const chart = await chartAt(page, t.url, CHART.clickToZoom);
      await plotOf(chart).focus();
      await page.keyboard.press("Home");
      await page.keyboard.press("Enter");
      await expect(cameraOf(chart)).toHaveAttribute("transform", /scale\(/);
      await expect(chart.locator("[role=status]")).not.toBeEmpty();
      await page.keyboard.press("Escape");
      await expect
        .poll(async () => (await cameraOf(chart).getAttribute("transform")) ?? "")
        .toBe("");
    });

    test("the buttons and the keys zoom, and the buttons sit at the end corner", async ({
      page,
    }) => {
      const chart = await chartAt(page, t.url, CHART.overview);
      const zoomed = cameraOf(chart).locator("> g").first();
      const zoomIn = chart.getByRole("button", { name: t.zoomIn, exact: true });
      const button = (await zoomIn.boundingBox())!;
      const frame = (await chart.boundingBox())!;
      const middle = frame.x + frame.width / 2;
      if (locale === "ar") expect(button.x).toBeLessThan(middle);
      else expect(button.x).toBeGreaterThan(middle);
      await zoomIn.click();
      await expect(zoomed).toHaveAttribute("transform", /matrix\(1\.2, 0, 0, 1\.2,/);
      await expect(chart.locator("[role=status]")).toContainText("120");
      await chart.getByRole("button", { name: t.zoomOut, exact: true }).click();
      await expect(zoomed).toHaveAttribute("transform", /matrix\(0\.96, 0, 0, 0\.96,/);
      await plotOf(chart).focus();
      await page.keyboard.press("0");
      await expect(zoomed).toHaveAttribute("transform", /matrix\(1, 0, 0, 1, 0, 0\)/);
      await page.keyboard.press("+");
      await expect(zoomed).toHaveAttribute("transform", /matrix\(1\.2,/);
      await expect(chart.locator("[role=status]")).toContainText("120");
      // At the limit the map stays where it is, and the level said is the one on screen.
      for (let step = 0; step < 10; step++) await page.keyboard.press("+");
      await expect(chart.locator("[role=status]")).toContainText("358");
    });

    test("patterns fill each part of the world, and the dot grid draws it in dots", async ({
      page,
    }) => {
      const patterns = await chartAt(page, t.url, CHART.patterns);
      await expect(patterns.locator("pattern")).toHaveCount(5);
      await expect(regionsOf(patterns).first()).toHaveAttribute("fill", /url\(#choropleth-region/);
      const dots = charts(page).nth(CHART.dotGrid);
      await dots.scrollIntoViewIfNeeded();
      await expect(
        dots.locator("[data-slot=choropleth-chart-dot-grid] path[d]").first(),
      ).toBeAttached();
    });

    test("less motion draws the map at once and jumps the camera", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      const chart = await chartAt(page, t.url, CHART.clickToZoom);
      await expect(
        chart.locator("[data-slot=choropleth-chart-features] > g[opacity='0.85']"),
      ).toHaveCount(1, { timeout: 500 });
      await chart.locator("[data-slot=choropleth-chart-marker] > g").first().click();
      await expect(cameraOf(chart)).toHaveAttribute("transform", /scale\(4\)/, { timeout: 500 });
    });

    test("it has no axe violations, in both themes", async ({ page }) => {
      // The page holds thirteen maps of the world, and each theme loads it and checks them all.
      test.setTimeout(240_000);
      for (const theme of ["light", "dark"] as const) {
        await page.addInitScript((value) => localStorage.setItem("ok-theme", value), theme);
        await open(page, t.url);
        await expect(charts(page)).toHaveCount(CHARTS, { timeout: 20_000 });
        const results = await new AxeBuilder({ page })
          .include("[data-slot=choropleth-chart]")
          .analyze();
        expect(results.violations).toEqual([]);
      }
    });

    test("the console stays clean, with no mismatch between server and browser", async ({
      page,
    }) => {
      const problems: string[] = [];
      page.on("console", (message) => {
        if (message.type() === "error" || message.type() === "warning") {
          problems.push(message.text());
        }
      });
      page.on("pageerror", (error) => problems.push(error.message));
      const chart = await chartAt(page, t.url, CHART.custom);
      await regionsOf(chart).first().hover();
      await expect(chart.locator("[data-slot=choropleth-chart-tooltip]")).toBeVisible();
      expect(problems).toEqual([]);
    });
  });
}
