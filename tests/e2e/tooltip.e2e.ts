// SPDX-License-Identifier: Apache-2.0
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Browser, type Locator, type Page } from "@playwright/test";

import { contrast, open, over, rect, tid, toRgba } from "./helpers";

type Dir = "ltr" | "rtl";
type Theme = "light" | "dark";
type Shape = "sharp" | "rounded";

async function fixtures(
  page: Page,
  options: { dir?: Dir; theme?: Theme; reduced?: boolean; shape?: Shape } = {},
) {
  const { dir = "ltr", theme = "light", reduced = false, shape } = options;
  await page.emulateMedia({ reducedMotion: reduced ? "reduce" : "no-preference" });
  await page.addInitScript((value) => localStorage.setItem("ok-theme", value), theme);
  await open(page, "/lab/tooltip");
  await page.evaluate(
    ([direction, preset]) => {
      document.documentElement.dir = direction!;
      if (preset) document.documentElement.dataset.okShape = preset;
    },
    [dir, shape] as const,
  );
}

type Moment = {
  at: number;
  instant: boolean;
  opacity: string;
  scale: string;
  // Where the running scale transition is heading, whatever its progress when it was sampled.
  scaleTo: string;
  translate: string;
  duration: string;
  property: string;
};
type Record = {
  intent: number[];
  opened: Moment[];
  starting: Moment[];
  ending: Moment[];
  closed: number[];
};

// Starts a recorder in the page. It stamps, with the page's own clock, when the pointer or focus
// reaches a trigger and when its content opens, starts to enter and starts to leave, with the
// style at that moment. A delay is then a difference of two numbers from one clock, so it holds
// whatever the round trips to the browser cost.
async function track(page: Page, id: string) {
  await page.evaluate((testid) => {
    const trigger = document.querySelector(`[data-testid="${testid}-trigger"]`)!;
    const content = document.querySelector(`[data-testid="${testid}-content"]`)!;
    const win = window as unknown as { __tips: { [key: string]: unknown } };
    win.__tips ??= {};
    const rec: Record = { intent: [], opened: [], starting: [], ending: [], closed: [] };
    win.__tips[testid] = rec;
    const moment = (): Moment => {
      const style = getComputedStyle(content);
      return {
        at: performance.now(),
        instant: content.hasAttribute("data-instant"),
        opacity: style.opacity,
        scale: style.scale,
        scaleTo:
          content
            .getAnimations()
            .map((animation) =>
              (animation as CSSTransition).transitionProperty === "scale"
                ? String((animation.effect as KeyframeEffect).getKeyframes().at(-1)?.scale)
                : "",
            )
            .find(Boolean) ?? "",
        translate: style.translate,
        duration: style.transitionDuration,
        property: style.transitionProperty,
      };
    };
    const intent = () => rec.intent.push(performance.now());
    trigger.addEventListener("pointerenter", intent);
    trigger.addEventListener("focus", intent);
    let open = content.hasAttribute("data-open");
    let starting = content.hasAttribute("data-starting-style");
    let ending = content.hasAttribute("data-ending-style");
    new MutationObserver(() => {
      const nowOpen = content.hasAttribute("data-open");
      const nowStarting = content.hasAttribute("data-starting-style");
      const nowEnding = content.hasAttribute("data-ending-style");
      // UI SDK holds the element at its starting style from a microtask queued right after it sets
      // the attribute, so the style is read one microtask later: what the first frame paints.
      if (nowStarting && !starting) queueMicrotask(() => rec.starting.push(moment()));
      if (nowOpen && !open) rec.opened.push(moment());
      if (nowEnding && !ending) rec.ending.push(moment());
      if (!nowOpen && open) rec.closed.push(performance.now());
      [open, starting, ending] = [nowOpen, nowStarting, nowEnding];
    }).observe(content, { attributes: true });
  }, id);
}

const recorded = (page: Page, id: string) =>
  page.evaluate(
    (testid) => (window as unknown as { __tips: { [key: string]: Record } }).__tips[testid]!,
    id,
  );

const hover = async (page: Page, id: string) => {
  const trigger = tid(page, `${id}-trigger`);
  // A trigger below the fold has no point to move the mouse to until it is scrolled to.
  await trigger.scrollIntoViewIfNeeded();
  const { x, y } = await rect(trigger);
  await page.mouse.move(x, y);
};

// Waits until the content has finished entering, so its box is the one it rests at and not one
// on the way from 0.96 and a 4px slide.
const settled = (locator: Locator) =>
  locator.evaluate((el) => Promise.all(el.getAnimations().map((animation) => animation.finished)));

// Visible, and done entering.
const shown = async (locator: Locator) => {
  await expect(locator).toBeVisible();
  await settled(locator);
};

// Pointer far from everything, then past the 400 ms in which UI SDK treats the next tooltip as a
// neighbor of the last one, so the next hover gets the delay again.
const settle = async (page: Page) => {
  await page.mouse.move(2, 2);
  await page.waitForTimeout(650);
};

// Tab until a trigger has focus, as a person would reach it.
async function tabTo(page: Page, id: string) {
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press("Tab");
    if (
      await page.evaluate(
        (testid) => document.activeElement?.getAttribute("data-testid") === testid,
        `${id}-trigger`,
      )
    )
      return;
  }
  throw new Error(`Tab never reached ${id}`);
}

const isOpen = (page: Page, id: string) =>
  tid(page, `${id}-content`).evaluate((el) => el.hasAttribute("data-open"));

test.describe("tooltip: opening", () => {
  test("hover opens it after 200 ms, by the page's own clock", async ({ page }) => {
    await fixtures(page);
    await track(page, "default");
    await hover(page, "default");
    await expect(tid(page, "default-content")).toBeVisible();
    const rec = await recorded(page, "default");
    const wait = rec.opened[0]!.at - rec.intent[0]!;
    expect(wait).toBeGreaterThanOrEqual(190);
    expect(wait).toBeLessThan(450);
    expect(rec.opened[0]!.instant).toBe(false);
  });

  test("keyboard focus opens it at once", async ({ page }) => {
    await fixtures(page);
    await track(page, "default");
    await tabTo(page, "default");
    await expect(tid(page, "default-content")).toBeVisible();
    const rec = await recorded(page, "default");
    expect(rec.opened[0]!.at - rec.intent.at(-1)!).toBeLessThan(80);
  });

  test("leaving before the delay keeps it closed", async ({ page }) => {
    await fixtures(page);
    await hover(page, "default");
    await page.waitForTimeout(80);
    await page.mouse.move(2, 2);
    await page.waitForTimeout(450);
    expect(await isOpen(page, "default")).toBe(false);
  });

  test("its own delay and the close delay are the ones of the Tooltip", async ({ page }) => {
    await fixtures(page);
    await track(page, "zero");
    await track(page, "linger");
    await hover(page, "zero");
    await expect(tid(page, "zero-content")).toBeVisible();
    const zero = await recorded(page, "zero");
    expect(zero.opened[0]!.at - zero.intent[0]!).toBeLessThan(80);
    await settle(page);

    await hover(page, "linger");
    await expect(tid(page, "linger-content")).toBeVisible();
    const left = await page.evaluate(() => performance.now());
    await page.mouse.move(2, 2);
    await expect(tid(page, "linger-content")).toBeHidden();
    const linger = await recorded(page, "linger");
    // The close delay is 400 ms: it closes after, and not before.
    expect(linger.closed[0]! - left).toBeGreaterThanOrEqual(350);
    expect(linger.closed[0]! - left).toBeLessThan(900);
  });

  test("close delay 0 is the default: it closes as soon as the pointer leaves", async ({
    page,
  }) => {
    await fixtures(page);
    await track(page, "default");
    await hover(page, "default");
    await expect(tid(page, "default-content")).toBeVisible();
    const left = await page.evaluate(() => performance.now());
    await page.mouse.move(2, 2);
    await expect(tid(page, "default-content")).toBeHidden();
    const rec = await recorded(page, "default");
    expect(rec.closed[0]! - left).toBeLessThan(150);
  });

  test("a disabled tooltip never opens, by pointer or keyboard", async ({ page }) => {
    await fixtures(page);
    await hover(page, "off");
    await page.waitForTimeout(500);
    expect(await isOpen(page, "off")).toBe(false);
    await tabTo(page, "off");
    await page.waitForTimeout(300);
    expect(await isOpen(page, "off")).toBe(false);
  });

  test("the first tooltip after a pause has the delay again, not the neighbor's open", async ({
    page,
  }) => {
    await fixtures(page);
    await track(page, "bar-bold");
    await hover(page, "bar-bold");
    await expect(tid(page, "bar-bold-content")).toBeVisible();
    await settle(page);
    await hover(page, "bar-bold");
    await expect(tid(page, "bar-bold-content")).toBeVisible();
    const rec = await recorded(page, "bar-bold");
    expect(rec.opened).toHaveLength(2);
    expect(rec.opened[1]!.instant).toBe(false);
    expect(rec.opened[1]!.at - rec.intent[1]!).toBeGreaterThanOrEqual(190);
  });
});

test.describe("tooltip: the provider (D52)", () => {
  test("it sets the delay, a prop wins, a nested provider wins over the one above", async ({
    page,
  }) => {
    await fixtures(page);
    for (const id of ["provider", "provider-own", "nested"]) await track(page, id);
    const waits: { [key: string]: number } = {};
    for (const id of ["provider", "provider-own", "nested"]) {
      await hover(page, id);
      await expect(tid(page, `${id}-content`)).toBeVisible();
      const rec = await recorded(page, id);
      waits[id] = rec.opened[0]!.at - rec.intent[0]!;
      await settle(page);
    }
    expect(waits.provider!).toBeGreaterThanOrEqual(680);
    expect(waits.provider!).toBeLessThan(1100);
    expect(waits["provider-own"]!).toBeLessThan(80);
    expect(waits.nested!).toBeGreaterThanOrEqual(280);
    expect(waits.nested!).toBeLessThan(600);
  });

  test("the close delay of the provider holds, and the tooltips on the page work without one", async ({
    page,
  }) => {
    await fixtures(page);
    await track(page, "provider-own");
    await hover(page, "default");
    await expect(tid(page, "default-content")).toBeVisible();
    await settle(page);
    await hover(page, "provider");
    await expect(tid(page, "provider-content")).toBeVisible();
    const left = await page.evaluate(() => performance.now());
    await track(page, "provider");
    await page.mouse.move(2, 2);
    await expect(tid(page, "provider-content")).toBeHidden();
    // 150 ms close delay, and then the exit.
    expect(await page.evaluate((from) => performance.now() - from, left)).toBeGreaterThanOrEqual(
      150,
    );
  });
});

test.describe("tooltip: dismissing and focus", () => {
  test("Escape closes it and leaves focus on the trigger", async ({ page }) => {
    await fixtures(page);
    await tabTo(page, "default");
    await expect(tid(page, "default-content")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(tid(page, "default-content")).toBeHidden();
    await expect(tid(page, "default-trigger")).toBeFocused();
  });

  test("Escape closes a tooltip opened by hover, while the pointer stays on the trigger (WCAG 1.4.13: dismissible)", async ({
    page,
  }) => {
    await fixtures(page);
    await hover(page, "default");
    await expect(tid(page, "default-content")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(tid(page, "default-content")).toBeHidden();
    await page.waitForTimeout(500);
    expect(await isOpen(page, "default")).toBe(false);
  });

  test("Escape closes the tooltip and not the dialog around it; the second Escape closes the dialog", async ({
    page,
  }) => {
    await fixtures(page);
    await tid(page, "dialog-trigger").click();
    await expect(tid(page, "dialog")).toBeVisible();
    // Focus moves into the dialog with the mouse's click; a keyboard visit opens the tooltip.
    await page.keyboard.press("Tab");
    await page.keyboard.press("Shift+Tab");
    await expect(tid(page, "dialog-tip-trigger")).toBeFocused();
    await expect(tid(page, "dialog-tip-content")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(tid(page, "dialog-tip-content")).toBeHidden();
    await expect(tid(page, "dialog")).toBeVisible();
    await expect(tid(page, "dialog-tip-trigger")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(tid(page, "dialog")).toBeHidden();
  });

  test("a tooltip in a dialog shows above it", async ({ page }) => {
    await fixtures(page);
    await tid(page, "dialog-trigger").click();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Shift+Tab");
    await expect(tid(page, "dialog-tip-content")).toBeVisible();
    const { x, y } = await rect(tid(page, "dialog-tip-content"));
    const top = await page.evaluate(
      ([px, py]) =>
        document.elementFromPoint(px!, py!)?.closest("[data-slot]")?.getAttribute("data-slot"),
      [x, y] as const,
    );
    expect(top).toBe("tooltip-content");
  });

  test("it is hoverable: the pointer can move from the trigger onto it, and it stays (WCAG 1.4.13)", async ({
    page,
  }) => {
    await fixtures(page);
    await hover(page, "one-line");
    await shown(tid(page, "one-line-content"));
    const target = await rect(tid(page, "one-line-content"));
    const from = await rect(tid(page, "one-line-trigger"));
    // Straight across the gap, in small steps, as a hand moves.
    await page.mouse.move(target.x, target.y, { steps: 12 });
    expect(from.bottom).toBeLessThan(target.top);
    await page.waitForTimeout(700);
    expect(await isOpen(page, "one-line")).toBe(true);
    await page.mouse.move(2, 2);
    await expect(tid(page, "one-line-content")).toBeHidden();
  });

  test("it is persistent: it stays while the pointer rests, and while focus stays", async ({
    page,
  }) => {
    await fixtures(page);
    await hover(page, "default");
    await expect(tid(page, "default-content")).toBeVisible();
    await page.waitForTimeout(1500);
    expect(await isOpen(page, "default")).toBe(true);
    await settle(page);

    await tabTo(page, "default");
    await expect(tid(page, "default-content")).toBeVisible();
    await page.waitForTimeout(1500);
    expect(await isOpen(page, "default")).toBe(true);
    await page.keyboard.press("Tab");
    await expect(tid(page, "default-content")).toBeHidden();
  });

  test("a press on the trigger runs the button and closes the tooltip, which stays closed until the pointer returns", async ({
    page,
  }) => {
    await fixtures(page);
    await hover(page, "press");
    await expect(tid(page, "press-content")).toBeVisible();
    await page.mouse.down();
    await page.mouse.up();
    await expect(tid(page, "press-count")).toHaveText("1");
    await expect(tid(page, "press-content")).toBeHidden();
    await page.waitForTimeout(600);
    expect(await isOpen(page, "press")).toBe(false);
    await page.mouse.move(2, 2);
    await page.waitForTimeout(500);
    await hover(page, "press");
    await expect(tid(page, "press-content")).toBeVisible();
  });

  test("focus never moves into the tooltip, and a hover leaves focus where it was", async ({
    page,
  }) => {
    await fixtures(page);
    await tabTo(page, "text");
    await hover(page, "default");
    await expect(tid(page, "default-content")).toBeVisible();
    await expect(tid(page, "text-trigger")).toBeFocused();
  });
});

test.describe("tooltip: grouping and data-instant", () => {
  test("the next tooltip opens at once with data-instant, and only one is open", async ({
    page,
  }) => {
    await fixtures(page);
    for (const id of ["bar-bold", "bar-italic", "bar-settings"]) await track(page, id);
    // The most tooltips open at one moment, over the whole walk along the toolbar.
    await page.evaluate(() => {
      const win = window as unknown as { __most: number };
      win.__most = 0;
      new MutationObserver(() => {
        const open = document.querySelectorAll("[data-slot=tooltip-content][data-open]").length;
        win.__most = Math.max(win.__most, open);
      }).observe(document.body, {
        attributes: true,
        subtree: true,
        attributeFilter: ["data-open"],
      });
    });
    await hover(page, "bar-bold");
    await expect(tid(page, "bar-bold-content")).toBeVisible();
    await hover(page, "bar-italic");
    await expect(tid(page, "bar-italic-content")).toBeVisible();
    await expect(tid(page, "bar-bold-content")).toBeHidden();
    await hover(page, "bar-settings");
    await expect(tid(page, "bar-settings-content")).toBeVisible();
    await expect(tid(page, "bar-italic-content")).toBeHidden();

    const [bold, italic, settings] = await Promise.all(
      ["bar-bold", "bar-italic", "bar-settings"].map((id) => recorded(page, id)),
    );
    expect(bold!.opened[0]!.instant).toBe(false);
    for (const rec of [italic!, settings!]) {
      expect(rec.opened[0]!.instant).toBe(true);
      expect(rec.opened[0]!.at - rec.intent[0]!).toBeLessThan(80);
    }
    expect(await page.evaluate(() => (window as unknown as { __most: number }).__most)).toBe(1);
  });

  test("data-instant skips the animation: no transition on it, a transition on the first one", async ({
    page,
  }) => {
    await fixtures(page);
    await track(page, "bar-bold");
    await track(page, "bar-italic");
    await hover(page, "bar-bold");
    await expect(tid(page, "bar-bold-content")).toBeVisible();
    await hover(page, "bar-italic");
    await expect(tid(page, "bar-italic-content")).toBeVisible();
    const [bold, italic] = await Promise.all(
      ["bar-bold", "bar-italic"].map((id) => recorded(page, id)),
    );
    expect(bold!.opened[0]!.duration).toBe("0.15s");
    expect(bold!.opened[0]!.property).toBe("opacity, scale, translate");
    expect(italic!.opened[0]!.instant).toBe(true);
    expect(italic!.opened[0]!.duration).toBe("0s");
    expect(italic!.opened[0]!.property).toBe("none");
    // It is not animating either: nothing runs on it a moment after it opened.
    await page.waitForTimeout(40);
    expect(await tid(page, "bar-italic-content").evaluate((el) => el.getAnimations().length)).toBe(
      0,
    );
  });

  test("Tab along the toolbar shows each tooltip in turn", async ({ page }) => {
    await fixtures(page);
    await tabTo(page, "bar-bold");
    await expect(tid(page, "bar-bold-content")).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(tid(page, "bar-italic-content")).toBeVisible();
    await expect(tid(page, "bar-bold-content")).toBeHidden();
    await page.keyboard.press("Tab");
    await expect(tid(page, "bar-settings-content")).toBeVisible();
  });
});

test.describe("tooltip: the first render", () => {
  test("no tooltip is visible, animating or in the top layer at any frame of the load", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const seen: string[] = [];
      (window as unknown as { __seen: string[] }).__seen = seen;
      let frames = 0;
      const look = () => {
        for (const el of document.querySelectorAll("[data-slot=tooltip-content]")) {
          const style = getComputedStyle(el);
          if (
            style.display !== "none" ||
            el.matches(":popover-open") ||
            el.getAnimations().length > 0
          )
            seen.push(`${(el as HTMLElement).dataset.testid}: ${style.display}`);
        }
        if (frames++ < 90) requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
    });
    await open(page, "/lab/tooltip");
    await page.waitForTimeout(1500);
    expect(await page.evaluate(() => (window as unknown as { __seen: string[] }).__seen)).toEqual(
      [],
    );
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  });

  test("the first opening starts from the hidden state: opacity 0 and the scale and slide of a side", async ({
    page,
  }) => {
    await fixtures(page);
    await track(page, "one-line");
    await hover(page, "one-line");
    await expect(tid(page, "one-line-content")).toBeVisible();
    const { starting, opened } = await recorded(page, "one-line");
    // `one-line` opens below its trigger: it comes from there, a little up.
    expect(starting[0]!.opacity).toBe("0");
    expect(opened[0]!.opacity).toBe("0");
    expect(starting[0]!.scale).toBe("0.96");
    expect(starting[0]!.translate).toBe("0px -4px");
    await expect(tid(page, "one-line-content")).toHaveCSS("opacity", "1");
    await expect(tid(page, "one-line-content")).toHaveCSS("scale", "none");
  });

  test("the first HTML already holds the content, hidden, and names the icon button (type=label)", async ({
    page,
  }) => {
    const html = await (await page.request.get("/lab/tooltip")).text();
    const trigger = /<button[^>]*data-testid="label-trigger"[^>]*>/.exec(html)?.[0] ?? "";
    expect(trigger).toMatch(/aria-labelledby="[^"]+"/);
    expect(trigger).not.toContain("aria-label=");
    expect(html).toMatch(
      /<div[^>]*role="tooltip"[^>]*hidden=""|<div[^>]*hidden=""[^>]*role="tooltip"/,
    );
  });
});

test.describe("tooltip: motion", () => {
  test("it grows from 0.96, slides 4px from the side it landed on, and leaves faster than it came", async ({
    page,
  }) => {
    await fixtures(page);
    for (const id of ["side-top", "side-bottom", "side-left", "side-right"]) await track(page, id);
    const slides: { [key: string]: string } = {};
    for (const id of ["side-top", "side-bottom", "side-left", "side-right"]) {
      await hover(page, id);
      await shown(tid(page, `${id}-content`));
      await page.mouse.move(2, 2);
      await expect(tid(page, `${id}-content`)).toBeHidden();
      const rec = await recorded(page, id);
      slides[id] = rec.starting[0]!.translate;
      expect(rec.starting[0]!.scale).toBe("0.96");
      expect(rec.opened[0]!.duration).toBe("0.15s");
      expect(rec.ending[0]!.duration).toBe("0.0975s");
      expect(rec.ending[0]!.scaleTo).toBe("0.96");
      await settle(page);
    }
    // From the trigger: a tooltip above comes up from below, one to its left comes from the right.
    expect(slides).toEqual({
      "side-top": "0px 4px",
      "side-bottom": "0px -4px",
      "side-left": "4px",
      "side-right": "-4px",
    });
  });

  test("transform-origin is the point of the trigger it grows from", async ({ page }) => {
    await fixtures(page);
    await hover(page, "side-top");
    await expect(tid(page, "side-top-content")).toBeVisible();
    const { origin, box, trigger } = await tid(page, "side-top-content").evaluate((el) => {
      const box = el.getBoundingClientRect();
      const trigger = document
        .querySelector("[data-testid=side-top-trigger]")!
        .getBoundingClientRect();
      const [x, y] = getComputedStyle(el).transformOrigin.split(" ").map(Number.parseFloat);
      return { origin: { x: x! + box.left, y: y! + box.top }, box, trigger };
    });
    // On the trigger's edge nearest the tooltip, in the middle of the trigger.
    expect(Math.abs(origin.x - (trigger.left + trigger.width / 2))).toBeLessThan(2);
    expect(Math.abs(origin.y - trigger.top)).toBeLessThanOrEqual(6);
    // The box is read while it opens, scaled a little from its origin, so it may reach a fraction of a
    // pixel past the trigger.
    expect(box.bottom).toBeLessThanOrEqual(trigger.top + 1);
  });

  test("reduced motion: no scale and no slide, and a short fade of its own", async ({ page }) => {
    await fixtures(page, { reduced: true });
    await track(page, "side-top");
    await hover(page, "side-top");
    await shown(tid(page, "side-top-content"));
    await page.mouse.move(2, 2);
    await expect(tid(page, "side-top-content")).toBeHidden();
    const rec = await recorded(page, "side-top");
    expect([rec.starting.length, rec.opened.length, rec.ending.length]).toEqual([1, 1, 1]);
    for (const moment of [rec.starting[0]!, rec.opened[0]!, rec.ending[0]!]) {
      expect(moment.scale).toBe("none");
      expect(moment.translate).toBe("none");
      expect(moment.property).toBe("opacity");
      // 100 ms: not the 1 ms that foundation gives --ok-dur-popover under reduced motion.
      expect(moment.duration).toBe("0.1s");
    }
    expect(rec.starting[0]!.opacity).toBe("0");
    expect(
      await page.evaluate(() =>
        getComputedStyle(document.documentElement).getPropertyValue("--ok-dur-popover").trim(),
      ),
    ).toMatch(/^(1ms|0\.001s)$/);
  });

  test("reduced motion: data-instant still skips the fade", async ({ page }) => {
    await fixtures(page, { reduced: true });
    await track(page, "bar-italic");
    await hover(page, "bar-bold");
    await expect(tid(page, "bar-bold-content")).toBeVisible();
    await hover(page, "bar-italic");
    await expect(tid(page, "bar-italic-content")).toBeVisible();
    const rec = await recorded(page, "bar-italic");
    expect(rec.opened[0]!.instant).toBe(true);
    expect(rec.opened[0]!.duration).toBe("0s");
  });
});

const SIDES = ["top", "bottom", "inline-start", "inline-end", "left", "right"] as const;
const PHYSICAL = {
  ltr: {
    top: "top",
    bottom: "bottom",
    "inline-start": "left",
    "inline-end": "right",
    left: "left",
    right: "right",
  },
  rtl: {
    top: "top",
    bottom: "bottom",
    "inline-start": "right",
    "inline-end": "left",
    left: "left",
    right: "right",
  },
} as const;

for (const dir of ["ltr", "rtl"] as const) {
  test.describe(`tooltip: side, align and arrow (${dir})`, () => {
    for (const side of SIDES) {
      test(`side ${side} lands on the ${PHYSICAL[dir][side]}`, async ({ page }) => {
        await fixtures(page, { dir });
        await hover(page, `side-${side}`);
        await shown(tid(page, `side-${side}-content`));
        const content = tid(page, `side-${side}-content`);
        await expect(content).toHaveAttribute("data-side", PHYSICAL[dir][side]);
        const [c, t] = await Promise.all([rect(content), rect(tid(page, `side-${side}-trigger`))]);
        const landed = PHYSICAL[dir][side];
        const gap = {
          top: t.top - c.bottom,
          bottom: c.top - t.bottom,
          left: t.left - c.right,
          right: c.left - t.right,
        }[landed];
        expect(gap).toBeGreaterThanOrEqual(3);
        expect(gap).toBeLessThanOrEqual(5);
        // Centered across the trigger on the other axis.
        const [along, alongTrigger] =
          landed === "top" || landed === "bottom" ? [c.x, t.x] : [c.y, t.y];
        expect(Math.abs(along - alongTrigger)).toBeLessThanOrEqual(1.5);
      });
    }

    for (const align of ["start", "center", "end"] as const) {
      test(`align ${align} follows the reading direction`, async ({ page }) => {
        await fixtures(page, { dir });
        await hover(page, `align-${align}`);
        await shown(tid(page, `align-${align}-content`));
        const [c, t] = await Promise.all([
          rect(tid(page, `align-${align}-content`)),
          rect(tid(page, `align-${align}-trigger`)),
        ]);
        // start is the left edge in ltr and the right edge in rtl, and end is the other one.
        const edge = (align === "start") === (dir === "ltr") ? "left" : "right";
        if (align === "center") expect(Math.abs(c.x - t.x)).toBeLessThanOrEqual(1.5);
        else expect(Math.abs(c[edge] - t[edge])).toBeLessThanOrEqual(1.5);
      });
    }

    for (const side of SIDES) {
      test(`the arrow on ${side} points at the middle of the trigger, on the edge facing it`, async ({
        page,
      }) => {
        await fixtures(page, { dir });
        await hover(page, `arrow-${side}`);
        const content = tid(page, `arrow-${side}-content`);
        await shown(content);
        const landed = PHYSICAL[dir][side];
        const arrow = content.locator("[data-slot=tooltip-arrow]");
        await expect(arrow).toHaveAttribute("data-side", landed);
        const [c, t, a] = await Promise.all([
          rect(content),
          rect(tid(page, `arrow-${side}-trigger`)),
          rect(arrow),
        ]);
        if (landed === "top" || landed === "bottom") {
          expect(Math.abs(a.x - t.x)).toBeLessThanOrEqual(1.5);
          expect(Math.abs(a.y - (landed === "top" ? c.bottom : c.top))).toBeLessThanOrEqual(1.5);
        } else {
          expect(Math.abs(a.y - t.y)).toBeLessThanOrEqual(1.5);
          expect(Math.abs(a.x - (landed === "left" ? c.right : c.left))).toBeLessThanOrEqual(1.5);
        }
        // The tip clears the trigger: the gap is 8px with an arrow.
        const gap = {
          top: t.top - c.bottom,
          bottom: c.top - t.bottom,
          left: t.left - c.right,
          right: c.left - t.right,
        }[landed];
        expect(gap).toBeGreaterThanOrEqual(7);
        expect(gap).toBeLessThanOrEqual(9);
      });
    }

    for (const align of ["start", "center", "end"] as const) {
      test(`the arrow still points at the middle of the trigger with align ${align}`, async ({
        page,
      }) => {
        await fixtures(page, { dir });
        await hover(page, `arrow-align-${align}`);
        await shown(tid(page, `arrow-align-${align}-content`));
        const [t, a] = await Promise.all([
          rect(tid(page, `arrow-align-${align}-trigger`)),
          rect(tid(page, `arrow-align-${align}-content`).locator("[data-slot=tooltip-arrow]")),
        ]);
        expect(Math.abs(a.x - t.x)).toBeLessThanOrEqual(1.5);
      });
    }

    test("the arrow takes the surface and the edge of the box, and is absent unless asked for", async ({
      page,
    }) => {
      await fixtures(page, { dir });
      await hover(page, "one-line");
      await expect(tid(page, "one-line-content")).toBeVisible();
      await expect(tid(page, "one-line-content").locator("[data-slot=tooltip-arrow]")).toHaveCount(
        0,
      );
      await settle(page);
      await hover(page, "arrow-top");
      const box = tid(page, "arrow-top-content");
      await shown(box);
      const arrow = box.locator("[data-slot=tooltip-arrow]");
      expect(await arrow.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
        await box.evaluate((el) => getComputedStyle(el).backgroundColor),
      );
      // The two sides that show have the box's hairline, the same token.
      const edges = await Promise.all(
        [box, arrow].map((node) =>
          node.evaluate((el) => {
            const style = getComputedStyle(el);
            return [style.borderTopColor, style.borderBottomColor, style.borderInlineStartColor];
          }),
        ),
      );
      expect(edges[1]![1]).toBe(edges[0]![1]);
      expect(edges[1]![0]).toBe(edges[0]![0]);
    });
  });
}

test.describe("tooltip: collisions", () => {
  for (const dir of ["ltr", "rtl"] as const) {
    test(`a tooltip with no room flips to the other side and stays in the window (${dir})`, async ({
      page,
    }) => {
      await fixtures(page, { dir });
      const viewport = page.viewportSize()!;
      for (const [id, landed] of [
        ["edge-top", "bottom"],
        ["edge-bottom", "top"],
      ] as const) {
        await hover(page, id);
        await shown(tid(page, `${id}-content`));
        await expect(tid(page, `${id}-content`)).toHaveAttribute("data-side", landed);
        const c = await rect(tid(page, `${id}-content`));
        expect(c.left).toBeGreaterThanOrEqual(0);
        expect(c.right).toBeLessThanOrEqual(viewport.width);
        expect(c.top).toBeGreaterThanOrEqual(0);
        expect(c.bottom).toBeLessThanOrEqual(viewport.height);
        await settle(page);
      }
      await hover(page, "edge-start");
      await shown(tid(page, "edge-start-content"));
      // inline-start at the start edge has no room, so it flips to the inline end side.
      await expect(tid(page, "edge-start-content")).toHaveAttribute(
        "data-side",
        dir === "ltr" ? "right" : "left",
      );
      const c = await rect(tid(page, "edge-start-content"));
      expect(c.left).toBeGreaterThanOrEqual(0);
      expect(c.right).toBeLessThanOrEqual(viewport.width);
    });
  }

  test("the arrow follows a flip", async ({ page }) => {
    await fixtures(page);
    const trigger = tid(page, "edge-arrow-trigger");
    // The trigger is fixed at the very top of the window, so the tooltip above it must flip.
    await hover(page, "edge-arrow");
    const content = tid(page, "edge-arrow-content");
    await shown(content);
    await expect(content).toHaveAttribute("data-side", "bottom");
    await expect(content.locator("[data-slot=tooltip-arrow]")).toHaveAttribute(
      "data-side",
      "bottom",
    );
    const [c, t, a] = await Promise.all([
      rect(content),
      rect(trigger),
      rect(content.locator("[data-slot=tooltip-arrow]")),
    ]);
    expect(Math.abs(a.y - c.top)).toBeLessThanOrEqual(1.5);
    expect(Math.abs(a.x - t.x)).toBeLessThanOrEqual(1.5);
  });
});

test.describe("tooltip: look", () => {
  const radii = { sharp: "0px", rounded: "8px" } as const;
  for (const shape of ["sharp", "rounded"] as const) {
    test(`${shape}: the radius is the surface radius of the preset`, async ({ page }) => {
      await fixtures(page, { shape });
      await hover(page, "one-line");
      await shown(tid(page, "one-line-content"));
      const content = tid(page, "one-line-content");
      await expect(content).toHaveCSS("border-top-left-radius", radii[shape]);
      await expect(content).toHaveCSS("border-bottom-right-radius", radii[shape]);
      // One token for the whole family: a tooltip radius of its own does not exist.
      expect(
        await content.evaluate((el) =>
          getComputedStyle(el).getPropertyValue("--ok-radius-tooltip"),
        ),
      ).toBe("");
    });
  }

  test("it is the float surface of 12px text, up to 20rem wide, under exactly shadow-lg", async ({
    page,
  }) => {
    await fixtures(page);
    await hover(page, "long");
    const content = tid(page, "long-content");
    await shown(content);
    await settle(page);
    await expect(content).toHaveCSS("font-size", "12px");
    await expect(content).toHaveCSS("max-width", "320px");
    // The padding is two inset tokens (12px at the sides, 8px above and below) and the layer is the
    // popup one, above a dialog.
    await expect(content).toHaveCSS("padding-left", "12px");
    await expect(content).toHaveCSS("padding-right", "12px");
    await expect(content).toHaveCSS("padding-top", "8px");
    await expect(content).toHaveCSS("padding-bottom", "8px");
    await expect(content).toHaveCSS("z-index", "50");
    const read = await content.evaluate((el) => {
      const probe = (init: (node: HTMLElement) => void) => {
        const node = document.createElement("div");
        init(node);
        document.body.append(node);
        const style = getComputedStyle(node);
        const out = { shadow: style.boxShadow, fill: style.backgroundColor };
        node.remove();
        return out;
      };
      const style = getComputedStyle(el);
      return {
        shadow: style.boxShadow,
        fill: style.backgroundColor,
        ink: style.color,
        lg: probe((node) => node.classList.add("shadow-lg")).shadow,
        float: probe((node) => (node.style.backgroundColor = "var(--ok-surface-float)")).fill,
        ink_: probe((node) => (node.style.backgroundColor = "var(--popover-foreground)")).fill,
      };
    });
    expect(read.fill).toBe(read.float);
    expect(read.shadow).toBe(read.lg);
    expect(read.shadow).not.toBe("none");
    expect(read.ink).toBe(read.ink_);
    expect((await rect(content)).width).toBeLessThanOrEqual(320.5);
  });

  test("Arabic text has no letter spacing and a taller line height than English", async ({
    page,
  }) => {
    await fixtures(page);
    await hover(page, "arabic");
    await shown(tid(page, "arabic-content"));
    await settle(page);
    await hover(page, "one-line");
    await shown(tid(page, "one-line-content"));
    const style = (id: string) =>
      tid(page, id).evaluate((el) => {
        const s = getComputedStyle(el);
        return {
          spacing: s.letterSpacing,
          line: Number.parseFloat(s.lineHeight),
          size: Number.parseFloat(s.fontSize),
        };
      });
    const ar = await style("arabic-content");
    const en = await style("one-line-content");
    expect(["normal", "0px"]).toContain(ar.spacing);
    expect(ar.line / ar.size).toBeCloseTo(1.75, 2);
    expect(en.line / en.size).toBeLessThan(1.5);
  });

  for (const theme of ["light", "dark"] as const) {
    test(`contrast is AA in ${theme}: text, and the shortcut`, async ({ page }) => {
      await fixtures(page, { theme });
      await tabTo(page, "shortcut");
      const content = tid(page, "shortcut-content");
      await shown(content);
      const read = (selector: string) =>
        page.evaluate((query) => {
          const el = document.querySelector(query)!;
          const s = getComputedStyle(el);
          return { color: s.color, background: s.backgroundColor };
        }, selector);
      const box = await read("[data-testid=shortcut-content]");
      const keys = await read("[data-testid=shortcut-keys]");
      const bg = await toRgba(page, box.background);
      expect(bg[3]).toBe(255);
      const text = over(await toRgba(page, box.color), bg);
      const keyText = over(await toRgba(page, keys.color), bg);
      expect(contrast(text, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(keyText, bg)).toBeGreaterThanOrEqual(4.5);
      // The float surface of the theme: opaque, and not the page's own text color.
      const pageColors = await read("body");
      expect(await toRgba(page, box.background)).not.toEqual(await toRgba(page, pageColors.color));
    });
  }

  test("the page and the tooltip pass axe in both modes with a tooltip open", async ({ page }) => {
    for (const theme of ["light", "dark"] as const) {
      await page.addInitScript((value) => localStorage.setItem("ok-theme", value), theme);
      await open(page, "/lab/tooltip");
      await tabTo(page, "shortcut");
      await shown(tid(page, "shortcut-content"));
      const results = await new AxeBuilder({ page }).analyze();
      expect(results.violations).toEqual([]);
    }
  });
});

test.describe("tooltip: shortcut", () => {
  for (const dir of ["ltr", "rtl"] as const) {
    test(`the keys read left to right with Western digits, hidden from assistive technology (${dir})`, async ({
      page,
    }) => {
      await fixtures(page, { dir });
      await tabTo(page, "shortcut-digit");
      await expect(tid(page, "shortcut-digit-content")).toBeVisible();
      const keys = tid(page, "shortcut-digit-keys");
      await expect(keys).toHaveAttribute("dir", "ltr");
      await expect(keys).toHaveAttribute("aria-hidden", "true");
      const text = (await keys.textContent())!;
      expect(text.replace(/[⁦-⁩]/g, "")).toBe("Ctrl+1");
      expect(text).not.toMatch(/[٠-٩۰-۹]/);
      // The keys are set after the text, on the reading direction's end side.
      const [c, k] = await Promise.all([rect(tid(page, "shortcut-digit-content")), rect(keys)]);
      expect(dir === "ltr" ? k.right : c.right - k.right).toBeGreaterThan(
        dir === "ltr" ? c.left + c.width / 2 : 0,
      );
      expect(c.left <= k.left && k.right <= c.right).toBe(true);
    });
  }

  test("aria-keyshortcuts is on the trigger, and the keys are bound by the page, not the tooltip", async ({
    page,
  }) => {
    await fixtures(page);
    await expect(tid(page, "shortcut-trigger")).toHaveAttribute("aria-keyshortcuts", "Control+S");
    await expect(tid(page, "shortcut-digit-trigger")).toHaveAttribute(
      "aria-keyshortcuts",
      "Control+1",
    );
  });
});

test.describe("tooltip: names and descriptions", () => {
  test("a disabled Button with focusableWhenDisabled shows its reason on hover and on focus", async ({
    page,
  }) => {
    await fixtures(page);
    const trigger = tid(page, "blocked-trigger");
    await expect(trigger).toHaveAttribute("aria-disabled", "true");
    await expect(trigger).not.toHaveAttribute("disabled", /.*/);
    await hover(page, "blocked");
    await expect(tid(page, "blocked-content")).toBeVisible();
    await settle(page);
    await tabTo(page, "blocked");
    await expect(tid(page, "blocked-content")).toBeVisible();
    await expect(trigger).toBeFocused();
    const described = await trigger.getAttribute("aria-describedby");
    expect(described).toBe(await tid(page, "blocked-content").getAttribute("id"));
  });

  test("the browser's accessibility tree: name, description, and no double announcement", async ({
    page,
    browserName,
  }) => {
    test.skip(
      browserName !== "chromium",
      "the accessibility tree is read through the Chrome DevTools protocol",
    );
    await fixtures(page);
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Accessibility.enable");
    const node = async (id: string) => {
      const { root } = await cdp.send("DOM.getDocument", { depth: 0 });
      const { nodeId } = await cdp.send("DOM.querySelector", {
        nodeId: root.nodeId,
        selector: `[data-testid=${id}]`,
      });
      const { nodes } = await cdp.send("Accessibility.getPartialAXTree", {
        nodeId,
        fetchRelatives: false,
      });
      return { name: nodes[0]!.name?.value ?? "", description: nodes[0]!.description?.value ?? "" };
    };
    // type="label" on an icon-only Button: named by the tooltip, nothing else to say.
    expect(await node("label-trigger")).toEqual({ name: "Settings", description: "" });
    // A Button with visible text is described: the text is the name, the tooltip the description.
    expect(await node("text-trigger")).toEqual({
      name: "Delete",
      description: "Removes the draft for good",
    });
    expect(await node("blocked-trigger")).toEqual({
      name: "Publish",
      description: "Add a title to publish",
    });
    // An aria-label and a tooltip with the same words, by default: the name AND the description say
    // them, so a screen reader reads "Settings, button, Settings". That is the thing to avoid.
    expect(await node("named-trigger")).toEqual({ name: "Settings", description: "Settings" });
    // type="label" on a Button that already has an aria-label: the tooltip names it, once.
    expect(await node("named-label-trigger")).toEqual({ name: "Settings", description: "" });
  });
});

test.describe("tooltip: touch", () => {
  async function touchPage(browser: Browser, browserName: string) {
    test.skip(browserName === "firefox", "Firefox cannot emulate a touch screen in Playwright");
    const context = await browser.newContext({
      hasTouch: true,
      viewport: { width: 1000, height: 900 },
    });
    const page = await context.newPage();
    await open(page, "/lab/tooltip");
    return { page, context };
  }

  test("a tap on a plain tooltip's trigger only presses it", async ({ browser, browserName }) => {
    const { page, context } = await touchPage(browser, browserName);
    await tid(page, "press-trigger").tap();
    await expect(tid(page, "press-count")).toHaveText("1");
    await page.waitForTimeout(700);
    expect(await isOpen(page, "press")).toBe(false);
    await context.close();
  });

  test("a tap on a toggleable trigger opens it, and a second tap closes it", async ({
    browser,
    browserName,
  }) => {
    const { page, context } = await touchPage(browser, browserName);
    await tid(page, "toggle-trigger").tap();
    await expect(tid(page, "toggle-content")).toBeVisible();
    await expect(tid(page, "toggle-content")).toHaveText("Info tip");
    await tid(page, "toggle-trigger").tap();
    await expect(tid(page, "toggle-content")).toBeHidden();
    await context.close();
  });

  test("a tap outside closes a toggleable tooltip", async ({ browser, browserName }) => {
    const { page, context } = await touchPage(browser, browserName);
    await tid(page, "toggle-trigger").tap();
    await expect(tid(page, "toggle-content")).toBeVisible();
    await page.touchscreen.tap(900, 20);
    await expect(tid(page, "toggle-content")).toBeHidden();
    await context.close();
  });
});

test.describe("tooltip: toggleable with the mouse and keyboard", () => {
  test("a press opens and closes it, Escape and an outside press close it", async ({ page }) => {
    await fixtures(page);
    await tid(page, "toggle-trigger").click();
    await expect(tid(page, "toggle-content")).toBeVisible();
    await tid(page, "toggle-trigger").click();
    await expect(tid(page, "toggle-content")).toBeHidden();
    await settle(page);

    // Keyboard focus opens a toggleable tooltip like any other, and Enter then toggles it.
    await tabTo(page, "toggle");
    await expect(tid(page, "toggle-content")).toBeVisible();
    await page.keyboard.press("Enter");
    await expect(tid(page, "toggle-content")).toBeHidden();
    await page.keyboard.press("Enter");
    await expect(tid(page, "toggle-content")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(tid(page, "toggle-content")).toBeHidden();
    await expect(tid(page, "toggle-trigger")).toBeFocused();

    await page.keyboard.press("Enter");
    await expect(tid(page, "toggle-content")).toBeVisible();
    await page.mouse.click(900, 30);
    await expect(tid(page, "toggle-content")).toBeHidden();
  });
});

test.describe("tooltip: open and onOpenChange", () => {
  test("each change carries its reason, and the state follows", async ({ page }) => {
    await fixtures(page);
    await hover(page, "controlled");
    await expect(tid(page, "controlled-content")).toBeVisible();
    await expect(tid(page, "controlled-state")).toHaveText("true");
    await page.mouse.move(2, 2);
    await expect(tid(page, "controlled-content")).toBeHidden();
    await tabTo(page, "controlled");
    await expect(tid(page, "controlled-content")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(tid(page, "controlled-content")).toBeHidden();
    await expect(tid(page, "controlled-events")).toHaveText(
      "open:trigger-hover,close:trigger-hover,open:trigger-focus,close:escape-key",
    );
  });
});

test.describe("tooltip: development warning", () => {
  test("a link or a button inside the content warns once, and plain text does not", async ({
    page,
    browserName,
  }) => {
    const warnings: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "warning" && message.text().includes("[okui]"))
        warnings.push(message.text());
    });
    await page.goto("http://localhost:3100/lab/tooltip-warning", { timeout: 120_000 });
    await page.locator("html[data-hydrated]").waitFor({ state: "attached", timeout: 120_000 });
    await page.waitForTimeout(500);
    expect(warnings).toEqual([
      "[okui] A TooltipContent holds plain text only. A link or a button inside it cannot be reached with the keyboard: use a Popover.",
    ]);
    expect(browserName).toBeTruthy();
  });
});

test.describe("tooltip: the docs pages", () => {
  const t = {
    en: { first: "Share", text: "Anyone with the link can view", dir: "ltr" },
    ar: { first: "مشاركة", text: "يمكن لأي شخص لديه الرابط أن يطّلع عليه", dir: "rtl" },
  } as const;
  for (const locale of ["en", "ar"] as const) {
    for (const theme of ["light", "dark"] as const) {
      test(`${locale} (${theme}): the first example works, and the page has no axe violations`, async ({
        page,
      }, testInfo) => {
        await page.addInitScript((value) => localStorage.setItem("ok-theme", value), theme);
        await open(page, `/${locale}/docs/components/tooltip`);
        const trigger = page
          .getByTestId("preview")
          .getByRole("button", { name: t[locale].first })
          .first();
        await trigger.hover();
        const tip = page.getByRole("tooltip").filter({ hasText: t[locale].text }).first();
        await expect(tip).toBeVisible();
        expect(await tip.evaluate((el) => getComputedStyle(el).direction)).toBe(t[locale].dir);
        // Firefox's page process crashes while axe walks this long page in this environment, and
        // the site specs run on Chromium only, so the page is axe-checked there.
        if (testInfo.project.name !== "chromium") return;
        const results = await new AxeBuilder({ page }).analyze();
        expect(results.violations).toEqual([]);
      });
    }
  }

  test("every example of the page renders, in both languages", async ({ page }) => {
    for (const locale of ["en", "ar"] as const) {
      await open(page, `/${locale}/docs/components/tooltip`);
      const previews = page.getByTestId("preview");
      await expect(previews.first()).toBeVisible();
      expect(await previews.count()).toBeGreaterThanOrEqual(20);
    }
  });
});
