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
  "outline",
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
    },
    [dir, lang],
  );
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

    test(`an outline badge has an edge of at least 3:1 against the page, in ${theme}`, async ({
      page,
    }) => {
      await fixtures(page, "ltr", theme);
      const outline = badge(page, "variant-outline");
      const edge = await toRgba(page, await style(outline, "border-top-color"));
      const pageFill = await toRgba(
        page,
        await page.evaluate(() => getComputedStyle(document.body).backgroundColor),
      );
      expect(contrast(edge, pageFill)).toBeGreaterThanOrEqual(3);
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
      ["size-default-ar", 1],
      ["size-lg-ar", 1],
      ["size-default-ar-marks", 1],
    ] as const;
    for (const [testId, limit] of cases) {
      const offset = await inkOffset(page, badge(page, testId));
      expect(Number.isFinite(offset), testId).toBe(true);
      expect(Math.abs(offset), testId).toBeLessThanOrEqual(limit + MEASURE_NOISE);
    }
  });

  test("both scripts stay centered in an Arabic page", async ({ page }) => {
    await fixtures(page, "rtl", "light", "ar");
    for (const testId of ["caps-default", "size-default-ar"]) {
      expect(Math.abs(await inkOffset(page, badge(page, testId))), testId).toBeLessThanOrEqual(
        1 + MEASURE_NOISE,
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
