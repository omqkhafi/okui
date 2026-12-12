// SPDX-License-Identifier: Apache-2.0
import { expect, test, type Page } from "@playwright/test";

import { DEFAULT_CODE } from "../../app/_lib/create-state";
import { CLEAR_CLIPBOARD_PERMISSIONS, open, openSettings } from "./helpers";

// The axe checks of /en/create and /ar/create, in both themes, are in a11y.e2e.ts, which visits every
// page of the content. This file is about what the page does.

const canvas = (page: Page) => page.getByTestId("create-canvas");
const frame = (page: Page) => page.locator(".create-frame");
const bar = (page: Page) => page.locator(".create-bar");
const code = (page: Page) => bar(page).locator(".create-chip").first();
const command = (page: Page) => page.locator(".create-command");
const controls = (page: Page) => page.getByRole("region", { name: /^(Customize|خصّص)$/ });
// Picks a color in the combobox of a color choice: it opens, the name filters, the option is chosen.
const pick = async (page: Page, group: "Base color" | "Accent color", name: string) => {
  const field = controls(page).getByRole("combobox", { name: group });
  await field.click();
  await field.fill(name);
  await page.getByRole("option", { name, exact: true }).click();
  await expect(page.getByRole("listbox")).toBeHidden();
  await expect(field).toHaveValue(name);
};
const frameSwitch = (page: Page, group: RegExp, name: string) =>
  frame(page).getByRole("radiogroup", { name: group }).getByRole("radio", { name });
const scene = (page: Page, name: string) =>
  frame(page)
    .getByRole("radiogroup", { name: /^(Screen|الشاشة)$/ })
    .getByRole("radio", { name });
const stored = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem("ok-preview-settings") ?? "{}"));

test.describe("the Create page", () => {
  test("it sits under the site's own header: the Customize bar, then the options bar, then the frame at full width", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, "/en/create");
    await expect(page.getByRole("heading", { level: 1, name: "Create" })).toBeVisible();
    const header = page.getByRole("banner");
    await expect(header.getByRole("navigation", { name: "Main" })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Documentation" })).toHaveCount(0);
    // There is no sidebar: the page has no complementary region.
    await expect(page.getByRole("complementary")).toHaveCount(0);
    const [dock, top, box] = await Promise.all([
      controls(page).boundingBox(),
      bar(page).boundingBox(),
      frame(page).boundingBox(),
    ]);
    // The Customize bar is above the options bar, which is above the frame; the frame has the width of the page.
    expect(dock!.y + dock!.height).toBeLessThanOrEqual(top!.y + 1);
    expect(top!.y + top!.height).toBeLessThanOrEqual(box!.y);
    expect(box!.width).toBeGreaterThan(1300);
    await expect(code(page)).toHaveText(DEFAULT_CODE);
    // The first screen is a dashboard, and it is a real one.
    await expect(canvas(page).getByRole("heading", { name: "Overview" })).toBeVisible();
    await expect(canvas(page).getByRole("table", { name: "Orders" })).toBeVisible();
  });

  test("the bars use the library's small controls, and the Customize bar is one row on a wide window", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, "/en/create");
    const heights = async (locator: ReturnType<Page["locator"]>) =>
      await locator.evaluateAll((els) =>
        els.map((el) => Math.round(el.getBoundingClientRect().height)),
      );
    const row = new Set([
      ...(await heights(bar(page).locator(".create-chip, .create-actions button:visible"))),
      ...(await heights(frame(page).locator(".create-frame-bar [role=radiogroup]"))),
      ...(await heights(controls(page).locator("[role=radiogroup], [data-slot=select-field]"))),
    ]);
    expect([...row]).toEqual([28]);
    const tops = async (locator: ReturnType<Page["locator"]>) =>
      new Set(
        await locator.evaluateAll((els) =>
          els.map((el) => Math.round(el.getBoundingClientRect().top)),
        ),
      );
    const middles = async (locator: ReturnType<Page["locator"]>) =>
      new Set(
        await locator.evaluateAll((els) =>
          els.map((el) => {
            const box = el.getBoundingClientRect();
            return Math.round(box.top + box.height / 2);
          }),
        ),
      );
    expect((await tops(frame(page).locator(".create-frame-bar [role=radiogroup]"))).size).toBe(1);
    expect(
      (
        await middles(
          controls(page).locator("[role=radiogroup], [data-slot=select-field], .dock-end button"),
        )
      ).size,
    ).toBe(1);
    expect((await tops(bar(page).locator(".create-chip, .create-bar button:visible"))).size).toBe(
      1,
    );
  });

  test("the bar holds the look only, in order, with the note on contrast behind an info button", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, "/en/create");
    const dock = controls(page);
    const names = await dock
      .locator("[role=radiogroup], [role=combobox]")
      .evaluateAll((els) => els.map((el) => el.getAttribute("aria-label")));
    expect(names).toEqual([
      "Variant",
      "Shape",
      "Radius",
      "Focus ring",
      "Base color",
      "Accent color",
    ]);
    // The colors are comboboxes with the chosen name, and the radius shows all four of its steps.
    await expect(dock.getByRole("combobox", { name: "Base color" })).toHaveValue("Neutral");
    const accentField = dock.getByRole("combobox", { name: "Accent color" });
    // The no-accent choice is one word in the field; its long form is the hover hint and the description.
    await expect(accentField).toHaveValue("Same");
    await expect(accentField).toHaveAttribute("title", /^Same as base/);
    await expect(accentField).toHaveAttribute("aria-description", /Same as base/);
    // Both fields are the same, small width, and the longest color name still fits in either.
    const baseField = dock.getByRole("combobox", { name: "Base color" });
    const [a, b] = await Promise.all([accentField.boundingBox(), baseField.boundingBox()]);
    expect(a!.width).toBe(b!.width);
    expect(a!.width).toBeLessThanOrEqual(124);
    for (const name of ["Emerald", "Fuchsia", "Indigo"]) {
      await accentField.click();
      await accentField.fill(name);
      await page.getByRole("option", { name, exact: true }).click();
      expect(await accentField.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    }
    const radius = dock.getByRole("radiogroup", { name: "Radius" });
    await expect(radius.getByRole("radio")).toHaveCount(4);
    expect(await radius.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    for (const field of [
      dock.getByRole("combobox", { name: "Base color" }),
      dock.getByRole("combobox", { name: "Accent color" }),
    ]) {
      expect(await field.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    }
    await expect(dock.getByText("Color mode")).toHaveCount(0);
    await expect(dock.getByText("Direction")).toHaveCount(0);
    // The note is in a tooltip of the info button, not a line of the bar.
    expect(await dock.getByText("4.5:1").isVisible()).toBe(false);
    await dock.getByRole("button", { name: "About contrast" }).hover();
    await expect(page.getByRole("tooltip")).toContainText("4.5:1");
    // Shuffle and Start over are the last controls of the row.
    const last = dock.locator(".dock-end button");
    await expect(last).toHaveCount(3);
    await expect(last.nth(1)).toHaveAccessibleName("Shuffle");
    await expect(last.nth(2)).toHaveAccessibleName("Start over");
  });

  test("the bar is docked under the floating header like the Colors toolbar, and stays while the page scrolls", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, "/en/create");
    const dock = controls(page);
    // At the top of the page it is a plain toolbar: no ground, no shadow.
    await expect(dock).not.toHaveAttribute("data-stuck", "");
    await expect(dock).toHaveClass(/docked-bar/);
    await expect(dock).toHaveCSS("box-shadow", /^(none|rgba\(0, 0, 0, 0\) 0px 0px 0px 0px)$/);
    await page.mouse.wheel(0, 700);
    await expect(dock).toHaveAttribute("data-stuck", "");
    const header = page.locator(".site-header");
    await expect(header).toHaveAttribute("data-floating", "");
    // Its width and place are the header bar's, its top edge is behind it and it hangs below.
    await expect
      .poll(async () => {
        const [d, h] = await Promise.all([
          dock.boundingBox(),
          page.locator(".site-header-bar").boundingBox(),
        ]);
        return [
          Math.round(d!.x) === Math.round(h!.x),
          Math.round(d!.width) === Math.round(h!.width),
          d!.y < h!.y + h!.height,
          d!.y + d!.height > h!.y + h!.height + 20,
        ];
      })
      .toEqual([true, true, true, true]);
    const style = await dock.evaluate((el) => {
      const css = getComputedStyle(el);
      return {
        top: css.borderStartStartRadius,
        bottom: css.borderEndStartRadius,
        shadow: css.boxShadow,
        blur: css.backdropFilter,
        z: Number(css.zIndex),
        position: css.position,
      };
    });
    expect(style.top).toBe("0px");
    expect(parseFloat(style.bottom)).toBeGreaterThan(0);
    expect(style.shadow).not.toBe("none");
    expect(style.blur).toContain("blur");
    expect(style.position).toBe("sticky");
    expect(style.z).toBeLessThan(
      Number(await header.evaluate((el) => getComputedStyle(el).zIndex)),
    );
    // It is the same bar as the Colors page's: one shared component and one stylesheet.
    await open(page, "/en/colors");
    await expect(page.locator(".colors-bar")).toHaveClass(/docked-bar/);
  });

  test("the options bar is a second deck under the Customize bar: narrower, lower, softer, and behind it", async ({
    page,
  }) => {
    for (const width of [1440, 1100]) {
      await page.setViewportSize({ width, height: 900 });
      await open(page, "/en/create");
      const first = controls(page);
      const second = bar(page);
      await expect(second).toHaveClass(/docked-bar/);
      await page.mouse.wheel(0, 700);
      await expect(first).toHaveAttribute("data-stuck", "");
      await expect(second).toHaveAttribute("data-stuck", "");
      const header = page.locator(".site-header");
      await expect
        .poll(async () => {
          const [a, b] = await Promise.all([first.boundingBox(), second.boundingBox()]);
          return [
            // a few pixels narrower on each side, so it reads as the lower layer
            a!.x < b!.x && b!.x - a!.x <= 8,
            a!.width > b!.width && a!.width - b!.width <= 16,
            // its top edge is behind the first bar, and it hangs below it
            b!.y < a!.y + a!.height && b!.y > a!.y,
            b!.y + b!.height > a!.y + a!.height + 20,
          ];
        })
        .toEqual([true, true, true, true]);
      const look = (loc: typeof first) =>
        loc.evaluate((el) => {
          const css = getComputedStyle(el);
          return {
            z: Number(css.zIndex),
            top: css.borderStartStartRadius,
            bottom: css.borderEndStartRadius,
            shadow: css.boxShadow,
            blur: css.backdropFilter,
          };
        });
      const [a, b, h] = [
        await look(first),
        await look(second),
        Number(await header.evaluate((el) => getComputedStyle(el).zIndex)),
      ];
      // Three decks, front to back: header, first bar, second bar.
      expect(b.z).toBeLessThan(a.z);
      expect(a.z).toBeLessThan(h);
      expect(b.top).toBe("0px");
      expect(parseFloat(b.bottom)).toBeGreaterThan(0);
      expect(b.blur).toContain("blur");
      // Its own, softer shadow: not the first bar's.
      expect(b.shadow).not.toBe("none");
      expect(b.shadow).not.toBe(a.shadow);
      // The preview is not covered when it is scrolled to, or when a control in it takes focus.
      await page.evaluate(() => document.getElementById("create-preview")!.scrollIntoView());
      await expect
        .poll(async () => {
          const [p, s2] = await Promise.all([
            page.locator("#create-preview").boundingBox(),
            second.boundingBox(),
          ]);
          return p!.y >= s2!.y + s2!.height - 1;
        })
        .toBe(true);
    }
  });

  test("going back to the top always undocks both bars, however the page gets there", async ({
    page,
  }) => {
    test.setTimeout(150_000);
    for (const [url, width] of [
      ["/en/create", 1440],
      ["/ar/create", 1440],
      ["/en/create", 800],
    ] as const) {
      await page.setViewportSize({ width, height: 900 });
      await open(page, url);
      // At 800 the Customize bar is hidden and only the options bar docks.
      const watch = width >= 1024 ? [controls(page), bar(page)] : [bar(page)];
      const down = async () => {
        await page.evaluate(() => window.scrollTo(0, 900));
        for (const b of watch) await expect(b).toHaveAttribute("data-stuck", "");
      };
      const top = async () => {
        for (const b of watch) await expect(b).not.toHaveAttribute("data-stuck", "");
        await page.waitForTimeout(500);
        for (const b of watch) await expect(b).not.toHaveAttribute("data-stuck", "");
        expect(await page.evaluate(() => window.scrollY)).toBe(0);
      };
      // A jump, the keyboard, and a wheel flick.
      await down();
      await page.evaluate(() => window.scrollTo(0, 0));
      await top();
      await down();
      await page.keyboard.press("Home");
      await top();
      await down();
      await page.mouse.wheel(0, -5000);
      await top();
      // Straight back up in the middle of the docking transition, the way a fast flick does.
      for (const wait of [0, 40, 120, 250]) {
        await page.evaluate(() => window.scrollTo(0, 900));
        await page.waitForTimeout(wait);
        await page.evaluate(() => window.scrollTo(0, 0));
        await top();
      }
      // A flick: the wheel's steps back up across the point where the bars dock, at several paces.
      for (const pace of [8, 16, 33, 70]) {
        await page.evaluate(() => window.scrollTo(0, 900));
        await page.waitForTimeout(400);
        await page.evaluate(async (ms) => {
          for (let y = 900; y >= 0; y -= 45) {
            window.scrollTo(0, y);
            await new Promise((resolve) => setTimeout(resolve, ms));
          }
          window.scrollTo(0, 0);
        }, pace);
        await top();
      }
      // Many small steps, down and up, in one frame each.
      await page.evaluate(async () => {
        const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
        for (let y = 0; y <= 900; y += 150) {
          window.scrollTo(0, y);
          await frame();
        }
        for (let y = 900; y >= 0; y -= 300) {
          window.scrollTo(0, y);
          await frame();
        }
      });
      await top();
      // A reload in the middle of the page restores the scroll, and the way back is the same.
      await down();
      await page.reload();
      await page.locator("html[data-hydrated]").waitFor({ state: "attached" });
      // Wherever the restored scroll landed, the bars agree with it: both docked or both not.
      await page.waitForTimeout(500);
      const states = await Promise.all(
        watch.map((b) => b.evaluate((el) => el.hasAttribute("data-stuck"))),
      );
      expect(new Set(states).size).toBe(1);
      await page.keyboard.press("Home");
      await top();
    }
  });

  test("on a phone the options bar docks right under the header and the Customize button is in reach", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await open(page, "/en/create");
    await page.mouse.wheel(0, 600);
    const second = bar(page);
    await expect(second).toHaveAttribute("data-stuck", "");
    const [h, b] = await Promise.all([
      page.locator(".site-header-bar").boundingBox(),
      second.boundingBox(),
    ]);
    expect(b!.y).toBeLessThan(h!.y + h!.height);
    expect(b!.y + b!.height).toBeGreaterThan(h!.y + h!.height + 20);
    // The title, then Customize, are the first things of the row: no sideways scroll to reach them.
    const button = second.getByRole("button", { name: "Customize" });
    await expect(button).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      375,
    );
  });

  test("below the bar's room it scrolls sideways in one row, and a phone has the Customize button instead", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1100, height: 800 });
    await open(page, "/en/create");
    const dock = controls(page);
    await expect(dock).toBeVisible();
    expect(await dock.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
    expect(await dock.evaluate((el) => getComputedStyle(el).flexWrap)).toBe("nowrap");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      1100,
    );
  });

  test("each choice is the right control: segmented for variant, shape, radius and ring, comboboxes for the colors", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, "/en/create");
    const panel = controls(page);
    for (const [name, count] of [
      ["Variant", 3],
      ["Shape", 3],
      ["Radius", 4],
      ["Focus ring", 2],
    ] as const) {
      await expect(panel.getByRole("radiogroup", { name }).getByRole("radio")).toHaveCount(count);
    }
    // Colors are comboboxes: a dot and a name, searchable, grouped, with Same (as base) first.
    const accent = panel.getByRole("combobox", { name: "Accent color" });
    await accent.click();
    const options = page.getByRole("option");
    await expect(options.first()).toHaveAccessibleName("Same");
    await expect(options.first()).toHaveAttribute("title", /Same as base/);
    await expect(options).toHaveCount(19);
    await expect(options.first()).toHaveAttribute("aria-selected", "true");
    await expect(options.last()).toHaveAccessibleName("Custom");
    await expect(page.getByRole("listbox").getByText("Colors", { exact: true })).toBeVisible();
    // Typing filters, the arrows move, Enter chooses.
    await accent.fill("ro");
    await expect(options).toHaveCount(1);
    await expect(options.first()).toHaveAccessibleName("Rose");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(accent).toHaveValue("Rose");
    expect(await stored(page)).toEqual({});
    // Escape closes the list and keeps the choice.
    await accent.click();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("listbox")).toBeHidden();
    await expect(accent).toHaveValue("Rose");
    const base = panel.getByRole("combobox", { name: "Base color" });
    await base.click();
    await expect(options).toHaveCount(10);
    await page.keyboard.press("Escape");
    await expect(panel.getByRole("radio", { name: "Extra large" })).toBeAttached();
  });

  test("every choice changes the preview and the code, and the address holds it", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, "/en/create");
    const panel = controls(page);
    await expect(canvas(page)).toHaveAttribute("data-ok-shape", "rounded");

    await panel.getByRole("radio", { name: "Pill", exact: true }).check();
    await expect(canvas(page)).toHaveAttribute("data-ok-shape", "pill");
    // Sharp has no corners, so it hides the radius choice.
    await panel.getByRole("radio", { name: "Sharp", exact: true }).check();
    await expect(canvas(page)).toHaveAttribute("data-ok-shape", "sharp");
    await expect(panel.getByRole("radiogroup", { name: "Radius" })).toBeHidden();
    await panel.getByRole("radio", { name: "Rounded", exact: true }).check();
    await panel.getByRole("radio", { name: "Large", exact: true }).check();
    await expect(canvas(page)).toHaveCSS("--ok-radius", "0.75rem");

    await panel.getByRole("radio", { name: "Soft", exact: true }).check();
    await panel.getByRole("radio", { name: "On", exact: true }).click();

    await pick(page, "Base color", "Zinc");
    await pick(page, "Accent color", "Blue");
    await expect(canvas(page)).toHaveAttribute("data-ok-colors", "");
    // The generator's blue is what the primary button wears.
    await expect
      .poll(() =>
        canvas(page)
          .getByRole("button", { name: "Export" })
          .evaluate((el) => getComputedStyle(el).backgroundColor),
      )
      .toMatch(/^(oklch|rgb|color)/);

    // The choices are the page's own: nothing reaches the site's stored settings.
    expect(await stored(page)).toEqual({});
    const preset = await code(page).textContent();
    expect(preset).not.toBe(DEFAULT_CODE);
    expect(new URL(page.url()).searchParams.get("preset")).toBe(preset);
    await expect(command(page)).toContainText(`/r/preset/${preset}.json`);
  });

  test("a color of your own is used, kept readable, and shared in the code", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, "/en/create");
    const panel = controls(page);
    await panel.getByRole("combobox", { name: "Accent color" }).click();
    await page.getByRole("option", { name: "Custom", exact: true }).click();
    // The editor and the note on contrast open in a small panel beside the field.
    const own = page.getByRole("dialog", { name: "Accent color: Custom" });
    await expect(own).toContainText("4.5:1");
    const hex = own.getByRole("textbox", { name: "Hex color" });
    await hex.fill("#fde047");
    // A very light yellow cannot carry white text: the page says its color moved.
    await expect(own.getByRole("status").filter({ hasText: "4.5:1" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(own).toBeHidden();
    await panel.getByRole("combobox", { name: "Base color" }).click();
    await page.getByRole("option", { name: "Custom", exact: true }).click();
    const base = page.getByRole("dialog", { name: "Base color: Custom" });
    await expect(base.getByRole("slider", { name: "Hue" })).toBeVisible();
    await page.keyboard.press("Escape");
    const preset = (await code(page).textContent())!;
    expect(preset.length).toBeGreaterThan(DEFAULT_CODE.length);
    await page.reload();
    await page.locator("html[data-hydrated]").waitFor({ state: "attached" });
    await expect(code(page)).toHaveText(preset);
    expect(await stored(page)).toEqual({});
    await expect(canvas(page)).toHaveAttribute("data-ok-colors", "");
  });

  test("a shared link restores the look, Shuffle changes it and Start over clears it", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, "/en/create");
    await controls(page).getByRole("radio", { name: "Pill", exact: true }).check();
    await pick(page, "Accent color", "Rose");
    const preset = (await code(page).textContent())!;

    // A visitor with nothing stored opens the link and sees the same look, screen and view.
    const other = await page
      .context()
      .browser()!
      .newContext({ viewport: { width: 1440, height: 900 } });
    const visitor = await other.newPage();
    await open(visitor, `/en/create?preset=${preset}&scene=inbox&device=tablet&mode=dark&dir=rtl`);
    await expect(canvas(visitor)).toHaveAttribute("data-ok-shape", "pill");
    await expect(code(visitor)).toHaveText(preset);
    await expect(visitor.locator(".create-stage")).toHaveAttribute("data-device", "tablet");
    await expect(canvas(visitor)).toHaveClass(/dark/);
    await expect(canvas(visitor)).toHaveAttribute("dir", "rtl");
    await expect(scene(visitor, "Inbox")).toBeChecked();
    await other.close();

    // Shuffle and Start over are icon buttons at the end of the bar.
    const head = controls(page);
    await head.getByRole("button", { name: "Shuffle" }).click();
    await expect(code(page)).not.toHaveText(preset);
    await head.getByRole("button", { name: "Start over" }).click();
    await expect(code(page)).toHaveText(DEFAULT_CODE);
    await expect(page).toHaveURL(/\/en\/create$/);
    await expect(head.getByRole("button", { name: "Start over" })).toBeDisabled();
  });

  test("Customize and the site's Preview settings are separate: each changes only its own", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.addInitScript(() => localStorage.setItem("ok-theme", "light"));
    await open(page, "/en/create");
    const header = page.getByRole("banner");
    const chrome = () =>
      Promise.all([
        header.evaluate(
          (el) => getComputedStyle(el.querySelector(".site-header-bar")!).borderRadius,
        ),
        page.locator("html").getAttribute("data-ok-shape"),
        controls(page)
          .locator("[data-slot=select-field]")
          .first()
          .evaluate((el) => getComputedStyle(el).borderRadius),
        page
          .getByRole("button", { name: "Copy preset code" })
          .evaluate((el) => getComputedStyle(el).borderRadius),
        page
          .getByRole("button", { name: "Copy preset code" })
          .evaluate((el) => getComputedStyle(el).backgroundColor),
      ]);
    const before = await chrome();

    // Customize changes the frame, and nothing outside it: not the page, its bars or the header.
    await controls(page).getByRole("radio", { name: "Pill", exact: true }).check();
    await pick(page, "Accent color", "Rose");
    await controls(page).getByRole("radio", { name: "Soft", exact: true }).check();
    await expect(canvas(page)).toHaveAttribute("data-ok-shape", "pill");
    await expect(canvas(page)).toHaveAttribute("data-ok-colors", "");
    expect(await chrome()).toEqual(before);
    expect(await stored(page)).toEqual({});

    // The sheet in the header changes the site, and not the frame or the page's own look.
    const preset = await code(page).textContent();
    const frameAccent = await canvas(page)
      .getByRole("button", { name: "Export" })
      .evaluate((el) => getComputedStyle(el).backgroundColor);
    const sheet = await openSettings(page);
    await sheet.getByRole("radio", { name: "Sharp", exact: true }).check();
    await sheet.getByRole("radio", { name: "Dark" }).check();
    await sheet.getByRole("combobox", { name: "Accent color" }).click();
    await page.getByRole("option", { name: "Teal" }).click();
    await expect(canvas(page)).toHaveAttribute("data-ok-shape", "pill");
    await expect(canvas(page)).not.toHaveClass(/dark/);
    await expect(code(page)).toHaveText(preset!);
    expect(new URL(page.url()).searchParams.get("preset")).toBe(preset);
    // The frame's accent is its own, so it is the same after the site chose Teal.
    const accent = () =>
      canvas(page)
        .getByRole("button", { name: "Export" })
        .evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(await accent()).toBe(frameAccent);
    await page.keyboard.press("Escape");
    expect(await accent()).toBe(frameAccent);
    expect(await stored(page)).toMatchObject({ shape: "sharp", theme: "dark" });
    expect(await stored(page)).not.toMatchObject({ accent: "rose" });

    // The site's choices are not where this page starts from: a new visit shows the default look.
    await open(page, "/en/create");
    await expect(canvas(page)).toHaveAttribute("data-ok-shape", "rounded");
    await expect(canvas(page)).not.toHaveAttribute("data-ok-colors", "");
    await expect(code(page)).toHaveText(DEFAULT_CODE);
    await expect(page).toHaveURL(/\/en\/create$/);
  });

  test("the live examples of the docs keep the site's settings, not the page's look", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, "/en/create");
    await controls(page).getByRole("radio", { name: "Bare", exact: true }).check();
    await pick(page, "Accent color", "Teal");
    await open(page, "/en/docs/components/input");
    expect(await stored(page)).toEqual({});
    await expect(page.getByTestId("preview").first()).not.toHaveAttribute("data-ok-colors", "");
    await expect(page.getByTestId("preview").first()).toHaveAttribute("data-ok-shape", "rounded");
  });

  test("the Customize button shows only where the bar is gone, as a button with its name", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, "/en/create");
    await expect(bar(page).getByRole("button", { name: "Customize" })).toBeHidden();
    await page.setViewportSize({ width: 900, height: 900 });
    await expect(controls(page)).toBeHidden();
    await expect(bar(page).getByRole("button", { name: "Customize" })).toBeVisible();
    await expect(bar(page).getByRole("button", { name: "Customize" })).toHaveText("Customize");
  });

  test("the direction switch flips the preview and its language, and not the page or the preset", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, "/en/create");
    const preset = await code(page).textContent();
    await expect(canvas(page)).toHaveAttribute("dir", "ltr");
    await frameSwitch(page, /Preview direction/, "Right to left").click();
    await expect(canvas(page)).toHaveAttribute("dir", "rtl");
    await expect(canvas(page)).toHaveAttribute("lang", "ar");
    // The screen's own text is Arabic, from its labels to its names.
    await expect(canvas(page).getByRole("heading", { name: "نظرة عامة" })).toBeVisible();
    await expect(canvas(page).getByText("ليلى حسن").first()).toBeVisible();
    await expect(canvas(page).getByText("Overview", { exact: true })).toHaveCount(0);
    // The page around it, and the preset, do not change; the address says what the view is.
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(code(page)).toHaveText(preset!);
    expect(new URL(page.url()).searchParams.get("preset")).toBeNull();
    expect(new URL(page.url()).searchParams.get("dir")).toBe("rtl");
    expect(await stored(page)).not.toHaveProperty("dir", "rtl");
    await page.reload();
    await page.locator("html[data-hydrated]").waitFor({ state: "attached" });
    await expect(canvas(page)).toHaveAttribute("dir", "rtl");
    await frameSwitch(page, /Preview direction/, "Left to right").click();
    await expect(canvas(page)).toHaveAttribute("lang", "en");
    await expect(page).not.toHaveURL(/dir=/);
    await expect(canvas(page).getByRole("heading", { name: "Overview" })).toBeVisible();
  });

  test("the color mode switch changes the preview only, and not the preset or the page", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.addInitScript(() => localStorage.setItem("ok-theme", "light"));
    await open(page, "/en/create");
    const preset = await code(page).textContent();
    const header = page.getByRole("banner");
    const before = await header.evaluate((el) => getComputedStyle(el).backgroundColor);
    await frameSwitch(page, /Preview color mode/, "Dark").click();
    await expect(canvas(page)).toHaveClass(/dark/);
    await expect(page.locator("html")).not.toHaveClass(/dark/);
    expect(await header.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(before);
    await expect(code(page)).toHaveText(preset!);
    expect(new URL(page.url()).searchParams.get("mode")).toBe("dark");
    expect(new URL(page.url()).searchParams.get("preset")).toBeNull();
    expect(await stored(page)).not.toHaveProperty("theme", "dark");
    await pick(page, "Accent color", "Red");
    await expect(page.locator("html")).not.toHaveClass(/dark/);
    await frameSwitch(page, /Preview color mode/, "Light").click();
    await expect(canvas(page)).not.toHaveClass(/dark/);
  });

  test("the width of the preview follows the device, and the screen fills the frame on a desktop", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, "/en/create");
    const desktop = (await canvas(page).boundingBox())!.width;
    expect(desktop).toBeCloseTo((await frame(page).boundingBox())!.width, -1);
    await frameSwitch(page, /Preview width/, "Tablet").click();
    await expect.poll(async () => (await canvas(page).boundingBox())!.width).toBe(768);
    // At the tablet's width the dashboard has no sidebar, and a button for the menu instead.
    await expect(canvas(page).getByRole("navigation", { name: "Acme" })).toBeHidden();
    await expect(canvas(page).getByRole("button", { name: "Open the menu" })).toBeVisible();
    await frameSwitch(page, /Preview width/, "Mobile").click();
    await expect.poll(async () => (await canvas(page).boundingBox())!.width).toBe(384);
    await frameSwitch(page, /Preview width/, "Desktop").click();
    await expect
      .poll(async () => (await canvas(page).boundingBox())!.width)
      .toBeCloseTo(desktop, -1);
    await expect(canvas(page).getByRole("navigation", { name: "Acme" })).toBeVisible();
  });

  test("copy buttons copy the code, the command and the link", async ({ page, context }) => {
    await context.grantPermissions([...CLEAR_CLIPBOARD_PERMISSIONS]);
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, "/en/create");
    const read = () => page.evaluate(() => navigator.clipboard.readText());
    await page.getByRole("button", { name: "Copy preset code" }).click();
    expect(await read()).toBe(DEFAULT_CODE);
    await page.getByRole("button", { name: "Copy the install command" }).click();
    expect(await read()).toBe(
      `bunx --bun shadcn@latest init --preset https://ui.omqkhafi.dev/r/preset/${DEFAULT_CODE}.json`,
    );
    await page.getByRole("combobox", { name: "Package manager" }).click();
    await page.getByRole("option", { name: "pnpm" }).click();
    await expect(command(page)).toContainText("pnpm dlx shadcn@latest init --preset ");
    await page.getByRole("button", { name: "Copy the install command" }).click();
    expect((await read()).startsWith("pnpm dlx shadcn@latest init --preset ")).toBe(true);
    await controls(page).getByRole("radio", { name: "Pill", exact: true }).check();
    await scene(page, "Inbox").click();
    await frameSwitch(page, /Preview color mode/, "Dark").click();
    await frameSwitch(page, /Preview direction/, "Right to left").click();
    await page.getByRole("button", { name: "Copy share link" }).click();
    // The link holds the preset and, apart from it, which screen and how it is shown.
    expect(await read()).toBe(
      `https://ui.omqkhafi.dev/en/create?preset=${await code(page).textContent()}&scene=inbox&mode=dark&dir=rtl`,
    );
  });

  test("on a phone the choices open in a sheet that traps focus and closes with Escape", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await open(page, "/en/create");
    await expect(controls(page)).toBeHidden();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      375,
    );
    // The bar and the frame's bar are there; only the width choice is not, as the screen is that wide.
    await expect(frame(page)).toBeVisible();
    await expect(page.getByRole("radiogroup", { name: "Preview width" })).toBeHidden();
    await expect(frameSwitch(page, /Preview direction/, "Right to left")).toBeVisible();
    // The screens scroll sideways in their bar; the canvas is the width of the phone.
    expect((await canvas(page).boundingBox())!.width).toBeLessThanOrEqual(375);
    const trigger = page.getByRole("button", { name: "Customize" });
    await trigger.click();
    const sheet = page.getByRole("dialog", { name: "Customize" });
    await expect(sheet).toBeVisible();
    await sheet.getByRole("radio", { name: "Pill", exact: true }).check();
    await expect(canvas(page)).toHaveAttribute("data-ok-shape", "pill");
    // Each group of the sheet has a reset that is there only while the choice differs.
    await expect(sheet.getByRole("button", { name: "Reset Variant" })).toHaveCount(0);
    await sheet.getByRole("button", { name: "Reset Shape" }).click();
    await expect(canvas(page)).toHaveAttribute("data-ok-shape", "rounded");
    await expect(sheet.getByRole("button", { name: "Reset Shape" })).toHaveCount(0);
    await sheet.getByRole("radio", { name: "Pill", exact: true }).check();
    // The note on contrast is at the end of the sheet as well.
    await expect(sheet.locator(".create-foot")).toHaveCount(1);
    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("reduced motion: the preview changes at once, with no transition running", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, "/en/create");
    await frameSwitch(page, /Preview width/, "Tablet").click();
    await expect(canvas(page)).toHaveCSS("transition-duration", "0s");
  });
});

// The screens are made the way an app is made, so each one is exercised as an app is used.
test.describe("the screens", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
  });

  test("the switch lists five screens, loads the one asked and keeps it in the address", async ({
    page,
  }) => {
    await open(page, "/en/create");
    const names = await frame(page)
      .getByRole("radiogroup", { name: "Screen" })
      .getByRole("radio")
      .evaluateAll((els) =>
        els.map((el) => el.getAttribute("aria-label") ?? el.textContent?.trim()),
      );
    expect(names).toEqual(["Dashboard", "Settings", "Sign in", "Inbox", "Billing"]);
    await scene(page, "Settings").click();
    await expect(canvas(page).getByRole("heading", { name: "Profile" })).toBeVisible();
    expect(new URL(page.url()).searchParams.get("scene")).toBe("settings");
    await scene(page, "Dashboard").click();
    await expect(page).not.toHaveURL(/scene=/);
    await open(page, "/en/create?scene=billing");
    await expect(canvas(page).getByRole("heading", { name: "Upgrade your plan" })).toBeVisible();
    await expect(scene(page, "Billing")).toBeChecked();
    // A wrong name is the default screen, not an error.
    await open(page, "/en/create?scene=checkout");
    await expect(canvas(page).getByRole("heading", { name: "Overview" })).toBeVisible();
  });

  test("dashboard: the orders filter, the empty state, the selection and the row menu", async ({
    page,
  }) => {
    await open(page, "/en/create");
    const table = canvas(page).getByRole("table", { name: "Orders" });
    await expect(table.getByRole("row")).toHaveCount(6);
    await canvas(page).getByRole("searchbox", { name: "Filter by customer" }).fill("noor");
    await expect(table.getByRole("row")).toHaveCount(2);
    await canvas(page).getByRole("searchbox", { name: "Filter by customer" }).fill("zzz");
    await expect(canvas(page).getByText("No orders found")).toBeVisible();
    await canvas(page).getByRole("button", { name: "Clear filters" }).click();
    await expect(table.getByRole("row")).toHaveCount(6);
    await table.getByRole("checkbox", { name: "#4021 Omar Said" }).check();
    await expect(canvas(page).getByText("1 of 5 selected")).toBeVisible();
    await table.getByRole("checkbox", { name: "Select all" }).check();
    await expect(canvas(page).getByText("5 of 5 selected")).toBeVisible();
    await table.getByRole("button", { name: "Actions: #4021" }).click();
    await page.getByRole("menuitem", { name: "Copy order ID" }).click();
    await expect(page.getByText("Order ID copied")).toBeVisible();
  });

  test("dashboard: the chart range switches between a year and six months", async ({ page }) => {
    await open(page, "/en/create");
    const chart = canvas(page).getByRole("img", { name: "Revenue" });
    const bars = () => chart.locator("[data-bar]").count();
    expect(await bars()).toBe(12);
    await canvas(page).getByRole("radio", { name: "6 months" }).click();
    await expect.poll(bars).toBe(6);
  });

  test("settings: a wrong email says so, a disabled switch stays off, and deleting the account asks first", async ({
    page,
  }) => {
    await open(page, "/en/create?scene=settings");
    const email = canvas(page).locator('input[type="email"]');
    await email.fill("layla");
    await canvas(page).getByRole("button", { name: "Save changes" }).click();
    await expect(canvas(page).getByText("Enter a valid email address.")).toBeVisible();
    await email.fill("layla@acme.com");
    await canvas(page).getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByText("Profile saved")).toBeVisible();
    await expect(canvas(page).getByRole("switch", { name: "Text message" })).toBeDisabled();
    await canvas(page).getByRole("switch", { name: "Push notifications" }).click();
    await expect(
      canvas(page).getByRole("switch", { name: "Push notifications" }),
    ).not.toBeChecked();
    // Confirm Morph asks first and does nothing until it is confirmed.
    await canvas(page).getByRole("button", { name: "Delete account" }).click();
    await expect(canvas(page).getByRole("group", { name: "Delete your account?" })).toBeVisible();
    await expect(canvas(page).getByRole("button", { name: "Delete", exact: true })).toBeVisible();
    // Escape is no, and nothing is deleted.
    await page.keyboard.press("Escape");
    await expect(canvas(page).getByRole("button", { name: "Delete account" })).toBeVisible();
  });

  test("sign in: empty fields are named, a wrong email is named, a right form signs in", async ({
    page,
  }) => {
    await open(page, "/en/create?scene=signin");
    await canvas(page).getByRole("button", { name: "Sign in" }).click();
    await expect(canvas(page).getByText("Enter your email address.")).toBeVisible();
    await expect(canvas(page).getByText("Enter your password.")).toBeVisible();
    await canvas(page).getByLabel("Email").fill("name@");
    await canvas(page).getByLabel("Password", { exact: true }).fill("a-long-password");
    await canvas(page).getByRole("button", { name: "Sign in" }).click();
    await expect(canvas(page).getByText("Enter a valid email address.")).toBeVisible();
    await canvas(page).getByLabel("Email").fill("name@acme.com");
    await canvas(page).getByRole("button", { name: "Sign in" }).click();
    await expect(canvas(page).getByText("Taking you to your dashboard.")).toBeVisible();
  });

  test("inbox: a message opens and is read, Unread filters, and a reply needs text", async ({
    page,
  }) => {
    await open(page, "/en/create?scene=inbox");
    await expect(
      canvas(page).getByRole("heading", { name: "Quarterly review on Thursday" }),
    ).toBeVisible();
    await canvas(page).getByRole("radio", { name: "Unread" }).click();
    await expect(canvas(page).getByRole("button", { name: /Launch checklist/ })).toHaveCount(0);
    await canvas(page).getByRole("radio", { name: "All" }).click();
    await canvas(page)
      .getByRole("button", { name: /Launch checklist/ })
      .click();
    await expect(canvas(page).getByRole("heading", { name: "Launch checklist" })).toBeVisible();
    const send = canvas(page).getByRole("button", { name: "Send" });
    await expect(send).toBeDisabled();
    await canvas(page).getByRole("textbox", { name: "Reply" }).fill("Thank you, Noor.");
    await expect(send).toBeEnabled();
    await send.click();
    await expect(page.getByText("Reply sent")).toBeVisible();
  });

  test("billing: the plan and cycle set the total, a code is checked, and the terms are needed", async ({
    page,
  }) => {
    await open(page, "/en/create?scene=billing");
    const totals = canvas(page).locator("dl");
    await expect(canvas(page).getByText("Team plan, Yearly")).toBeVisible();
    await canvas(page).getByRole("radio", { name: "Monthly" }).click();
    await canvas(page).getByText("Business", { exact: true }).click();
    await expect(canvas(page).getByRole("radio", { name: "Business" })).toBeChecked();
    await expect(totals).toContainText("$79.00");
    await canvas(page).getByRole("textbox", { name: "Promo code" }).fill("nope");
    await canvas(page).getByRole("button", { name: "Apply" }).click();
    await expect(canvas(page).getByText("That code is not valid.")).toBeVisible();
    await canvas(page).getByRole("textbox", { name: "Promo code" }).fill("spring10");
    await canvas(page).getByRole("button", { name: "Apply" }).click();
    await expect(canvas(page).getByText("SPRING10 applied: 10% off")).toBeVisible();
    await expect(totals).toContainText("−$7.90");
    // Pay needs the terms, and the card's fields.
    const pay = canvas(page).getByRole("button", { name: /^Pay / });
    await pay.click();
    await expect(page.getByText("Payment received")).toHaveCount(0);
  });

  test("every screen is Arabic when the direction is right to left, and fits a phone", async ({
    page,
  }) => {
    for (const id of ["dashboard", "settings", "signin", "inbox", "billing"]) {
      await page.setViewportSize({ width: 1440, height: 900 });
      await open(page, `/en/create?scene=${id}&dir=rtl`);
      await expect(canvas(page)).toHaveAttribute("lang", "ar");
      const text = await canvas(page).innerText();
      // No English word is left on the screen, apart from names of things that are not translated.
      expect(
        (text.replace(/\S+@\S+|\S+\.pdf/g, "").match(/\b[A-Za-z]{4,}\b/g) ?? []).filter(
          (word) => !/^(GitHub|Google)$/.test(word),
        ),
        id,
      ).toEqual([]);
      await page.setViewportSize({ width: 375, height: 812 });
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth), id)
        .toBeLessThanOrEqual(375);
    }
  });
});

test.describe("Arabic", () => {
  test("the bar mirrors, with Variant at the start, which is the right, and the preview speaks Arabic", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, "/ar/create");
    await expect(page.getByRole("heading", { level: 1, name: "أنشئ" })).toBeVisible();
    const [first, last] = await Promise.all([
      controls(page).getByRole("radiogroup", { name: "النوع" }).boundingBox(),
      controls(page).getByRole("button", { name: "ابدأ من جديد" }).boundingBox(),
    ]);
    expect(first!.x).toBeGreaterThan(last!.x);
    await expect(canvas(page)).toHaveAttribute("dir", "rtl");
    await expect(canvas(page)).toHaveAttribute("lang", "ar");
    await expect(canvas(page).getByRole("heading", { name: "نظرة عامة" })).toBeVisible();
    await expect(scene(page, "لوحة التحكم")).toBeChecked();
    await expect(controls(page).getByText("الاتجاه")).toHaveCount(0);
    // The direction switch shows the English screen, and the page stays Arabic.
    await frameSwitch(page, /اتجاه المعاينة/, "من اليسار إلى اليمين").click();
    await expect(canvas(page)).toHaveAttribute("dir", "ltr");
    await expect(canvas(page)).toHaveAttribute("lang", "en");
    await expect(canvas(page).getByRole("heading", { name: "Overview" })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    expect(new URL(page.url()).searchParams.get("dir")).toBe("ltr");
  });

  test("the header's language link opens the other page and the look stays", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, "/en/create");
    await controls(page).getByRole("radio", { name: "Pill", exact: true }).check();
    const preset = (await code(page).textContent())!;
    await page.getByRole("banner").getByRole("link", { name: "العربية" }).click();
    await expect(page).toHaveURL(/\/ar\/create/);
    await expect(code(page)).toHaveText(preset);
    await expect(canvas(page)).toHaveAttribute("data-ok-shape", "pill");
  });
});

test.describe("the theme generator's old addresses", () => {
  const moved: [string, string][] = [
    ["/en/docs/themes/generator", "/en/create"],
    ["/ar/docs/themes/generator", "/ar/create"],
    ["/en/docs/themes/generator.md", "/en/create.md"],
    ["/ar/docs/themes/generator.md", "/ar/create.md"],
    ["/en/themes/generator", "/en/create"],
    [
      "/en/docs/themes/generator?base=zinc&accent=custom&color=e11d48",
      "/en/create?base=zinc&accent=custom&color=e11d48",
    ],
  ];
  for (const [from, to] of moved) {
    test(`${from} answers 308 to ${to}`, async ({ request }) => {
      const response = await request.get(from, { maxRedirects: 0 });
      expect([
        response.status(),
        new URL(response.headers().location!, "http://x").pathname +
          new URL(response.headers().location!, "http://x").search,
      ]).toEqual([308, to]);
    });
  }

  test("a generator link opens the look it was made for", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, "/en/docs/themes/generator?base=zinc&accent=blue");
    await expect(page).toHaveURL(/\/en\/create\?preset=/);
    await expect(canvas(page)).toHaveAttribute("data-ok-colors", "");
    await expect(code(page)).not.toHaveText(DEFAULT_CODE);
  });
});

test.describe("the Create page is listed like any page", () => {
  test("its Markdown twin, llms.txt, the sitemap and the header know it", async ({
    page,
    request,
  }) => {
    const twin = await request.get("/en/create.md");
    expect(twin.status()).toBe(200);
    expect(await twin.text()).toContain("# Create");
    expect(await (await request.get("/en/llms.txt")).text()).toContain("/en/create.md");
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain("https://ui.omqkhafi.dev/en/create");
    expect(sitemap).toContain("https://ui.omqkhafi.dev/ar/create");
    const html = await (await request.get("/en/create")).text();
    expect(html).toContain('hrefLang="ar"');
    expect(html).toContain('type="application/ld+json"');
    await open(page, "/en");
    await page
      .getByRole("banner")
      .getByRole("navigation", { name: "Main" })
      .getByRole("link", { name: "Create" })
      .click();
    await expect(page).toHaveURL(/\/en\/create$/);
  });
});
