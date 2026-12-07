// SPDX-License-Identifier: Apache-2.0
import { expect, test } from "@playwright/test";

import { registryEndpoints } from "../support/registry";

test.describe("language", () => {
  test("/ goes to /en, or to /ar when Arabic is clearly preferred", async ({ request }) => {
    const en = await request.get("/", {
      maxRedirects: 0,
      headers: { "Accept-Language": "en-US,en;q=0.9" },
    });
    expect(en.headers().location).toMatch(/\/en$/);
    const ar = await request.get("/", {
      maxRedirects: 0,
      headers: { "Accept-Language": "ar,en;q=0.5" },
    });
    expect(ar.headers().location).toMatch(/\/ar$/);
    const none = await request.get("/", { maxRedirects: 0 });
    expect(none.headers().location).toMatch(/\/en$/);
  });

  test("each page sets lang and dir from its locale", async ({ page }) => {
    await page.goto("/en/installation");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await page.goto("/ar/installation");
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  });

  test("the language switch changes lang and dir and keeps the page", async ({ page }) => {
    await page.goto("/en/components/icon");
    await page.getByRole("link", { name: "العربية" }).click();
    await expect(page).toHaveURL(/\/ar\/components\/icon$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await page.getByRole("link", { name: "English" }).click();
    await expect(page).toHaveURL(/\/en\/components\/icon$/);
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  });
});

test.describe("theme", () => {
  test("the toggle switches, persists across reload and does not flash", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/en");
    const html = page.locator("html");
    const toggle = page.getByRole("button", { name: "Dark theme" });
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await toggle.click();
    await expect(html).toHaveClass(/dark/);
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await page.reload();
    // The class is set by the inline script before first paint, so it is there at once.
    expect(await html.evaluate((el) => el.classList.contains("dark"))).toBe(true);
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await toggle.click();
    await page.reload();
    await expect(html).not.toHaveClass(/dark/);
  });

  test("without a choice the system preference applies", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/ar");
    await expect(page.locator("html")).toHaveClass(/dark/);
    await expect(page.getByRole("button", { name: "السمة الداكنة" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });
});

test.describe("install tabs", () => {
  test.use({ permissions: ["clipboard-read", "clipboard-write"] });

  test("tabs switch the command and copy puts it on the clipboard", async ({ page }) => {
    await page.goto("/en/components/icon");
    const tabs = page.getByRole("tablist", { name: "Package manager" });
    const panel = page.getByRole("tabpanel");
    await expect(panel).toContainText("bunx --bun shadcn@latest add @okui/icon");
    for (const [name, command] of [
      ["npm", "npx shadcn@latest add @okui/icon"],
      ["pnpm", "pnpm dlx shadcn@latest add @okui/icon"],
      ["yarn", "yarn dlx shadcn@latest add @okui/icon"],
      ["bun", "bunx --bun shadcn@latest add @okui/icon"],
    ] as const) {
      await tabs.getByRole("tab", { name }).click();
      await expect(tabs.getByRole("tab", { name })).toHaveAttribute("aria-selected", "true");
      await expect(panel).toHaveText(command);
    }
    await tabs.getByRole("tab", { name: "pnpm" }).click();
    await page.getByRole("button", { name: "Copy command" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Copied" })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      "pnpm dlx shadcn@latest add @okui/icon",
    );
  });

  test("arrow keys move between tabs, following the reading direction", async ({ page }) => {
    await page.goto("/ar/components/icon");
    const first = page.getByRole("tab", { name: "bun" });
    await first.focus();
    // In Arabic the visual right is the start, so ArrowLeft moves forward.
    await page.keyboard.press("ArrowLeft");
    await expect(page.getByRole("tab", { name: "npm" })).toBeFocused();
    await expect(page.getByRole("tab", { name: "npm" })).toHaveAttribute("aria-selected", "true");
  });
});

test("preview controls change the preview container only", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/en/components/foundation");
  const preview = page.getByTestId("preview");
  await expect(preview).toHaveAttribute("dir", "ltr");
  await page.getByRole("radio", { name: "RTL" }).check();
  await page.getByRole("radio", { name: "Dark" }).check();
  await page.getByRole("radio", { name: "Pill" }).check();
  await expect(preview).toHaveAttribute("dir", "rtl");
  await expect(preview).toHaveAttribute("data-ok-shape", "pill");
  await expect(preview).toHaveClass(/dark/);
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  await expect(page.locator("html")).not.toHaveClass(/dark/);
  await expect(page.locator("html")).not.toHaveAttribute("data-ok-shape", /.*/);
  // The preview really is dark inside a light page.
  const [previewBg, pageBg] = await Promise.all([
    preview.evaluate((el) => getComputedStyle(el).backgroundColor),
    page.locator("body").evaluate((el) => getComputedStyle(el).backgroundColor),
  ]);
  expect(previewBg).not.toBe(pageBg);
});

test("a light preview stays light inside a dark page", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/en/themes/neutral");
  const preview = page.getByTestId("preview");
  await page.getByRole("radio", { name: "Light" }).check();
  const [previewBg, pageBg] = await Promise.all([
    preview.evaluate((el) => getComputedStyle(el).backgroundColor),
    page.locator("body").evaluate((el) => getComputedStyle(el).backgroundColor),
  ]);
  expect(previewBg).not.toBe(pageBg);
});

test("the mobile menu works with the keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/en");
  const menu = page.getByRole("button", { name: "Menu" });
  const nav = page.getByRole("navigation", { name: "Main" });
  await expect(nav).toBeHidden();
  await menu.focus();
  await page.keyboard.press("Enter");
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await expect(nav).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(nav.getByRole("link", { name: "Installation" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(nav).toBeHidden();
  await expect(menu).toBeFocused();
  await page.keyboard.press("Enter");
  await nav.getByRole("link", { name: "Components" }).click();
  await expect(page).toHaveURL(/\/en\/components$/);
  await expect(nav).toBeHidden();
});

test("the desktop navigation marks the current page", async ({ page }) => {
  await page.goto("/en/installation");
  await expect(
    page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Installation" }),
  ).toHaveAttribute("aria-current", "page");
});

test("the components index lists the items and the coming soon section", async ({ page }) => {
  await page.goto("/en/components");
  await expect(page.getByRole("link", { name: /Foundation/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Icon/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Coming soon" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Button" })).toHaveCount(0);
});

for (const endpoint of registryEndpoints()) {
  test(`registry: ${endpoint.path} is served with CORS`, async ({ request }) => {
    const response = await request.get(endpoint.path);
    expect(response.status()).toBe(200);
    expect(response.headers()["access-control-allow-origin"]).toBe("*");
    expect(response.headers()["cache-control"]).toContain("max-age");
    expect(await response.json()).toHaveProperty("name");
  });
}
