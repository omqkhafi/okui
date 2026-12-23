// SPDX-License-Identifier: Apache-2.0
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { open, rect } from "./helpers";

// The docs page holds one chart per feature. The overview is the first, named by its aria-label.
const PAGES = {
  en: {
    url: "/en/docs/components/line-chart",
    name: "Traffic and signups",
    visits: "Visits",
    signups: "Signups",
    release: "Release",
  },
  ar: {
    url: "/ar/docs/components/line-chart",
    name: "الزيارات والتسجيلات",
    visits: "الزيارات",
    signups: "التسجيلات",
    release: "إصدار",
  },
} as const;

const plot = (page: Page, name: string) => page.getByRole("group", { name, exact: true }).first();

for (const locale of ["en", "ar"] as const) {
  const t = PAGES[locale];

  test.describe(`line chart (${locale})`, () => {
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
      // The drawing is hidden from a screen reader.
      const svg = page.locator("[data-slot=chart]").first().locator("svg").first();
      await expect(svg).toHaveAttribute("aria-hidden", "true");
    });

    test("the data is in a table: a row for each point and a column for each series", async ({
      page,
    }) => {
      const table = page.locator("[data-slot=chart]").first().locator("table");
      await expect(table.locator("caption")).not.toBeEmpty();
      await expect(table.locator("tbody tr")).toHaveCount(60);
      await expect(table.locator("thead th")).toHaveText([t.visits, t.signups]);
    });

    test("time runs from the start edge: the first point is at the right in Arabic, the left in English", async ({
      page,
    }) => {
      const chart = plot(page, t.name);
      await chart.focus();
      await page.keyboard.press("Home");
      const first = await rect(page.locator("[data-slot=chart-crosshair] line").first());
      await page.keyboard.press("End");
      // The crosshair glides to the point, so wait until it has left the first one and stopped.
      const line = page.locator("[data-slot=chart-crosshair] line").first();
      await expect.poll(async () => (await rect(line)).x).not.toBe(first.x);
      let last = await rect(line);
      await expect
        .poll(async () => {
          const next = await rect(line);
          const settled = next.x === last.x;
          last = next;
          return settled;
        })
        .toBe(true);
      if (locale === "ar") expect(first.x).toBeGreaterThan(last.x);
      else expect(first.x).toBeLessThan(last.x);
    });

    test("the arrow toward the end edge moves to the next point, and each one is announced", async ({
      page,
    }) => {
      const chart = plot(page, t.name);
      const live = page.locator("[data-slot=chart]").first().locator("[aria-live=polite]");
      await chart.focus();
      await page.keyboard.press("Home");
      await expect(live).toContainText(/\b1\b/);
      await page.keyboard.press(locale === "ar" ? "ArrowLeft" : "ArrowRight");
      await expect(live).toContainText(/\b2\b/);
      await page.keyboard.press(locale === "ar" ? "ArrowRight" : "ArrowLeft");
      await expect(live).toContainText(/\b1\b/);
      await page.keyboard.press("End");
      await expect(live).toContainText(/\b60\b/);
      // The tooltip follows the focus, and Escape takes it away.
      await expect(page.locator("[data-slot=chart-tooltip] > span").first()).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(page.locator("[data-slot=chart-tooltip]")).toHaveCount(0);
    });

    test("a marker is reached with the arrow keys: its note is in the tooltip and read out", async ({
      page,
    }) => {
      const chart = plot(page, t.name);
      const live = page.locator("[data-slot=chart]").first().locator("[aria-live=polite]");
      await chart.focus();
      await page.keyboard.press("Home");
      // The Release marker sits on the 12th row, eleven steps toward the end edge from the first.
      for (let step = 0; step < 11; step += 1) {
        await page.keyboard.press(locale === "ar" ? "ArrowLeft" : "ArrowRight");
      }
      await expect(live).toContainText(/\b12\b/);
      await expect(live).toContainText(t.release);
      await expect(page.locator("[data-slot=chart-tooltip]").first()).toContainText(t.release);
      // The badges are drawn for the pointer and are not tab stops of their own.
      const badges = page.locator("[data-slot=chart-markers]").first().locator("button");
      await expect(badges).toHaveCount(4);
      for (const badge of await badges.all()) await expect(badge).toHaveAttribute("tabindex", "-1");
    });

    test("the pointer moves the point, and leaving takes it away", async ({ page }) => {
      const chart = plot(page, t.name);
      const box = (await chart.boundingBox())!;
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await expect(page.locator("[data-slot=chart-tooltip] > span").first()).toBeVisible();
      await page.mouse.move(box.x - 40, box.y - 40);
      await expect(page.locator("[data-slot=chart-tooltip]")).toHaveCount(0);
    });

    test("the legend items are toggles, and turning one off hides its line and its column", async ({
      page,
    }) => {
      const chart = page.locator("[data-slot=chart]").first();
      const toggle = chart.getByRole("button", { name: t.signups });
      await expect(toggle).toHaveAttribute("aria-pressed", "true");
      await expect(chart.locator("[data-slot=chart-line]")).toHaveCount(2);
      await toggle.click();
      await expect(toggle).toHaveAttribute("aria-pressed", "false");
      await expect(chart.locator("[data-slot=chart-line]")).toHaveCount(1);
      await expect(chart.locator("table thead th")).toHaveText([t.visits]);
    });
  });

  // Outside the group above: the theme is stored before the one load, where a test of that group would
  // load this page a second time, which takes a large part of a test's time. A test for each theme for
  // the same reason.
  test.describe(`line chart (${locale}), axe`, () => {
    for (const theme of ["light", "dark"] as const) {
      test(`it has no axe violations (${theme})`, async ({ page }) => {
        await page.addInitScript((value) => localStorage.setItem("ok-theme", value), theme);
        await open(page, t.url);
        await expect(page.locator("html")).toHaveClass(theme === "dark" ? /dark/ : /^$/);
        // Legacy mode, as in `a11y.e2e.ts`: the default passes every result through a second page,
        // which doubles the time on the large chart pages.
        const results = await new AxeBuilder({ page })
          .setLegacyMode(true)
          .include("[data-slot=chart]")
          .analyze();
        expect(results.violations).toEqual([]);
      });
    }
  });
}

test("reduced motion shows the lines at once", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  await open(page, PAGES.en.url);
  const series = page.locator("[data-layer=series]").first();
  await expect(series).toHaveAttribute("data-revealed", "");
  const duration = await series.evaluate((el) => getComputedStyle(el).transitionDuration);
  expect(parseFloat(duration)).toBeLessThan(0.01);
  await context.close();
});

test("a drag across a selectable chart selects a range, and Escape clears it", async ({ page }) => {
  // Pointer steps wait on the page's running animations; selection does not depend on them.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, PAGES.en.url);
  const chart = page.getByRole("group", { name: "Traffic selection", exact: true });
  await chart.scrollIntoViewIfNeeded();
  const box = (await chart.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.25, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.6, box.y + box.height / 2, { steps: 6 });
  await page.mouse.up();
  await expect(page.locator("[data-slot=chart-segment]")).toHaveCount(1);
  await expect(page.getByText(/^Selected: /)).toBeVisible();
  await chart.focus();
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-slot=chart-segment]")).toHaveCount(0);
});

// The tooltip: a heading with the date, a divider, a row for each series, then the notes of that date. Its
// digits roll when the point moves, and under reduced motion they are replaced at once.
async function leavingDigits(page: Page, keys: string[]) {
  await page.evaluate(() => {
    const seen = window as unknown as { __leaving: number };
    seen.__leaving = 0;
    new MutationObserver(() => {
      seen.__leaving = Math.max(
        seen.__leaving,
        document.querySelectorAll("[data-slot=chart-roll] [aria-hidden=true]").length,
      );
    }).observe(document.body, { subtree: true, childList: true });
  });
  for (const key of keys) await page.keyboard.press(key);
  return page.evaluate(() => (window as unknown as { __leaving: number }).__leaving);
}

test("the tooltip lists the series, then the notes of the date, and its digits roll", async ({
  page,
}) => {
  await open(page, PAGES.en.url);
  const chart = plot(page, PAGES.en.name);
  await chart.scrollIntoViewIfNeeded();
  await chart.focus();
  await page.keyboard.press("Home");
  for (let step = 0; step < 11; step += 1) await page.keyboard.press("ArrowRight");
  const panel = page.locator("[data-slot=chart-tooltip] > span").first();
  await expect(panel).toContainText("Jan 12, 2026");
  const text = (await panel.textContent())!;
  expect(text.indexOf("Jan 12")).toBeLessThan(text.indexOf("Visits"));
  expect(text.indexOf("Visits")).toBeLessThan(text.indexOf("Signups"));
  expect(text.indexOf("Signups")).toBeLessThan(text.indexOf("Release"));
  await expect(page.locator("[data-slot=chart-date-pill]")).toContainText("Jan 12, 2026");
  expect(await leavingDigits(page, ["ArrowRight", "ArrowRight"])).toBeGreaterThan(0);
});

test("under reduced motion a digit is replaced at once", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  await open(page, PAGES.en.url);
  const chart = plot(page, PAGES.en.name);
  await chart.scrollIntoViewIfNeeded();
  await chart.focus();
  await page.keyboard.press("Home");
  expect(await leavingDigits(page, ["ArrowRight", "ArrowRight", "ArrowRight"])).toBe(0);
  await context.close();
});

test("new data tweens the chart: it is not remounted and the entrance does not play again", async ({
  page,
}) => {
  await open(page, PAGES.en.url);
  const chart = page.getByRole("group", { name: "Revenue", exact: true }).first();
  await chart.scrollIntoViewIfNeeded();
  const root = page.locator("[data-slot=chart]").filter({ has: chart }).first();
  await expect(root.locator("[data-layer=series]")).toHaveAttribute("data-revealed", "");
  await root.evaluate((element) => {
    (window as unknown as { __kept: Element }).__kept = element;
  });
  const labels = () => root.locator("[data-slot=chart-y-axis]").innerText();
  const before = await labels();
  const controls = root.locator("xpath=..").getByRole("radio");
  await controls.filter({ hasText: "~10" }).click();
  await expect.poll(labels).not.toBe(before);
  await expect(root.locator("tbody tr")).toHaveCount(30);
  await controls.filter({ hasText: "Last 7 days" }).click();
  await expect(root.locator("tbody tr")).toHaveCount(7);
  await expect(root.locator("[data-layer=series]")).toHaveAttribute("data-revealed", "");
  expect(
    await page.evaluate(() => (window as unknown as { __kept: Element }).__kept.isConnected),
  ).toBe(true);
});

test("one chart goes from loading to ready: the label leaves and the chart can be used", async ({
  page,
}) => {
  // The page also draws a particle line with WebGL. Without a GPU that is software rendering, and
  // releasing its context once it leaves the view blocks the page for tens of seconds. It has no part
  // here, so it gets no WebGL and shows its plain line.
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      options?: unknown,
    ) {
      return type === "webgl" ? null : original.call(this, type, options);
    } as typeof original;
  });
  await open(page, PAGES.en.url);
  // The label leaves while the chart is ready, so the chart is marked once, by it, and found by the mark.
  await page
    .locator("[data-slot=chart]")
    .filter({ hasText: "Loading revenue" })
    .evaluate((element) => element.setAttribute("data-under-test", ""));
  const section = page.locator("[data-under-test]");
  await section.scrollIntoViewIfNeeded();
  const surface = section.locator("[data-slot=chart-plot]");
  await expect(surface).toHaveAttribute("tabindex", "-1");
  await expect(section.locator("[data-slot=chart-loading]")).toHaveAttribute("data-style", "pulse");
  const controls = section.locator("xpath=..").getByRole("radio");
  await controls.filter({ hasText: "Sweep" }).click();
  await expect(section.locator("[data-slot=chart-loading]")).toHaveAttribute("data-style", "sweep");
  await controls.filter({ hasText: "Ready" }).click();
  // Still on its way for the first moments: the wave flows out, the scale settles, the series is revealed.
  await expect(surface).toHaveAttribute("tabindex", "-1");
  await expect(surface).toHaveAttribute("tabindex", "0", { timeout: 10_000 });
  await expect(section.locator("[data-slot=chart-loading]")).toHaveCount(0);
  await expect(section.locator("[data-slot=chart-placeholder]")).toHaveCount(0);
});

test("the brush strip is the control: a handle resizes the range, the selection moves it, the keys step it", async ({
  page,
}) => {
  // The page holds some forty running chart animations, and each pointer step waits on them: with
  // motion the test uses its whole time on a slow runner. The brush answers the same without it.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, PAGES.en.url);
  const strip = page.locator("[data-slot=chart-brush-strip]").first();
  await strip.scrollIntoViewIfNeeded();
  const handles = strip.locator("[data-slot=chart-brush-handle]");
  await expect(handles).toHaveCount(2);
  const start = handles.nth(0);
  const end = handles.nth(1);
  const first = Number(await start.getAttribute("aria-valuenow"));
  const last = Number(await end.getAttribute("aria-valuenow"));
  expect(last).toBeGreaterThan(first);
  // The end handle dragged toward the end edge widens the range.
  const box = (await end.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 80, box.y + box.height / 2, { steps: 5 });
  await page.mouse.up();
  expect(Number(await end.getAttribute("aria-valuenow"))).toBeGreaterThan(last);
  // The selection dragged toward the start edge moves both handles by the same number of rows.
  const before = [
    Number(await start.getAttribute("aria-valuenow")),
    Number(await end.getAttribute("aria-valuenow")),
  ];
  const selection = (await strip.locator("[data-slot=chart-brush-selection]").boundingBox())!;
  await page.mouse.move(selection.x + selection.width / 2, selection.y + selection.height / 2);
  await page.mouse.down();
  await page.mouse.move(
    selection.x + selection.width / 2 - 60,
    selection.y + selection.height / 2,
    { steps: 5 },
  );
  await page.mouse.up();
  const after = [
    Number(await start.getAttribute("aria-valuenow")),
    Number(await end.getAttribute("aria-valuenow")),
  ];
  expect(after[0]).toBeLessThan(before[0]!);
  expect(after[1]! - after[0]!).toBe(before[1]! - before[0]!);
  // A handle moves with the arrow keys and Home.
  await start.focus();
  await page.keyboard.press("Home");
  await expect(start).toHaveAttribute("aria-valuenow", "0");
});

test("a marker ring goes round every point, and the legend of a profit and loss line dims the other side", async ({
  page,
}) => {
  // Without motion, as above: the page is quiet and the dimming is drawn at once.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "/en/docs/components/line-chart");

  const ringed = page.locator("[data-slot=line-marker-ring]").first();
  await ringed.scrollIntoViewIfNeeded();
  await expect(ringed).toBeAttached();

  const line = page.locator("[data-slot=chart-profit-loss]").first();
  await line.scrollIntoViewIfNeeded();
  const before = await line.innerHTML();
  await page.locator("[data-slot=chart-profit-loss-legend]").first().getByText("Loss").hover();
  await expect.poll(() => line.innerHTML()).not.toBe(before);
});
