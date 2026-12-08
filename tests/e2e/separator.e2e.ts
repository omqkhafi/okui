// SPDX-License-Identifier: Apache-2.0
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { open, rect, toRgba } from "./helpers";

type Dir = "ltr" | "rtl";
type Theme = "light" | "dark";

// The fixtures page, set to a direction and a theme on <html>, as a host does.
async function fixtures(page: Page, dir: Dir = "ltr", theme: Theme = "light") {
  await page.addInitScript((value) => localStorage.setItem("ok-theme", value), theme);
  await open(page, "/lab/separators");
  await page.evaluate((value) => (document.documentElement.dir = value), dir);
}

const attr = (page: Page, testId: string, name: string) =>
  page.getByTestId(testId).getAttribute(name);

test.describe("separator", () => {
  test("is decorative by default, and semantic when asked: roles and orientation", async ({
    page,
  }) => {
    await fixtures(page);
    // The default is `decorative`: no role of its own, and no orientation for assistive technology.
    expect(await attr(page, "default", "role")).toBe("none");
    expect(await attr(page, "default", "aria-orientation")).toBeNull();
    expect(await attr(page, "default", "data-orientation")).toBe("horizontal");
    expect(await attr(page, "default", "data-slot")).toBe("separator");
    // `decorative={false}` is announced as a separator, with the way it runs.
    expect(await attr(page, "semantic", "role")).toBe("separator");
    expect(await attr(page, "semantic", "aria-orientation")).toBe("horizontal");
    expect(await attr(page, "semantic-vertical", "role")).toBe("separator");
    expect(await attr(page, "semantic-vertical", "aria-orientation")).toBe("vertical");
    // A decorative vertical one keeps data-orientation for styling and says nothing else.
    expect(await attr(page, "toolbar-separator", "role")).toBe("none");
    expect(await attr(page, "toolbar-separator", "aria-orientation")).toBeNull();
    expect(await attr(page, "toolbar-separator", "data-orientation")).toBe("vertical");
  });

  test("the accessibility tree has only the semantic separators", async ({ page }) => {
    await fixtures(page);
    // Two semantic ones. The decorative ones, and the <hr> that `render` made decorative, are not in it.
    await expect(page.getByRole("separator")).toHaveCount(2);
    await expect(page.getByRole("separator").first()).toHaveAttribute(
      "aria-orientation",
      "horizontal",
    );
    await expect(page.getByRole("separator").last()).toHaveAttribute(
      "aria-orientation",
      "vertical",
    );
    expect(await attr(page, "rendered", "role")).toBe("none");
    expect(await page.getByTestId("rendered").evaluate((el) => el.localName)).toBe("hr");
  });

  test("is never focusable, by Tab or by a call", async ({ page }) => {
    await fixtures(page);
    for (const testId of ["default", "semantic", "semantic-vertical", "toolbar-separator"]) {
      expect(await attr(page, testId, "tabindex")).toBeNull();
      await page.getByTestId(testId).evaluate((el) => (el as HTMLElement).focus());
      expect(await page.evaluate(() => document.activeElement?.localName)).toBe("body");
    }
    // Walk the whole page with Tab: no separator ever holds the focus.
    const seen = new Set<string>();
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press("Tab");
      seen.add(
        await page.evaluate(() => {
          const el = document.activeElement as HTMLElement;
          return `${el.dataset.slot ?? el.localName}`;
        }),
      );
    }
    expect([...seen]).not.toContain("separator");
    expect([...seen]).toContain("button");
  });

  test("is 1 px of the border color", async ({ page }) => {
    for (const theme of ["light", "dark"] as const) {
      await fixtures(page, "ltr", theme);
      const border = await page.evaluate(() => {
        const probe = document.createElement("div");
        probe.style.backgroundColor = "var(--border)";
        document.body.append(probe);
        const color = getComputedStyle(probe).backgroundColor;
        probe.remove();
        return color;
      });
      for (const testId of ["default", "toolbar-separator"]) {
        const line = page.getByTestId(testId);
        expect(await line.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(border);
        const box = await rect(line);
        expect(Math.min(box.width, box.height)).toBe(1);
      }
      // A horizontal one is as wide as its container; a vertical one is a line a pixel wide.
      const container = await rect(page.getByTestId("block"));
      expect((await rect(page.getByTestId("default"))).width).toBe(container.width);
    }
  });

  test("a vertical one takes the height of a toolbar row", async ({ page }) => {
    for (const dir of ["ltr", "rtl"] as const) {
      await fixtures(page, dir);
      const toolbar = page.getByTestId("toolbar");
      const row = await toolbar.evaluate((el) => {
        const box = el.getBoundingClientRect();
        const style = getComputedStyle(el);
        const inset = (name: string) => Number.parseFloat(style.getPropertyValue(name));
        return {
          top: box.top + inset("border-top-width") + inset("padding-top"),
          bottom: box.bottom - inset("border-bottom-width") - inset("padding-bottom"),
        };
      });
      const line = await rect(page.getByTestId("toolbar-separator"));
      // The tallest control is 48 px, and the line runs the whole row.
      expect(row.bottom - row.top).toBeGreaterThanOrEqual(48);
      expect(line.height).toBeCloseTo(row.bottom - row.top, 0);
      expect(line.top).toBeCloseTo(row.top, 0);
      expect(line.width).toBe(1);
    }
  });

  test("a vertical one sits between words of running text, on one line", async ({ page }) => {
    await fixtures(page);
    const paragraph = page.getByTestId("inline");
    const [text, line, link] = await Promise.all([
      rect(paragraph),
      rect(page.getByTestId("inline-separator")),
      rect(paragraph.locator("a").first()),
    ]);
    // It is at least one em tall, and the paragraph did not break around it.
    const fontSize = await paragraph.evaluate((el) =>
      Number.parseFloat(getComputedStyle(el).fontSize),
    );
    expect(line.height).toBeGreaterThanOrEqual(fontSize);
    expect(text.height).toBeLessThan(fontSize * 2.5);
    expect(line.width).toBe(1);
    // Centered on the line of the words beside it, within a pixel or two.
    expect(Math.abs(line.y - link.y)).toBeLessThanOrEqual(2);
    // And a link in a flex row stretches to the row.
    const nav = await rect(page.getByTestId("nav"));
    const bar = await rect(page.getByTestId("nav").locator("[data-slot=separator]"));
    expect(bar.height).toBeCloseTo(nav.height, 0);
  });

  test("a className wins, and render makes another element", async ({ page }) => {
    await fixtures(page);
    const classed = page.getByTestId("classed");
    expect((await rect(classed)).height).toBe(8);
    expect(await classed.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
      "rgb(1, 2, 3)",
    );
  });

  test("shows in forced colors, where authored backgrounds are replaced", async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "Forced colors emulation is Chromium's");
    await fixtures(page);
    await page.emulateMedia({ forcedColors: "active" });
    const [line, canvas] = await Promise.all([
      page.getByTestId("default").evaluate((el) => getComputedStyle(el).backgroundColor),
      page.evaluate(() => getComputedStyle(document.body).backgroundColor),
    ]);
    expect(await toRgba(page, line)).not.toEqual(await toRgba(page, canvas));
  });

  test("axe finds nothing, in light and dark, in both directions", async ({ page }) => {
    for (const theme of ["light", "dark"] as const) {
      for (const dir of ["ltr", "rtl"] as const) {
        await fixtures(page, dir, theme);
        expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
      }
    }
  });
});
