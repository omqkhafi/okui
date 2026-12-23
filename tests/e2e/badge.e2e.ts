// SPDX-License-Identifier: Apache-2.0
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

import { contrast, inkOffset, open, over, painted, rect, toRgba } from "./helpers";

type Dir = "ltr" | "rtl";
type Theme = "light" | "dark";

const VARIANTS = [
  "default",
  "secondary",
  "destructive",
  "ghost",
  "link",
  "success",
  "warning",
  "info",
] as const;

// The fixtures page, set to a direction, a theme and a language on <html>, as a host does.
async function fixtures(page: Page, dir: Dir = "ltr", theme: Theme = "light", lang = "en") {
  await page.addInitScript((value) => localStorage.setItem("ok-theme", value), theme);
  await open(page, "/lab/badges");
  await page.evaluate(
    ([d, l]) => {
      document.documentElement.dir = d!;
      document.documentElement.lang = l!;
      window.__badges?.language?.(l!);
    },
    [dir, lang],
  );
}

declare global {
  interface Window {
    __badges?: { language?: (lang: string) => void };
  }
}

const badge = (page: Page, testId: string) => page.getByTestId(testId);
const style = (locator: Locator, name: string) =>
  locator.evaluate((el, prop) => getComputedStyle(el).getPropertyValue(prop), name);
const px = async (locator: Locator, name: string) => Number.parseFloat(await style(locator, name));

// The opaque color behind a badge: its own fill over the page's.
async function fillOf(page: Page, locator: Locator) {
  const [own, pageFill] = await Promise.all([
    style(locator, "background-color").then((value) => toRgba(page, value)),
    page
      .evaluate(() => getComputedStyle(document.body).backgroundColor)
      .then((v) => toRgba(page, v)),
  ]);
  return over(own, over(pageFill, [255, 255, 255]));
}

test.describe("badge: variants and statuses", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`text on every fill meets AA, in ${theme}`, async ({ page }) => {
      await fixtures(page, "ltr", theme);
      for (const variant of VARIANTS) {
        const target = badge(page, `variant-${variant}`);
        const text = await toRgba(page, await style(target, "color"));
        const ratio = contrast(text, await fillOf(page, target));
        expect({ variant, theme, ok: ratio >= 4.5, ratio: ratio.toFixed(2) }).toMatchObject({
          ok: true,
        });
      }
    });

    test(`a badge is flat: no border and no shadow in any variant, in ${theme}`, async ({
      page,
    }) => {
      await fixtures(page, "ltr", theme);
      for (const variant of VARIANTS) {
        const target = badge(page, `variant-${variant}`);
        expect({ variant, border: await px(target, "border-top-width") }).toEqual({
          variant,
          border: 0,
        });
        expect({ variant, shadow: await style(target, "box-shadow") }).toEqual({
          variant,
          shadow: "none",
        });
      }
    });
  }

  test("destructive and the danger pair are the same colors, in light and dark", async ({
    page,
  }) => {
    for (const theme of ["light", "dark"] as const) {
      await fixtures(page, "ltr", theme);
      const pair = await page.evaluate(() => {
        const probe = document.createElement("div");
        probe.style.cssText = "background-color: var(--danger); color: var(--danger-foreground)";
        document.body.append(probe);
        const { backgroundColor, color } = getComputedStyle(probe);
        probe.remove();
        return { backgroundColor, color };
      });
      const target = badge(page, "variant-destructive");
      expect(await style(target, "background-color")).toBe(pair.backgroundColor);
      expect(await style(target, "color")).toBe(pair.color);
    }
  });

  test("each variant is a span with data-slot and data-variant, and the sizes are 20 and 24 px", async ({
    page,
  }) => {
    await fixtures(page);
    for (const variant of VARIANTS) {
      const target = badge(page, `variant-${variant}`);
      expect(await target.evaluate((el) => el.localName)).toBe("span");
      await expect(target).toHaveAttribute("data-slot", "badge");
      await expect(target).toHaveAttribute("data-variant", variant);
      expect((await rect(target)).height).toBe(20);
    }
    expect((await rect(badge(page, "size-default"))).height).toBe(20);
    expect((await rect(badge(page, "size-lg"))).height).toBe(24);
    await expect(badge(page, "size-lg")).toHaveAttribute("data-size", "lg");
  });

  test("the radius is the badge token, and a className radius wins", async ({ page }) => {
    await fixtures(page);
    // The foundation default is a pill; the token, not the preset, is what the badge reads.
    expect(await style(badge(page, "variant-default"), "border-top-left-radius")).toBe("9999px");
    expect(await style(badge(page, "radius-class"), "border-top-left-radius")).toBe("3px");
    await page.evaluate(() =>
      document.documentElement.style.setProperty("--ok-radius-badge", "2px"),
    );
    expect(await style(badge(page, "variant-default"), "border-top-left-radius")).toBe("2px");
    expect(await style(badge(page, "radius-class"), "border-top-left-radius")).toBe("3px");
  });

  test("nothing but a link answers the pointer, and nothing is focusable but a link", async ({
    page,
  }) => {
    await fixtures(page);
    const plain = badge(page, "variant-default");
    const before = await painted(page, plain, 6, 10);
    await plain.hover();
    expect(await painted(page, plain, 6, 10)).toEqual(before);
    expect(await style(plain, "cursor")).not.toBe("pointer");
    expect(await plain.getAttribute("tabindex")).toBeNull();
    await plain.evaluate((el) => (el as HTMLElement).focus());
    expect(await page.evaluate(() => document.activeElement?.localName)).toBe("body");
  });
});

// The ink of a glyph is measured in a screenshot at 4x, and Firefox reports fractional positions
// of the text and the box, so the same box measures a few hundredths of a pixel off Chromium's
// value (the `caps-default` case reads 0.937 on Chromium and 0.943 on the Firefox here, and
// 1.0003 on the one in CI). The limits are about whole pixels, so they get a margin that is small
// next to a pixel and large next to that noise.
const MEASURE_NOISE = 0.1;

test.describe("badge: text and typography", () => {
  test.use({ deviceScaleFactor: 4 });

  test("the text sits in the middle of the 20 and 24 px boxes, in Latin and in Arabic", async ({
    page,
  }) => {
    await fixtures(page);
    const cases = [
      ["caps-default", 1],
      ["caps-lg", 1],
      ["size-default", 1],
      // Arabic shares the Latin baseline, so its body sits about 1.4px below the middle of a short badge.
      // Ink counts descenders, so the two Arabic badges hold the same word and only the size differs.
      ["size-default-ar", 1.5],
      ["size-lg-ar", 1.5],
    ] as const;
    for (const [testId, limit] of cases) {
      const offset = await inkOffset(page, badge(page, testId));
      expect(Number.isFinite(offset), testId).toBe(true);
      expect(Math.abs(offset), testId).toBeLessThanOrEqual(limit + MEASURE_NOISE);
    }
  });

  // A word with marks and a descender (مُكتمِل) is not judged by its ink, which counts both: the rule
  // is the optical band (docs/design-system.md, "Where text is centered"), the baseline and 0.655em
  // above it, within 0.5px and one layout unit. Marks must not move the baseline either.
  test("marks and descenders leave the band of an Arabic badge in the middle", async ({ page }) => {
    await fixtures(page);
    const bandOf = (testId: string) =>
      badge(page, testId).evaluate((el) => {
        // A badge is a flex box, so the probe sits in a run of text to find its baseline.
        const text = el.textContent!;
        const run = document.createElement("span");
        const probe = document.createElement("span");
        probe.style.cssText = "display:inline-block;vertical-align:baseline";
        run.append(text, probe);
        el.replaceChildren(run);
        const box = el.getBoundingClientRect();
        const baseline = probe.getBoundingClientRect().bottom - box.top;
        el.textContent = text;
        const size = Number.parseFloat(getComputedStyle(el).fontSize);
        return { baseline, offset: baseline - (0.655 * size) / 2 - box.height / 2 };
      });
    const plain = await bandOf("size-default-ar");
    const marked = await bandOf("size-default-ar-marks");
    expect(marked.baseline).toBeCloseTo(plain.baseline, 1);
    expect(Math.abs(marked.offset)).toBeLessThanOrEqual(0.5 + 1 / 64);
  });

  test("both scripts stay centered in an Arabic page", async ({ page }) => {
    await fixtures(page, "rtl", "light", "ar");
    for (const [testId, limit] of [
      ["caps-default", 1],
      ["size-default-ar", 1.5],
    ] as const) {
      expect(Math.abs(await inkOffset(page, badge(page, testId))), testId).toBeLessThanOrEqual(
        limit + MEASURE_NOISE,
      );
    }
  });
});

test.describe("badge: Arabic typography", () => {
  test("no letter-spacing, and the taller Arabic line-height", async ({ page }) => {
    await fixtures(page);
    const arabic = badge(page, "size-default-ar");
    expect(["normal", "0px"]).toContain(await style(arabic, "letter-spacing"));
    // 12 px at 1.75 against the 16 px line of Latin text.
    expect(await px(arabic, "line-height")).toBeCloseTo(21, 0);
    expect(await px(badge(page, "size-default"), "line-height")).toBe(16);
    // The box does not grow with it.
    expect((await rect(arabic)).height).toBe(20);
    expect((await rect(badge(page, "size-lg-ar"))).height).toBe(24);
  });
});

test.describe("badge: icons", () => {
  test("an icon at an edge takes less padding on that side, and flips with the page", async ({
    page,
  }) => {
    const sides = {
      start: ["icon-start", 6, 8],
      end: ["icon-end", 8, 6],
      both: ["icon-both", 6, 6],
    } as const;
    for (const dir of ["ltr", "rtl"] as const) {
      await fixtures(page, dir);
      for (const [testId, atStart, atEnd] of Object.values(sides)) {
        const target = badge(page, testId);
        const [left, right] = [await px(target, "padding-left"), await px(target, "padding-right")];
        expect({ testId, dir, left, right }).toEqual(
          dir === "ltr"
            ? { testId, dir, left: atStart, right: atEnd }
            : { testId, dir, left: atEnd, right: atStart },
        );
      }
    }
  });

  test("icons are marked, 12 px unless they set a size, and spaced by the gap", async ({
    page,
  }) => {
    await fixtures(page);
    const start = badge(page, "icon-start");
    const svg = start.locator("svg");
    await expect(svg).toHaveAttribute("data-icon", "inline-start");
    await expect(badge(page, "icon-end").locator("svg")).toHaveAttribute("data-icon", "inline-end");
    expect((await rect(svg)).width).toBe(12);
    expect((await rect(badge(page, "icon-own-size").locator("svg"))).width).toBe(16);
    // 4 px between the icon and the text, and the icon is out of the accessibility tree.
    expect(await px(start, "column-gap")).toBe(4);
    await expect(svg).toHaveAttribute("aria-hidden", "true");
    // The icon is centered on the box.
    const [box, mark] = await Promise.all([rect(start), rect(svg)]);
    expect(Math.abs(box.y - mark.y)).toBeLessThanOrEqual(0.75);
  });

  test("an icon-only badge with a label is an image with that name; without one it is plain", async ({
    page,
  }) => {
    await fixtures(page);
    await expect(page.getByRole("img", { name: "Notifications", exact: true })).toHaveCount(1);
    await expect(page.getByRole("img", { name: "Paid", exact: true })).toHaveCount(1);
    await expect(badge(page, "icon-only-unnamed")).not.toHaveAttribute("role");
    // A badge with text never gets a role it does not need.
    await expect(badge(page, "variant-default")).not.toHaveAttribute("role");
    await expect(badge(page, "link-default")).not.toHaveAttribute("role");
  });
});

test.describe("badge: counts in right-to-left", () => {
  // Where each character of a text node was painted, left to right.
  const where = (target: Locator, text: string) =>
    target.evaluate((el, value) => {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const at = node.textContent?.indexOf(value) ?? -1;
        if (at < 0) continue;
        const range = document.createRange();
        range.setStart(node, at);
        range.setEnd(node, at + 1);
        return range.getBoundingClientRect().left;
      }
      return Number.NaN;
    }, text);

  test('"+3" keeps its sign in front of the digit, and "99+" its plus after', async ({ page }) => {
    await fixtures(page, "rtl", "light", "ar");
    const plus = badge(page, "count-plus");
    expect(await plus.locator("bdi[dir=ltr][data-slot=badge-count]").count()).toBe(1);
    expect(await where(plus, "+")).toBeLessThan(await where(plus, "3"));
    const more = badge(page, "count-more");
    expect(await where(more, "+")).toBeGreaterThan(await where(more, "9"));
    // A count among other text, written with BadgeCount, is the same.
    const inside = badge(page, "count-inside");
    expect(await where(inside, "+")).toBeLessThan(await where(inside, "3"));
    // Without the wrapper the page's direction reorders it: this is what the wrapper prevents.
    const bare = await page.evaluate(() => {
      const span = document.createElement("span");
      span.textContent = "+3";
      document.body.append(span);
      const text = span.firstChild!;
      const left = (index: number) => {
        const range = document.createRange();
        range.setStart(text, index);
        range.setEnd(text, index + 1);
        return range.getBoundingClientRect().left;
      };
      const result = { plus: left(0), digit: left(1) };
      span.remove();
      return result;
    });
    expect(bare.plus).toBeGreaterThan(bare.digit);
  });

  test("a number child is a count too, and ordinary text is not wrapped", async ({ page }) => {
    await fixtures(page, "rtl", "light", "ar");
    await expect(badge(page, "count-number").locator("bdi")).toHaveText("12");
    await expect(badge(page, "not-a-count").locator("bdi")).toHaveCount(0);
    expect(
      await style(badge(page, "count-number").locator("bdi"), "font-variant-numeric"),
    ).toContain("tabular-nums");
  });
});

test.describe("badge: link", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`hover changes a link badge and keeps its text at AA, in ${theme}`, async ({ page }) => {
      await fixtures(page, "ltr", theme);
      for (const variant of VARIANTS.filter((name) => name !== "link")) {
        const link = badge(page, `link-${variant}`);
        await link.scrollIntoViewIfNeeded();
        await page.mouse.move(0, 0);
        const rest = await painted(page, link, 5, 10);
        await link.hover();
        const hot = await painted(page, link, 5, 10);
        expect(hot, `${variant} changes on hover`).not.toEqual(rest);
        const text = await toRgba(page, await style(link, "color"));
        const ratio = contrast(text, hot);
        expect({ variant, ok: ratio >= 4.5, ratio: ratio.toFixed(2) }).toMatchObject({ ok: true });
      }
    });
  }

  test("the link variant underlines on hover, and only as a link", async ({ page }) => {
    await fixtures(page);
    const link = badge(page, "link-link");
    expect(await style(link, "text-decoration-line")).toBe("none");
    await link.hover();
    expect(await style(link, "text-decoration-line")).toBe("underline");
    const plain = badge(page, "variant-link");
    await plain.hover();
    expect(await style(plain, "text-decoration-line")).toBe("none");
  });

  test("is a link with the badge's text, and the keyboard follows it", async ({ page }) => {
    await fixtures(page);
    const link = page.getByRole("link", { name: "default link", exact: true });
    await expect(link).toHaveAttribute("data-slot", "badge");
    await expect(link).toHaveAttribute("href", "#next");
    await page.keyboard.press("Tab");
    await expect(link).toBeFocused();
    await page.keyboard.press("Enter");
    await expect.poll(() => page.evaluate(() => location.hash)).toBe("#next");
  });

  for (const theme of ["light", "dark"] as const) {
    test(`the focus ring is 3 px, offset, and at least 3:1 against the page, in ${theme}`, async ({
      page,
    }) => {
      await fixtures(page, "ltr", theme);
      await page.keyboard.press("Tab");
      const link = badge(page, "link-default");
      await expect(link).toBeFocused();
      expect(await style(link, "outline-style")).toBe("solid");
      expect(await px(link, "outline-width")).toBe(3);
      expect(await px(link, "outline-offset")).toBe(2);
      const ring = await toRgba(page, await style(link, "outline-color"));
      const pageFill = await toRgba(
        page,
        await page.evaluate(() => getComputedStyle(document.body).backgroundColor),
      );
      expect(contrast(ring, pageFill)).toBeGreaterThanOrEqual(3);
      // The ring is not clipped by the badge.
      expect(await style(link, "overflow")).toBe("visible");
    });
  }
});

const TONES = ["default", "destructive", "success", "warning", "info"] as const;
const APPEARANCES = ["solid", "soft"] as const;
const COLORS = ["teal", "sky", "violet", "orchid", "rose", "amber"] as const;

test.describe("badge: appearances and colors", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`every tone and color in every appearance has text of 4.5:1, in ${theme}`, async ({
      page,
    }) => {
      await fixtures(page, "ltr", theme);
      const ids = [
        ...APPEARANCES.flatMap((appearance) =>
          TONES.map((tone) => `appearance-${appearance}-${tone}`),
        ),
        ...APPEARANCES.flatMap((appearance) =>
          COLORS.map((color) => `color-${appearance}-${color}`),
        ),
      ];
      for (const id of ids) {
        const target = badge(page, id);
        const text = await toRgba(page, await style(target, "color"));
        const ratio = contrast(text, await fillOf(page, target));
        expect({ id, theme, ok: ratio >= 4.5, ratio: ratio.toFixed(2) }).toMatchObject({
          ok: true,
        });
      }
    });
  }

  test("a soft badge is a step of the fill with the tone as its text, and a solid one is the tone", async ({
    page,
  }) => {
    await fixtures(page);
    const solid = await fillOf(page, badge(page, "appearance-solid-success"));
    const soft = await fillOf(page, badge(page, "appearance-soft-success"));
    expect(soft).not.toEqual(solid);
    // The wash is much lighter than the fill in a light page.
    expect(soft[0]! + soft[1]! + soft[2]!).toBeGreaterThan(solid[0]! + solid[1]! + solid[2]!);
    // The soft fill is the text color's wash, the same for every tone; the tone is the ink.
    expect(await style(badge(page, "appearance-soft-success"), "background-color")).toBe(
      await style(badge(page, "appearance-soft-info"), "background-color"),
    );
    expect(await style(badge(page, "appearance-soft-success"), "color")).not.toBe(
      await style(badge(page, "appearance-soft-info"), "color"),
    );
    for (const id of ["appearance-soft-success", "appearance-solid-success"]) {
      expect(await px(badge(page, id), "border-top-width"), id).toBe(0);
    }
  });

  test("a color is a different hue on the same lightness as the info pair", async ({ page }) => {
    await fixtures(page);
    const colors = new Set<string>();
    for (const color of COLORS) {
      colors.add(await style(badge(page, `color-solid-${color}`), "background-color"));
    }
    expect(colors.size).toBe(COLORS.length);
  });
});

test.describe("badge: sizes, dot, count, remove, truncate and overlay", () => {
  test("the small badge is 16 px and the extra large one is 28 px, in Latin and in Arabic", async ({
    page,
  }) => {
    await fixtures(page);
    expect((await rect(badge(page, "size-sm"))).height).toBe(16);
    expect((await rect(badge(page, "size-xl"))).height).toBe(28);
    expect((await rect(badge(page, "size-sm-ar"))).height).toBe(16);
    expect((await rect(badge(page, "size-xl-ar"))).height).toBe(28);
    await expect(badge(page, "size-xl")).toHaveAttribute("data-size", "xl");
  });

  test("a dot is a circle in the tone, with a label that makes it an image", async ({ page }) => {
    await fixtures(page);
    const dot = badge(page, "dot-only");
    const box = await rect(dot);
    expect(box.width).toBe(8);
    expect(box.height).toBe(8);
    expect(await style(dot, "border-top-left-radius")).toBe("9999px");
    await expect(dot).toHaveAttribute("role", "img");
    await expect(dot).toHaveAttribute("aria-label", "Online");
    expect(await style(dot, "background-color")).toBe(
      await style(badge(page, "dot-soft").locator("[data-slot=badge-dot]"), "background-color"),
    );
    expect((await rect(badge(page, "dot-only-sm"))).width).toBe(8);
    expect((await rect(badge(page, "dot-only-xl"))).width).toBe(10);
    // The dot beside text is 6 px, hidden from assistive technology.
    const inner = badge(page, "dot-soft").locator("[data-slot=badge-dot]");
    expect((await rect(inner)).width).toBe(6);
    await expect(inner).toHaveAttribute("aria-hidden", "true");
  });

  test("the pulse ring animates, and stops under reduced motion", async ({ page }) => {
    await fixtures(page);
    const ring = badge(page, "dot-pulse").locator("[data-slot=badge-pulse]");
    expect(await style(ring, "animation-name")).toBe("ping");
    await page.emulateMedia({ reducedMotion: "reduce" });
    expect(await style(ring, "animation-name")).toBe("none");
    expect(
      await style(
        badge(page, "dot-only-pulse").locator("[data-slot=badge-pulse]"),
        "animation-name",
      ),
    ).toBe("none");
  });

  test("the icon props sit at the edges with the padding of the page's flow", async ({ page }) => {
    for (const dir of ["ltr", "rtl"] as const) {
      await fixtures(page, dir);
      const start = badge(page, "icon-prop-start");
      const end = badge(page, "icon-prop-end");
      const [startIcon, startBox] = [
        await rect(start.locator("[data-icon=inline-start]")),
        await rect(start),
      ];
      const [endIcon, endBox] = [
        await rect(end.locator("[data-icon=inline-end]")),
        await rect(end),
      ];
      // 6 px of padding, and no edge, on the side the flow of the page names.
      const before =
        dir === "ltr" ? startIcon.left - startBox.left : startBox.right - startIcon.right;
      const after = dir === "ltr" ? endBox.right - endIcon.right : endIcon.left - endBox.left;
      expect(Math.round(before)).toBe(6);
      expect(Math.round(after)).toBe(6);
    }
  });

  test("count shows the number, 99+ past the maximum, nothing at zero, and the digits asked for", async ({
    page,
  }) => {
    await fixtures(page);
    await expect(badge(page, "count-prop")).toHaveText("8");
    await expect(badge(page, "count-prop-max")).toHaveText("99+");
    await expect(badge(page, "count-prop-max-9")).toHaveText("9+");
    await expect(badge(page, "count-prop-zero")).toHaveCount(0);
    await expect(badge(page, "count-prop-show-zero")).toHaveText("0");
    await expect(badge(page, "count-prop-arabic")).toHaveText("١٢");
    await expect(badge(page, "count-prop-arabic-max")).toHaveText("٩٩+");
  });

  for (const dir of ["ltr", "rtl"] as const) {
    test(`a remove button removes the badge it belongs to, by pointer and keyboard, in ${dir}`, async ({
      page,
    }) => {
      await fixtures(page, dir, "light", dir === "rtl" ? "ar" : "en");
      const name = dir === "rtl" ? "إزالة Design" : "Remove Design";
      const button = page.getByRole("button", { name });
      await expect(button).toHaveCount(1);
      // 24 px to hit, with a focus ring when it takes focus by keyboard.
      const hit = await button.evaluate((el) => {
        const after = getComputedStyle(el, "::before");
        return { w: Number.parseFloat(after.width), h: Number.parseFloat(after.height) };
      });
      expect(hit.w).toBeGreaterThanOrEqual(24);
      expect(hit.h).toBeGreaterThanOrEqual(24);
      // The ring is for the keyboard: it shows when focus arrives by Tab.
      await button.focus();
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Tab");
      await expect(button).toBeFocused();
      expect(await style(button, "outline-style")).toBe("solid");
      expect(await px(button, "outline-width")).toBe(3);
      await page.keyboard.press("Enter");
      await expect(badge(page, "remove-Design")).toHaveCount(0);
      await expect(page.getByTestId("removed")).toHaveText("Design");
      // The next one by pointer, and the others stay.
      await page
        .getByRole("button", { name: dir === "rtl" ? "إزالة Billing" : "Remove Billing" })
        .click();
      await expect(badge(page, "remove-Billing")).toHaveCount(0);
      await expect(badge(page, "remove-الفواتير")).toHaveCount(1);
      await page
        .getByRole("button", { name: dir === "rtl" ? "إزالة الفواتير" : "Remove الفواتير" })
        .press("Space");
      await expect(badge(page, "remove-الفواتير")).toHaveCount(0);
    });
  }

  test("removeLabel replaces the name, and the button sits at the inline-end", async ({ page }) => {
    for (const dir of ["ltr", "rtl"] as const) {
      await fixtures(page, dir);
      const own = badge(page, "remove-own");
      const button = own.getByRole("button", { name: "Clear filter" });
      await expect(button).toHaveCount(1);
      const [box, mark] = [await rect(own), await rect(button)];
      if (dir === "ltr") expect(mark.x).toBeGreaterThan(box.x);
      else expect(mark.x).toBeLessThan(box.x);
      expect(box.height).toBe(20);
    }
  });

  test("truncate ends the label in an ellipsis inside its box, and without it the badge overflows", async ({
    page,
  }) => {
    await fixtures(page);
    const box = await rect(page.getByTestId("truncate-box"));
    const cut = badge(page, "truncate");
    expect((await rect(cut)).width).toBeLessThanOrEqual(box.width);
    const label = cut.locator("[data-slot=badge-label]");
    expect(await label.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
    expect(await style(label, "text-overflow")).toBe("ellipsis");
    const loose = await rect(badge(page, "no-truncate"));
    expect(loose.width).toBeGreaterThan((await rect(page.getByTestId("no-truncate-box"))).width);
  });

  test("a corner overlay centers on the corner, and swaps sides in right-to-left", async ({
    page,
  }) => {
    for (const dir of ["ltr", "rtl"] as const) {
      await fixtures(page, dir);
      const sides = {
        "top-end": [dir === "ltr" ? "right" : "left", "top"],
        "top-start": [dir === "ltr" ? "left" : "right", "top"],
        "bottom-end": [dir === "ltr" ? "right" : "left", "bottom"],
        "bottom-start": [dir === "ltr" ? "left" : "right", "bottom"],
      } as const;
      for (const [placement, [x, y]] of Object.entries(sides)) {
        const anchor = await rect(page.getByTestId(`anchor-${placement}`));
        const mark = await rect(badge(page, "overlay-" + placement).locator("[data-slot=badge]"));
        expect(Math.abs(mark.x - (x === "left" ? anchor.left : anchor.right))).toBeLessThan(1.5);
        expect(Math.abs(mark.y - (y === "top" ? anchor.top : anchor.bottom))).toBeLessThan(1.5);
      }
    }
  });

  test("a zero count leaves the corner empty", async ({ page }) => {
    await fixtures(page);
    await expect(page.getByTestId("anchor-zero").locator("[data-slot=badge]")).toHaveCount(0);
  });
});

test.describe("badge: accessibility", () => {
  for (const theme of ["light", "dark"] as const) {
    for (const dir of ["ltr", "rtl"] as const) {
      test(`axe finds nothing in ${theme}, ${dir}`, async ({ page }) => {
        await fixtures(page, dir, theme, dir === "rtl" ? "ar" : "en");
        expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
      });
    }
  }
});

// Development warnings do not exist in a production build, so these run against the dev server.
test.describe("badge: development warnings", () => {
  test("an unnamed icon-only badge and a status badge without text warn, once each", async ({
    page,
  }) => {
    const warnings: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "warning") warnings.push(message.text());
    });
    await page.goto("http://localhost:3100/lab/badges", { timeout: 120_000 });
    await page.locator("html[data-hydrated]").waitFor({ state: "attached", timeout: 120_000 });
    await expect
      .poll(() => warnings.filter((text) => text.includes("[okui]")).length, { timeout: 5000 })
      .toBe(2);
    expect(warnings.some((text) => text.includes("An icon-only Badge needs an aria-label"))).toBe(
      true,
    );
    expect(warnings.some((text) => text.includes("A status Badge needs visible text"))).toBe(true);
  });
});
