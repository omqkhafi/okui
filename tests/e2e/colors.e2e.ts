// SPDX-License-Identifier: Apache-2.0
import { expect, test, type Page } from "@playwright/test";

import { colorValue, paletteText } from "../../app/_lib/colors-page";
import { CLEAR_CLIPBOARD_PERMISSIONS, open } from "./helpers";

// The axe checks of /en/colors and /ar/colors, in both themes, are in a11y.e2e.ts, which visits every
// page of the content. This file is about what the page does.

const jump = (page: Page) =>
  page.getByRole("navigation", { name: /^(Jump to a color|انتقل إلى لون)$/ });
const formats = (page: Page) => page.getByRole("radiogroup", { name: /^(Format|الصيغة)$/ });
const swatch = (page: Page, id: string) =>
  page.getByRole("button", { name: new RegExp(`^${id}: `) });
const toast = (page: Page) => page.locator(".colors-toast");

test.describe("the Colors page", () => {
  test("it is a page of its own: a toolbar under the header, two parts, every palette on it", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, "/en/colors");
    await expect(page.getByRole("heading", { level: 1, name: "Colors" })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Documentation" })).toHaveCount(0);
    // 26 families of 11 steps, each step a button that names its color.
    await expect(page.locator("[data-palette]")).toHaveCount(26);
    await expect(page.locator(".colors-swatch")).toHaveCount(26 * 11);
    // Two parts, one heading each, and a family's name is said once: as its palette's title.
    await expect(page.getByRole("heading", { level: 2, name: "Neutrals" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Colors" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 3, name: "Neutral", exact: true })).toHaveCount(
      1,
    );
    // The one toolbar holds the format and the families, above the first palette.
    const bar = (await page.locator(".colors-bar").boundingBox())!;
    const family = (await jump(page).boundingBox())!;
    const choice = (await formats(page).boundingBox())!;
    const first = (await page.locator(".colors-palette").first().boundingBox())!;
    expect(bar.y + bar.height).toBeLessThanOrEqual(first.y);
    expect(family.y).toBeGreaterThanOrEqual(bar.y);
    expect(Math.abs(family.y + family.height / 2 - (choice.y + choice.height / 2))).toBeLessThan(
      24,
    );
  });

  test("every palette is a full-width row of its own, with its eleven steps across", async ({
    page,
  }) => {
    for (const width of [1920, 1440, 1024, 375]) {
      await page.setViewportSize({ width, height: 900 });
      await open(page, "/en/colors");
      const [one, two, grid] = await Promise.all([
        page.locator("#neutral").boundingBox(),
        page.locator("#stone").boundingBox(),
        page.locator(".colors-grid").first().boundingBox(),
      ]);
      // One to a row: the second is under the first, and both are as wide as the list.
      expect(two!.y, `${width}px`).toBeGreaterThanOrEqual(one!.y + one!.height - 1);
      expect(Math.abs(one!.width - grid!.width), `${width}px`).toBeLessThan(2);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        `${width}px`,
      ).toBeLessThanOrEqual(width);
      // Not boxes: a row has no edge of its own, only a hairline under it.
      await expect(page.locator("#neutral")).toHaveCSS("border-top-width", "0px");
      const tops = await page
        .locator("#neutral .colors-swatch")
        .evaluateAll(
          (els) => new Set(els.map((el) => Math.round(el.getBoundingClientRect().top))).size,
        );
      expect(tops, `${width}px`).toBe(width >= 640 ? 1 : 2);
    }
  });

  test("a palette's title and its copy button are side by side, and the readout never moves", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, "/en/colors");
    const sky = page.locator("#sky");
    const title = (await sky.getByRole("heading", { name: "Sky" }).boundingBox())!;
    const copy = (await sky.getByRole("button", { name: /Copy palette/ }).boundingBox())!;
    expect(copy.x - (title.x + title.width)).toBeLessThan(24);
    expect(Math.abs(copy.y + copy.height / 2 - (title.y + title.height / 2))).toBeLessThan(8);
    // Whatever the color, the format or the width of the text, the readout is as tall as before.
    const height = async () => (await sky.locator(".colors-readout").boundingBox())!.height;
    const card = async () => (await sky.boundingBox())!.height;
    const [readout, whole] = [await height(), await card()];
    await swatch(page, "sky-50").hover();
    expect(await height()).toBe(readout);
    await formats(page).getByRole("radio", { name: "CSS variable" }).check();
    await swatch(page, "sky-950").hover();
    expect(await height()).toBe(readout);
    expect(await card()).toBe(whole);
  });

  test("a swatch names its color, and the format changes every name and the address", async ({
    page,
  }) => {
    await open(page, "/en/colors");
    await expect(swatch(page, "blue-600")).toHaveAccessibleName(
      `blue-600: ${colorValue("blue", 600, "oklch")}`,
    );
    await formats(page).getByRole("radio", { name: "Hex" }).check();
    await expect(swatch(page, "blue-600")).toHaveAccessibleName(
      `blue-600: ${colorValue("blue", 600, "hex")}`,
    );
    await expect(page).toHaveURL(/\?format=hex/);
    await formats(page).getByRole("radio", { name: "Class" }).check();
    await expect(swatch(page, "zinc-50")).toHaveAccessibleName("zinc-50: bg-zinc-50");
    // The default is not written to the address.
    await formats(page).getByRole("radio", { name: "OKLCH" }).check();
    await expect(page).not.toHaveURL(/format=/);
  });

  test("a link in a format opens in it", async ({ page }) => {
    await open(page, "/en/colors?format=rgb#amber");
    await expect(formats(page).getByRole("radio", { name: "RGB" })).toBeChecked();
    await expect(swatch(page, "amber-500")).toHaveAccessibleName(
      `amber-500: ${colorValue("amber", 500, "rgb")}`,
    );
  });

  test("hover and focus read the color with its contrast on white and black", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, "/en/colors");
    const sky = page.locator("#sky");
    await swatch(page, "sky-300").hover();
    await expect(sky.locator(".colors-readout")).toContainText("sky-300");
    await expect(sky.locator(".colors-readout")).toContainText(colorValue("sky", 300, "oklch"));
    // One row: the name and value at the start, two badges at the end, each with its level in words.
    const badges = sky.locator(".colors-readout .colors-badge");
    await expect(badges).toHaveCount(2);
    await expect(badges.nth(0)).toContainText(/^White\s*\d+\.\d\d:1\s*(AAA|AA|AA Large|Fail)$/);
    await expect(badges.nth(1)).toContainText(/^Black\s*\d+\.\d\d:1\s*(AAA|AA|AA Large|Fail)$/);
    const [text, first, second] = await Promise.all([
      sky.locator(".colors-readout-text").boundingBox(),
      badges.nth(0).boundingBox(),
      badges.nth(1).boundingBox(),
    ]);
    expect(Math.abs(text!.y - first!.y)).toBeLessThan(first!.height);
    expect(Math.abs(first!.y - second!.y)).toBeLessThan(2);
    await swatch(page, "sky-800").focus();
    await expect(sky.locator(".colors-readout")).toContainText("sky-800");
    // The contrast is also on the button, for a screen reader.
    await expect(swatch(page, "sky-800")).toHaveAccessibleDescription(
      /On white [\d.]+:1 (AAA|AA|AA Large|Fail), On black [\d.]+:1 (AAA|AA|AA Large|Fail)/,
    );
  });

  test("the contrast badges are colored by state, and say the state in words", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, "/en/colors");
    const sky = page.locator("#sky");
    const badge = (n: number) => sky.locator(".colors-readout .colors-badge").nth(n);
    const background = (n: number) =>
      badge(n).evaluate((el) => getComputedStyle(el).backgroundColor);
    // sky-50 is light: it fails on white and passes on black (AAA). sky-500 is mid: both are lower.
    await swatch(page, "sky-50").hover();
    await expect(badge(0)).toContainText("Fail");
    await expect(badge(1)).toContainText("AAA");
    const [fail, pass] = [await background(0), await background(1)];
    expect(fail).not.toBe(pass);
    // Each badge carries a mark as well as a color, and the hint says what the levels mean.
    await expect(badge(0).locator("svg")).toHaveCount(1);
    await expect(badge(0)).toHaveAttribute("title", /AAA is 7:1.*AA 4\.5:1.*AA Large 3:1/);
    // The numbers stay left to right.
    await expect(badge(0).locator("bdi")).toHaveAttribute("dir", "ltr");
    // A color between 3:1 and 4.5:1 is the third tone.
    await swatch(page, "sky-500").hover();
    const levels = await sky.locator(".colors-readout .colors-badge").allTextContents();
    expect(levels.join(" ")).toMatch(/AA Large|AA\b/);
  });

  test("pressing a swatch copies its value and says so, and a palette copies whole", async ({
    page,
    context,
  }) => {
    await context.grantPermissions([...CLEAR_CLIPBOARD_PERMISSIONS]);
    await open(page, "/en/colors?format=hex");
    const read = () => page.evaluate(() => navigator.clipboard.readText());
    await swatch(page, "rose-500").click();
    expect(await read()).toBe(colorValue("rose", 500, "hex"));
    await expect(toast(page)).toHaveText(`Copied rose-500: ${colorValue("rose", 500, "hex")}`);
    await page
      .locator("#teal")
      .getByRole("button", { name: /Copy palette/ })
      .click();
    expect(await read()).toBe(paletteText("teal", "hex"));
    await expect(toast(page)).toHaveText("Copied the Teal palette");
  });

  test("the keyboard reaches every swatch and presses it", async ({ page, context }) => {
    await context.grantPermissions([...CLEAR_CLIPBOARD_PERMISSIONS]);
    await open(page, "/en/colors");
    await swatch(page, "lime-400").focus();
    await page.keyboard.press("Enter");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      colorValue("lime", 400, "oklch"),
    );
    await page.keyboard.press("Tab");
    await expect(swatch(page, "lime-500")).toBeFocused();
  });

  test("the family list jumps to a palette and marks the one in view", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, "/en/colors");
    await jump(page).getByRole("link", { name: "Violet" }).click();
    await expect(page).toHaveURL(/#violet$/);
    await expect(page.locator("#violet")).toBeInViewport();
    await expect(jump(page).getByRole("link", { name: "Violet" })).toHaveAttribute(
      "aria-current",
      "location",
    );
    await page.evaluate(() => document.getElementById("amber")!.scrollIntoView());
    await expect(jump(page).getByRole("link", { name: "Amber" })).toHaveAttribute(
      "aria-current",
      "location",
    );
    await expect(jump(page).getByRole("link", { name: "Violet" })).not.toHaveAttribute(
      "aria-current",
      "location",
    );
  });

  test("the toolbar docks under the floating header: its width, tucked behind it, hanging below", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, "/en/colors");
    const bar = page.locator(".colors-bar");
    const header = page.locator(".site-header-bar");
    // At the top it is the plain toolbar of the page: no ground, no edge, no shadow.
    await expect(bar).not.toHaveAttribute("data-stuck", "");
    await expect(bar).toHaveCSS("box-shadow", /^(none|rgba\(0, 0, 0, 0\) 0px 0px 0px 0px)$/);
    await expect(bar).toHaveCSS("border-bottom-color", "rgba(0, 0, 0, 0)");
    await page.evaluate(() => document.getElementById("rose")!.scrollIntoView());
    await expect(bar).toHaveAttribute("data-stuck", "");
    await expect(page.locator(".site-header")).toHaveAttribute("data-floating", "");
    // Once docked (after its transition) it has the header's width and inset.
    await expect
      .poll(async () => {
        const [b, h] = await Promise.all([bar.boundingBox(), header.boundingBox()]);
        return [Math.round(b!.x - h!.x), Math.round(b!.width - h!.width)];
      })
      .toEqual([0, 0]);
    const [b, h] = await Promise.all([bar.boundingBox(), header.boundingBox()]);
    // Its top edge is behind the header's bottom edge: no gap, and it hangs below the header.
    expect(b!.y).toBeLessThan(h!.y + h!.height);
    expect(b!.y + b!.height).toBeGreaterThan(h!.y + h!.height + 20);
    // Square at the top, rounded at the bottom, with a shadow, and one layer under the header.
    const style = await bar.evaluate((el) => {
      const css = getComputedStyle(el);
      return {
        top: css.borderTopLeftRadius,
        bottom: css.borderBottomLeftRadius,
        shadow: css.boxShadow,
        z: Number(css.zIndex),
        position: css.position,
      };
    });
    expect(style.top).toBe("0px");
    expect(parseFloat(style.bottom)).toBeGreaterThan(0);
    expect(style.shadow).not.toBe("none");
    expect(style.position).toBe("sticky");
    const headerZ = await page
      .locator(".site-header")
      .evaluate((el) => Number(getComputedStyle(el).zIndex));
    expect(style.z).toBeLessThan(headerZ);
    // The page scrolled under it is not shifted by it: scrolling back undocks it.
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(bar).not.toHaveAttribute("data-stuck", "");
  });

  test("the toolbar undocks whenever the page is back at the top, however it got there", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await open(page, "/en/colors");
    const bar = page.locator(".colors-bar");
    const top = async () => {
      await expect(bar).not.toHaveAttribute("data-stuck", "");
      await page.waitForTimeout(500);
      await expect(bar).not.toHaveAttribute("data-stuck", "");
    };
    for (const wait of [0, 60, 300]) {
      await page.evaluate(() => window.scrollTo(0, 1200));
      await expect(bar).toHaveAttribute("data-stuck", "");
      await page.waitForTimeout(wait);
      await page.evaluate(() => window.scrollTo(0, 0));
      await top();
    }
    await page.evaluate(() => window.scrollTo(0, 1200));
    await expect(bar).toHaveAttribute("data-stuck", "");
    await page.keyboard.press("Home");
    await top();
  });

  test("the docked toolbar is the same in Arabic, on a phone and in the dark", async ({ page }) => {
    for (const [path, width, scheme] of [
      ["/ar/colors", 1440, "dark"],
      ["/en/colors", 375, "light"],
      ["/ar/colors", 375, "dark"],
    ] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.setViewportSize({ width, height: 800 });
      await open(page, path);
      const bar = page.locator(".colors-bar");
      await page.evaluate(() => document.getElementById("rose")!.scrollIntoView());
      await expect(bar).toHaveAttribute("data-stuck", "");
      await expect(bar).toHaveCSS("position", "sticky");
      await expect
        .poll(async () => {
          const [b, h] = await Promise.all([
            bar.boundingBox(),
            page.locator(".site-header-bar").boundingBox(),
          ]);
          return [Math.round(b!.x - h!.x), Math.round(b!.width - h!.width)];
        }, `${path} ${width}`)
        .toEqual([0, 0]);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        `${path} ${width}`,
      ).toBeLessThanOrEqual(width);
    }
  });

  test("on a phone nothing is wider than the screen, and the swatches stay readable", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await open(page, "/en/colors");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      375,
    );
    const box = await swatch(page, "blue-500").boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(40);
    expect(box!.height).toBeGreaterThanOrEqual(44);
    // Eleven steps are six, then five, and the readout stays whole.
    const rows = await page
      .locator("#blue .colors-swatch")
      .evaluateAll(
        (els) => new Set(els.map((el) => Math.round(el.getBoundingClientRect().top))).size,
      );
    expect(rows).toBe(2);
    // The toolbar is one row that scrolls on its own, not the page.
    const row = await page
      .locator(".colors-bar")
      .evaluate(
        (el) => el.scrollWidth > el.clientWidth && getComputedStyle(el).flexWrap === "nowrap",
      );
    expect(row).toBe(true);
  });

  test("reduced motion: the readout and the swatches do not animate", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "/en/colors");
    const durations = await page
      .locator(".colors-swatch")
      .first()
      .evaluate((el) => getComputedStyle(el).transitionDuration);
    expect(durations).toMatch(/^0s(, 0s)*$/);
  });
});

test.describe("Arabic", () => {
  test("the toolbar and the palettes read from the right, and the words are Arabic", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, "/ar/colors");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("heading", { level: 1, name: "الألوان" })).toBeVisible();
    // The format switch starts at the right, and the families follow it to the left.
    const choice = (await formats(page).boundingBox())!;
    const family = (await jump(page).boundingBox())!;
    expect(choice.x).toBeGreaterThan(family.x);
    await expect(page.getByRole("heading", { level: 2, name: "المحايدات" })).toBeVisible();
    // The scale still runs light to dark from the left, so the steps are in the same place in both.
    await expect(page.locator(".colors-swatches").first()).toHaveAttribute("dir", "ltr");
    await formats(page).getByRole("radio", { name: "Hex" }).check();
    await expect(swatch(page, "red-500")).toHaveAccessibleName(
      `red-500: ${colorValue("red", 500, "hex")}`,
    );
  });
});

test.describe("the docs page's old addresses", () => {
  for (const [from, to] of [
    ["/en/docs/themes/colors", "/en/colors"],
    ["/ar/docs/themes/colors", "/ar/colors"],
    ["/en/docs/themes/colors.md", "/en/colors.md"],
    ["/ar/docs/themes/colors.md", "/ar/colors.md"],
    ["/en/themes/colors", "/en/colors"],
    ["/en/docs/themes/colors?format=hex", "/en/colors?format=hex"],
  ] as const) {
    test(`${from} answers 308 to ${to}`, async ({ request }) => {
      const response = await request.get(from, { maxRedirects: 0 });
      expect(response.status()).toBe(308);
      expect(
        new URL(response.headers().location!, "http://localhost").pathname +
          new URL(response.headers().location!, "http://localhost").search,
      ).toBe(to);
    });
  }
});

test.describe("Colors is listed like any page", () => {
  test("its Markdown twin lists every color, llms.txt, the sitemap and the header know it", async ({
    page,
    request,
  }) => {
    const twin = await request.get("/en/colors.md");
    expect(twin.status()).toBe(200);
    const text = await twin.text();
    expect(text).toContain("Tailwind");
    expect(text).toContain(colorValue("blue", 600, "oklch"));
    expect(text).toContain("## FAQ");
    expect(await (await request.get("/llms.txt")).text()).toContain("/en/colors.md");
    expect(await (await request.get("/sitemap.xml")).text()).toContain("/en/colors");
    await open(page, "/en/colors");
    await expect(page.locator('link[rel="alternate"][type="text/markdown"]')).toHaveAttribute(
      "href",
      /\/en\/colors\.md$/,
    );
    await expect(page.locator('link[rel="alternate"][hreflang="ar"]')).toHaveAttribute(
      "href",
      /\/ar\/colors$/,
    );
    await expect(page.getByRole("link", { name: "Colors" }).first()).toBeVisible();
    // The FAQ is in the page as headings and in its JSON-LD.
    await expect(page.getByRole("heading", { name: "Why OKLCH first?" })).toBeVisible();
    const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(ld.join("")).toContain("FAQPage");
  });
});
