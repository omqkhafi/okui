// SPDX-License-Identifier: Apache-2.0
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { open, rect } from "./helpers";

// The docs page holds one chart per feature. The overview is the first, named by its aria-label.
const PAGES = {
  en: {
    url: "/en/docs/components/area-chart",
    name: "Traffic by source",
    first: "Organic",
    second: "Paid",
    third: "Referral",
  },
  ar: {
    url: "/ar/docs/components/area-chart",
    name: "الزيارات حسب المصدر",
    first: "عضوية",
    second: "مدفوعة",
    third: "إحالة",
  },
} as const;

const plot = (page: Page, name: string) => page.getByRole("group", { name, exact: true }).first();

for (const locale of ["en", "ar"] as const) {
  const t = PAGES[locale];

  test.describe(`area chart (${locale})`, () => {
    test.beforeEach(async ({ page }) => {
      await open(page, t.url);
      await plot(page, t.name).scrollIntoViewIfNeeded();
    });

    test("it is one tab stop, named, with a summary, and the drawing is hidden", async ({
      page,
    }) => {
      const chart = plot(page, t.name);
      await expect(chart).toHaveAttribute("tabindex", "0");
      const described = await chart.getAttribute("aria-describedby");
      expect(described?.split(" ")).toHaveLength(2);
      for (const id of described!.split(" ")) {
        await expect(page.locator(`[id="${id}"]`)).not.toBeEmpty();
      }
      const svg = page.locator("[data-slot=chart]").first().locator("svg").first();
      await expect(svg).toHaveAttribute("aria-hidden", "true");
    });

    test("the data is in a table, a column for each series", async ({ page }) => {
      const table = page.locator("[data-slot=chart]").first().locator("table");
      await expect(table.locator("caption")).not.toBeEmpty();
      await expect(table.locator("tbody tr")).toHaveCount(60);
      await expect(table.locator("thead th")).toHaveText([t.first, t.second, t.third]);
    });

    test("time runs from the start edge, and the arrow toward the end edge moves forward", async ({
      page,
    }) => {
      const chart = plot(page, t.name);
      const live = page.locator("[data-slot=chart]").first().locator("[aria-live=polite]");
      await expect(page.locator("[data-layer=series]").first()).toHaveAttribute(
        "data-revealed",
        "",
      );
      await chart.focus();
      await page.keyboard.press("Home");
      const first = await rect(page.locator("[data-slot=chart-crosshair] line").first());
      await expect(live).toContainText(/\b1\b/);
      await page.keyboard.press(locale === "ar" ? "ArrowLeft" : "ArrowRight");
      await expect(live).toContainText(/\b2\b/);
      await page.keyboard.press("End");
      const last = await rect(page.locator("[data-slot=chart-crosshair] line").first());
      await expect(live).toContainText(/\b60\b/);
      if (locale === "ar") expect(first.x).toBeGreaterThan(last.x);
      else expect(first.x).toBeLessThan(last.x);
      await page.keyboard.press("Escape");
      await expect(page.locator("[data-slot=chart-tooltip]")).toHaveCount(0);
    });

    test("the tooltip card wraps long text onto the next line and stays inside the chart", async ({
      page,
    }) => {
      const chart = plot(page, t.name);
      await expect(page.locator("[data-layer=series]").first()).toHaveAttribute(
        "data-revealed",
        "",
      );
      await chart.focus();
      await page.keyboard.press("End");
      const card = page.locator("[data-slot=chart-tooltip] > span").first();
      await expect(card).toBeVisible();
      // A long series name, and a long note with a word no space can break.
      await card.evaluate((node) => {
        const label = node.querySelector('[class*="--chart-tooltip-muted"]') as HTMLElement;
        label.textContent = "A long series name that has to wrap onto a second and a third line";
        const note = document.createElement("span");
        note.className = "min-w-0 text-pretty [overflow-wrap:anywhere] text-muted-foreground";
        note.dataset.probe = "";
        note.textContent = `${"Spring campaign, three channels. ".repeat(4)}${"x".repeat(60)}`;
        node.appendChild(note);
      });
      const probe = card.locator("[data-probe]");
      const style = await probe.evaluate((node) => {
        const css = getComputedStyle(node);
        return { wrap: css.overflowWrap, space: css.whiteSpace };
      });
      expect(style.wrap).toBe("anywhere");
      expect(style.space).not.toMatch(/nowrap|pre/);
      await expect
        .poll(async () => (await rect(probe)).right <= (await rect(card)).right + 0.5)
        .toBe(true);
      const box = await rect(card);
      const area = await rect(page.locator("[data-slot=chart]").first());
      expect(box.width).toBeLessThanOrEqual(384.5);
      expect(box.left).toBeGreaterThanOrEqual(area.left - 0.5);
      expect(box.right).toBeLessThanOrEqual(area.right + 0.5);
      // The value of a row keeps its place at the end and does not shrink onto a second line.
      const roll = card.locator("[data-slot=chart-roll]").first();
      expect((await rect(roll)).height).toBeLessThan(24);
    });

    test("the arrow of a note stays on the line of the last word of its title", async ({
      page,
    }) => {
      const chart = plot(page, t.name);
      await expect(page.locator("[data-layer=series]").first()).toHaveAttribute(
        "data-revealed",
        "",
      );
      await chart.focus();
      await page.keyboard.press("Home");
      const end = page.locator("[data-slot=chart-tooltip] [data-slot=chart-note-title-end]");
      for (let step = 0; step < 60 && (await end.count()) === 0; step += 1) {
        await page.keyboard.press(locale === "ar" ? "ArrowLeft" : "ArrowRight");
      }
      await expect(end).toHaveCount(1);
      // A long title and a long description: the title wraps before its last word, the arrow goes with it.
      await end.evaluate((node) => {
        const title = node.parentElement as HTMLElement;
        title.insertBefore(
          document.createTextNode("A campaign title long enough to wrap onto a second line, "),
          node,
        );
        const description = title.nextElementSibling as HTMLElement | null;
        if (description)
          description.textContent = `${"Spring campaign, three channels. ".repeat(6)}`;
      });
      // The tooltip is still moving to its new size, so every rect is read in the same frame.
      const { word, mark, card } = await end.evaluate((node) => ({
        word: node.getBoundingClientRect().toJSON() as DOMRect,
        mark: node.querySelector("svg")!.getBoundingClientRect().toJSON() as DOMRect,
        card: node
          .closest("[data-slot=chart-tooltip]")!
          .querySelector(":scope > span")!
          .getBoundingClientRect()
          .toJSON() as DOMRect,
      }));
      expect(mark.top).toBeGreaterThanOrEqual(word.top - 1);
      expect(mark.bottom).toBeLessThanOrEqual(word.bottom + 1);
      expect(word.height).toBeLessThan(24);
      expect(card.right).toBeGreaterThanOrEqual(word.right - 0.5);
    });

    test("the legend items are toggles, and turning one off takes its area and column away", async ({
      page,
    }) => {
      const chart = page.locator("[data-slot=chart]").first();
      const toggle = chart.getByRole("button", { name: t.second });
      await expect(toggle).toHaveAttribute("aria-pressed", "true");
      await expect(chart.locator("[data-slot=chart-area]")).toHaveCount(3);
      await toggle.click();
      await expect(toggle).toHaveAttribute("aria-pressed", "false");
      await expect(chart.locator("[data-slot=chart-area]")).toHaveCount(2);
      await expect(chart.locator("table thead th")).toHaveText([t.first, t.third]);
    });

    test("it has no axe violations, in both themes", async ({ page }) => {
      for (const theme of ["light", "dark"] as const) {
        await page.addInitScript((value) => localStorage.setItem("ok-theme", value), theme);
        await open(page, t.url);
        const results = await new AxeBuilder({ page }).include("[data-slot=chart]").analyze();
        expect(results.violations).toEqual([]);
      }
    });
  });
}

test("reduced motion shows the areas at once", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  await open(page, PAGES.en.url);
  const series = page.locator("[data-layer=series]").first();
  await expect(series).toHaveAttribute("data-revealed", "");
  const duration = await series.evaluate((el) => getComputedStyle(el).transitionDuration);
  expect(parseFloat(duration)).toBeLessThan(0.01);
  await context.close();
});

for (const locale of ["en", "ar"] as const) {
  test.describe(`area chart extras (${locale})`, () => {
    test.beforeEach(async ({ page }) => {
      await open(page, PAGES[locale].url);
    });

    test("the loading example shows a placeholder, then the data, then the placeholder again", async ({
      page,
    }) => {
      // The loading example is the one whose root has a gap of 4: it holds the buttons and the chart.
      const stage = page.locator("div.flex.w-full.flex-col.gap-4:has([data-slot=chart])");
      await stage.scrollIntoViewIfNeeded();
      await expect(stage.locator("[data-slot=area-skeleton]")).toHaveCount(1);
      await expect(stage.locator("[data-slot=chart-area]")).toHaveCount(0);
      const buttons = stage.getByRole("button");
      await buttons.nth(1).click();
      await expect(stage.locator("[data-slot=area-skeleton]")).toHaveCount(0);
      await expect(stage.locator("[data-slot=chart-area]")).toHaveCount(1);
      await buttons.nth(0).click();
      await expect(stage.locator("[data-slot=area-skeleton]")).toHaveCount(1);
    });

    test("the brush handles narrow the rows shown, with the arrow keys of the page's direction", async ({
      page,
    }) => {
      const handle = page.getByRole("slider").first();
      await handle.scrollIntoViewIfNeeded();
      const index = await page
        .locator("[data-slot=chart]")
        .evaluateAll((all) => all.findIndex((el) => el.querySelectorAll("tbody tr").length === 90));
      expect(index).toBeGreaterThanOrEqual(0);
      const chart = page.locator("[data-slot=chart]").nth(index);
      await expect(chart.locator("tbody tr")).toHaveCount(90);
      await handle.focus();
      await page.keyboard.press(locale === "ar" ? "ArrowLeft" : "ArrowRight");
      await expect(chart.locator("tbody tr")).toHaveCount(89);
    });

    test("an area has no more than one tab stop, and the markers are not tab stops", async ({
      page,
    }) => {
      const chart = plot(page, PAGES[locale].name);
      await chart.scrollIntoViewIfNeeded();
      const stops = await chart.locator("[tabindex='0']").count();
      expect(stops).toBeLessThanOrEqual(1);
    });
  });
}
