// SPDX-License-Identifier: Apache-2.0
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { getPages } from "../../app/_lib/content";
import { LOCALES, localePath } from "../../app/_lib/locale";
import { open, openSettings } from "./helpers";

const violations = async (page: Page) => (await new AxeBuilder({ page }).analyze()).violations;

// Every content page, in both languages and both themes, has no axe violations.
for (const locale of LOCALES) {
  for (const page of getPages(locale)) {
    for (const theme of ["light", "dark"] as const) {
      const url = localePath(locale, page.path);
      test(`axe: ${url} (${theme})`, async ({ page: browser }) => {
        await browser.addInitScript((value) => localStorage.setItem("ok-theme", value), theme);
        await open(browser, url);
        await expect(browser.locator("html")).toHaveClass(theme === "dark" ? /dark/ : /^$/);
        await expect(browser.locator("h1")).toHaveCount(1);
        expect(await violations(browser)).toEqual([]);
      });
    }
  }
}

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
    test(`axe: ${locale} not-found page (${theme})`, async ({ page }) => {
      await page.addInitScript((value) => localStorage.setItem("ok-theme", value), theme);
      const response = await page.goto(`/${locale}/does-not-exist`);
      expect(response?.status()).toBe(404);
      await page.locator("html[data-hydrated]").waitFor({ state: "attached" });
      await expect(page.locator("h1")).toHaveCount(1);
      expect(await violations(page)).toEqual([]);
    });
  }

  test(`axe: ${locale} component page with the settings sheet set to RTL and dark`, async ({
    page,
  }) => {
    await open(page, `/${locale}/docs/components/icon`);
    const preview = page.getByTestId("preview");
    const sheet = await openSettings(page, t.settings);
    await sheet.getByRole("radio", { name: t.rtl, exact: true }).check();
    await sheet.getByRole("radio", { name: t.dark, exact: true }).check();
    await expect(preview).toHaveAttribute("dir", "rtl");
    await expect(preview).toHaveClass(/dark/);
    // The open sheet and the page behind it are both clean.
    expect(await violations(page)).toEqual([]);
    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
    expect(await violations(page)).toEqual([]);
  });

  test(`axe: ${locale} expanded code and Manual install`, async ({ page }) => {
    await open(page, `/${locale}/docs/foundation`);
    await page
      .getByRole("button", { name: /^(Show all \d+ lines|عرض كل الأسطر)/ })
      .first()
      .click();
    expect(await violations(page)).toEqual([]);
    await page.getByRole("radio", { name: t.manual, exact: true }).click();
    expect(await violations(page)).toEqual([]);
  });

  test(`axe: ${locale} search palette with results`, async ({ page }) => {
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

  test(`axe: ${locale} mobile menu open`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await open(page, `/${locale}/docs/installation`);
    await page.getByRole("button", { name: t.menu, exact: true }).click();
    await expect(page.getByRole("dialog", { name: t.menu })).toBeVisible();
    expect(await violations(page)).toEqual([]);
  });
}
