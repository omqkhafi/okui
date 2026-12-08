// SPDX-License-Identifier: Apache-2.0
import { expect, test, type Page, type Response } from "@playwright/test";

import { open, rect } from "./helpers";

const TEXT = { idle: "Ready", loading: "Syncing", success: "Synced", error: "Failed" } as const;
const STEPS = ["loading", "success", "error", "idle"] as const;

const status = (page: Page) => page.getByTestId("status-badge");
const press = (page: Page, name: string) => page.getByRole("button", { name, exact: true }).click();

// Starts recording what the announcement region of a badge says: each time it holds new text.
async function watch(page: Page, testId: string) {
  await page.evaluate((id) => {
    const log: string[] = [];
    const store = window as unknown as { __said?: Record<string, string[]> };
    (store.__said ??= {})[id] = log;
    const region = document.querySelector(`[data-testid=${id}] [data-slot=badge-announcement]`)!;
    let last = "";
    new MutationObserver(() => {
      const text = region.textContent ?? "";
      if (text && text !== last) log.push(text);
      last = text;
    }).observe(region, { childList: true, characterData: true, subtree: true });
  }, testId);
  return () =>
    page.evaluate(
      (id) => (window as unknown as { __said: Record<string, string[]> }).__said[id]!,
      testId,
    );
}

// Samples the badge's content every frame while a change plays: how many items are in the
// content, how many are showing, the strongest blur, whether any moved, and the width.
async function sample(page: Page, act: () => Promise<void>) {
  await page.evaluate(() => {
    const frames: Record<string, number | boolean>[] = [];
    (window as unknown as { __frames: typeof frames }).__frames = frames;
    const content = document.querySelector("[data-testid=status-badge] [data-slot=badge-content]")!;
    const tick = () => {
      const items = [...content.children] as HTMLElement[];
      const shown = items.filter((el) => getComputedStyle(el).display !== "none");
      frames.push({
        items: items.length,
        shown: shown.length,
        hidden: items.filter((el) => el.getAttribute("aria-hidden") === "true").length,
        blur: Math.max(
          0,
          ...shown.map((el) =>
            Number.parseFloat(/blur\(([\d.]+)px/.exec(getComputedStyle(el).filter)?.[1] ?? "0"),
          ),
        ),
        moved: shown.some((el) => getComputedStyle(el).transform !== "none"),
        width: content.getBoundingClientRect().width,
      });
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await act();
  await page.waitForTimeout(900);
  return page.evaluate(
    () => (window as unknown as { __frames: Record<string, number | boolean>[] }).__frames,
  );
}

test.describe("animated badge", () => {
  test("announces each change of status once, by itself, and nothing else", async ({ page }) => {
    await open(page, "/lab/badges-animated");
    await page.waitForTimeout(800);
    const said = await watch(page, "status-badge");
    const steady = await watch(page, "steady-badge");
    // Nothing is said for what is already on the page.
    await page.waitForTimeout(500);
    expect(await said()).toEqual([]);
    for (const step of STEPS) await press(page, `Set ${step}`);
    // One announcement per change, each the text now shown, in order.
    await expect.poll(said).toEqual(STEPS.map((step) => TEXT[step]));
    // A press that changes nothing, and a render with the same key, say nothing.
    await press(page, "Set idle");
    await press(page, "Rerender");
    await press(page, "Rerender");
    await page.waitForTimeout(600);
    expect(await said()).toHaveLength(4);
    expect(await steady()).toEqual([]);
    // The region is polite, and the badge that is not animated has none.
    await expect(page.locator("[data-testid=status-badge] [aria-live]")).toHaveAttribute(
      "aria-live",
      "polite",
    );
    await expect(page.getByTestId("plain-badge").locator("[aria-live]")).toHaveCount(0);
    await expect(page.getByTestId("plain-badge")).not.toHaveAttribute("aria-live");
  });

  test("an Arabic status is announced in Arabic, once", async ({ page }) => {
    await open(page, "/lab/badges-animated");
    await page.waitForTimeout(800);
    const said = await watch(page, "arabic-badge");
    await press(page, "Arabic done");
    await expect.poll(said).toEqual(["مكتمل"]);
  });

  test("the old content rolls out blurred and hidden from assistive technology, the new rolls in, and the width follows on a spring", async ({
    page,
  }) => {
    await open(page, "/lab/badges-animated");
    await page.waitForTimeout(800);
    const before = (await rect(status(page))).width;
    const frames = await sample(page, () => press(page, "Set loading"));
    // Both are in the content for a while, and the one leaving is hidden from assistive technology.
    expect(frames.some((frame) => frame.items === 2 && frame.hidden === 1)).toBe(true);
    // The leaving content is blurred and moves; it ends with one item left.
    expect(Math.max(...frames.map((frame) => Number(frame.blur)))).toBeGreaterThan(0.5);
    expect(frames.some((frame) => frame.moved === true)).toBe(true);
    expect(frames.at(-1)).toMatchObject({ items: 1, hidden: 0 });
    // The width travels between the two natural widths in several steps, not in one jump.
    const widths = [...new Set(frames.map((frame) => Math.round(Number(frame.width))))];
    const after = (await rect(status(page))).width;
    expect(after).toBeGreaterThan(before);
    expect(
      widths.filter((width) => width > before + 1 && width < after - 1).length,
    ).toBeGreaterThanOrEqual(2);
    // It settles on the natural width of the new content.
    const natural = await status(page).evaluate((el) => {
      const item = el.querySelector("[data-slot=badge-content] > span:not([aria-hidden])")!;
      return item.getBoundingClientRect().width;
    });
    expect(
      Math.abs((await rect(status(page).locator("[data-slot=badge-content]"))).width - natural),
    ).toBeLessThan(1);
  });

  test("the loading icon spins with a CSS animation, not with motion", async ({ page }) => {
    await open(page, "/lab/badges-animated");
    await page.waitForTimeout(800);
    await press(page, "Set loading");
    await page.waitForTimeout(700);
    const spinner = status(page).locator(".ok-spinner");
    await expect(spinner).toHaveAttribute("data-icon", "inline-start");
    const animation = await spinner.evaluate((el) => {
      const [first] = el.getAnimations();
      return {
        css: first instanceof CSSAnimation,
        name: (first as CSSAnimation).animationName,
        iterations: first!.effect!.getComputedTiming().iterations,
        inline: el.getAttribute("style"),
      };
    });
    expect(animation).toEqual({ css: true, name: "ok-spin", iterations: Infinity, inline: null });
  });

  test.describe("under reduced motion", () => {
    test.use({ reducedMotion: "reduce" });

    test("swaps in place, with no roll, blur or spring, and still announces once", async ({
      page,
    }) => {
      await open(page, "/lab/badges-animated");
      await page.waitForTimeout(800);
      const said = await watch(page, "status-badge");
      const frames = await sample(page, () => press(page, "Set loading"));
      // The old content is never showing next to the new one, and nothing blurs or moves.
      expect(frames.every((frame) => Number(frame.shown) <= 1)).toBe(true);
      expect(Math.max(...frames.map((frame) => Number(frame.blur)))).toBe(0);
      expect(frames.some((frame) => frame.moved === true)).toBe(false);
      // The width is the new one within a frame or two: it takes no spring.
      const widths = [...new Set(frames.map((frame) => Math.round(Number(frame.width))))];
      expect(widths.length).toBeLessThanOrEqual(2);
      await expect(status(page)).toContainText("Syncing");
      // Reduced motion is about movement: the change is still said, once.
      await press(page, "Set success");
      await expect.poll(said).toEqual(["Syncing", "Synced"]);
    });

    test("the spinner is slowed, not removed", async ({ page }) => {
      await open(page, "/lab/badges-animated");
      await press(page, "Set loading");
      const duration = await status(page)
        .locator(".ok-spinner")
        .evaluate((el) => el.getAnimations()[0]!.effect!.getComputedTiming().duration);
      expect(duration).toBe(2400);
    });
  });
});

test.describe("animated badge: server rendering", () => {
  test.describe("without scripts", () => {
    test.use({ javaScriptEnabled: false });

    test("the page has the content and its live region in the HTML", async ({ page }) => {
      await page.goto("/lab/badges-animated");
      await expect(status(page)).toContainText("Ready");
      await expect(page.getByTestId("arabic-badge")).toContainText("جاهز");
      await expect(status(page).locator("[aria-live=polite]")).toHaveCount(1);
    });
  });

  for (const reducedMotion of ["no-preference", "reduce"] as const) {
    test.describe(`with ${reducedMotion}`, () => {
      test.use({ reducedMotion });

      test("hydrates the production page without an error", async ({ page }) => {
        const problems: string[] = [];
        page.on("console", (message) => {
          if (message.type() === "error") problems.push(message.text());
        });
        page.on("pageerror", (error) => problems.push(error.message));
        await open(page, "/lab/badges-animated");
        await page.waitForTimeout(800);
        await press(page, "Set loading");
        await expect(status(page)).toContainText("Syncing");
        expect(problems).toEqual([]);
      });

      // The development server prints the whole mismatch, so it is the one that can say what differed.
      test("hydrates in development without an error", async ({ page }) => {
        const problems: string[] = [];
        page.on("console", (message) => {
          if (message.type() === "error") problems.push(message.text());
        });
        page.on("pageerror", (error) => problems.push(error.message));
        await page.goto("http://localhost:3100/lab/badges-animated", { timeout: 120_000 });
        await page.locator("html[data-hydrated]").waitFor({ state: "attached", timeout: 120_000 });
        await page.waitForTimeout(1000);
        expect(problems).toEqual([]);
      });
    });
  }
});

// Motion is a second file, loaded when the first animated badge renders. A page of static badges
// must not fetch any of it. The check reads what the browser downloaded: the scripts of the
// production build, by their text, for a string that only Motion has.
test.describe("animated badge: what a static page loads", () => {
  const MOTION = "framerAppearId";

  async function scriptsOf(page: Page, url: string) {
    const bodies: string[] = [];
    const pending: Promise<void>[] = [];
    page.on("response", (response: Response) => {
      if (response.request().resourceType() !== "script") return;
      pending.push(
        response.text().then(
          (text) => void bodies.push(text),
          () => undefined,
        ),
      );
    });
    await open(page, url);
    await page.waitForLoadState("networkidle");
    await Promise.all(pending);
    return bodies;
  }

  test("a page of static badges has no Motion in what it downloads", async ({ page }) => {
    const bodies = await scriptsOf(page, "/lab/badges");
    expect(bodies.length).toBeGreaterThan(3);
    expect(bodies.filter((text) => text.includes(MOTION)).length).toBe(0);
  });

  test("a page with an animated badge loads it on demand", async ({ page }) => {
    const bodies = await scriptsOf(page, "/lab/badges-animated");
    expect(bodies.filter((text) => text.includes(MOTION)).length).toBeGreaterThan(0);
  });
});
