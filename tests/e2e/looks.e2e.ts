// SPDX-License-Identifier: Apache-2.0
import { expect, test } from "@playwright/test";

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
