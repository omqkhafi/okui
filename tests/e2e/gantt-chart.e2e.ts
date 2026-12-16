// SPDX-License-Identifier: Apache-2.0
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { open } from "./helpers";

// The docs page holds one chart for each example; each is found by its accessible name.
const PAGES = {
  en: {
    url: "/en/docs/components/gantt-chart",
    overview: "Subscriptions by customer",
    plan: "Project plan",
    large: "Two thousand tasks",
    selection: "Stages",
    today: /^Today/,
    week: "Week",
    month: "Month",
    disconnect: "Remove dependency",
    selected: "Selected: Design",
    confirm: "A person must confirm this action",
  },
  ar: {
    url: "/ar/docs/components/gantt-chart",
    overview: "اشتراكات العملاء",
    plan: "خطة المشروع",
    large: "ألفا مهمة",
    selection: "المراحل",
    today: /^اليوم/,
    week: "أسبوع",
    month: "شهر",
    disconnect: "إزالة الاعتمادية",
    selected: "المحدد: التصميم",
    confirm: "يجب أن يؤكد شخص هذا الإجراء",
  },
} as const;

// The name sits on the plot, the chart's one tab stop.
const chartOf = (page: Page, name: string) =>
  page
    .locator("[data-slot=gantt-chart]")
    .filter({ has: page.getByRole("group", { name, exact: true }) })
    .first();
const plotOf = (page: Page, name: string) =>
  chartOf(page, name).locator("[data-slot=gantt-chart-plot]");

/** Scrolls a chart into view and waits until its intro has played. */
async function ready(page: Page, name: string) {
  const chart = chartOf(page, name);
  await chart.scrollIntoViewIfNeeded();
  await expect(chart.locator("[data-slot=gantt-chart-bar]").first()).toBeVisible();
  await page.waitForTimeout(2800);
  return chart;
}

for (const locale of ["en", "ar"] as const) {
  const t = PAGES[locale];
  const rtl = locale === "ar";

  test.describe(`gantt chart (${locale})`, () => {
    test.beforeEach(async ({ page }) => {
      await open(page, t.url);
    });

    test("the page renders on the server as in the browser", async ({ page }) => {
      const errors: string[] = [];
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      page.on("pageerror", (error) => errors.push(error.message));
      await open(page, t.url);
      await ready(page, t.overview);
      expect(errors).toEqual([]);
    });

    test("the plot is one tab stop, named, with a hidden drawing and a table", async ({ page }) => {
      const chart = chartOf(page, t.overview);
      const plot = plotOf(page, t.overview);
      await expect(plot).toHaveAttribute("tabindex", "0");
      await expect(plot).toHaveAttribute("aria-roledescription", /.+/);
      const described = await plot.getAttribute("aria-describedby");
      expect(described).toBeTruthy();
      for (const id of described!.split(" ")) {
        await expect(page.locator(`[id="${id}"]`)).not.toBeEmpty();
      }
      // A row for every bar: fifteen customers, twenty-six phases.
      await expect(chart.locator("table caption")).not.toBeEmpty();
      await expect(chart.locator("table tbody tr")).toHaveCount(26);
      await expect(chart.locator("table thead th")).toHaveCount(6);
      // The table is read, never seen.
      const hidden = (await chart.locator("table").locator("..").boundingBox())!;
      expect(hidden.width).toBeLessThanOrEqual(1);
    });

    test("time runs from the start edge, and the names sit there", async ({ page }) => {
      const chart = await ready(page, t.overview);
      const rows = chart.locator("[data-slot=gantt-chart-row]");
      // Kestrel's trial starts on 4 December, Lumen's plan on the 10th: later is further on.
      const lumen = (await rows.nth(5).locator("[data-slot=gantt-chart-bar]").boundingBox())!;
      const kestrel = (await rows
        .nth(10)
        .locator("[data-slot=gantt-chart-bar]")
        .first()
        .boundingBox())!;
      const names = (await chart.locator("[data-slot=gantt-chart-labels]").boundingBox())!;
      const plot = (await plotOf(page, t.overview).boundingBox())!;
      if (rtl) {
        expect(lumen.x + lumen.width).toBeLessThan(kestrel.x + kestrel.width);
        expect(names.x).toBeGreaterThan(plot.x);
      } else {
        expect(lumen.x).toBeGreaterThan(kestrel.x);
        expect(names.x).toBeLessThan(plot.x);
      }
    });

    test("the scale toggle and the Today chip move the view", async ({ page }) => {
      const chart = await ready(page, t.overview);
      const frame = chart.locator("xpath=..");
      // Solstice's active phase, 5 to 20 December.
      const bar = chart
        .locator("[data-slot=gantt-chart-row]")
        .nth(2)
        .locator("[data-slot=gantt-chart-bar]")
        .nth(1);
      const month = (await bar.boundingBox())!.width;
      await frame.getByRole("radio", { name: t.week, exact: true }).click();
      // Half the days on screen: a bar is twice as wide.
      await expect.poll(async () => (await bar.boundingBox())!.width / month).toBeGreaterThan(1.5);
      await frame.getByRole("radio", { name: t.month, exact: true }).click();
      await expect.poll(async () => (await bar.boundingBox())!.width / month).toBeCloseTo(1, 1);

      const chip = chart.locator("[data-slot=gantt-chart-today] button");
      const before = (await chip.boundingBox())!.x;
      await expect(chip).toHaveAccessibleName(t.today);
      await chip.click();
      // The past comes in at the start edge, so today moves away from it.
      await expect
        .poll(async () => ((await chip.boundingBox())!.x - before) * (rtl ? -1 : 1))
        .toBeGreaterThan(40);
    });

    test("dragging the plot moves through time", async ({ page }) => {
      const chart = await ready(page, t.overview);
      const row = chart.locator("[data-slot=gantt-chart-row]").nth(2);
      const bar = row.locator("[data-slot=gantt-chart-bar]").nth(1);
      await row.scrollIntoViewIfNeeded();
      const before = (await bar.boundingBox())!.x;
      const plot = (await plotOf(page, t.overview).boundingBox())!;
      const line = (await row.boundingBox())!;
      const y = line.y + line.height / 2;
      await page.mouse.move(plot.x + plot.width / 2, y);
      await page.mouse.down();
      await page.mouse.move(plot.x + plot.width / 2 + 160, y, { steps: 8 });
      await page.mouse.up();
      // The content follows the hand, in either direction of reading.
      await expect.poll(async () => (await bar.boundingBox())!.x - before).toBeGreaterThan(60);
    });

    test("the pointer shows a crosshair, a date pill and a panel", async ({ page }) => {
      const chart = await ready(page, t.overview);
      const line = chart.locator("[data-slot=gantt-chart-row]").nth(2);
      await line.scrollIntoViewIfNeeded();
      const row = (await line.boundingBox())!;
      const plot = (await plotOf(page, t.overview).boundingBox())!;
      await page.mouse.move(plot.x + plot.width / 2, row.y + row.height / 2);
      const tooltip = chart.locator("[data-slot=gantt-chart-tooltip]");
      await expect(tooltip).toBeVisible();
      // The wrapper has no width of its own: the pill is its child.
      await expect(chart.locator("[data-slot=gantt-chart-date-pill] > *")).toBeVisible();
      const panel = (await tooltip.boundingBox())!;
      const frame = (await chart.boundingBox())!;
      expect(panel.x).toBeGreaterThanOrEqual(frame.x - 1);
      expect(panel.x + panel.width).toBeLessThanOrEqual(frame.x + frame.width + 1);
      await page.mouse.move(frame.x + 4, frame.y - 40);
      await expect(tooltip).toHaveCount(0);
    });

    test("the arrows walk rows and bars, Enter selects and Escape leaves", async ({ page }) => {
      const chart = await ready(page, t.selection);
      const plot = plotOf(page, t.selection);
      const live = chart.locator("[aria-live=polite]");
      const focus = chart.locator("[data-slot=gantt-chart-focus]");
      await plot.focus();
      await page.keyboard.press("Home");
      await expect(focus).toHaveCount(1);
      await expect(live).not.toBeEmpty();
      const first = await live.textContent();
      await page.keyboard.press("ArrowDown");
      await expect(live).not.toHaveText(first!);
      await page.keyboard.press("Enter");
      await expect(chart.locator("xpath=..").getByText(t.selected)).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(focus).toHaveCount(0);
    });

    test("a click selects a bar, and its link can be removed", async ({ page }) => {
      const chart = await ready(page, t.plan);
      const links = chart.locator("[data-slot=gantt-chart-link]");
      const count = await links.count();
      // Wireframes, the second row.
      await chart
        .locator("[data-slot=gantt-chart-row]")
        .nth(1)
        .locator("[data-slot=gantt-chart-bar]")
        .click();
      const remove = chart.getByRole("button", { name: t.disconnect }).first();
      // The agent contract: a destructive control carries the text of `messages.confirmByPerson`, in the
      // language of the page. The spec once expected an empty attribute.
      await expect(remove).toHaveAttribute("data-agent-confirm", t.confirm);
      await remove.click();
      await expect(links).toHaveCount(count - 1);
    });

    test("two thousand rows render only those in view", async ({ page }) => {
      const chart = chartOf(page, t.large);
      await chart.scrollIntoViewIfNeeded();
      const rows = chart.locator("[data-slot=gantt-chart-row]");
      await expect.poll(() => rows.count()).toBeGreaterThan(10);
      expect(await rows.count()).toBeLessThan(40);
      const body = chart.locator("[data-gantt-body]");
      const first = await chart.locator("table tbody tr").first().textContent();
      await body.evaluate((element) => element.scrollTo({ top: 36 * 1000 }));
      await expect
        .poll(() => chart.locator("table tbody tr").first().textContent())
        .not.toBe(first);
      expect(await rows.count()).toBeLessThan(40);
    });

    test("less motion draws the bars at once", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await open(page, t.url);
      const chart = chartOf(page, t.overview);
      await chart.scrollIntoViewIfNeeded();
      const label = chart.locator("[data-slot=gantt-chart-labels] li").first();
      await expect
        .poll(() => label.evaluate((element) => getComputedStyle(element).opacity), {
          timeout: 1000,
        })
        .toBe("1");
    });

    test("it has no axe violations, in both themes", async ({ page }) => {
      // The page holds a chart for each example, and each theme loads it and checks it all.
      test.setTimeout(150_000);
      for (const theme of ["light", "dark"] as const) {
        await page.addInitScript((value) => localStorage.setItem("ok-theme", value), theme);
        await open(page, t.url);
        await ready(page, t.overview);
        const results = await new AxeBuilder({ page }).include("[data-slot=gantt-chart]").analyze();
        const found = results.violations.flatMap((violation) =>
          violation.nodes.map((node) => `${theme} ${violation.id} ${node.html.slice(0, 160)}`),
        );
        expect(found).toEqual([]);
      }
    });
  });
}
