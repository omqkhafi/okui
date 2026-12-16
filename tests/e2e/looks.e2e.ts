// SPDX-License-Identifier: Apache-2.0
import { expect, test } from "@playwright/test";

import {
  BARE_HAS_NO_MARK,
  focusRows,
  LOOK_NAMES,
  MARK_CONTRAST,
  measureFocus,
} from "../../scripts/looks/focus";
import { open } from "./helpers";

// The page of the three looks is a review page: this only checks that it draws. What it shows is
// measured by `bun run looks:audit`, which asserts nothing.
test.describe("looks page", () => {
  test("it loads without a console error and draws every row in three columns", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    page.on("pageerror", (error) => errors.push(error.message));

    await open(page, "/lab/looks");
    await expect(page.getByRole("heading", { level: 1, name: "Looks" })).toBeVisible();

    const rows = await page.locator("[data-row]").evaluateAll((nodes) =>
      nodes.map((node) => ({
        name: (node as HTMLElement).dataset.row,
        looks: [...node.querySelectorAll(":scope > [data-look]")].map(
          (cell) => (cell as HTMLElement).dataset.look,
        ),
        samples: node.querySelectorAll("[data-testid^='looks-']").length,
      })),
    );
    expect(rows.length).toBeGreaterThan(100);
    for (const row of rows) {
      expect(row.looks, row.name).toEqual(["outline", "soft", "bare"]);
      expect(row.samples, row.name).toBe(3);
    }
    expect(errors).toEqual([]);
  });
});

// Decision D82: every text field, and every control beside it, shows a mark when it takes the keyboard focus, in all three looks,
// whether or not `focusRing` is on. The one exception is a bare text field, which shows the caret alone
// (`focusLine` and `focusRing` bring a mark back); the spec holds that it draws none. The mark must change something a person can see (an edge, an
// outline, an inset line or a fill) and differ from the unfocused field by 3:1 (WCAG 1.4.11). The
// numbers are the same ones `bun run looks:audit` prints.
test.describe("keyboard focus mark of the fields and controls", () => {
  for (const theme of ["light", "dark"] as const) {
    for (const dir of ["ltr", "rtl"] as const) {
      test(`every field and control in every look shows it (${theme}, ${dir})`, async ({
        page,
      }) => {
        test.setTimeout(180_000);
        await page.addInitScript((value) => localStorage.setItem("ok-theme", value), theme);
        await open(page, "/lab/looks");
        await page.evaluate((value) => (document.documentElement.dir = value), dir);
        await page.evaluate(() => document.fonts.ready);

        const rows = await focusRows(page);
        expect(rows.length).toBeGreaterThan(15);

        const weak: string[] = [];
        for (const { row, component } of rows) {
          for (const look of LOOK_NAMES) {
            const sample = page.getByTestId(`looks-${row}-${look}`);
            const result = await measureFocus(page, sample, component);
            // A bare text field shows the caret alone, and that is the rule: no mark of 3:1 or more. The
            // date fields keep the faint fill of the active segment, which is not a mark of the field.
            if (look === "bare" && BARE_HAS_NO_MARK.has(component)) {
              if (!result.focused || result.contrast >= MARK_CONTRAST) {
                weak.push(`${row} / ${look}: draws a mark it should not`);
              }
              continue;
            }
            if (!result.focused || result.changes.length === 0 || result.contrast < MARK_CONTRAST) {
              weak.push(`${row} / ${look}: ${result.contrast.toFixed(2)}:1`);
            }
          }
        }
        expect(weak).toEqual([]);
      });
    }
  }
});
