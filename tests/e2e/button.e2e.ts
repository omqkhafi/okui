// SPDX-License-Identifier: Apache-2.0
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

import { open } from "./helpers";

type Dir = "ltr" | "rtl";
type Theme = "light" | "dark";

const COMBOS = (["ltr", "rtl"] as const).flatMap((dir) =>
  (["light", "dark"] as const).map((theme) => ({ dir, theme })),
);

// The harness page, set to a direction and a theme. The direction is set on <html>, as a host does.
async function harness(page: Page, dir: Dir = "ltr", theme: Theme = "light") {
  await page.addInitScript((value) => localStorage.setItem("ok-theme", value), theme);
  await open(page, "/lab/harness");
  await page.evaluate((value) => (document.documentElement.dir = value), dir);
}

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const settle = (page: Page, how: "resolve" | "reject") =>
  page.evaluate((value) => window.__probe?.settle(value), how);
const log = (page: Page) => page.evaluate(() => window.__probe?.log ?? []);
const feedback = (page: Page) => page.evaluate(() => window.__probe?.feedback ?? []);
const queued = (page: Page) => page.evaluate(() => window.__probe?.queue.length ?? 0);

const rect = (locator: Locator) =>
  locator.evaluate((el) => {
    const { left, right, top, bottom, width, height } = el.getBoundingClientRect();
    return { left, right, top, bottom, width, height };
  });

for (const { dir, theme } of COMBOS) {
  test.describe(`${dir} ${theme}`, () => {
    test("Enter and Space press a button, and Enter follows a link", async ({ page }) => {
      await harness(page, dir, theme);
      await button(page, "Plain").focus();
      await page.keyboard.press("Enter");
      await page.keyboard.press("Space");
      expect(await log(page)).toEqual(["plain", "plain"]);

      const link = page.getByRole("link", { name: "Open docs" });
      await link.focus();
      await page.keyboard.press("Space");
      expect(new URL(page.url()).hash).toBe("");
      await page.keyboard.press("Enter");
      expect(new URL(page.url()).hash).toBe("#docs");
    });

    test("a disabled button is skipped by Tab, a focusable one is reached and inert", async ({
      page,
    }) => {
      await harness(page, dir, theme);
      await button(page, "Plain").focus();
      const visited: string[] = [];
      for (let i = 0; i < 4; i++) {
        await page.keyboard.press("Tab");
        visited.push(await page.evaluate(() => document.activeElement?.textContent?.trim() ?? ""));
      }
      expect(visited).not.toContain("Disabled one");
      expect(visited).toContain("Focusable disabled");

      const focusable = button(page, "Focusable disabled");
      await expect(focusable).toHaveAttribute("aria-disabled", "true");
      await focusable.focus();
      await page.keyboard.press("Enter");
      await page.keyboard.press("Space");
      await focusable.click({ force: true });
      await button(page, "Disabled one").click({ force: true });
      expect(await log(page)).toEqual([]);
      expect(await feedback(page)).toEqual([]);
    });

    test("a pending button is busy, keeps focus, ignores presses and announces once", async ({
      page,
    }) => {
      await harness(page, dir, theme);
      const pending = button(page, "Pending one");
      await pending.focus();
      await page.keyboard.press("Enter");
      await expect(pending).toHaveAttribute("aria-busy", "true");
      await expect(pending).toHaveAttribute("aria-disabled", "true");
      await expect(pending).toBeFocused();
      await expect(pending.locator("[data-slot=button-spinner]")).toHaveCount(1);
      await page.keyboard.press("Enter");
      await pending.click({ force: true });
      expect(await queued(page)).toBe(1);
      // UI SDK announces after one second, in the page language.
      await expect(page.locator('[aria-live]:text-is("Loading")')).toHaveCount(1, {
        timeout: 3000,
      });
      await settle(page, "resolve");
      await expect(pending).not.toHaveAttribute("aria-busy", "true");
      await expect(pending).toBeFocused();
      await expect(pending.locator("[data-slot=button-spinner]")).toHaveCount(0);
    });

    test("result states: success, error, and each text announced once", async ({ page }) => {
      await harness(page, dir, theme);
      const stateful = page.getByTestId("stateful");
      const label = stateful.locator("[data-slot=button-label]");
      await label.evaluate((el) => {
        const seen: string[] = [];
        (window as unknown as { __seen: string[] }).__seen = seen;
        new MutationObserver((records) => {
          for (const record of records)
            for (const node of record.addedNodes) seen.push(node.textContent ?? "");
        }).observe(el, { childList: true });
      });

      await stateful.click();
      await expect(stateful).toHaveAttribute("data-state", "loading");
      await expect(label).toHaveText("Saving");
      // Our own text announces loading, so UI SDK's separate announcement is off.
      await page.waitForTimeout(1300);
      await expect(page.locator('[aria-live]:text-is("Loading")')).toHaveCount(0);
      await settle(page, "resolve");
      await expect(stateful).toHaveAttribute("data-state", "success");
      await expect(label).toHaveText("Saved");
      await expect(stateful).toHaveAttribute("data-state", "idle", { timeout: 4000 });
      await expect(label).toHaveText("Stateful");

      await stateful.click();
      await settle(page, "reject");
      await expect(stateful).toHaveAttribute("data-state", "error");
      await expect(label).toHaveText("Failed");
      await page.waitForTimeout(2000);
      await expect(stateful).toHaveAttribute("data-state", "error");
      await stateful.click();
      await expect(stateful).toHaveAttribute("data-state", "loading");

      const seen = await page.evaluate(() => (window as unknown as { __seen: string[] }).__seen);
      const count = (text: string) => seen.filter((entry) => entry === text).length;
      // Three presses reached "loading"; each result text appeared once, never repeated.
      expect({ Saving: count("Saving"), Saved: count("Saved"), Failed: count("Failed") }).toEqual({
        Saving: 3,
        Saved: 1,
        Failed: 1,
      });
      await settle(page, "resolve");
    });

    test("one press runs onClick once, and an old result cannot overwrite a newer press", async ({
      page,
    }) => {
      await harness(page, dir, theme);
      const stateful = page.getByTestId("stateful");
      // Two activations in the same moment: the second finds the button pending.
      await stateful.focus();
      await stateful.evaluate((el) => {
        (el as HTMLButtonElement).click();
        (el as HTMLButtonElement).click();
      });
      await expect(stateful).toHaveAttribute("data-state", "loading");
      expect(await queued(page)).toBe(1);
      await stateful.click({ force: true });
      await page.keyboard.press("Enter");
      expect(await queued(page)).toBe(1);

      // The first press settles and shows its result. A second press starts before that result
      // ends. The first result's timer must not take the second press back to idle.
      await settle(page, "resolve");
      await expect(stateful).toHaveAttribute("data-state", "success");
      await stateful.click();
      await expect(stateful).toHaveAttribute("data-state", "loading");
      expect(await queued(page)).toBe(1);
      await page.waitForTimeout(2000);
      await expect(stateful).toHaveAttribute("data-state", "loading");

      // Its own result still lands.
      await settle(page, "resolve");
      await expect(stateful).toHaveAttribute("data-state", "success");
      await expect(stateful).toHaveAttribute("data-state", "idle", { timeout: 4000 });
    });

    test("an ordinary async button never flashes a result", async ({ page }) => {
      await harness(page, dir, theme);
      const pending = button(page, "Pending one");
      await pending.click();
      await settle(page, "resolve");
      await expect(pending).not.toHaveAttribute("aria-busy", "true");
      await expect(pending).not.toContainText("Done");
      await expect(pending.locator("[data-slot=button-label]")).toHaveCount(0);
    });

    test("ripple: at the pointer, centered for the keyboard, removed, none when off", async ({
      page,
    }) => {
      await harness(page, dir, theme);
      const on = button(page, "Ripple on");
      const box = await rect(on);
      const at = { x: 12, y: 9 };
      await page.mouse.move(box.left + at.x, box.top + at.y);
      await page.mouse.down();
      const ripples = on.locator("[data-slot=button-ripple] > span");
      await expect(ripples).toHaveCount(1);
      const center = await rect(ripples.first());
      expect(Math.abs(center.left + center.width / 2 - (box.left + at.x))).toBeLessThan(2);
      expect(Math.abs(center.top + center.height / 2 - (box.top + at.y))).toBeLessThan(2);
      await page.mouse.up();
      await expect(ripples).toHaveCount(0, { timeout: 3000 });

      await on.focus();
      const again = await rect(on);
      await page.keyboard.press("Enter");
      await expect(ripples).toHaveCount(1);
      const middle = await rect(ripples.first());
      expect(
        Math.abs(middle.left + middle.width / 2 - (again.left + again.width / 2)),
      ).toBeLessThan(2);
      expect(
        Math.abs(middle.top + middle.height / 2 - (again.top + again.height / 2)),
      ).toBeLessThan(2);
      await expect(ripples).toHaveCount(0, { timeout: 3000 });

      const off = button(page, "Ripple off");
      await off.click();
      await expect(off.locator("[data-slot=button-ripple]")).toHaveCount(0);
    });

    test("ripple: rapid presses leave no nodes behind", async ({ page }) => {
      await harness(page, dir, theme);
      const on = button(page, "Ripple on");
      const box = await rect(on);
      await page.mouse.move(box.left + 20, box.top + 10);
      for (let i = 0; i < 50; i++) {
        await page.mouse.down();
        await page.mouse.up();
      }
      const peak = await on.locator("[data-slot=button-ripple] > span").count();
      expect(peak).toBeLessThanOrEqual(50);
      await expect(on.locator("[data-slot=button-ripple] > span")).toHaveCount(0, {
        timeout: 4000,
      });
    });

    test("the width follows the measured label in both directions, from the start edge", async ({
      page,
    }) => {
      await harness(page, dir, theme);
      const morph = page.getByTestId("morph");
      const label = morph.locator("[data-slot=button-label]");
      const natural = () =>
        label.evaluate((el) => el.lastElementChild!.getBoundingClientRect().width);
      const edge = async () => {
        const box = await rect(morph);
        return dir === "rtl" ? box.right : box.left;
      };
      const start = await edge();

      await morph.click();
      await expect(label).toHaveText("A much longer loading label");
      await expect
        .poll(async () => Math.abs((await rect(label)).width - (await natural())), {
          timeout: 4000,
        })
        .toBeLessThan(0.75);
      expect(Math.abs((await edge()) - start)).toBeLessThan(0.75);

      await settle(page, "resolve");
      await expect(label).toHaveText("OK");
      await expect
        .poll(async () => Math.abs((await rect(label)).width - (await natural())), {
          timeout: 4000,
        })
        .toBeLessThan(0.75);
      expect(Math.abs((await edge()) - start)).toBeLessThan(0.75);
    });

    test("groups join their edges with logical corners and borders", async ({ page }) => {
      await harness(page, dir, theme);
      const radii = (item: Locator) =>
        item.evaluate((el, direction) => {
          const style = getComputedStyle(el);
          return {
            tl: Number.parseFloat(style.borderTopLeftRadius),
            tr: Number.parseFloat(style.borderTopRightRadius),
            bl: Number.parseFloat(style.borderBottomLeftRadius),
            br: Number.parseFloat(style.borderBottomRightRadius),
            borderStart: Number.parseFloat(
              direction === "rtl" ? style.borderRightWidth : style.borderLeftWidth,
            ),
            borderTop: Number.parseFloat(style.borderTopWidth),
          };
        }, dir);

      const horizontal = page.getByTestId("group-h").getByRole("button");
      const [a, b, c] = (await Promise.all([0, 1, 2].map((i) => radii(horizontal.nth(i))))) as [
        Awaited<ReturnType<typeof radii>>,
        Awaited<ReturnType<typeof radii>>,
        Awaited<ReturnType<typeof radii>>,
      ];
      const outerStart = dir === "rtl" ? "tr" : "tl";
      const outerEnd = dir === "rtl" ? "tl" : "tr";
      const innerEnd = dir === "rtl" ? "tl" : "tr";
      expect(a[outerStart]).toBeGreaterThan(0);
      expect(a[innerEnd]).toBe(0);
      expect(b.tl + b.tr + b.bl + b.br).toBe(0);
      expect(c[outerEnd]).toBeGreaterThan(0);
      expect(c[dir === "rtl" ? "tr" : "tl"]).toBe(0);
      // The first part draws no edge; each one after a seam draws the short line on its start side.
      expect(a.borderStart).toBe(0);
      expect(b.borderStart).toBeGreaterThan(0);
      expect(c.borderStart).toBeGreaterThan(0);

      const boxes = await Promise.all([0, 1, 2].map((i) => rect(horizontal.nth(i))));
      const ordered = [...boxes].sort((x, y) => x.left - y.left);
      expect(Math.abs(ordered[1]!.left - ordered[0]!.right)).toBeLessThan(0.75);
      expect(Math.abs(ordered[2]!.left - ordered[1]!.right)).toBeLessThan(0.75);

      const vertical = page.getByTestId("group-v").getByRole("button");
      const [v1, v2, v3] = await Promise.all([0, 1, 2].map((i) => radii(vertical.nth(i))));
      expect(v1!.tl).toBeGreaterThan(0);
      expect(v1!.bl).toBe(0);
      expect(v2!.tl + v2!.bl + v2!.tr + v2!.br).toBe(0);
      expect(v3!.bl).toBeGreaterThan(0);
      expect(v3!.tl).toBe(0);
      expect(v1!.borderTop).toBe(0);
      expect(v2!.borderTop).toBeGreaterThan(0);
      expect(v3!.borderTop).toBeGreaterThan(0);
    });

    test("a result-state button inside a group keeps the edges joined", async ({ page }) => {
      await harness(page, dir, theme);
      const item = page.getByTestId("group-stateful");
      const siblings = page.getByTestId("group-h").getByRole("button");
      await item.click();
      await expect(item).toHaveAttribute("data-state", "loading");
      await settle(page, "resolve");
      await expect(item).toHaveAttribute("data-state", "success");
      await expect(item).toHaveAttribute("data-state", "idle", { timeout: 4000 });
      // Wait for the width to settle, then check the joins again.
      await page.waitForTimeout(800);
      const boxes = (await Promise.all([0, 1, 2].map((i) => rect(siblings.nth(i))))).sort(
        (x, y) => x.left - y.left,
      );
      expect(Math.abs(boxes[1]!.left - boxes[0]!.right)).toBeLessThan(0.75);
      expect(Math.abs(boxes[2]!.left - boxes[1]!.right)).toBeLessThan(0.75);
      const middle = await item.evaluate((el) => {
        const style = getComputedStyle(el);
        return [
          style.borderTopLeftRadius,
          style.borderTopRightRadius,
          style.borderBottomLeftRadius,
          style.borderBottomRightRadius,
        ];
      });
      expect(middle.every((value) => Number.parseFloat(value) === 0)).toBe(true);
    });

    test("press feedback is emitted once per activation, results only when shown", async ({
      page,
    }) => {
      await harness(page, dir, theme);
      await button(page, "Plain").click();
      expect(await feedback(page)).toEqual([{ event: "press", source: "pointer" }]);

      await button(page, "Plain").focus();
      await page.keyboard.press("Enter");
      expect((await feedback(page)).slice(1)).toEqual([{ event: "press", source: "keyboard" }]);

      const stateful = page.getByTestId("stateful");
      await stateful.click();
      await settle(page, "resolve");
      await expect(stateful).toHaveAttribute("data-state", "success");
      await expect(stateful).toHaveAttribute("data-state", "idle", { timeout: 4000 });
      await stateful.click();
      await settle(page, "reject");
      await expect(stateful).toHaveAttribute("data-state", "error");
      expect((await feedback(page)).slice(2).map((entry) => entry.event)).toEqual([
        "press",
        "success",
        "press",
        "error",
      ]);

      // An ordinary async button shows no result, so it makes no result sound.
      const before = (await feedback(page)).length;
      await button(page, "Pending one").click();
      await settle(page, "resolve");
      await page.waitForTimeout(300);
      expect((await feedback(page)).slice(before).map((entry) => entry.event)).toEqual(["press"]);
    });
  });
}

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("no ripple, opacity-only swap, instant width", async ({ page }) => {
    await harness(page);
    const on = button(page, "Ripple on");
    await on.click();
    await expect(on.locator("[data-slot=button-ripple] > span")).toHaveCount(0);

    const morph = page.getByTestId("morph");
    const label = morph.locator("[data-slot=button-label]");
    await morph.click();
    await expect(label).toHaveText("A much longer loading label");
    // One frame is enough: the width is already the measured width, and nothing moves sideways.
    await page.waitForTimeout(120);
    const width = await rect(label);
    const natural = await label.evaluate(
      (el) => el.lastElementChild!.getBoundingClientRect().width,
    );
    expect(Math.abs(width.width - natural)).toBeLessThan(0.75);
    const transform = await label.evaluate(
      (el) => getComputedStyle(el.lastElementChild!).transform,
    );
    expect(["none", "matrix(1, 0, 0, 1, 0, 0)"]).toContain(transform);
    const press = await on.evaluate((el) =>
      getComputedStyle(el).getPropertyValue("--ok-press-scale").trim(),
    );
    expect(press).toBe("1");
    await settle(page, "resolve");
  });
});

test("the width does not jump on first render", async ({ page, browser }) => {
  // Server markup, with no JavaScript at all.
  // The web font is left out of both loads: its arrival changes the width of any text, and this
  // test is about what hydration does to the width, not about the font.
  const plain = await browser.newContext({ javaScriptEnabled: false });
  await plain.route("**/fonts/**", (route) => route.abort());
  const server = await plain.newPage();
  await server.goto("/lab/harness");
  const ssr = await rect(server.getByTestId("morph"));
  await plain.close();

  await page.route("**/fonts/**", (route) => route.abort());
  await page.addInitScript(() => {
    const widths: number[] = [];
    (window as unknown as { __widths: number[] }).__widths = widths;
    const tick = () => {
      const el = document.querySelector('[data-testid="morph"]');
      if (el) widths.push(el.getBoundingClientRect().width);
      if (widths.length < 90) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await open(page, "/lab/harness");
  await page.waitForTimeout(1500);
  const widths = await page.evaluate(() => (window as unknown as { __widths: number[] }).__widths);
  expect(widths.length).toBeGreaterThan(5);
  // Every frame, from first paint to well after hydration, is the server width.
  for (const width of widths) expect(Math.abs(width - ssr.width)).toBeLessThan(0.75);
});

test("the hit area grows to 44px for touch without changing the visible size", async ({
  browser,
  browserName,
}) => {
  test.skip(browserName === "firefox", "Firefox cannot emulate a coarse pointer on desktop");
  const touch = await browser.newContext({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 700, height: 900 },
  });
  const page = await touch.newPage();
  await open(page, "/lab/harness");
  expect(await page.evaluate(() => matchMedia("(pointer: coarse)").matches)).toBe(true);

  const hit = (name: string, dy: number) =>
    page.evaluate(
      ({ name, dy }) => {
        const el = [...document.querySelectorAll("button")].find(
          (b) => b.textContent?.trim() === name || b.getAttribute("aria-label") === name,
        )!;
        const box = el.getBoundingClientRect();
        const x = box.left + box.width / 2;
        const y = dy < 0 ? box.top + dy : box.bottom + dy;
        return { height: box.height, hit: document.elementFromPoint(x, y) === el };
      },
      { name, dy },
    );

  const plain = await hit("Plain", -5);
  expect(plain.height).toBe(32);
  expect(plain.hit).toBe(true);
  expect((await hit("Plain", 5)).hit).toBe(true);
  const icon = await hit("Add item", -5);
  expect(icon.height).toBe(32);
  expect(icon.hit).toBe(true);
  // Tiny keeps its 24px target and does not grow into its neighbors.
  const xs = await hit("Tiny", -5);
  expect(xs.height).toBe(24);
  expect(xs.hit).toBe(false);
  await touch.close();

  // A fine pointer gets the visible box and nothing more.
  const mouse = await browser.newPage();
  await open(mouse, "/lab/harness");
  expect(await mouse.evaluate(() => matchMedia("(pointer: coarse)").matches)).toBe(false);
  const fine = await mouse.evaluate(() => {
    const el = [...document.querySelectorAll("button")].find((b) => b.textContent === "Plain")!;
    const box = el.getBoundingClientRect();
    return document.elementFromPoint(box.left + box.width / 2, box.top - 5) === el;
  });
  expect(fine).toBe(false);
  await mouse.close();
});

test("the border radius comes from the control token, never a literal", async ({ page }) => {
  await harness(page);
  const read = (value: string) =>
    page.evaluate((radius) => {
      document.documentElement.style.setProperty("--ok-radius-control", radius);
      const el = [...document.querySelectorAll("button")].find((b) => b.textContent === "Plain")!;
      return getComputedStyle(el).borderTopLeftRadius;
    }, value);
  expect(await read("3px")).toBe("3px");
  expect(await read("0px")).toBe("0px");
});

test("without a provider, feedback is a no-op", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await open(page, "/en/docs/components/button");
  const stage = page
    .locator("#variant-default")
    .locator("xpath=following::*[@data-testid='preview'][1]");
  await stage.getByRole("button", { name: "Publish article" }).click();
  await page.keyboard.press("Enter");
  expect(errors).toEqual([]);
});

test("labeling warnings fire in development", async ({ page }, info) => {
  const base = "http://localhost:3100";
  const warnings: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "warning") warnings.push(message.text());
  });
  await page.goto(`${base}/lab/harness`, { timeout: 120_000 });
  await page.locator("html[data-hydrated]").waitFor({ state: "attached", timeout: 120_000 });
  await page.waitForTimeout(500);
  // The labeled buttons and groups on the page raise nothing.
  expect(warnings.filter((text) => text.includes("[okui]"))).toEqual([]);
  await page.getByRole("button", { name: "Mount unlabeled" }).click();
  await expect
    .poll(() => warnings.filter((text) => text.includes("[okui]")).length, { timeout: 5000 })
    .toBe(2);
  expect(warnings.some((text) => text.includes("icon-only Button needs an aria-label"))).toBe(true);
  expect(warnings.some((text) => text.includes("ButtonGroup needs an aria-label"))).toBe(true);
  info.annotations.push({ type: "server", description: "next dev" });
});

test.describe("agent contract", () => {
  test("every button is in the snapshot with a label and a press action", async ({ page }) => {
    await harness(page);
    const snapshot = await page.evaluate(() => window.__agent!.snapshot());
    const buttons = snapshot.filter((entry) => entry.component === "button");
    const find = (label: string) => buttons.find((entry) => entry.label === label);
    for (const label of [
      "Plain",
      "Pending one",
      "Stateful",
      "Open docs",
      "Delete account",
      "Discard draft",
      "Add item",
    ]) {
      const entry = find(label);
      expect(entry, label).toBeDefined();
      expect(entry?.actions).toContain("press");
    }

    // A pending button stays in the snapshot, with its label.
    await button(page, "Pending one").click();
    const again = await page.evaluate(() => window.__agent!.snapshot());
    expect(
      again.some((entry) => entry.component === "button" && entry.label === "Pending one"),
    ).toBe(true);
    await settle(page, "resolve");
  });

  test("one act press fires the app's onClick, silently for sound", async ({ page }) => {
    await harness(page);
    const result = await page.evaluate(() =>
      window.__agent!.act({ steps: [{ ref: "Plain", action: "press" }] }),
    );
    expect(result.ok).toBe(true);
    expect(await log(page)).toEqual(["plain"]);
    // The press is reported once, marked as an agent's, so a sound handler can stay silent.
    expect(await feedback(page)).toEqual([{ event: "press", source: "agent" }]);
  });

  test("the destructive button carries the confirm flag and waits for a person", async ({
    page,
  }) => {
    await harness(page);
    const snapshot = await page.evaluate(() => window.__agent!.snapshot());
    const destructive = snapshot.find((entry) => entry.label === "Delete account");
    expect(typeof destructive?.confirm).toBe("string");
    expect(snapshot.find((entry) => entry.label === "Discard draft")?.confirm).toBeUndefined();
    await expect(button(page, "Delete account")).toHaveAttribute("data-agent-confirm", /.+/);
    await expect(button(page, "Discard draft")).not.toHaveAttribute("data-agent-confirm", /.*/);

    const result = await page.evaluate(() =>
      window.__agent!.act({ steps: [{ ref: "Delete account", action: "press" }] }),
    );
    expect(result.ok).toBe(false);
    expect(JSON.stringify(result)).toContain("Needs a person");
    expect(await log(page)).toEqual([]);
  });
});

test.describe("accessibility and rendering", () => {
  const violations = async (page: Page) => (await new AxeBuilder({ page }).analyze()).violations;

  for (const locale of ["en", "ar"] as const) {
    for (const theme of ["light", "dark"] as const) {
      for (const sub of [
        "button",
        "button/icon",
        "button/stateful",
        "button/group",
        "button/float",
        "float",
      ]) {
        test(`axe: the ${sub} page in ${locale}, ${theme}`, async ({ page }) => {
          await page.addInitScript((value) => localStorage.setItem("ok-theme", value), theme);
          await open(page, `/${locale}/docs/components/${sub}`);
          expect(await violations(page)).toEqual([]);
        });
      }
    }
  }

  for (const route of ["/lab/button-text", "/lab/harness"]) {
    for (const theme of ["light", "dark"] as const) {
      test(`axe: ${route}, ${theme}`, async ({ page }) => {
        await page.addInitScript((value) => localStorage.setItem("ok-theme", value), theme);
        await open(page, route);
        // Effects that fade text in are caught mid-flight otherwise; check the settled page.
        await page.waitForFunction(
          () => document.getAnimations().every((a) => a.playState === "finished"),
          null,
          {
            timeout: 10_000,
          },
        );
        expect(await violations(page)).toEqual([]);
      });
    }
  }

  for (const route of [
    "/en/docs/components/button",
    "/ar/docs/components/button",
    "/lab/harness",
  ]) {
    test(`${route} renders on the server and hydrates without errors`, async ({ page }) => {
      const problems: string[] = [];
      page.on("pageerror", (error) => problems.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") problems.push(message.text());
      });
      await open(page, route);
      await page.waitForTimeout(300);
      expect(problems).toEqual([]);
    });
  }

  test("the lab pages are not indexed, not in search and not redirected", async ({
    page,
    request,
  }) => {
    for (const route of ["/lab/button-text", "/lab/harness"]) {
      const response = await request.get(route, { maxRedirects: 0 });
      expect(response.status()).toBe(200);
      expect(await response.text()).toContain('name="robots" content="noindex, nofollow"');
    }
    for (const locale of ["en", "ar"]) {
      const index = await (await request.get(`/${locale}/search-index.json`)).text();
      expect(index).not.toContain("/lab/");
    }
    await open(page, "/lab/button-text");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Button text effects");
  });
});
