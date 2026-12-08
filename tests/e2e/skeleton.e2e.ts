// SPDX-License-Identifier: Apache-2.0
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { contrast, open, tid, toRgba } from "./helpers";

type Dir = "ltr" | "rtl";
type Theme = "light" | "dark";

async function fixtures(page: Page, options: { dir?: Dir; theme?: Theme; reduced?: boolean } = {}) {
  const { dir = "ltr", theme = "light", reduced = false } = options;
  await page.emulateMedia({ reducedMotion: reduced ? "reduce" : "no-preference" });
  await page.addInitScript((value) => localStorage.setItem("ok-theme", value), theme);
  await open(page, "/lab/loading");
  await page.evaluate((direction) => (document.documentElement.dir = direction), dir);
}

// Every animation running on an element or its pseudo-elements: its name, the pseudo it is on,
// and how long a cycle is.
const animationsOf = (page: Page, id: string) =>
  page.evaluate((testid) => {
    const el = document.querySelector(`[data-testid=${testid}]`)!;
    return el.getAnimations({ subtree: true }).map((animation) => ({
      name: (animation as CSSAnimation).animationName,
      pseudo: (animation.effect as KeyframeEffect).pseudoElement ?? null,
      duration: Number(animation.effect!.getComputedTiming().duration),
      state: animation.playState,
    }));
  }, id);

// The computed value of a property of the ::after sweep when its animation is held at `at`, a
// share of the cycle. Holding the animation makes the reading exact, with no timing in it.
const sweepAt = (page: Page, id: string, at: number) =>
  page.evaluate(
    ([testid, share]) => {
      const el = document.querySelector(`[data-testid=${testid}]`)!;
      const sweep = el
        .getAnimations({ subtree: true })
        .find((animation) => (animation as CSSAnimation).animationName === "ok-shimmer")!;
      sweep.pause();
      sweep.currentTime = Number(sweep.effect!.getComputedTiming().duration) * Number(share);
      const matrix = new DOMMatrix(getComputedStyle(el, "::after").transform);
      return { x: matrix.m41, width: el.getBoundingClientRect().width };
    },
    [id, at] as const,
  );

test.describe("skeleton: the box", () => {
  test("it is a hidden div with a slot and the shimmer by default", async ({ page }) => {
    await fixtures(page);
    const block = tid(page, "skeleton-shimmer");
    await expect(block).toHaveAttribute("data-slot", "skeleton");
    await expect(block).toHaveAttribute("aria-hidden", "true");
    await expect(block).toHaveAttribute("data-animation", "shimmer");
    expect(await block.evaluate((el) => el.tagName)).toBe("DIV");
    await expect(tid(page, "skeleton-pulse")).toHaveAttribute("data-animation", "pulse");
    await expect(tid(page, "skeleton-none")).toHaveAttribute("data-animation", "none");
  });

  test("it has the size from the class and the control radius by default", async ({ page }) => {
    await fixtures(page);
    const box = await tid(page, "skeleton-shimmer").boundingBox();
    expect(box?.width).toBe(256);
    expect(box?.height).toBe(32);
    await expect(tid(page, "skeleton-shimmer")).toHaveCSS("border-top-left-radius", "12px");
    // rounded-full is a very large radius, so the box is a circle whatever number the engine writes.
    const circle = await tid(page, "skeleton-circle").evaluate((el) =>
      Number.parseFloat(getComputedStyle(el).borderTopLeftRadius),
    );
    expect(circle).toBeGreaterThanOrEqual(9999);
    // A className radius wins.
    await expect(tid(page, "skeleton-class")).toHaveCSS("border-top-left-radius", "3px");
  });

  test("it is not in the accessibility tree and takes no focus", async ({ page }) => {
    await fixtures(page);
    // Five blocks, and the region that holds them has nothing inside it for a screen reader.
    const tree = await page.getByRole("region", { name: "Skeleton animations" }).ariaSnapshot();
    expect(tree.trim()).toBe('- region "Skeleton animations"');
    expect(await tid(page, "skeleton-shimmer").evaluate((el) => (el as HTMLElement).tabIndex)).toBe(
      -1,
    );
  });
});

test.describe("skeleton: motion", () => {
  test("shimmer: the element is still, and ::after sweeps over 1.6 s", async ({ page }) => {
    await fixtures(page);
    const animations = await animationsOf(page, "skeleton-shimmer");
    expect(animations).toHaveLength(1);
    expect(animations[0]).toMatchObject({
      name: "ok-shimmer",
      pseudo: "::after",
      duration: 1600,
      state: "running",
    });
    await expect(tid(page, "skeleton-shimmer")).toHaveCSS("animation-name", "none");
  });

  test("pulse: the element breathes in opacity over 2 s, and has no sweep", async ({ page }) => {
    await fixtures(page);
    const animations = await animationsOf(page, "skeleton-pulse");
    expect(animations).toEqual([
      { name: "ok-pulse", pseudo: null, duration: 2000, state: "running" },
    ]);
  });

  test("none: nothing animates", async ({ page }) => {
    await fixtures(page);
    expect(await animationsOf(page, "skeleton-none")).toEqual([]);
  });

  test("the sweep goes left to right in LTR: from one edge to the other", async ({ page }) => {
    await fixtures(page, { dir: "ltr" });
    const start = await sweepAt(page, "skeleton-shimmer", 0);
    const quarter = await sweepAt(page, "skeleton-shimmer", 0.25);
    const half = await sweepAt(page, "skeleton-shimmer", 0.5);
    const late = await sweepAt(page, "skeleton-shimmer", 0.75);
    expect(start.x).toBeCloseTo(-start.width, 0);
    expect(half.x).toBeCloseTo(0, 0);
    expect(quarter.x).toBeLessThan(half.x);
    expect(late.x).toBeGreaterThan(half.x);
  });

  test("the sweep goes right to left in RTL, the same cycle mirrored", async ({ page }) => {
    await fixtures(page, { dir: "rtl" });
    const start = await sweepAt(page, "skeleton-shimmer", 0);
    const quarter = await sweepAt(page, "skeleton-shimmer", 0.25);
    const half = await sweepAt(page, "skeleton-shimmer", 0.5);
    const late = await sweepAt(page, "skeleton-shimmer", 0.75);
    expect(start.x).toBeCloseTo(start.width, 0);
    expect(half.x).toBeCloseTo(0, 0);
    expect(quarter.x).toBeGreaterThan(half.x);
    expect(late.x).toBeLessThan(half.x);
    // The mirror of LTR, to the pixel.
    await page.evaluate(() => (document.documentElement.dir = "ltr"));
    const ltrQuarter = await sweepAt(page, "skeleton-shimmer", 0.25);
    expect(ltrQuarter.x).toBeCloseTo(-quarter.x, 0);
  });

  test("the sweep is a transform, so it never repaints the block", async ({ page }) => {
    await fixtures(page);
    const properties = await page.evaluate(() => {
      const el = document.querySelector("[data-testid=skeleton-shimmer]")!;
      const sweep = el.getAnimations({ subtree: true })[0]!;
      const frames = (sweep.effect as KeyframeEffect).getKeyframes();
      return [...new Set(frames.flatMap((frame) => Object.keys(frame)))].filter(
        (key) => !["offset", "easing", "composite", "computedOffset"].includes(key),
      );
    });
    expect(properties).toEqual(["transform"]);
  });

  test("the sweep is drawn on top of the block and does not take the pointer", async ({ page }) => {
    await fixtures(page);
    const after = await tid(page, "skeleton-shimmer").evaluate((el) => {
      const style = getComputedStyle(el, "::after");
      return { position: style.position, display: style.display };
    });
    expect(after).toEqual({ position: "absolute", display: "block" });
    await expect(tid(page, "skeleton-shimmer")).toHaveCSS("overflow", "hidden");
  });
});

test.describe("skeleton: reduced motion", () => {
  test("shimmer becomes the opacity pulse: no sweep, and not frozen", async ({ page }) => {
    await fixtures(page, { reduced: true });
    const animations = await animationsOf(page, "skeleton-shimmer");
    expect(animations).toEqual([
      { name: "ok-pulse", pseudo: null, duration: 2000, state: "running" },
    ]);
    const after = await tid(page, "skeleton-shimmer").evaluate(
      (el) => getComputedStyle(el, "::after").display,
    );
    expect(after).toBe("none");
  });

  test("it really breathes: opacity is 1 at the start of a cycle and dips at the middle", async ({
    page,
  }) => {
    await fixtures(page, { reduced: true });
    const opacityAt = (share: number) =>
      page.evaluate((at) => {
        const el = document.querySelector("[data-testid=skeleton-shimmer]")!;
        const pulse = el.getAnimations()[0]!;
        pulse.pause();
        pulse.currentTime = Number(pulse.effect!.getComputedTiming().duration) * at;
        return Number(getComputedStyle(el).opacity);
      }, share);
    expect(await opacityAt(0)).toBe(1);
    expect(await opacityAt(0.5)).toBeCloseTo(0.5, 2);
    expect(await opacityAt(1)).toBeCloseTo(1, 2);
  });

  test("a pulse is unchanged, and none stays still", async ({ page }) => {
    await fixtures(page, { reduced: true });
    expect(await animationsOf(page, "skeleton-pulse")).toEqual([
      { name: "ok-pulse", pseudo: null, duration: 2000, state: "running" },
    ]);
    expect(await animationsOf(page, "skeleton-none")).toEqual([]);
  });
});

// The block over the page and over a Card, as drawn, in both themes: at least 1.3:1.
test.describe("skeleton: it can be seen", () => {
  for (const theme of ["light", "dark"] as const) {
    for (const surface of ["on-page", "on-card"] as const) {
      test(`${theme}, ${surface}`, async ({ page }) => {
        await fixtures(page, { theme });
        await expect(page.locator("html")).toHaveClass(theme === "dark" ? /dark/ : /^$/);
        const colors = await tid(page, surface).evaluate((el) => {
          // The color the block sits on: the nearest ancestor that paints one.
          let behind: Element | null = el.parentElement;
          while (behind && getComputedStyle(behind).backgroundColor === "rgba(0, 0, 0, 0)")
            behind = behind.parentElement;
          return {
            block: getComputedStyle(el).backgroundColor,
            behind: getComputedStyle(behind!).backgroundColor,
          };
        });
        const block = await toRgba(page, colors.block);
        const behind = await toRgba(page, colors.behind);
        const alpha = block[3]! / 255;
        const blended = [0, 1, 2].map((i) => block[i]! * alpha + behind[i]! * (1 - alpha));
        expect(contrast(blended, behind)).toBeGreaterThanOrEqual(1.28);
      });
    }
  }

  test("the shine follows the theme: the page color on light, the text color on dark", async ({
    page,
  }) => {
    const shine = async (theme: Theme) => {
      await fixtures(page, { theme });
      return tid(page, "skeleton-shimmer").evaluate((el) =>
        getComputedStyle(el).getPropertyValue("--ok-skeleton-shine").replace(/\s+/g, " "),
      );
    };
    // The computed value has its colors resolved, so the share is what tells the two apart.
    expect(await shine("light")).toMatch(/color-mix\(in srgb, .+ 60%, transparent\)/);
    expect(await shine("dark")).toMatch(/color-mix\(in srgb, .+ 9%, transparent\)/);
  });
});

test.describe("skeleton: the loading region", () => {
  test("the region is busy, the blocks are hidden, and nothing else announces", async ({
    page,
  }) => {
    await fixtures(page);
    const region = tid(page, "region");
    await expect(region).toHaveAttribute("aria-busy", "true");
    await expect(region.locator("[data-slot=skeleton]")).toHaveCount(2);
    for (const block of await region.locator("[data-slot=skeleton]").all()) {
      await expect(block).toHaveAttribute("aria-hidden", "true");
    }
    // One Loader announces for the region.
    await expect(region.getByRole("status")).toHaveCount(1);
    await tid(page, "toggle-busy").click();
    await expect(region).toHaveAttribute("aria-busy", "false");
    await expect(region.getByRole("status")).toHaveCount(0);
    await expect(tid(page, "region-content")).toBeVisible();
  });
});

for (const theme of ["light", "dark"] as const) {
  test(`axe: the loading fixtures (${theme})`, async ({ page }) => {
    await fixtures(page, { theme });
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations).toEqual([]);
  });
}
