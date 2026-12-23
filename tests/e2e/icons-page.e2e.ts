// SPDX-License-Identifier: Apache-2.0
import { expect, test, type Page } from "@playwright/test";

import { CLEAR_CLIPBOARD_PERMISSIONS, open } from "./helpers";

// The axe checks of /en/icons and /ar/icons, in both themes, are in a11y.e2e.ts, which visits every
// page of the content. This file is about what the page does. The lab page is in icons.e2e.ts.

const search = (page: Page) =>
  page.getByRole("searchbox", { name: /^(Search icons|ابحث في الأيقونات)$/ });
const grid = (page: Page) => page.getByRole("grid");
const cell = (page: Page, name: string) => page.locator(`.icons-button[data-icon="${name}"]`);
const drawing = (page: Page, name: string) => cell(page, name).locator("svg[data-ok-icon]");
const panel = (page: Page) => page.locator(".icons-panel");
const count = (page: Page) => page.locator(".icons-bar").getByRole("status");

/** Opens the page and waits for the set to arrive. */
async function openIcons(page: Page, url: string) {
  await open(page, url);
  await expect(grid(page)).toBeVisible();
}

test.describe("the Icons page", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("it is a page of its own: controls, a grid of icons and a panel, not the docs", async ({
    page,
  }) => {
    await openIcons(page, "/en/icons");
    await expect(page.getByRole("heading", { level: 1, name: "Icons" })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Documentation" })).toHaveCount(0);
    await expect(count(page)).toHaveText(/^\d+ icons$/);
    await expect(panel(page)).toContainText("home");
    // Raised surfaces: fill and shadow, no always-on edge.
    await expect(panel(page)).toHaveCSS("border-top-color", "rgba(0, 0, 0, 0)");
    await expect(panel(page)).not.toHaveCSS("box-shadow", "none");
    await expect(page.locator(".icons-bar")).toHaveCSS("border-left-color", "rgba(0, 0, 0, 0)");
    // Only the rows near the window are drawn.
    expect(await page.locator(".icons-button").count()).toBeLessThan(400);
  });

  test("the controls redraw the icons and are held in the address", async ({ page }) => {
    await openIcons(page, "/en/icons");
    await page.getByRole("radio", { name: "Sharp" }).check();
    await expect(drawing(page, "arrow-up")).toHaveAttribute("stroke-linecap", "butt");
    await page.getByRole("radio", { name: "Solid" }).check();
    const [size, stroke] = [
      page.getByRole("slider", { name: "Size" }),
      page.getByRole("slider", { name: "Stroke" }),
    ];
    await size.focus();
    await page.keyboard.press("End");
    await expect(drawing(page, "arrow-up")).toHaveCSS("width", "48px");
    await stroke.focus();
    await page.keyboard.press("End");
    await expect.poll(() => new URL(page.url()).searchParams.get("stroke")).toBe("2.5");
    expect(new URL(page.url()).searchParams.get("shape")).toBe("sharp");
    expect(new URL(page.url()).searchParams.get("style")).toBe("solid");

    await page.getByRole("button", { name: "Reset" }).click();
    await expect.poll(() => new URL(page.url()).search).toBe("");
    await expect(drawing(page, "arrow-up")).toHaveCSS("width", "32px");
  });

  test("a category narrows the grid", async ({ page }) => {
    await openIcons(page, "/en/icons");
    await page.getByRole("combobox", { name: "Category" }).click();
    await page.getByRole("option", { name: "Actions" }).click();
    await expect(count(page)).toHaveText(/ of \d+ icons$/);
    await expect(page.locator(".icons-list h2")).toHaveCount(1);
    await expect.poll(() => new URL(page.url()).searchParams.get("category")).toBe("actions");
  });

  test("an icon's name is in a tooltip, on hover and on focus", async ({ page }) => {
    await openIcons(page, "/en/icons");
    await cell(page, "arrow-up").hover();
    await expect(page.getByRole("tooltip")).toHaveText("arrow-up");
    // The keys open a tooltip, a focus() from script does not: walk to the next cell with an arrow.
    await page.mouse.move(0, 0);
    await expect(page.getByRole("tooltip")).toBeHidden();
    await cell(page, "arrow-up").focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("tooltip")).toHaveText("arrow-down");
    // The shapes and styles are icons, named the same way, and the search says how many it holds.
    await page.getByRole("radio", { name: "Solid" }).hover();
    await expect(page.getByRole("tooltip")).toHaveText("Solid");
    await expect(search(page)).toHaveAttribute("placeholder", /^Search \d+ icons$/);
  });

  test("an address brings the choices back", async ({ page }) => {
    await openIcons(page, "/en/icons?shape=sharp&style=bulk&size=40&color=dc2626&icon=tag");
    await expect(page.getByRole("radio", { name: "Sharp" })).toBeChecked();
    await expect(page.getByRole("radio", { name: "Bulk" })).toBeChecked();
    await expect(panel(page)).toContainText("tag");
    await expect(panel(page)).toContainText("Sharp");
  });

  test("search reads both languages, and says when nothing is found", async ({ page }) => {
    await openIcons(page, "/en/icons");
    await search(page).fill("trash");
    await expect(cell(page, "trash")).toBeVisible();
    await expect(count(page)).toHaveText(/ of \d+ icons$/);
    for (const word of ["سلة", "السلة"]) {
      await search(page).fill(word);
      await expect(cell(page, "trash")).toBeVisible();
    }
    await search(page).fill("qqqq");
    await expect(grid(page)).toHaveCount(0);
    await expect(page.locator(".icons-message")).toContainText("qqqq");
    await page.locator(".icons-message").getByRole("button").click();
    await expect(search(page)).toHaveValue("");
    await expect(grid(page)).toBeVisible();
  });

  test("arrows move in the grid, Enter chooses, and one icon is in the tab order", async ({
    page,
  }) => {
    await openIcons(page, "/en/icons");
    await cell(page, "arrow-up").focus();
    await page.keyboard.press("ArrowRight");
    await expect(cell(page, "arrow-down")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(panel(page)).toContainText("arrow-down");
    await expect.poll(() => new URL(page.url()).searchParams.get("icon")).toBe("arrow-down");
    await expect(page.locator('.icons-button[tabindex="0"]')).toHaveCount(1);

    await page.keyboard.press("ControlOrMeta+End");
    await expect(page.locator(".icons-button:focus")).toBeInViewport();
    await page.keyboard.press("ControlOrMeta+Home");
    await expect(cell(page, "arrow-up")).toBeFocused();
    await expect(cell(page, "arrow-up")).toBeInViewport();
  });

  test("the panel copies the install command and the code", async ({
    page,
    context,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "clipboard permissions are Chromium's");
    await context.grantPermissions([...CLEAR_CLIPBOARD_PERMISSIONS]);
    const clipboard = () => page.evaluate(() => navigator.clipboard.readText());
    await openIcons(page, "/en/icons?icon=tag");

    await panel(page).getByRole("button", { name: "Copy the install command" }).click();
    expect(await clipboard()).toBe("bunx --bun shadcn@latest add @okui/icon-tag");
    await panel(page).getByRole("radio", { name: "npm", exact: true }).check();
    await panel(page).getByRole("button", { name: "Copy the install command" }).click();
    expect(await clipboard()).toBe("npx shadcn@latest add @okui/icon-tag");

    // One copy button, for whichever tab is open.
    await panel(page).getByRole("radio", { name: "React" }).click();
    await panel(page).getByRole("button", { name: "Copy the React code" }).click();
    expect(await clipboard()).toContain('from "@/lib/okui/icons/tag"');
    await panel(page).getByRole("radio", { name: "48 px" }).check();
    await panel(page).getByRole("button", { name: "Copy the React code" }).click();
    expect(await clipboard()).toContain("size={48}");
    await panel(page).getByRole("radio", { name: "SVG" }).click();
    await panel(page).getByRole("button", { name: "Copy the SVG" }).click();
    expect(await clipboard()).toMatch(/^<svg/);
  });

  test("the chosen icon downloads as SVG and as PNG", async ({ page }) => {
    await openIcons(page, "/en/icons?icon=tag");
    for (const format of ["SVG", "PNG"]) {
      const download = page.waitForEvent("download");
      await panel(page)
        .getByRole("button", { name: `Download ${format}` })
        .click();
      // The PNG is asked for at a size of its own.
      if (format === "PNG") await page.getByRole("menuitem", { name: "256 px" }).click();
      expect((await download).suggestedFilename()).toBe(
        `tag-rounded-stroke.${format.toLowerCase()}`,
      );
    }
  });

  test("in Arabic the page reads right to left and direction icons mirror", async ({ page }) => {
    await openIcons(page, "/ar/icons");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(drawing(page, "arrow-right")).toHaveCSS("scale", "-1 1");
    await expect(drawing(page, "arrow-up")).toHaveCSS("scale", "none");
    // The arrow keys follow what is on screen.
    await cell(page, "arrow-up").focus();
    await page.keyboard.press("ArrowLeft");
    await expect(cell(page, "arrow-down")).toBeFocused();
    await search(page).fill("سلة");
    await expect(cell(page, "trash")).toBeVisible();
  });
});

test.describe("the Icons page on a phone", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("the chosen icon opens in a sheet, and closing it returns to the grid", async ({ page }) => {
    await openIcons(page, "/en/icons");
    await expect(panel(page)).toHaveCount(0);
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await cell(page, "arrow-down").focus();
    await page.keyboard.press("Enter");
    const sheet = page.getByRole("dialog", { name: "arrow-down" });
    await expect(sheet).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(sheet).toHaveCount(0);
    await expect(cell(page, "arrow-down")).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      375,
    );
  });

  test("a link to an icon opens its sheet", async ({ page }) => {
    await openIcons(page, "/en/icons?icon=tag");
    await expect(page.getByRole("dialog", { name: "tag" })).toBeVisible();
  });
});
