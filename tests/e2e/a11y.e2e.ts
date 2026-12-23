// SPDX-License-Identifier: Apache-2.0
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { getPages } from "../../app/_lib/content";
import { LOCALES, localePath } from "../../app/_lib/locale";
import { open, openSettings } from "./helpers";

// Two findings are not faults, and only those nodes are left out of their rule:
// - `landmark-unique` inside an example: a component's page shows the component many times, each
//   with its default name. The rule still holds for the site around the examples.
// - `label-content-name-mismatch` on an open tree branch: a `treeitem` is named by its own label and
//   holds the group of its children, so the text inside it is never all in its name (ARIA tree view).
const EXPECTED: Record<string, string> = {
  "landmark-unique": "[data-testid=preview] *, [data-testid=preview]",
  "label-content-name-mismatch": '[role=treeitem][aria-expanded="true"]',
};

type Rules = { only?: readonly string[]; except?: readonly string[] };

// A page with some 80,000 elements (40 live heatmaps) is judged in two halves, each in a test of its
// own, so that each fits the time a test has. Between them every rule runs.
const LARGE_PAGES = ["/docs/components/heatmap-chart"];
const SLOW_RULES = ["color-contrast", "avoid-inline-spacing", "region"];
const PARTS: readonly { name: string; rules: Rules }[] = [
  { name: ", text rules", rules: { only: SLOW_RULES } },
  { name: ", other rules", rules: { except: SLOW_RULES } },
];

async function violations(page: Page, rules: Rules = {}) {
  // Entrance animations fade text in; the page is judged once they have ended.
  await page.waitForFunction(() =>
    document
      .getAnimations()
      // A scroll-driven animation has no end to wait for, and neither has a loop.
      .every(
        (a) =>
          a.playState !== "running" ||
          a.timeline !== document.timeline ||
          a.effect?.getTiming().iterations === Infinity,
      ),
  );
  // Legacy mode runs axe in the page itself. The default also passes every result through a second
  // page, which doubles the time on the large chart pages and only adds cross-origin frames, and
  // the site has none.
  const builder = new AxeBuilder({ page }).setLegacyMode(true);
  if (rules.only) builder.withRules([...rules.only]);
  if (rules.except) builder.disableRules([...rules.except]);
  const found = (await builder.analyze()).violations;
  const kept = [];
  for (const violation of found) {
    const except = EXPECTED[violation.id];
    if (!except) {
      kept.push(violation);
      continue;
    }
    const nodes = [];
    for (const node of violation.nodes) {
      const selector = node.target.join(" ");
      const expected = await page.evaluate(
        ([at, match]) => !!document.querySelector(at!)?.matches(match!),
        [selector, except],
      );
      if (!expected) nodes.push(node);
    }
    if (nodes.length > 0) kept.push({ ...violation, nodes });
  }
  return kept;
}

// A pull request names the pages it touched in OKUI_A11Y_PAGES (locale-free paths, space-separated; `/`
// is the home page), and only their tests are made. Unset or empty, every test of this file runs.
const ONLY = process.env.OKUI_A11Y_PAGES?.split(/\s+/).filter(Boolean) ?? [];
const wants = (path: string) => ONLY.length === 0 || ONLY.includes(path);
/** Declares a test of one page, skipped (with no browser) when that page is not picked. */
const testOn = (path: string) => (wants(path) ? test : test.skip);
// A page name with a typo would otherwise select no test and pass.
const unknown = ONLY.filter((path) => !getPages("en").some((page) => page.path === path));
if (unknown.length > 0) throw new Error(`OKUI_A11Y_PAGES names no page: ${unknown.join(", ")}`);

// Every content page, in both languages and both themes, has no axe violations.
for (const locale of LOCALES) {
  for (const page of getPages(locale).filter((candidate) => wants(candidate.path))) {
    const parts = LARGE_PAGES.includes(page.path) ? PARTS : [{ name: "", rules: {} }];
    for (const theme of ["light", "dark"] as const) {
      const url = localePath(locale, page.path);
      for (const part of parts) {
        test(`axe: ${url} (${theme}${part.name})`, async ({ page: browser }) => {
          await browser.addInitScript((value) => localStorage.setItem("ok-theme", value), theme);
          await open(browser, url);
          await expect(browser.locator("html")).toHaveClass(theme === "dark" ? /dark/ : /^$/);
          await expect(browser.locator("h1")).toHaveCount(1);
          expect(await violations(browser, part.rules)).toEqual([]);
        });
      }
    }
  }
}

// The button that answers goes away with the question, and the focus must not go with it.
testOn("/docs/components/confirmation")(
  "answering a Confirmation from the keyboard moves the focus to the line that keeps it",
  async ({ page }) => {
    await open(page, "/en/docs/components/confirmation");
    const allow = page.getByRole("button", { name: "Allow", exact: true }).first();
    await allow.focus();
    await page.keyboard.press("Enter");
    const line = page.locator('[data-slot="confirmation"][data-state="approved"]').first();
    await expect(line).toBeFocused();
  },
);

testOn("/docs/components/question")(
  "sending the answer of a Question from the keyboard moves the focus to its line",
  async ({ page }) => {
    await open(page, "/en/docs/components/question");
    const example = page.locator(".stage-canvas").first();
    await example.getByRole("radio").first().focus();
    await page.keyboard.press("Space");
    await example.getByRole("button", { name: "Send answer" }).focus();
    await page.keyboard.press("Enter");
    await expect(example.locator('[data-slot="question"][data-state="answered"]')).toBeFocused();
  },
);

for (const locale of LOCALES) {
  const t =
    locale === "en"
      ? {
          rtl: "RTL",
          dark: "Dark",
          code: "Code",
          manual: "Manual",
          search: "Search the documentation",
          menu: "Menu",
          settings: "Preview settings",
        }
      : {
          rtl: "من اليمين إلى اليسار",
          dark: "داكنة",
          code: "الشيفرة",
          manual: "يدويًا",
          search: "البحث في التوثيق",
          menu: "القائمة",
          settings: "إعدادات المعاينة",
        };

  for (const theme of ["light", "dark"] as const) {
    testOn("/")(`axe: ${locale} not-found page (${theme})`, async ({ page }) => {
      await page.addInitScript((value) => localStorage.setItem("ok-theme", value), theme);
      const response = await page.goto(`/${locale}/does-not-exist`);
      expect(response?.status()).toBe(404);
      await page.locator("html[data-hydrated]").waitFor({ state: "attached" });
      await expect(page.locator("h1")).toHaveCount(1);
      expect(await violations(page)).toEqual([]);
    });
  }

  testOn("/docs/components/icon")(
    `axe: ${locale} component page with the settings sheet set to RTL and dark`,
    async ({ page }) => {
      await open(page, `/${locale}/docs/components/icon`);
      // The page has several examples: every one of them wears the setting.
      const previews = page.getByTestId("preview");
      await expect(previews).not.toHaveCount(0);
      const sheet = await openSettings(page, t.settings);
      await sheet.getByRole("radio", { name: t.rtl, exact: true }).check();
      await sheet.getByRole("radio", { name: t.dark, exact: true }).check();
      await expect(previews.and(page.locator('[dir="rtl"].dark'))).toHaveCount(
        await previews.count(),
      );
      // The open sheet and the page behind it are both clean.
      expect(await violations(page)).toEqual([]);
      await page.keyboard.press("Escape");
      await expect(sheet).toBeHidden();
      expect(await violations(page)).toEqual([]);
    },
  );

  testOn("/docs/foundation")(
    `axe: ${locale} expanded code and Manual install`,
    async ({ page }) => {
      await open(page, `/${locale}/docs/foundation`);
      await page
        .getByRole("button", { name: /^(Show all \d+ lines|عرض كل الأسطر)/ })
        .first()
        .click();
      expect(await violations(page)).toEqual([]);
      await page.getByRole("radio", { name: t.manual, exact: true }).click();
      expect(await violations(page)).toEqual([]);
    },
  );

  testOn("/")(`axe: ${locale} search palette with results`, async ({ page }) => {
    await open(page, `/${locale}`);
    await page.keyboard.press("Control+k");
    const dialog = page.getByRole("dialog", { name: t.search });
    await expect(dialog.getByRole("option").first()).toBeVisible();
    expect(await violations(page)).toEqual([]);
    await dialog.getByRole("combobox").fill(locale === "en" ? "icon" : "الأيقونة");
    await expect(dialog.getByRole("option").first()).toBeVisible();
    expect(await violations(page)).toEqual([]);
    await dialog.getByRole("combobox").fill("zzzz");
    await expect(dialog.getByRole("option")).toHaveCount(0);
    expect(await violations(page)).toEqual([]);
  });

  testOn("/docs/installation")(`axe: ${locale} mobile menu open`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await open(page, `/${locale}/docs/installation`);
    await page.getByRole("button", { name: t.menu, exact: true }).click();
    await expect(page.getByRole("dialog", { name: t.menu })).toBeVisible();
    expect(await violations(page)).toEqual([]);
  });
}
