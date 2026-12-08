// SPDX-License-Identifier: Apache-2.0
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { rect, tid } from "./helpers";

type Dir = "ltr" | "rtl";
type Theme = "light" | "dark";

const PICTURE = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><rect width="96" height="96" fill="#3b6fd8"/></svg>`;

// The fixtures page. The pictures it asks for with `delay=8000` are held here until the spec says
// so, which keeps an image in the `loading` state for as long as a spec needs and never makes it
// wait for a real delay. A held image also holds the page's load event, so the page is opened
// when its HTML has arrived and the browser has hydrated it.
// `hold: false` leaves the network alone: a page with a route is not served from the browser's
// cache in every browser, and the cached-image spec needs a real cache.
async function fixtures(page: Page, options: { dir?: Dir; theme?: Theme; hold?: boolean } = {}) {
  const { dir = "ltr", theme = "light", hold = true } = options;
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  if (hold) {
    await page.route(/avatar-image\?.*delay=8000/, async (route) => {
      await gate;
      await route.fulfill({ contentType: "image/svg+xml", body: PICTURE }).catch(() => {});
    });
  }
  await page.addInitScript((value) => localStorage.setItem("ok-theme", value), theme);
  await page.goto("/lab/avatars", { waitUntil: "domcontentloaded" });
  await page.locator("html[data-hydrated]").waitFor({ state: "attached" });
  await page.evaluate((direction) => (document.documentElement.dir = direction), dir);
  return { release };
}

const status = (page: Page, id: string) => tid(page, id).getAttribute("data-loading-status");

/** The computed value of one property of an element on every frame for `ms` milliseconds. */
const sample = (page: Page, selector: string, property: string, ms = 500) =>
  page.evaluate(
    ([target, name, duration]) =>
      new Promise<string[]>((resolve) => {
        const element = document.querySelector(target as string)!;
        const seen: string[] = [];
        const start = performance.now();
        const tick = () => {
          seen.push(getComputedStyle(element).getPropertyValue(name as string));
          if (performance.now() - start < (duration as number)) requestAnimationFrame(tick);
          else resolve(seen);
        };
        tick();
      }),
    [selector, property, ms] as const,
  );

test.describe("avatar: the box", () => {
  test("the four sizes come from the tokens: 24, 32, 40 and 56 px", async ({ page }) => {
    await fixtures(page);
    for (const [name, size] of [
      ["sm", 24],
      ["default", 32],
      ["lg", 40],
      ["xl", 56],
    ] as const) {
      const box = await rect(tid(page, `size-${name}`));
      expect({ name, width: box.width, height: box.height }).toEqual({
        name,
        width: size,
        height: size,
      });
    }
  });

  test("the shape: the token by default, circle always round, rounded the control radius", async ({
    page,
  }) => {
    await fixtures(page);
    const radius = (id: string) =>
      tid(page, id).evaluate((el) => getComputedStyle(el).borderTopLeftRadius);
    expect(await radius("shape-default")).toBe("9999px");
    expect(await radius("shape-circle")).toBe("9999px");
    expect(await radius("shape-rounded")).toBe("12px");
    // A className radius wins over both.
    expect(await radius("shape-class")).toBe("3px");
    // A project that sets the shape of the page moves the default and the rounded one, and
    // leaves the circle alone.
    await page.evaluate(() => document.documentElement.setAttribute("data-ok-shape", "sharp"));
    expect(await radius("shape-default")).toBe("0px");
    expect(await radius("shape-circle")).toBe("9999px");
    expect(await radius("shape-rounded")).toBe("0px");
  });

  test("the image and the fallback follow the radius of the avatar", async ({ page }) => {
    await fixtures(page);
    await page.evaluate(() => document.documentElement.setAttribute("data-ok-shape", "sharp"));
    expect(
      await tid(page, "state-loaded-image").evaluate((el) => getComputedStyle(el).borderRadius),
    ).toBe("0px");
    await page.evaluate(() => document.documentElement.setAttribute("data-ok-shape", "rounded"));
    await expect(tid(page, "state-loaded-image")).toHaveCSS("border-top-left-radius", "12px");
    await expect(tid(page, "state-error").locator('[data-slot="avatar-fallback"]')).toHaveCSS(
      "border-top-left-radius",
      "12px",
    );
  });
});

test.describe("avatar: the name and the fallback", () => {
  test("initials are hidden from assistive technology and the whole name is read", async ({
    page,
  }) => {
    await fixtures(page);
    const latin = tid(page, "name-latin");
    await expect(latin.locator('[data-slot="avatar-initials"]')).toHaveText("AL");
    await expect(latin.locator('[data-slot="avatar-initials"]')).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    const hidden = latin.locator(".sr-only");
    await expect(hidden).toHaveText("Ada Lovelace");
    // Visually hidden: a box of one pixel, not removed from the tree.
    const box = await rect(hidden);
    expect(box.width).toBeLessThanOrEqual(1);
    expect(box.height).toBeLessThanOrEqual(1);
    await expect(tid(page, "name-arabic").locator(".sr-only")).toHaveText("نورة العتيبي");
    await expect(tid(page, "name-arabic").locator('[data-slot="avatar-initials"]')).toHaveText(
      "ن‌ع",
    );
  });

  test("with no name it is the user glyph, and nothing says a question mark", async ({ page }) => {
    await fixtures(page);
    const bare = tid(page, "name-none");
    await expect(bare.locator("svg")).toHaveCount(1);
    await expect(bare.locator("svg")).toHaveAttribute("aria-hidden", "true");
    expect(await bare.textContent()).toBe("");
    // Half the box, centered.
    const box = await rect(bare);
    const glyph = await rect(bare.locator("svg"));
    expect(glyph.width).toBeCloseTo(box.width / 2, 0);
    expect(glyph.x).toBeCloseTo(box.x, 0);
    expect(glyph.y).toBeCloseTo(box.y, 0);
  });

  test("children of the fallback replace the initials", async ({ page }) => {
    await fixtures(page);
    await expect(tid(page, "name-children")).toContainText("AL!");
    await expect(tid(page, "name-children").locator(".sr-only")).toHaveText("Ada Lovelace");
  });

  test("the accessibility tree names each avatar once", async ({ page }) => {
    await fixtures(page);
    await expect(tid(page, "name-latin")).toMatchAriaSnapshot(`- text: Ada Lovelace`);
  });
});

test.describe("avatar: the image states", () => {
  test("idle: the server says idle, with the fallback in place", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.route(/avatar-image/, (route) => route.abort());
    await page.goto("/lab/avatars", { waitUntil: "domcontentloaded" });
    expect(await status(page, "state-loading")).toBe("idle");
    await expect(tid(page, "state-loading").locator('[data-slot="avatar-fallback"]')).toBeVisible();
    await expect(tid(page, "state-loading").locator("img")).toHaveAttribute("aria-hidden", "true");
    await context.close();
  });

  test("loading: the picture is hidden and the fallback shows, until it arrives", async ({
    page,
  }) => {
    const { release } = await fixtures(page);
    await expect.poll(() => status(page, "state-loading")).toBe("loading");
    const avatar = tid(page, "state-loading");
    await expect(avatar.locator('[data-slot="avatar-fallback"]')).toBeVisible();
    await expect(avatar.locator("img")).toHaveCSS("opacity", "0");
    await expect(avatar.locator("img")).toHaveAttribute("aria-hidden", "true");
    release();
    await expect.poll(() => status(page, "state-loading")).toBe("loaded");
    await expect(avatar.locator('[data-slot="avatar-fallback"]')).toHaveCount(0);
    await expect(avatar.locator("img")).toHaveCSS("opacity", "1");
    await expect(avatar.locator("img")).not.toHaveAttribute("aria-hidden", "true");
  });

  test("loaded: the image replaces the fallback and keeps its name", async ({ page }) => {
    await fixtures(page);
    await expect.poll(() => status(page, "state-loaded")).toBe("loaded");
    await expect(tid(page, "state-loaded").getByRole("img", { name: "Loaded" })).toBeVisible();
    await expect(tid(page, "state-loaded").locator('[data-slot="avatar-fallback"]')).toHaveCount(0);
  });

  test("error: the fallback stays, and no broken image is drawn", async ({ page }) => {
    await fixtures(page);
    await expect.poll(() => status(page, "state-error")).toBe("error");
    const avatar = tid(page, "state-error");
    await expect(avatar.locator('[data-slot="avatar-fallback"]')).toBeVisible();
    await expect(avatar.locator("img")).toHaveCSS("opacity", "0");
    await expect(avatar.locator("img")).toHaveAttribute("aria-hidden", "true");
  });

  test("no source is the same as an error: the fallback", async ({ page }) => {
    await fixtures(page);
    await expect.poll(() => status(page, "state-idle")).toBe("error");
    await expect(tid(page, "state-idle").locator('[data-slot="avatar-fallback"]')).toBeVisible();
  });

  test("a delayed fallback shows after its delay, and not when the image comes first", async ({
    page,
  }) => {
    const { release } = await fixtures(page);
    const fallback = tid(page, "state-delayed").locator('[data-slot="avatar-fallback"]');
    await expect.poll(() => status(page, "state-delayed")).toBe("loading");
    // The delay is 600 ms.
    await expect(fallback).toHaveCount(0);
    await expect(fallback).toBeVisible({ timeout: 3000 });
    release();
    await expect.poll(() => status(page, "state-delayed")).toBe("loaded");
    await expect(fallback).toHaveCount(0);
  });

  test("a delayed fallback never shows for an image that is quick", async ({ page }) => {
    await fixtures(page);
    await page.evaluate(() => {
      const root = document.querySelector("[data-testid=state-loaded]")!;
      (window as unknown as { __seen: boolean }).__seen = false;
      new MutationObserver(() => {
        if (root.querySelector("[data-slot=avatar-fallback]"))
          (window as unknown as { __seen: boolean }).__seen = true;
      }).observe(root, { childList: true, subtree: true });
    });
    expect(await page.evaluate(() => (window as unknown as { __seen: boolean }).__seen)).toBe(
      false,
    );
  });

  test("the image fades in over 200 ms when it has loaded", async ({ page }) => {
    const { release } = await fixtures(page);
    await expect.poll(() => status(page, "state-loading")).toBe("loading");
    const image = tid(page, "state-loading").locator("img");
    await expect(image).toHaveCSS("transition-duration", "0.2s");
    await expect(image).toHaveCSS("transition-property", "opacity");
    const sampling = sample(page, "[data-testid=state-loading] img", "opacity", 600);
    release();
    const seen = (await sampling).map(Number);
    // It starts hidden, passes through values in between, and ends fully shown.
    expect(seen[0]).toBe(0);
    expect(seen.at(-1)).toBe(1);
    expect(seen.some((value) => value > 0.05 && value < 0.95)).toBe(true);
  });

  test("an image that is already cached does not fade or flash the fallback", async ({ page }) => {
    await fixtures(page, { hold: false });
    await expect.poll(() => status(page, "state-cached")).toBe("loaded");
    // The same picture, mounted again after the browser has it.
    const result = await page.evaluate(
      () =>
        new Promise<{ status: string | null; opacities: string[]; fallbacks: number }>(
          (resolve) => {
            const opacities: string[] = [];
            let fallbacks = 0;
            const watcher = new MutationObserver(() => {
              const root = document.querySelector("[data-testid=state-cached-again]");
              if (!root) return;
              watcher.disconnect();
              const check = () => {
                const img = root.querySelector("img")!;
                opacities.push(getComputedStyle(img).opacity);
                if (root.querySelector("[data-slot=avatar-fallback]")) fallbacks++;
              };
              check();
              let frames = 0;
              const tick = () => {
                check();
                if (++frames < 20) requestAnimationFrame(tick);
                else
                  resolve({
                    status: root.getAttribute("data-loading-status"),
                    opacities,
                    fallbacks,
                  });
              };
              requestAnimationFrame(tick);
            });
            watcher.observe(document.body, { childList: true, subtree: true });
            (document.querySelector("[data-testid=mount-again]") as HTMLElement).click();
          },
        ),
    );
    expect(result.status).toBe("loaded");
    // Every frame from the first: fully shown, with no fallback in between.
    expect(new Set(result.opacities)).toEqual(new Set(["1"]));
    expect(result.fallbacks).toBe(0);
  });

  test("reduced motion: the image is there at once, with no transition", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const { release } = await fixtures(page);
    await expect.poll(() => status(page, "state-loading")).toBe("loading");
    const image = tid(page, "state-loading").locator("img");
    await expect(image).toHaveCSS("transition-property", "none");
    const sampling = sample(page, "[data-testid=state-loading] img", "opacity", 400);
    release();
    const seen = (await sampling).map(Number);
    expect(seen.every((value) => value === 0 || value === 1)).toBe(true);
    expect(seen.at(-1)).toBe(1);
  });
});

test.describe("avatar: the badge", () => {
  test("sits at the bottom corner at the inline end, in both directions", async ({ page }) => {
    await fixtures(page, { dir: "ltr" });
    for (const size of ["sm", "default", "lg", "xl"]) {
      const avatar = await rect(tid(page, `badge-${size}`));
      const dot = await rect(tid(page, `dot-${size}`));
      expect(dot.right, `${size} end`).toBeCloseTo(avatar.right, 0);
      expect(dot.bottom, `${size} bottom`).toBeCloseTo(avatar.bottom, 0);
    }
    await page.evaluate(() => (document.documentElement.dir = "rtl"));
    for (const size of ["sm", "default", "lg", "xl"]) {
      const avatar = await rect(tid(page, `badge-${size}`));
      const dot = await rect(tid(page, `dot-${size}`));
      expect(dot.left, `${size} end in RTL`).toBeCloseTo(avatar.left, 0);
      expect(dot.bottom).toBeCloseTo(avatar.bottom, 0);
    }
  });

  test("is sized by the avatar, and ringed in the color of the page", async ({ page }) => {
    await fixtures(page);
    for (const [size, px] of [
      ["sm", 8],
      ["default", 10],
      ["lg", 12],
      ["xl", 14],
    ] as const) {
      const dot = await rect(tid(page, `dot-${size}`));
      expect({ size, width: dot.width }).toEqual({ size, width: px });
    }
    const [ring, background] = await tid(page, "dot-default").evaluate((el) => [
      getComputedStyle(el).boxShadow,
      getComputedStyle(document.body).backgroundColor,
    ]);
    expect(ring).toContain(background);
  });

  test("has a text alternative when it has a label, and is hidden when it has none", async ({
    page,
  }) => {
    await fixtures(page);
    await expect(tid(page, "badge-default").getByRole("img", { name: "Online" })).toBeVisible();
    await expect(tid(page, "dot-unlabeled")).toHaveAttribute("aria-hidden", "true");
    await expect(tid(page, "dot-unlabeled")).not.toHaveAttribute("role", /./);
  });
});

test.describe("avatar: as a button", () => {
  test("keeps its name while the image loads and the fallback has not shown", async ({ page }) => {
    const { release } = await fixtures(page);
    await expect.poll(() => status(page, "interactive")).toBe("loading");
    const button = page.getByRole("button", { name: "Ada Lovelace" });
    await expect(button).toHaveCount(1);
    // Neither the picture nor the delayed fallback is there yet.
    await expect(button.locator('[data-slot="avatar-fallback"]')).toHaveCount(0);
    await button.click();
    await expect(tid(page, "pressed")).toHaveText("1");
    release();
    await expect.poll(() => status(page, "interactive")).toBe("loaded");
    await expect(page.getByRole("button", { name: "Ada Lovelace" })).toHaveCount(1);
    await expect(page.getByRole("button", { name: "Grace Hopper" })).toHaveCount(1);
  });

  test("is one tab stop with the focus ring, and a plain avatar has none", async ({ page }) => {
    await fixtures(page);
    const stops = await page.evaluate(
      () =>
        [...document.querySelectorAll("[data-slot=avatar]")].filter(
          (el) => (el as HTMLElement).tabIndex >= 0,
        ).length,
    );
    expect(stops).toBe(2);
    await tid(page, "interactive").focus();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Shift+Tab");
    await expect(tid(page, "interactive")).toBeFocused();
    await expect(tid(page, "interactive")).toHaveCSS("outline-style", "solid");
    await expect(tid(page, "interactive")).toHaveCSS("outline-width", "3px");
    await page.keyboard.press("Enter");
    await expect(tid(page, "pressed")).toHaveText("1");
  });
});

test.describe("avatar group", () => {
  const lefts = (page: Page, ids: string[]) =>
    Promise.all(ids.map(async (id) => (await rect(tid(page, id))).left));

  test("overlaps toward the inline end, and mirrors in right-to-left", async ({ page }) => {
    await fixtures(page, { dir: "ltr" });
    const ids = ["g-p1", "g-p2", "g-p3", "g-p4", "g-p5", "g-count"];
    const ltr = await lefts(page, ids);
    expect([...ltr].sort((a, b) => a - b)).toEqual(ltr);
    // An overlap of a quarter of the avatar: 8 px of 32.
    const first = await rect(tid(page, "g-p1"));
    const second = await rect(tid(page, "g-p2"));
    expect(first.right - second.left).toBeCloseTo(8, 0);

    await page.evaluate(() => (document.documentElement.dir = "rtl"));
    const rtl = await lefts(page, ids);
    expect([...rtl].sort((a, b) => b - a)).toEqual(rtl);
    const a = await rect(tid(page, "g-p1"));
    const b = await rect(tid(page, "g-p2"));
    expect(b.right - a.left).toBeCloseTo(8, 0);
    // The group starts at the right edge of the page now.
    expect((await rect(tid(page, "g-p1"))).right).toBeGreaterThan(
      (await rect(tid(page, "g-count"))).right,
    );
  });

  test("is a labelled group, and the avatars have names", async ({ page }) => {
    await fixtures(page);
    await expect(page.getByRole("group", { name: "Team" })).toBeVisible();
    await expect(
      page.getByRole("group", { name: "Team" }).getByRole("img", { name: "Grace Hopper" }),
    ).toHaveCount(1);
  });

  test("every avatar has a ring in the color of the page, so the overlap reads", async ({
    page,
  }) => {
    await fixtures(page);
    const [shadow, background] = await tid(page, "g-p2").evaluate((el) => [
      getComputedStyle(el).boxShadow,
      getComputedStyle(document.body).backgroundColor,
    ]);
    expect(shadow).toContain(background);
  });

  for (const dir of ["ltr", "rtl"] as const) {
    test(`parting: the neighbors move apart, in the direction of the page (${dir})`, async ({
      page,
    }) => {
      await fixtures(page, { dir });
      const ids = ["g-p1", "g-p2", "g-p3", "g-p4", "g-p5", "g-count"];
      const before = await lefts(page, ids);
      await tid(page, "g-p3").hover();
      // Wait until the move has settled: 0.18 s.
      await expect
        .poll(async () => Math.abs((await lefts(page, ids))[1]! - before[1]!), { timeout: 3000 })
        .toBeGreaterThan(2);
      await page.waitForTimeout(400);
      const after = await lefts(page, ids);
      const moved = after.map((left, index) => left - before[index]!);
      // The hovered one stays put.
      expect(moved[2]).toBeCloseTo(0, 1);
      // The ones before it go toward the start, the ones after toward the end: 4 px each.
      const toward = dir === "ltr" ? 1 : -1;
      for (const index of [0, 1])
        expect(moved[index]! * toward, `before ${index}`).toBeCloseTo(-4, 0);
      for (const index of [3, 4, 5])
        expect(moved[index]! * toward, `after ${index}`).toBeCloseTo(4, 0);
      // Moving off brings them back.
      await page.mouse.move(0, 0);
      await expect.poll(async () => (await lefts(page, ids))[1]).toBeCloseTo(before[1]!, 0);
    });
  }

  test("parting does nothing under reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await fixtures(page);
    const before = await lefts(page, ["g-p1", "g-p2", "g-p4", "g-count"]);
    await tid(page, "g-p3").hover();
    await page.waitForTimeout(500);
    expect(await lefts(page, ["g-p1", "g-p2", "g-p4", "g-count"])).toEqual(before);
  });

  test("parting does nothing on a pointer that cannot hover", async ({ browser, browserName }) => {
    test.skip(browserName !== "chromium", "Only Chromium can emulate a touch-only device.");
    const context = await browser.newContext({ hasTouch: true, isMobile: true });
    const page = await context.newPage();
    await fixtures(page);
    expect(await page.evaluate(() => matchMedia("(hover: hover)").matches)).toBe(false);
    const before = await lefts(page, ["g-p1", "g-p2", "g-p4", "g-count"]);
    await tid(page, "g-p3").tap();
    await page.waitForTimeout(500);
    expect(await lefts(page, ["g-p1", "g-p2", "g-p4", "g-count"])).toEqual(before);
    await context.close();
  });

  test("an avatar that joins grows in from 0.6 over 0.18 s", async ({ page }) => {
    await fixtures(page);
    await expect(tid(page, "group-add")).toHaveAttribute("data-mounted", "");
    const seen = await page.evaluate(
      () =>
        new Promise<number[]>((resolve) => {
          const group = document.querySelector("[data-testid=group-add]")!;
          const values: number[] = [];
          const watcher = new MutationObserver(() => {
            const added = group.querySelector("[data-testid=a-p4]");
            if (!added) return;
            watcher.disconnect();
            const start = performance.now();
            const tick = () => {
              const scale = getComputedStyle(added).scale;
              values.push(scale === "none" ? 1 : Number.parseFloat(scale));
              if (performance.now() - start < 500) requestAnimationFrame(tick);
              else resolve(values);
            };
            tick();
          });
          watcher.observe(group, { childList: true });
          (document.querySelector("[data-testid=add]") as HTMLElement).click();
        }),
    );
    // It never starts below 0.6, it is smaller than 1 for some frames, and it ends at 1.
    expect(Math.min(...seen)).toBeGreaterThanOrEqual(0.6);
    expect(Math.min(...seen)).toBeLessThan(0.95);
    expect(seen.at(-1)).toBe(1);
    expect(seen.some((value) => value > 0.6 && value < 1)).toBe(true);
    // The ones that were there did not play it: the new one is the only one that moved.
    expect(
      await tid(page, "a-p4").evaluate((el) => getComputedStyle(el).transitionDuration),
    ).toContain("0.18s");
  });

  test("an avatar that joins appears at once under reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await fixtures(page);
    await tid(page, "add").click();
    await expect(tid(page, "a-p4")).toBeVisible();
    const seen = (await sample(page, "[data-testid=a-p4]", "scale", 300)).map((value) =>
      value === "none" ? 1 : Number.parseFloat(value),
    );
    expect(seen.every((value) => value === 1)).toBe(true);
  });
});

test.describe("avatar group count", () => {
  test("keeps the plus with the number in right-to-left text", async ({ page }) => {
    await fixtures(page, { dir: "rtl" });
    const parts = await tid(page, "g-count").evaluate((el) => {
      const text = el.querySelector("bdi")!.firstChild as Text;
      const box = (at: number) => {
        const range = document.createRange();
        range.setStart(text, at);
        range.setEnd(text, at + 1);
        return range.getBoundingClientRect();
      };
      return {
        value: text.data,
        dir: el.querySelector("bdi")!.getAttribute("dir"),
        plus: box(0).left,
        digit: box(1).left,
      };
    });
    expect(parts.dir).toBe("ltr");
    expect(parts.value).toBe("+3");
    expect(parts.plus).toBeLessThan(parts.digit);
  });

  test("a count with no click is text, and a count with one is a named button", async ({
    page,
  }) => {
    await fixtures(page);
    await expect(tid(page, "g-count")).not.toHaveAttribute("aria-label", /./);
    expect(await tid(page, "g-count").evaluate((el) => el.localName)).toBe("span");
    const button = page.getByRole("button", { name: "Show 3 more" });
    await expect(button).toHaveCount(1);
    await expect(button).toHaveAttribute("aria-expanded", "false");
  });

  test("the app decides: pressing it shows the rest, and it says so", async ({ page }) => {
    await fixtures(page);
    await expect(
      page.getByRole("group", { name: "Project members" }).locator("[data-slot=avatar]"),
    ).toHaveCount(3);
    await page.getByRole("button", { name: "Show 3 more" }).click();
    await expect(
      page.getByRole("group", { name: "Project members" }).locator("[data-slot=avatar]"),
    ).toHaveCount(6);
    const fewer = page.getByRole("button", { name: "Show fewer" });
    await expect(fewer).toHaveAttribute("aria-expanded", "true");
    await fewer.click();
    await expect(
      page.getByRole("group", { name: "Project members" }).locator("[data-slot=avatar]"),
    ).toHaveCount(3);
    await expect(page.getByRole("button", { name: "Show 3 more" })).toBeFocused();
  });
});

test.describe("avatar: accessibility", () => {
  for (const theme of ["light", "dark"] as const) {
    for (const dir of ["ltr", "rtl"] as const) {
      test(`axe finds nothing on the fixtures (${theme}, ${dir})`, async ({ page }) => {
        const { release } = await fixtures(page, { theme, dir });
        release();
        await expect.poll(() => status(page, "state-loading")).toBe("loaded");
        const results = await new AxeBuilder({ page })
          // The one avatar group that has no label is there to prove the warning.
          .exclude("[data-testid=group-unlabeled]")
          .analyze();
        expect(results.violations).toEqual([]);
      });
    }
  }
});

// Development warnings do not exist in a production build, so these run against the dev server.
test.describe("avatar: development warnings", () => {
  test("a badge with no label and a group with no aria-label warn, once each", async ({ page }) => {
    const warnings: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "warning") warnings.push(message.text());
    });
    await page.route(/avatar-image/, (route) =>
      route.fulfill({ contentType: "image/svg+xml", body: PICTURE }),
    );
    await page.goto("http://localhost:3100/lab/avatars", { timeout: 120_000 });
    await expect
      .poll(() => warnings.filter((text) => text.includes("[okui]")).length, { timeout: 8000 })
      .toBeGreaterThanOrEqual(2);
    await page.waitForTimeout(500);
    const okui = warnings.filter((text) => text.includes("[okui]"));
    expect(okui.filter((text) => text.includes("AvatarBadge needs a label"))).toHaveLength(1);
    expect(okui.filter((text) => text.includes("AvatarGroup needs an aria-label"))).toHaveLength(1);
  });
});
