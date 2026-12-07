// SPDX-License-Identifier: Apache-2.0
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { getPages } from "../../app/_lib/content";
import { LOCALES, localePath } from "../../app/_lib/locale";

// Every content page, in both languages and both themes, has no axe violations.
for (const locale of LOCALES) {
  for (const page of getPages(locale)) {
    for (const theme of ["light", "dark"] as const) {
      const url = localePath(locale, page.path);
      test(`axe: ${url} (${theme})`, async ({ page: browser }) => {
        await browser.addInitScript((value) => localStorage.setItem("ok-theme", value), theme);
        await browser.goto(url);
        await expect(browser.locator("html")).toHaveClass(theme === "dark" ? /dark/ : /^$/);
        await expect(browser.locator("h1")).toHaveCount(1);
        const results = await new AxeBuilder({ page: browser }).analyze();
        expect(results.violations).toEqual([]);
      });
    }
  }
}

for (const locale of LOCALES) {
  test(`axe: ${locale} not-found page`, async ({ page }) => {
    const response = await page.goto(`/${locale}/does-not-exist`);
    expect(response?.status()).toBe(404);
    await expect(page.locator("h1")).toHaveCount(1);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });

  test(`axe: ${locale} component page with the preview set to RTL and dark`, async ({ page }) => {
    await page.goto(`/${locale}/components/icon`);
    const preview = page.getByTestId("preview");
    await page.getByRole("radio", { name: /^(RTL|من اليمين إلى اليسار)$/ }).check();
    await page.getByRole("radio", { name: /^(Dark|داكنة)$/ }).check();
    await expect(preview).toHaveAttribute("dir", "rtl");
    await expect(preview).toHaveClass(/dark/);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });
}
