// SPDX-License-Identifier: Apache-2.0
import { expect, test, type Page } from "@playwright/test";

import { open } from "./helpers";

// Without a `family` prop the markup holds the rounded and the sharp drawing, in that order.
const drawings = (page: Page, testId: string) =>
  page.getByTestId(testId).locator(":scope > svg[data-ok-icon] > g, :scope > span > svg > g");

test.describe("in server HTML, with no script", () => {
  test.use({ javaScriptEnabled: false });

  test("the nearest data-ok-shape picks the family", async ({ page }) => {
    await page.goto("/lab/icons");
    for (const [testId, rounded, sharp] of [
      ["shape-none", "inline", "none"],
      ["shape-sharp", "none", "inline"],
      ["shape-nested", "inline", "none"],
    ] as const) {
      await expect(drawings(page, testId).nth(0)).toHaveCSS("display", rounded);
      await expect(drawings(page, testId).nth(1)).toHaveCSS("display", sharp);
    }
  });

  test("an icon that points along the reading direction mirrors in right-to-left", async ({
    page,
  }) => {
    await page.goto("/lab/icons");
    const icons = page.getByTestId("rtl").locator("svg[data-ok-icon]");
    await expect(icons.nth(0)).toHaveCSS("scale", "-1 1");
    await expect(icons.nth(1)).toHaveCSS("scale", "none");
  });
});

test.describe("lab controls", () => {
  test.beforeEach(async ({ page }) => {
    await open(page, "/lab/icons");
    await expect(page.getByRole("status").filter({ hasText: /\d+ icons/ })).toBeVisible();
    await page.getByRole("searchbox", { name: "Search" }).fill("folder");
  });

  const cell = (page: Page) => page.locator('button[data-icon="folder"] svg');

  test("change what is drawn", async ({ page }) => {
    await expect(cell(page)).toHaveAttribute("width", "24");
    await expect(cell(page).locator(":scope > g[stroke-linecap]")).toHaveCount(2);

    await page.getByRole("combobox", { name: "Family" }).selectOption("sharp");
    await expect(cell(page)).toHaveAttribute("stroke-linecap", "butt");
    await expect(cell(page).locator(":scope > g[stroke-linecap]")).toHaveCount(0);

    const before = await cell(page).innerHTML();
    await page.getByRole("combobox", { name: "Variant" }).selectOption("bulk");
    await expect.poll(() => cell(page).innerHTML()).not.toBe(before);

    await page.getByRole("slider", { name: /Size/ }).fill("48");
    await expect(cell(page)).toHaveAttribute("width", "48");

    await page.getByRole("slider", { name: /Stroke/ }).fill("2.5");
    await expect(cell(page)).toHaveCSS("--ok-icon-stroke", "2.5");
    await expect(cell(page).locator("path").first()).toHaveCSS("stroke-width", "2.5px");
    await page.getByRole("checkbox", { name: "Absolute stroke" }).check();
    await expect(cell(page).locator("path").first()).toHaveCSS("stroke-width", "1.25px");

    await page.getByLabel("Color", { exact: true }).fill("#ff0000");
    await expect(cell(page)).toHaveCSS("color", "rgb(255, 0, 0)");

    await page.getByRole("combobox", { name: "Surface" }).selectOption("dark");
    await expect(page.getByTestId("surface")).toHaveClass(/\bdark\b/);
  });

  test("search reads both languages, and review only shows the notes", async ({ page }) => {
    await page.getByRole("searchbox", { name: "Search" }).fill("مجلد");
    await expect(page.locator('button[data-icon="folder"]')).toBeVisible();

    await page.getByRole("searchbox", { name: "Search" }).fill("");
    const count = page.getByRole("status").filter({ hasText: /\d+ icons/ });
    const all = await count.textContent();
    await page.getByRole("checkbox", { name: "Review only" }).check();
    await expect(count).not.toHaveText(all!);
  });

  test("an icon opens in fifteen combinations and copies its SVG", async ({
    page,
    context,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "clipboard permissions are Chromium's");
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.locator('button[data-icon="folder"]').click();
    const dialog = page.getByRole("dialog", { name: "folder" });
    await expect(dialog.getByRole("button", { name: /^Copy SVG/ })).toHaveCount(15);
    await dialog.getByRole("button", { name: "Copy SVG: sharp solid" }).click();
    await expect(dialog.getByRole("status")).toHaveText("Copied sharp solid");
    const svg = await page.evaluate(() => navigator.clipboard.readText());
    expect(svg).toMatch(/^<svg/);
    expect(svg).toContain('stroke-linecap="butt"');
  });
});
