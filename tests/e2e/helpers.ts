// SPDX-License-Identifier: Apache-2.0
import type { Page } from "@playwright/test";

// Opens a page and waits until the browser has taken it over, so controls do what they say. The
// first CI failures were clicks that landed before hydration and were undone by it.
export async function open(page: Page, url: string) {
  await page.goto(url);
  await page.locator("html[data-hydrated]").waitFor({ state: "attached" });
}

export const CLEAR_CLIPBOARD_PERMISSIONS = ["clipboard-read", "clipboard-write"] as const;
