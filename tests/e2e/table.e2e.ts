// SPDX-License-Identifier: Apache-2.0
import { expect, test } from "@playwright/test";

import { open } from "./helpers";

const LAB = "/lab/table";

for (const lang of ["en", "ar"] as const) {
  test.describe(`table family, ${lang}`, () => {
    test.beforeEach(async ({ page }) => {
      // A click before the page hydrates does nothing, so wait for it.
      await open(page, `${LAB}?lang=${lang}`);
      await expect(page.locator("html")).toHaveAttribute("dir", lang === "ar" ? "rtl" : "ltr");
    });

    test("the grid is one tab stop walked with the arrows", async ({ page }) => {
      const grid = page.getByTestId("data-grid").getByRole("grid");
      const cell = (row: number, col: number) =>
        grid.locator(`tbody tr[aria-rowindex="${row + 1}"] [aria-colindex="${col}"]`);
      // Columns 1 and 2 are the row numbers and the selection; the name is the third.
      await cell(1, 3).click();
      await expect(cell(1, 3)).toBeFocused();
      await expect(grid.locator('[tabindex="0"]')).toHaveCount(1);
      // Toward the end of the row is the right arrow in one direction and the left in the other.
      await page.keyboard.press(lang === "ar" ? "ArrowLeft" : "ArrowRight");
      await expect(cell(1, 4)).toBeFocused();
      await page.keyboard.press("ArrowDown");
      await expect(cell(2, 4)).toBeFocused();
    });

    test("a long grid draws only what is in view", async ({ page }) => {
      const grid = page.getByTestId("data-grid").getByRole("grid");
      await expect(grid).toHaveAttribute("aria-rowcount", "201");
      expect(await grid.locator("tbody tr").count()).toBeLessThan(60);
      await grid.locator('tbody [aria-colindex="2"]').first().click();
      await page.keyboard.press("Control+End");
      await expect(grid.locator('tbody tr[aria-rowindex="201"]')).toBeVisible();
    });

    test("an edit is written, and undo takes it back", async ({ page }) => {
      const grid = page.getByTestId("data-grid").getByRole("grid");
      const cell = grid.locator('tbody tr[aria-rowindex="2"] [aria-colindex="3"]');
      const before = await cell.innerText();
      await cell.click();
      await page.keyboard.press("Enter");
      await page.keyboard.press("ControlOrMeta+a");
      await page.keyboard.type("Zed");
      await page.keyboard.press("Enter");
      await expect(cell).toHaveText("Zed");
      await page.keyboard.press("ControlOrMeta+z");
      await expect(cell).toHaveText(before);
    });

    test("a tree opens toward the end and closes toward the start", async ({ page }) => {
      const tree = page.getByTestId("tree-table").getByRole("treegrid");
      const name = tree.locator('tbody tr[aria-rowindex="2"] [aria-colindex="2"]');
      const rows = tree.locator("tbody tr");
      await expect(rows).toHaveCount(3);
      await name.click();
      await page.keyboard.press(lang === "ar" ? "ArrowLeft" : "ArrowRight");
      await expect(rows).toHaveCount(5);
      await page.keyboard.press(lang === "ar" ? "ArrowRight" : "ArrowLeft");
      await expect(rows).toHaveCount(3);
    });

    test("the sheet is written from its value bar", async ({ page }) => {
      const sheet = page.getByTestId("spreadsheet");
      const cell = sheet.locator('tbody tr[aria-rowindex="3"] [aria-colindex="3"]');
      await cell.click();
      const bar = sheet.getByRole("textbox");
      await expect(bar).toHaveValue("12");
      await bar.fill("25");
      await bar.press("Enter");
      await expect(cell).toHaveText("25");
      await expect(cell).toBeFocused();
    });

    test("a phone gets cards, and the page does not scroll sideways", async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 800 });
      await expect(page.getByTestId("data-table").locator("dl").first()).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  });
}
