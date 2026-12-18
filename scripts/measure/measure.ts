// SPDX-License-Identifier: Apache-2.0
// What the page-measuring specs share: the four modes (light and dark, LTR and RTL) and opening a
// page in one of them.
import type { Page } from "@playwright/test";

export const MODES = [
  { theme: "light", dir: "ltr" },
  { theme: "light", dir: "rtl" },
  { theme: "dark", dir: "ltr" },
  { theme: "dark", dir: "rtl" },
] as const;

export async function openPage(page: Page, url: string, theme: string, dir: string) {
  await page.addInitScript((value) => localStorage.setItem("ok-theme", value), theme);
  await page.goto(url);
  await page.locator("html[data-hydrated]").waitFor({ state: "attached" });
  await page.evaluate((value) => (document.documentElement.dir = value), dir);
  // Fonts and the first layout, so the heights are the settled ones.
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
}
