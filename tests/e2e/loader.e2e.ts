// SPDX-License-Identifier: Apache-2.0
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { open, rect, tid } from "./helpers";

type Dir = "ltr" | "rtl";

async function fixtures(page: Page, options: { dir?: Dir; lang?: string; reduced?: boolean } = {}) {
  const { dir = "ltr", lang, reduced = false } = options;
  await page.emulateMedia({ reducedMotion: reduced ? "reduce" : "no-preference" });
  await open(page, "/lab/loading");
  await page.evaluate(
    ([direction, language]) => {
      document.documentElement.dir = direction!;
      if (language) document.documentElement.lang = language;
    },
    [dir, lang] as const,
  );
}

// What each animation running under an element is: its name, delay and duration in ms.
const timings = (page: Page, id: string) =>
  page.evaluate((testid) => {
    const el = document.querySelector(`[data-testid=${testid}]`)!;
    return el.getAnimations({ subtree: true }).map((animation) => {
      const timing = animation.effect!.getComputedTiming();
      return {
        name: (animation as CSSAnimation).animationName,
        // Firefox writes 0.12 s of 3 as 359.99997 ms.
        delay: Math.round(Number(timing.delay)),
        duration: Math.round(Number(timing.duration)),
        state: animation.playState,
      };
    });
  }, id);

test.describe("loader: the status element", () => {
  test("it is a status with a hidden label, in English", async ({ page }) => {
    await fixtures(page);
    const loader = tid(page, "spinner");
    await expect(loader).toHaveAttribute("role", "status");
    await expect(loader).toHaveAttribute("data-slot", "loader");
    await expect(loader).toHaveAttribute("data-variant", "spinner");
    const label = loader.locator(".sr-only");
    await expect(label).toHaveText("Loading");
    // Visually hidden: a box of one pixel, not removed from the tree.
    const box = await rect(label);
    expect(box.width).toBeLessThanOrEqual(1);
    expect(box.height).toBeLessThanOrEqual(1);
    await expect(loader.locator("[data-slot=loader-shape]")).toHaveAttribute("aria-hidden", "true");
  });

  test("`label` replaces the text", async ({ page }) => {
    await fixtures(page);
    await expect(tid(page, "labelled").locator(".sr-only")).toHaveText("Saving");
  });

  // The docs pages carry their own language, so the same Loader reads in both.
  for (const [locale, text] of [
    ["en", "Loading"],
    ["ar", "جارٍ التحميل"],
  ] as const) {
    test(`the label is "${text}" on a page in ${locale}`, async ({ page }) => {
      await open(page, `/${locale}/docs/components/loader`);
      const loader = page.locator("[data-slot=loader][data-variant=spinner]").first();
      await expect(loader.locator(".sr-only")).toHaveText(text);
      await expect(loader).toHaveAttribute("role", "status");
    });
  }

  test("a screen reader meets one status for the loader, named by its text", async ({ page }) => {
    await fixtures(page);
    await expect(tid(page, "spinner")).toMatchAriaSnapshot(`- status: Loading`);
    await expect(tid(page, "labelled")).toMatchAriaSnapshot(`- status: Saving`);
  });

  test("inside a control that announces, aria-hidden leaves it no role and no label", async ({
    page,
  }) => {
    await fixtures(page);
    const hidden = tid(page, "hidden-loader");
    await expect(hidden).toHaveAttribute("aria-hidden", "true");
    await expect(hidden).not.toHaveAttribute("role", /.*/);
    await expect(hidden.locator(".sr-only")).toHaveCount(0);
    // The button is named by its own text, and there is no status inside it.
    const button = tid(page, "button-with-loader");
    await expect(button.getByRole("status")).toHaveCount(0);
    await expect(button).toHaveAccessibleName("Save");
  });

  test("the loading region has one status for the region", async ({ page }) => {
    await fixtures(page);
    const region = tid(page, "region");
    await expect(region).toHaveAttribute("aria-busy", "true");
    await expect(region.getByRole("status")).toHaveCount(1);
  });
});

test.describe("loader: sizes", () => {
  test("the sizes are 16, 24, 32 and 48 px, the default is 24, and a custom size is a property", async ({
    page,
  }) => {
    await fixtures(page);
    for (const [id, size] of [
      ["size-sm", 16],
      ["size-default", 24],
      ["size-lg", 32],
      ["size-xl", 48],
      ["size-custom", 40],
    ] as const) {
      // The layout size: a spinner turns, so its bounding box is larger while it does.
      const box = await tid(page, id)
        .locator("[data-slot=loader-shape]")
        .evaluate((el) => ({
          width: (el as HTMLElement).offsetWidth,
          height: (el as HTMLElement).offsetHeight,
        }));
      expect({ id, ...box }).toEqual({ id, width: size, height: size });
    }
    expect((await rect(tid(page, "spinner"))).height).toBe(24);
  });

  test("dots and bars take the same height as the spinner of their size", async ({ page }) => {
    await fixtures(page);
    expect((await rect(tid(page, "dots"))).height).toBe(24);
    expect((await rect(tid(page, "bars"))).height).toBe(24);
    expect((await rect(tid(page, "dots-xl"))).height).toBe(48);
    expect((await rect(tid(page, "bars-xl"))).height).toBe(48);
  });
});

// The Loader's spinner is the one a pending Button draws: the same utility.
test.describe("loader: the spinner matches Button's", () => {
  const read = (page: Page, selector: string) =>
    page.evaluate((target) => {
      const el = document.querySelector(target)!;
      const style = getComputedStyle(el);
      const animation = el.getAnimations()[0]!;
      return {
        width: style.width,
        height: style.height,
        border: style.borderTopWidth,
        borderStyle: style.borderTopStyle,
        shape: style.borderTopLeftRadius,
        speed: Number(animation.effect!.getComputedTiming().duration),
        name: (animation as CSSAnimation).animationName,
      };
    }, selector);

  for (const reduced of [false, true]) {
    test(`same size, border, shape and speed${reduced ? ", under reduced motion" : ""}`, async ({
      page,
    }) => {
      await fixtures(page, { reduced });
      const buttonSpinner = "[data-testid=button-loading] [data-slot=button-icon] .ok-spinner";
      await page.locator(buttonSpinner).waitFor();
      const inButton = await read(page, buttonSpinner);
      const alone = await read(page, "[data-testid=beside-loader] [data-slot=loader-shape]");
      expect(alone).toEqual(inButton);
      expect(inButton.width).toBe("16px");
      expect(inButton.border).toBe("2px");
      expect(inButton.speed).toBe(reduced ? 2400 : 700);
    });
  }

  test("a custom speed turns the spinner at that speed, and reduced motion keeps Button's slow turn", async ({
    page,
  }) => {
    await fixtures(page);
    expect((await timings(page, "speed-spinner"))[0]).toMatchObject({
      name: "ok-spin",
      duration: 2000,
    });
    await page.emulateMedia({ reducedMotion: "reduce" });
    expect((await timings(page, "speed-spinner"))[0]).toMatchObject({
      name: "ok-spin",
      duration: 2400,
      state: "running",
    });
  });
});

test.describe("loader: dots and bars", () => {
  test("dots are 0.16 of the cycle behind each other, bars 0.12", async ({ page }) => {
    await fixtures(page);
    expect(await timings(page, "dots")).toMatchObject([
      { name: "ok-loader-dot", delay: 0, duration: 1000 },
      { name: "ok-loader-dot", delay: 160, duration: 1000 },
      { name: "ok-loader-dot", delay: 320, duration: 1000 },
    ]);
    expect(await timings(page, "bars")).toMatchObject([
      { name: "ok-loader-bar", delay: 0, duration: 1000 },
      { name: "ok-loader-bar", delay: 120, duration: 1000 },
      { name: "ok-loader-bar", delay: 240, duration: 1000 },
      { name: "ok-loader-bar", delay: 360, duration: 1000 },
    ]);
  });

  test("speed is the cycle, and the stagger is the same share of it", async ({ page }) => {
    await fixtures(page);
    expect(await timings(page, "speed-dots")).toMatchObject([
      { delay: 0, duration: 2000 },
      { delay: 320, duration: 2000 },
      { delay: 640, duration: 2000 },
    ]);
  });

  test("the wave starts at the inline start: the first dot is on the left in LTR", async ({
    page,
  }) => {
    await fixtures(page, { dir: "ltr" });
    const xs = await tid(page, "dots")
      .locator("[data-slot=loader-shape] > span")
      .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().left));
    expect(xs[0]!).toBeLessThan(xs[1]!);
    expect(xs[1]!).toBeLessThan(xs[2]!);
  });

  test("and on the right in RTL: it runs in the reading direction through --ok-dir", async ({
    page,
  }) => {
    await fixtures(page, { dir: "rtl" });
    for (const id of ["dots", "bars"]) {
      const xs = await tid(page, id)
        .locator("[data-slot=loader-shape] > span")
        .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().left));
      for (let i = 1; i < xs.length; i++) expect(xs[i]!).toBeLessThan(xs[i - 1]!);
      // The first one is also the first to move.
      expect((await timings(page, id))[0]!.delay).toBe(0);
    }
  });

  test("the shape is symmetric, so mirroring it moves no pixel out of the box", async ({
    page,
  }) => {
    await fixtures(page);
    const outer = await rect(tid(page, "dots"));
    const inner = await rect(tid(page, "dots").locator("[data-slot=loader-shape]"));
    await page.evaluate(() => (document.documentElement.dir = "rtl"));
    const mirrored = await rect(tid(page, "dots").locator("[data-slot=loader-shape]"));
    expect(mirrored.width).toBeCloseTo(inner.width, 1);
    expect(mirrored.height).toBeCloseTo(inner.height, 1);
    expect(inner.width).toBeLessThanOrEqual(outer.width + 1);
  });

  test("dots are always round, and bars follow the shape preset", async ({ page }) => {
    await fixtures(page);
    const radius = (id: string) =>
      tid(page, id)
        .locator("[data-slot=loader-shape] > span")
        .first()
        .evaluate((el) => ({
          radius: getComputedStyle(el).borderTopLeftRadius,
          width: el.getBoundingClientRect().width,
        }));
    for (const preset of [null, "sharp", "rounded", "pill"]) {
      await page.evaluate((value) => {
        if (value) document.documentElement.setAttribute("data-ok-shape", value);
        else document.documentElement.removeAttribute("data-ok-shape");
      }, preset);
      expect((await radius("dots")).radius, `dots ${preset}`).toBe("9999px");
    }
    await page.evaluate(() => document.documentElement.setAttribute("data-ok-shape", "sharp"));
    expect((await radius("bars")).radius).toBe("0px");
    await page.evaluate(() => document.documentElement.removeAttribute("data-ok-shape"));
    const pill = await radius("bars");
    // A pill: half the bar's width.
    expect(Number.parseFloat(pill.radius)).toBeCloseTo(pill.width / 2, 0);
  });
});

test.describe("loader: reduced motion", () => {
  test("the spinner turns slowly and is never frozen", async ({ page }) => {
    await fixtures(page, { reduced: true });
    expect((await timings(page, "spinner"))[0]).toMatchObject({
      name: "ok-spin",
      duration: 2400,
      state: "running",
    });
  });

  test("dots and bars are the opacity pulse, in the same order, and not frozen", async ({
    page,
  }) => {
    await fixtures(page, { reduced: true });
    for (const [id, count] of [
      ["dots", 3],
      ["bars", 4],
    ] as const) {
      const animations = await timings(page, id);
      expect(animations).toHaveLength(count);
      for (const animation of animations) {
        expect(animation).toMatchObject({ name: "ok-pulse", duration: 1000, state: "running" });
      }
      expect(animations.map((animation) => animation.delay)).toEqual(
        [...animations.map((animation) => animation.delay)].sort((a, b) => a - b),
      );
      expect(animations[0]!.delay).toBe(0);
      expect(animations[1]!.delay).toBeGreaterThan(0);
    }
    // Only opacity moves.
    const properties = await page.evaluate(() => {
      const span = document.querySelector("[data-testid=dots] [data-slot=loader-shape] > span")!;
      const frames = (span.getAnimations()[0]!.effect as KeyframeEffect).getKeyframes();
      return [...new Set(frames.flatMap((frame) => Object.keys(frame)))].filter(
        (key) => !["offset", "easing", "composite", "computedOffset"].includes(key),
      );
    });
    expect(properties).toEqual(["opacity"]);
  });

  test("with motion, dots scale and bars grow", async ({ page }) => {
    await fixtures(page);
    const properties = (id: string) =>
      page.evaluate((testid) => {
        const span = document.querySelector(
          `[data-testid=${testid}] [data-slot=loader-shape] > span`,
        )!;
        const frames = (span.getAnimations()[0]!.effect as KeyframeEffect).getKeyframes();
        return [...new Set(frames.flatMap((frame) => Object.keys(frame)))]
          .filter((key) => !["offset", "easing", "composite", "computedOffset"].includes(key))
          .sort();
      }, id);
    expect(await properties("dots")).toEqual(["opacity", "transform"]);
    expect(await properties("bars")).toEqual(["opacity", "transform"]);
  });
});

// A loader that is mounted for `lives` ms: its opacity on every frame from the first, and whether
// its label was in the markup from the first frame.
async function lifeOf(page: Page, id: string, lives: number) {
  return page.evaluate(
    ([testid, ms]) =>
      new Promise<{ opacities: number[]; labelFromStart: boolean; frames: number }>((resolve) => {
        const slot = document.querySelector(`[data-testid=${testid}-slot]`)!;
        const opacities: number[] = [];
        let labelFromStart: boolean | undefined;
        let began = false;
        const tick = () => {
          const loader = slot.querySelector<HTMLElement>("[data-slot=loader]");
          if (loader) {
            began = true;
            labelFromStart ??= loader.textContent === "Loading";
            opacities.push(Number(getComputedStyle(loader).opacity));
          } else if (began) {
            return resolve({
              opacities,
              labelFromStart: labelFromStart!,
              frames: opacities.length,
            });
          }
          requestAnimationFrame(tick);
        };
        (document.querySelector(`[data-testid=${testid}-start]`) as HTMLElement).click();
        setTimeout(
          () => began || resolve({ opacities, labelFromStart: false, frames: 0 }),
          Number(ms) + 3000,
        );
        requestAnimationFrame(tick);
      }),
    [id, lives] as const,
  );
}

for (const reduced of [false, true]) {
  test.describe(`loader: delay${reduced ? ", under reduced motion" : ""}`, () => {
    test("a load that ends before the delay never shows the loader, on any frame", async ({
      page,
    }) => {
      await fixtures(page, { reduced });
      const life = await lifeOf(page, "fast", 150);
      expect(life.frames).toBeGreaterThan(3);
      expect(life.opacities.every((value) => value === 0)).toBe(true);
      // The label was in the markup from the first frame: the delay hides only the picture.
      expect(life.labelFromStart).toBe(true);
    });

    test("a load that lasts shows it once the delay has passed, and not before", async ({
      page,
    }) => {
      await fixtures(page, { reduced });
      await tid(page, "slow-start").click();
      const loader = tid(page, "slow-loader");
      await expect(loader).toHaveAttribute("data-delayed", "");
      await expect(loader).toHaveCSS("opacity", "0");
      await expect(loader).toHaveAttribute("role", "status");
      await expect(loader).toHaveCSS("opacity", "1", { timeout: 2000 });
    });

    test("no delay is no animation: it is there at once", async ({ page }) => {
      await fixtures(page, { reduced });
      await tid(page, "immediate-start").click();
      const loader = tid(page, "immediate-loader");
      await expect(loader).not.toHaveAttribute("data-delayed", /.*/);
      await expect(loader).toHaveCSS("opacity", "1");
    });
  });
}

test("the delay is 300 ms: the reveal is an animation of that delay and no longer", async ({
  page,
}) => {
  await fixtures(page);
  await tid(page, "slow-start").click();
  const reveal = (await timings(page, "slow-loader")).find(
    (animation) => animation.name === "ok-reveal",
  );
  expect(reveal?.delay).toBe(300);
});

for (const dir of ["ltr", "rtl"] as const) {
  test(`axe: the loading fixtures (${dir})`, async ({ page }) => {
    await fixtures(page, { dir, lang: dir === "rtl" ? "ar" : "en" });
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations).toEqual([]);
  });
}
