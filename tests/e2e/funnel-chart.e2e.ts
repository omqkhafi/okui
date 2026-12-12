// SPDX-License-Identifier: Apache-2.0
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { open, rect } from "./helpers";

// The docs page holds one chart for each feature; the overview is the first.
const PAGES = {
  en: {
    url: "/en/docs/components/funnel-chart",
    name: "Sales pipeline from visitors to closed deals",
    stage: "Leads",
  },
  ar: {
    url: "/ar/docs/components/funnel-chart",
    name: "مسار المبيعات من الزوار إلى الصفقات المغلقة",
    stage: "المهتمون",
  },
} as const;

const plot = (page: Page, name: string) => page.getByRole("group", { name, exact: true }).first();
const chartOf = (page: Page, name: string) =>
  page
    .locator("[data-slot=funnel-chart]")
    .filter({ has: plot(page, name) })
    .first();

const opacities = (page: Page, name: string) =>
  chartOf(page, name)
    .locator("[data-slot=funnel-chart-segment]")
    .evaluateAll((list) => list.map((item) => Number.parseFloat(getComputedStyle(item).opacity)));

/** The first ring of the innermost layer of each stage, as drawn once the reveal is done. */
const innerPaths = (page: Page, name: string) =>
  chartOf(page, name).locator("[data-slot=funnel-chart-segment] path:last-of-type");

/** Waits for the reveal: the last stage is drawn at its full size. */
async function revealed(page: Page, name: string) {
  await expect(innerPaths(page, name)).toHaveCount(5);
  await expect
    .poll(async () =>
      chartOf(page, name)
        .locator("[data-slot=funnel-chart-segment] > div")
        .evaluateAll((list) => list.every((item) => getComputedStyle(item).transform === "none")),
    )
    .toBe(true);
}

for (const locale of ["en", "ar"] as const) {
  const t = PAGES[locale];

  test.describe(`funnel chart (${locale})`, () => {
    test.beforeEach(async ({ page }) => {
      await open(page, t.url);
      await plot(page, t.name).scrollIntoViewIfNeeded();
      await revealed(page, t.name);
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
      await expect(chart.locator("[aria-hidden=true]").first()).toBeAttached();
      const table = chartOf(page, t.name).locator("table");
      await expect(table.locator("caption")).not.toBeEmpty();
      await expect(table.locator("tbody tr")).toHaveCount(5);
      await expect(table.locator("thead th")).toHaveCount(3);
    });

    test("it runs from the start edge, wide end first", async ({ page }) => {
      const stages = chartOf(page, t.name).locator("[data-slot=funnel-chart-stage]");
      const xs = await stages.evaluateAll((list) =>
        list.map((item) => item.getBoundingClientRect().left),
      );
      const sorted = xs.toSorted((a, b) => (locale === "ar" ? b - a : a - b));
      expect(xs).toEqual(sorted);
      // The first stage is as tall as the funnel at its start edge and narrows along the flow.
      const first = await innerPaths(page, t.name)
        .first()
        .evaluate((path: SVGPathElement) => {
          const box = path.getBBox();
          const at = (x: number) => {
            const point = path.ownerSVGElement!.createSVGPoint();
            point.x = x;
            point.y = box.y + 1;
            return path.isPointInFill(point);
          };
          return { left: at(box.x + 1), right: at(box.x + box.width - 1) };
        });
      expect(first).toEqual(
        locale === "ar" ? { left: false, right: true } : { left: true, right: false },
      );
    });

    test("the pointer grows one stage and dims the rest, and leaving restores them", async ({
      page,
    }) => {
      const stage = chartOf(page, t.name).locator("[data-slot=funnel-chart-stage]").nth(1);
      await stage.hover();
      await expect(stage).toContainText(t.stage);
      await expect.poll(() => opacities(page, t.name)).toEqual([0.4, 1, 0.4, 0.4, 0.4]);
      // The innermost ring grows by 12% across the funnel.
      await expect
        .poll(() =>
          innerPaths(page, t.name)
            .nth(1)
            .evaluate((path) => new DOMMatrix(getComputedStyle(path).transform).d),
        )
        .toBeCloseTo(1.12, 2);
      const frame = await rect(plot(page, t.name));
      await page.mouse.move(frame.x, frame.top - 60);
      await expect.poll(() => opacities(page, t.name)).toEqual([1, 1, 1, 1, 1]);
    });

    test("the arrow along the flow moves from stage to stage, and each is announced", async ({
      page,
    }) => {
      const chart = plot(page, t.name);
      const live = chart.locator("[aria-live=polite]");
      const along = locale === "ar" ? "ArrowLeft" : "ArrowRight";
      const against = locale === "ar" ? "ArrowRight" : "ArrowLeft";
      await chart.focus();
      await page.keyboard.press("Home");
      await expect(live).toContainText("100");
      await page.keyboard.press(along);
      await expect(live).toContainText(t.stage);
      await expect.poll(() => opacities(page, t.name)).toEqual([0.4, 1, 0.4, 0.4, 0.4]);
      await page.keyboard.press(against);
      await expect(live).not.toContainText(t.stage);
      await page.keyboard.press("End");
      await expect.poll(() => opacities(page, t.name)).toEqual([0.4, 0.4, 0.4, 0.4, 1]);
      await page.keyboard.press("Escape");
      await expect(live).toBeEmpty();
      await expect.poll(() => opacities(page, t.name)).toEqual([1, 1, 1, 1, 1]);
    });

    test("it has no axe violations, in both themes", async ({ page }) => {
      // The page holds a chart for each feature, and each theme loads it and checks it all.
      test.setTimeout(120_000);
      for (const theme of ["light", "dark"] as const) {
        await page.addInitScript((value) => localStorage.setItem("ok-theme", value), theme);
        await open(page, t.url);
        await plot(page, t.name).scrollIntoViewIfNeeded();
        await revealed(page, t.name);
        const results = await new AxeBuilder({ page })
          .include("[data-slot=funnel-chart]")
          .analyze();
        expect(results.violations).toEqual([]);
      }
    });
  });
}

test("a legend and the funnel share the lit stage", async ({ page }) => {
  await open(page, PAGES.en.url);
  const legend = page.locator("[data-slot=chart-legend]").first();
  await legend.scrollIntoViewIfNeeded();
  const chart = legend.locator("xpath=..").locator("[data-slot=funnel-chart]");
  await expect(chart.locator("[data-slot=funnel-chart-segment]")).toHaveCount(5);
  await legend.locator("[data-slot=chart-legend-item]").nth(2).hover();
  await expect
    .poll(() =>
      chart
        .locator("[data-slot=funnel-chart-segment]")
        .evaluateAll((list) => list.map((item) => getComputedStyle(item).opacity)),
    )
    .toEqual(["0.4", "0.4", "1", "0.4", "0.4"]);
});

test("the page draws every example with no console error", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  for (const t of [PAGES.en, PAGES.ar]) {
    await open(page, t.url);
    const charts = page.locator("[data-slot=funnel-chart]");
    await expect(charts).toHaveCount(19);
    for (let i = 0; i < 19; i++) {
      await charts.nth(i).scrollIntoViewIfNeeded();
      await expect(
        charts.nth(i).locator("[data-slot=funnel-chart-segment]").first(),
      ).toBeAttached();
      const box = (await charts.nth(i).locator("[data-slot=funnel-chart-plot]").boundingBox())!;
      expect(box.width).toBeGreaterThan(200);
      expect(box.height).toBeGreaterThan(100);
    }
    // Nothing makes the page scroll sideways.
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
    ).toBeLessThanOrEqual(0);
  }
  expect(errors).toEqual([]);
});

test("reduced motion shows the stages and labels at once", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  await open(page, PAGES.en.url);
  const chart = chartOf(page, PAGES.en.name);
  await chart.scrollIntoViewIfNeeded();
  const segment = chart.locator("[data-slot=funnel-chart-segment] > div").first();
  await expect(segment).toBeAttached();
  expect(await segment.evaluate((el) => getComputedStyle(el).transform)).toBe("none");
  const label = chart.locator("[data-slot=funnel-chart-stage] > div").first();
  expect(await label.evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
  await context.close();
});
