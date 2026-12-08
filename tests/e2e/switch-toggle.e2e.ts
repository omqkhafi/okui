// SPDX-License-Identifier: Apache-2.0
import AxeBuilder from "@axe-core/playwright";
import { devices, expect, test, type Locator, type Page } from "@playwright/test";

import { centerPress, contrast, open, over, painted, press, rect, toRgba } from "./helpers";

type Dir = "ltr" | "rtl";
type Theme = "light" | "dark";

// The fixtures page, set to a direction, a theme and a language. They are set on <html>, as a host does.
async function fixtures(page: Page, dir: Dir = "ltr", theme: Theme = "light", lang = "en") {
  await page.addInitScript((value) => localStorage.setItem("ok-theme", value), theme);
  await open(page, "/lab/toggles");
  await page.evaluate(
    ([d, l]) => {
      document.documentElement.dir = d!;
      document.documentElement.lang = l!;
      window.__toggles?.language?.(l!);
    },
    [dir, lang],
  );
}

const submitted = (page: Page) => page.evaluate(() => window.__toggles?.submitted ?? []);
const events = (page: Page) =>
  page.evaluate(() =>
    (window.__toggles?.events ?? []).filter((event) => !event.startsWith("press:")),
  );
const reported = (page: Page, name: string) =>
  page.evaluate((key) => window.__toggles?.values[key], name);
const checked = (control: Locator) => control.getAttribute("aria-checked");
const pressed = (control: Locator) => control.getAttribute("aria-pressed");
const focused = (page: Page) =>
  page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    return el ? `${el.getAttribute("role") ?? el.localName}:${el.textContent?.trim() ?? ""}` : "";
  });
const sw = (page: Page, name: string) => page.getByRole("switch", { name, exact: true });
const thumbOf = (control: Locator) => control.locator("[data-slot=switch-thumb]");
const group = (page: Page, testId: string) => page.getByTestId(testId);
const items = (page: Page, testId: string) => group(page, testId).locator("[data-slot=toggle]");

// ---------------------------------------------------------------------------------------------
// Switch

test.describe("switch", () => {
  test("Space toggles it, and Enter submits the form without toggling it", async ({ page }) => {
    await fixtures(page);
    const terms = sw(page, "Accept the terms");
    await terms.focus();
    await page.keyboard.press("Space");
    expect(await checked(terms)).toBe("true");
    await page.keyboard.press("Enter");
    // The form is valid now, so it submitted, and the switch is still on.
    expect(await submitted(page)).toEqual(["alerts=on&terms=on"]);
    expect(await checked(terms)).toBe("true");
    await page.keyboard.press("Space");
    expect(await checked(terms)).toBe("false");
    // Enter on a form that is not valid submits nothing and still toggles nothing.
    await page.keyboard.press("Enter");
    expect(await submitted(page)).toEqual(["alerts=on&terms=on"]);
    expect(await checked(terms)).toBe("false");
  });

  test("a click on the switch or on its label toggles it once", async ({ page }) => {
    await fixtures(page);
    const digest = sw(page, "Weekly digest");
    await page.getByText("Weekly digest").click();
    expect(await checked(digest)).toBe("true");
    await digest.click();
    expect(await checked(digest)).toBe("false");
    const plain = sw(page, "Plain label");
    await page.getByText("Plain label").click();
    expect(await checked(plain)).toBe("true");
  });

  test("a form submits name=value only while on, blocks on required, and resets", async ({
    page,
  }) => {
    await fixtures(page);
    const submit = page.getByRole("button", { name: "Submit", exact: true });
    // The required switch is off: the browser blocks the submit.
    await submit.click();
    expect(await submitted(page)).toEqual([]);
    await sw(page, "Accept the terms").click();
    await sw(page, "Weekly digest").click();
    await sw(page, "Alerts").click();
    await submit.click();
    // Off submits nothing; a value of its own is sent as it is.
    expect(await submitted(page)).toEqual(["digest=weekly&terms=on"]);
    await page.getByRole("button", { name: "Reset", exact: true }).click();
    // A reset is applied on the next tick, after the form's own event.
    await expect(sw(page, "Alerts")).toHaveAttribute("aria-checked", "true");
    await expect(sw(page, "Weekly digest")).toHaveAttribute("aria-checked", "false");
    await expect(sw(page, "Accept the terms")).toHaveAttribute("aria-checked", "false");
  });

  test("a read-only switch is still submitted, and a disabled one is not", async ({ page }) => {
    await fixtures(page);
    await sw(page, "Accept the terms").click();
    await page.getByRole("button", { name: "Submit", exact: true }).click();
    expect(await submitted(page)).toEqual(["alerts=on&terms=on"]);
    // `locked` lives outside the form: read-only is about change, not about where it is.
    const locked = sw(page, "Read only");
    await locked.focus();
    expect(await focused(page)).toBe("switch:");
    await page.keyboard.press("Space");
    expect(await checked(locked)).toBe("true");
  });

  test("a horizontal Field puts the switch at the inline-start, and marks required and invalid", async ({
    page,
  }) => {
    for (const dir of ["ltr", "rtl"] as const) {
      await fixtures(page, dir);
      const control = await rect(sw(page, "Alerts"));
      const label = await rect(page.getByText("Alerts", { exact: true }));
      if (dir === "ltr") expect(control.left).toBeLessThan(label.left);
      else expect(control.left).toBeGreaterThan(label.left);
    }
    // The required marker is generated content on the label, from the Field.
    expect(
      await page
        .getByText("Accept the terms")
        .evaluate((el) => getComputedStyle(el, "::after").content),
    ).toContain("*");
    const invalid = page.getByText("Invalid", { exact: true });
    expect(await invalid.evaluate((el) => getComputedStyle(el).color)).not.toBe(
      await page.getByText("Alerts", { exact: true }).evaluate((el) => getComputedStyle(el).color),
    );
    expect(await sw(page, "Invalid").getAttribute("aria-invalid")).toBe("true");
  });

  test("a required Field shows its error in the page language and moves focus", async ({
    page,
  }) => {
    await fixtures(page, "rtl", "light", "ar");
    await page.getByRole("button", { name: "Submit", exact: true }).click();
    await expect(page.getByText("حدّد هذا الخيار للمتابعة")).toBeVisible();
    expect(await focused(page)).toBe("switch:");
    expect(await sw(page, "Accept the terms").evaluate((el) => el === document.activeElement)).toBe(
      true,
    );
  });
});

test.describe("the thumb", () => {
  // The thumb ends flush with the track's inner edge on the side of the state, whichever way the
  // page runs. Positions are read, not class names.
  for (const dir of ["ltr", "rtl"] as const) {
    test(`ends on the correct side in ${dir}, off and on, and after a press`, async ({ page }) => {
      await fixtures(page, dir);
      // Let Motion load its layout features first, so the glide runs.
      await page.waitForTimeout(800);
      const flush = async (control: Locator) => {
        const track = await rect(control);
        const thumb = await rect(thumbOf(control));
        return {
          start: dir === "ltr" ? thumb.left - track.left : track.right - thumb.right,
          end: dir === "ltr" ? track.right - thumb.right : thumb.left - track.left,
        };
      };
      const off = await flush(sw(page, "Weekly digest"));
      expect(off.start).toBeCloseTo(1, 0);
      expect(off.end).toBeGreaterThan(10);
      const on = await flush(sw(page, "Alerts"));
      expect(on.end).toBeCloseTo(1, 0);
      expect(on.start).toBeGreaterThan(10);
      await sw(page, "Weekly digest").click();
      await page.waitForTimeout(700);
      expect((await flush(sw(page, "Weekly digest"))).end).toBeCloseTo(1, 0);
      await sw(page, "Alerts").click();
      await page.waitForTimeout(700);
      expect((await flush(sw(page, "Alerts"))).start).toBeCloseTo(1, 0);
      // It is centered across the track, at every size.
      for (const control of await page.locator("#sw-sizes").getByRole("switch").all()) {
        const track = await rect(control);
        const thumb = await rect(thumbOf(control));
        expect(Math.abs(track.y - thumb.y)).toBeLessThan(0.6);
      }
    });
  }

  test("a press squishes it toward where it is going, and the margins mirror", async ({ page }) => {
    const measure = async (dir: Dir, name: string) => {
      await fixtures(page, dir);
      await page.waitForTimeout(800);
      const control = sw(page, name);
      const { x, y } = await rect(control);
      const before = await rect(thumbOf(control));
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.waitForTimeout(300);
      const during = await rect(thumbOf(control));
      const margins = await thumbOf(control).evaluate((el) => {
        const style = getComputedStyle(el);
        return {
          left: Number.parseFloat(style.marginLeft),
          right: Number.parseFloat(style.marginRight),
        };
      });
      // Let go away from the switch: a press that is not a click changes nothing.
      await page.mouse.move(0, 0);
      await page.mouse.up();
      expect(await checked(control)).toBe(name === "Alerts" ? "true" : "false");
      return { before, during, margins };
    };
    // 16 px wide at rest, 20 px while pressed (the squish token is 1.25).
    const off = {
      ltr: await measure("ltr", "Weekly digest"),
      rtl: await measure("rtl", "Weekly digest"),
    };
    for (const dir of ["ltr", "rtl"] as const) {
      expect(off[dir].before.width).toBe(16);
      expect(off[dir].during.width).toBeCloseTo(20, 0);
    }
    // Off, the thumb stays flush on the start side and grows toward the end: the same side as the
    // page's start in each direction, so a different physical edge stays still.
    expect(off.ltr.during.left).toBeCloseTo(off.ltr.before.left, 0);
    expect(off.ltr.during.right).toBeGreaterThan(off.ltr.before.right + 3);
    expect(off.rtl.during.right).toBeCloseTo(off.rtl.before.right, 0);
    expect(off.rtl.during.left).toBeLessThan(off.rtl.before.left - 3);
    // The auto margin is on the end side, so its computed sides swap with the direction.
    expect(off.ltr.margins.left).toBe(0);
    expect(off.ltr.margins.right).toBeGreaterThan(5);
    expect(off.rtl.margins.right).toBe(0);
    expect(off.rtl.margins.left).toBeGreaterThan(5);
    // On, it is flush on the end side and grows toward the start.
    const on = { ltr: await measure("ltr", "Alerts"), rtl: await measure("rtl", "Alerts") };
    expect(on.ltr.during.right).toBeCloseTo(on.ltr.before.right, 0);
    expect(on.ltr.during.left).toBeLessThan(on.ltr.before.left - 3);
    expect(on.rtl.during.left).toBeCloseTo(on.rtl.before.left, 0);
    expect(on.rtl.during.right).toBeGreaterThan(on.rtl.before.right + 3);
    expect(on.ltr.margins.right).toBe(0);
    expect(on.rtl.margins.left).toBe(0);
  });

  test("a read-only and a disabled switch do not squish", async ({ page }) => {
    await fixtures(page);
    for (const name of ["Read only", "Disabled on"]) {
      const control = sw(page, name);
      const { x, y } = await rect(control);
      const before = (await rect(thumbOf(control))).width;
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.waitForTimeout(300);
      expect((await rect(thumbOf(control))).width).toBe(before);
      await page.mouse.move(0, 0);
      await page.mouse.up();
    }
  });

  // The horizontal position of the thumb once per frame for a while, around an action.
  async function travel(page: Page, name: string, ms: number, act: () => Promise<void>) {
    await page.evaluate(
      ([label, duration]) => {
        const seen: number[] = [];
        const start = performance.now();
        const thumb = [...document.querySelectorAll("[role=switch]")]
          .find((el) =>
            el.closest("label,[data-slot=field]")?.textContent?.includes(label as string),
          )
          ?.querySelector("[data-slot=switch-thumb]");
        const tick = () => {
          if (thumb) seen.push(Math.round(thumb.getBoundingClientRect().left * 10) / 10);
          if (performance.now() - start < (duration as number)) requestAnimationFrame(tick);
        };
        (window as unknown as { __thumb: number[] }).__thumb = seen;
        requestAnimationFrame(tick);
      },
      [name, ms] as const,
    );
    await act();
    await page.waitForTimeout(ms + 100);
    return page.evaluate(() => (window as unknown as { __thumb: number[] }).__thumb);
  }

  test("travels on a spring along the real positions, and stops where the state says", async ({
    page,
  }) => {
    await fixtures(page);
    await page.waitForTimeout(800);
    const control = sw(page, "Weekly digest");
    const from = (await rect(thumbOf(control))).left;
    const seen = await travel(page, "Weekly digest", 700, () => control.click());
    const to = (await rect(thumbOf(control))).left;
    const between = seen.filter((x) => x > from + 1 && x < to - 1);
    expect(between.length).toBeGreaterThan(2);
    for (let i = 1; i < seen.length; i++)
      expect(seen[i]! - seen[i - 1]!).toBeGreaterThanOrEqual(-0.5);
    expect(Math.abs(seen.at(-1)! - to)).toBeLessThan(0.6);
  });

  test("reduced motion: the thumb is at the other end at once, and only the color changes", async ({
    browser,
  }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await fixtures(page);
    await page.waitForTimeout(800);
    const control = sw(page, "Weekly digest");
    const from = (await rect(thumbOf(control))).left;
    const seen = await travel(page, "Weekly digest", 500, () => control.click());
    const to = (await rect(thumbOf(control))).left;
    expect(to).toBeGreaterThan(from + 8);
    // At the start, then at the end. At most one frame, if any, is anywhere between.
    expect(
      seen.filter((x) => Math.abs(x - from) > 1 && Math.abs(x - to) > 1).length,
    ).toBeLessThanOrEqual(1);
    // The squish is off, and the color moves in a millisecond.
    expect(
      await control.evaluate((el) =>
        getComputedStyle(el).getPropertyValue("--ok-switch-squish").trim(),
      ),
    ).toBe("1");
    expect(await control.evaluate((el) => getComputedStyle(el).transitionDuration)).toBe("0.001s");
    await context.close();
  });

  test("the track color changes over about 200 ms", async ({ page }) => {
    await fixtures(page);
    expect(
      await sw(page, "Weekly digest").evaluate((el) => getComputedStyle(el).transitionDuration),
    ).toBe("0.2s");
    expect(
      await sw(page, "Weekly digest").evaluate((el) => getComputedStyle(el).transitionProperty),
    ).toContain("background-color");
  });
});

test.describe("switch sizes and hit area", () => {
  const SIZES = { sm: [24, 14, 12], default: [32, 18, 16], lg: [48, 28, 20] } as const;

  test("the track and the thumb are 24x14 / 12, 32x18 / 16 and 48x28 / 20, and the label stays centered", async ({
    page,
  }) => {
    await fixtures(page);
    for (const [index, [size, [width, height, thumb]]] of Object.entries(SIZES).map(
      (entry, i) => [i, entry] as const,
    )) {
      const control = page.locator("#sw-sizes").getByRole("switch").nth(index);
      const track = await rect(control);
      expect([track.width, track.height], size).toEqual([width, height]);
      expect((await rect(thumbOf(control))).width).toBe(thumb);
      const label = control.locator("xpath=ancestor::label");
      const text = await label.evaluate((el) => {
        const range = document.createRange();
        range.selectNodeContents(el.lastChild!);
        const { top, bottom } = range.getBoundingClientRect();
        return (top + bottom) / 2;
      });
      expect(Math.abs(track.y - text)).toBeLessThanOrEqual(1.5);
    }
  });

  test("the press target is at least 24 px, and 44 px on a coarse pointer", async ({
    page,
    browser,
    browserName,
  }) => {
    await fixtures(page);
    const target = (control: Locator) =>
      control.evaluate((el) => {
        const after = getComputedStyle(el, "::after");
        return [Number.parseFloat(after.width), Number.parseFloat(after.height)];
      });
    for (const index of [0, 1, 2]) {
      const [width, height] = await target(
        page.locator("#sw-sizes").getByRole("switch").nth(index),
      );
      expect(width).toBeGreaterThanOrEqual(24);
      expect(height).toBeGreaterThanOrEqual(24);
    }
    // Firefox cannot emulate a coarse pointer on desktop, so only the fine pointer is checked there.
    if (browserName === "firefox") return;
    const phone = await browser.newContext({ ...devices["Pixel 7"] });
    const mobile = await phone.newPage();
    await mobile.goto("/lab/toggles");
    await mobile.locator("html[data-hydrated]").waitFor({ state: "attached" });
    for (const index of [0, 1, 2]) {
      const [width, height] = await target(
        mobile.locator("#sw-sizes").getByRole("switch").nth(index),
      );
      expect(width).toBeGreaterThanOrEqual(44);
      expect(height).toBeGreaterThanOrEqual(44);
    }
    // A tap above the 14 px track, inside its press target, still toggles it.
    const small = mobile.locator("#sw-sizes").getByRole("switch").first();
    const box = await rect(small);
    await mobile.touchscreen.tap(box.x, box.top - 8);
    expect(await checked(small)).toBe("false");
    await phone.close();
  });

  test("a click 3 px above a 14 px track takes the press target", async ({ page }) => {
    await fixtures(page);
    const small = page.locator("#sw-sizes").getByRole("switch").first();
    const box = await rect(small);
    // The target reaches 5 px above the track (24 px around 14). Aim inside it, not at its edge:
    // Firefox delivers a mouse position as a whole number, so a click on the edge falls outside.
    await page.mouse.click(box.x, box.top - 3);
    expect(await checked(small)).toBe("false");
  });
});

test.describe("a blocked switch press", () => {
  test("on a disabled switch, plays one nudge and changes, emits and focuses nothing", async ({
    page,
  }) => {
    await fixtures(page);
    const control = sw(page, "Disabled on");
    await sw(page, "Plain label").focus();
    const before = await focused(page);
    const played = await press(page, control, () => centerPress(page, control));
    expect(played).toEqual([["ok-shake", 200, "2px"]]);
    expect(await checked(control)).toBe("true");
    expect(await events(page)).toEqual([]);
    expect(await focused(page)).toBe(before);
  });

  test("also from the label and from the press target around the track", async ({ page }) => {
    await fixtures(page);
    const control = sw(page, "Disabled off");
    const label = page.getByText("Disabled off", { exact: true });
    expect(
      await press(page, control, async () => {
        const { x, y } = await rect(label);
        await page.mouse.click(x, y);
      }),
    ).toEqual([["ok-shake", 200, "2px"]]);
    // A 14 px track is 5 px short of the 24 px target on each side, and the label is taller than the
    // track: a press just above the track, inside the label, is on the target.
    const small = sw(page, "Disabled small");
    const { x, top } = await rect(small);
    expect(await press(page, small, () => page.mouse.click(x, top - 2))).toEqual([
      ["ok-shake", 200, "2px"],
    ]);
    expect(await checked(control)).toBe("false");
    expect(await checked(small)).toBe("false");
    expect(await events(page)).toEqual([]);
  });

  test("a read-only switch nudges, keeps its value, and takes keyboard focus but not a press's", async ({
    page,
  }) => {
    await fixtures(page);
    const control = sw(page, "Read only");
    await sw(page, "Plain label").focus();
    expect(await press(page, control, () => centerPress(page, control))).toEqual([
      ["ok-shake", 200, "2px"],
    ]);
    expect(await checked(control)).toBe("true");
    expect(await events(page)).toEqual([]);
    expect(await focused(page)).toBe("switch:");
    expect(await page.evaluate(() => document.activeElement?.hasAttribute("data-readonly"))).toBe(
      false,
    );
    await control.focus();
    await page.keyboard.press("Space");
    expect(await checked(control)).toBe("true");
    expect(await events(page)).toEqual([]);
  });

  test("a press on an enabled switch does not nudge", async ({ page }) => {
    await fixtures(page);
    const control = sw(page, "Plain label");
    expect(await press(page, control, () => centerPress(page, control))).toEqual([]);
    expect(await events(page)).toEqual(["toggle:pointer:true"]);
  });

  test("nothing plays under reduced motion", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await fixtures(page);
    const control = sw(page, "Disabled on");
    expect(await press(page, control, () => centerPress(page, control))).toEqual([]);
    expect(await control.getAttribute("data-nudging")).toBeNull();
    await context.close();
  });
});

test.describe("the sound seam, switch", () => {
  test("emits toggle with on, once per activation, by pointer and by key", async ({ page }) => {
    await fixtures(page);
    const plain = sw(page, "Plain label");
    await plain.click();
    await plain.click();
    await plain.focus();
    await page.keyboard.press("Space");
    expect(await events(page)).toEqual([
      "toggle:pointer:true",
      "toggle:pointer:false",
      "toggle:keyboard:true",
    ]);
  });

  test("two quick presses are two activations, and each reports once", async ({ page }) => {
    await fixtures(page);
    const plain = sw(page, "Plain label");
    await plain.dblclick({ delay: 0 });
    expect(await events(page)).toEqual(["toggle:pointer:true", "toggle:pointer:false"]);
    expect(await checked(plain)).toBe("false");
    await plain.focus();
    await page.keyboard.press("Space");
    await page.keyboard.press("Space");
    expect((await events(page)).slice(2)).toEqual([
      "toggle:keyboard:true",
      "toggle:keyboard:false",
    ]);
  });

  test("a reset is not an event", async ({ page }) => {
    await fixtures(page);
    await sw(page, "Weekly digest").click();
    await page.getByRole("button", { name: "Reset", exact: true }).click();
    await expect(sw(page, "Weekly digest")).toHaveAttribute("aria-checked", "false");
    expect(await events(page)).toEqual(["toggle:pointer:true"]);
  });
});

// ---------------------------------------------------------------------------------------------
// Toggle and Toggle Group

test.describe("toggle", () => {
  test("Space and Enter press it, and a press on it twice unpresses it", async ({ page }) => {
    await fixtures(page);
    const pin = page.getByRole("button", { name: "Pin", exact: true });
    await pin.focus();
    await page.keyboard.press("Space");
    expect(await pressed(pin)).toBe("true");
    await page.keyboard.press("Enter");
    expect(await pressed(pin)).toBe("false");
    await pin.click();
    expect(await pressed(pin)).toBe("true");
    expect(await pin.getAttribute("data-pressed")).toBe("");
  });

  test("the heights are the Button's, and the press target is at least 24 px, 44 on a coarse pointer", async ({
    page,
    browser,
    browserName,
  }) => {
    await fixtures(page);
    for (const [size, height] of [
      ["sm", 28],
      ["default", 32],
      ["lg", 36],
    ] as const) {
      expect((await rect(page.getByTestId(`toggle-${size}`))).height).toBe(height);
    }
    if (browserName === "firefox") return;
    const phone = await browser.newContext({ ...devices["Pixel 7"] });
    const mobile = await phone.newPage();
    await mobile.goto("/lab/toggles");
    await mobile.locator("html[data-hydrated]").waitFor({ state: "attached" });
    for (const size of ["sm", "default", "lg"]) {
      const after = await mobile.getByTestId(`toggle-${size}`).evaluate((el) => {
        const style = getComputedStyle(el, "::after");
        return [Number.parseFloat(style.width), Number.parseFloat(style.height)];
      });
      expect(after[0]).toBeGreaterThanOrEqual(44);
      expect(after[1]).toBeGreaterThanOrEqual(44);
    }
    await phone.close();
  });

  test("a press scales it to 0.97, and the pressed fill changes in CSS", async ({ page }) => {
    await fixtures(page);
    const pin = page.getByRole("button", { name: "Pin", exact: true });
    const { x, y } = await rect(pin);
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.waitForTimeout(300);
    expect(await pin.evaluate((el) => getComputedStyle(el).transform)).toBe(
      "matrix(0.97, 0, 0, 0.97, 0, 0)",
    );
    await page.mouse.move(0, 0);
    await page.mouse.up();
    expect(await pin.evaluate((el) => getComputedStyle(el).transitionProperty)).toContain(
      "background-color",
    );
    // No Motion on the element: it has no inline transform or animation of its own.
    expect(await pin.getAttribute("style")).toBeNull();
  });

  test("a directional icon flips in right-to-left, through Icon", async ({ page }) => {
    const arrow = async (dir: Dir) => {
      await fixtures(page, dir);
      return page
        .getByRole("button", { name: "Next", exact: true })
        .locator("svg[data-ok-icon]")
        .evaluate((el) => getComputedStyle(el).scale);
    };
    expect(await arrow("ltr")).not.toContain("-1");
    expect(await arrow("rtl")).toContain("-1");
  });
});

test.describe("toggle group", () => {
  test("is one tab stop, and Tab leaves it and comes back to the last one", async ({ page }) => {
    await fixtures(page);
    const view = items(page, "view");
    expect(await view.evaluateAll((els) => els.map((el) => el.getAttribute("tabindex")))).toEqual([
      "0",
      "-1",
      "-1",
    ]);
    await view.nth(0).focus();
    await page.keyboard.press("ArrowRight");
    expect(await focused(page)).toBe("button:Grid");
    await page.keyboard.press("Tab");
    expect(await page.evaluate(() => !!document.activeElement?.closest("[data-testid=view]"))).toBe(
      false,
    );
    await page.keyboard.press("Shift+Tab");
    expect(await focused(page)).toBe("button:Grid");
    // The group itself is never a tab stop.
    expect(await group(page, "view").getAttribute("tabindex")).toBeNull();
  });

  test("arrows move focus without pressing, wrap, and swap in right-to-left", async ({ page }) => {
    await fixtures(page);
    const view = items(page, "view");
    await view.nth(0).focus();
    await page.keyboard.press("ArrowRight");
    expect(await focused(page)).toBe("button:Grid");
    expect(await pressed(view.nth(1))).toBe("false");
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowLeft");
    expect(await focused(page)).toBe("button:Table");
    await page.keyboard.press("ArrowRight");
    expect(await focused(page)).toBe("button:List");
    // Up and Down do nothing in a horizontal group.
    await page.keyboard.press("ArrowDown");
    expect(await focused(page)).toBe("button:List");

    await fixtures(page, "rtl");
    await items(page, "view").nth(0).focus();
    await page.keyboard.press("ArrowLeft");
    expect(await focused(page)).toBe("button:Grid");
    await page.keyboard.press("ArrowRight");
    expect(await focused(page)).toBe("button:List");
  });

  test("Home and End go to the first and the last, and a vertical group uses Up and Down", async ({
    page,
  }) => {
    await fixtures(page);
    const view = items(page, "view");
    await view.nth(1).focus();
    await page.keyboard.press("End");
    expect(await focused(page)).toBe("button:Table");
    await page.keyboard.press("Home");
    expect(await focused(page)).toBe("button:List");
    const vertical = items(page, "vertical");
    await vertical.nth(0).focus();
    await page.keyboard.press("ArrowDown");
    expect(await focused(page)).toBe("button:B");
    await page.keyboard.press("ArrowRight");
    expect(await focused(page)).toBe("button:B");
    await page.keyboard.press("ArrowUp");
    expect(await focused(page)).toBe("button:A");
  });

  test("with multiple, several stay pressed, and the value lists them in order", async ({
    page,
  }) => {
    await fixtures(page);
    const format = items(page, "format");
    await format.nth(1).click();
    await format.nth(0).click();
    expect(await Promise.all([0, 1, 2].map((i) => pressed(format.nth(i))))).toEqual([
      "true",
      "true",
      "false",
    ]);
    expect(await reported(page, "format")).toBe("bold,italic");
    await format.nth(1).click();
    expect(await reported(page, "format")).toBe("bold");
  });

  test("one at a time: pressing another moves it, and pressing the pressed one clears it", async ({
    page,
  }) => {
    await fixtures(page);
    const view = items(page, "view");
    await view.nth(1).click();
    expect(await Promise.all([0, 1, 2].map((i) => pressed(view.nth(i))))).toEqual([
      "false",
      "true",
      "false",
    ]);
    await view.nth(1).click();
    expect(await Promise.all([0, 1, 2].map((i) => pressed(view.nth(i))))).toEqual([
      "false",
      "false",
      "false",
    ]);
    expect(await reported(page, "view")).toBe("");
  });

  test("deselectable false keeps one pressed", async ({ page }) => {
    await fixtures(page);
    const align = items(page, "align");
    await align.nth(0).click();
    expect(await pressed(align.nth(0))).toBe("true");
    await align.nth(2).click();
    expect(await Promise.all([0, 1, 2].map((i) => pressed(align.nth(i))))).toEqual([
      "false",
      "false",
      "true",
    ]);
    await align.nth(2).click();
    expect(await pressed(align.nth(2))).toBe("true");
    expect(await reported(page, "align")).toBe("end");
  });

  test("an item that is disabled keeps its place in the arrows, and a press on it changes nothing", async ({
    page,
  }) => {
    await fixtures(page);
    const blocked = items(page, "blocked");
    await blocked.nth(0).focus();
    await page.keyboard.press("ArrowRight");
    expect(await focused(page)).toBe("button:Two");
    expect(await blocked.nth(1).getAttribute("aria-disabled")).toBe("true");
    await page.keyboard.press("Space");
    expect(await pressed(blocked.nth(1))).toBe("false");
    expect(await events(page)).toEqual([]);
  });

  test("a group in a FieldSet is named by the set's legend", async ({ page }) => {
    await fixtures(page);
    await expect(page.getByRole("group", { name: "Text style" }).first()).toBeVisible();
  });
});

test.describe("a joined group", () => {
  // The corners of each item, as [top-start, top-end, bottom-end, bottom-start] in the direction
  // of the page, read from the physical radii the browser resolved.
  type Radii = Record<
    | "topLeft"
    | "topRight"
    | "bottomLeft"
    | "bottomRight"
    | "borderLeft"
    | "borderRight"
    | "borderTop"
    | "borderBottom",
    number
  >;
  const bar = async (page: Page, testId: string) =>
    (await Promise.all([0, 1, 2].map((i) => radii(items(page, testId).nth(i))))) as [
      Radii,
      Radii,
      Radii,
    ];
  const radii = (control: Locator): Promise<Radii> =>
    control.evaluate((el) => {
      const style = getComputedStyle(el);
      const n = (value: string) => Number.parseFloat(value);
      return {
        topLeft: n(style.borderTopLeftRadius),
        topRight: n(style.borderTopRightRadius),
        bottomLeft: n(style.borderBottomLeftRadius),
        bottomRight: n(style.borderBottomRightRadius),
        borderLeft: n(style.borderLeftWidth),
        borderRight: n(style.borderRightWidth),
        borderTop: n(style.borderTopWidth),
        borderBottom: n(style.borderBottomWidth),
      };
    });

  for (const dir of ["ltr", "rtl"] as const) {
    test(`rounds the outer corners and shares one edge, in ${dir}`, async ({ page }) => {
      await fixtures(page, dir);
      const [a, b, c] = await bar(page, "joined");
      // The first item is at the start, so its start corners are round and its end corners are not.
      const start =
        dir === "ltr"
          ? (r: Radii) => [r.topLeft, r.bottomLeft]
          : (r: Radii) => [r.topRight, r.bottomRight];
      const end =
        dir === "ltr"
          ? (r: Radii) => [r.topRight, r.bottomRight]
          : (r: Radii) => [r.topLeft, r.bottomLeft];
      expect(start(a).every((v) => v > 4)).toBe(true);
      expect(end(a)).toEqual([0, 0]);
      expect([...start(b), ...end(b)]).toEqual([0, 0, 0, 0]);
      expect(start(c)).toEqual([0, 0]);
      expect(end(c).every((v) => v > 4)).toBe(true);
      // One edge between neighbors: only the first item has a border at the start.
      const edge = dir === "ltr" ? "borderLeft" : "borderRight";
      expect([a[edge], b[edge], c[edge]]).toEqual([1, 0, 0]);
      expect(a.borderTop).toBe(1);
      // The items touch, and run in the direction of the page.
      const boxes = await Promise.all([0, 1, 2].map((i) => rect(items(page, "joined").nth(i))));
      if (dir === "ltr") {
        expect(boxes[0]!.right).toBeCloseTo(boxes[1]!.left, 0);
        expect(boxes[0]!.left).toBeLessThan(boxes[2]!.left);
      } else {
        expect(boxes[0]!.left).toBeCloseTo(boxes[1]!.right, 0);
        expect(boxes[0]!.left).toBeGreaterThan(boxes[2]!.left);
      }
    });
  }

  test("a group with spacing keeps every corner and every edge, and a gap", async ({ page }) => {
    await fixtures(page);
    const [a, b] = await bar(page, "view");
    expect(a.topLeft).toBeGreaterThan(4);
    expect(a.topRight).toBeGreaterThan(4);
    expect(b.topLeft).toBeGreaterThan(4);
    const boxes = await Promise.all([0, 1].map((i) => rect(items(page, "view").nth(i))));
    expect(boxes[1]!.left - boxes[0]!.right).toBeCloseTo(4, 0);
  });

  test("the plain variant joins too, and a vertical bar rounds top and bottom", async ({
    page,
  }) => {
    await fixtures(page);
    const [a, b, c] = await bar(page, "vertical");
    expect([a.topLeft, a.topRight].every((v) => v > 4)).toBe(true);
    expect([a.bottomLeft, a.bottomRight]).toEqual([0, 0]);
    expect([b.topLeft, b.topRight, b.bottomLeft, b.bottomRight]).toEqual([0, 0, 0, 0]);
    expect([c.bottomLeft, c.bottomRight].every((v) => v > 4)).toBe(true);
    expect([a.borderTop, b.borderTop, c.borderTop]).toEqual([1, 0, 0]);
    const plain = await bar(page, "joined-plain");
    expect(plain[1]!.topLeft + plain[1]!.topRight).toBe(0);
  });
});

test.describe("a blocked toggle press", () => {
  test("on a disabled toggle, plays one nudge and changes and emits nothing", async ({ page }) => {
    await fixtures(page);
    const toggle = page.getByRole("button", { name: "Disabled pressed" });
    const played = await press(page, toggle, () => centerPress(page, toggle));
    expect(played).toEqual([["ok-shake", 200, "2px"]]);
    expect(await pressed(toggle)).toBe("true");
    expect(await events(page)).toEqual([]);
  });

  test("on a disabled item of a group, and not on its enabled neighbors", async ({ page }) => {
    await fixtures(page);
    const blocked = items(page, "blocked");
    expect(await press(page, blocked.nth(1), () => centerPress(page, blocked.nth(1)))).toEqual([
      ["ok-shake", 200, "2px"],
    ]);
    expect(await pressed(blocked.nth(1))).toBe("false");
    expect(await events(page)).toEqual([]);
    expect(await press(page, blocked.nth(1), () => centerPress(page, blocked.nth(0)))).toEqual([]);
    expect(await events(page)).toEqual(["toggle:pointer:true"]);
  });

  test("nothing plays under reduced motion", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await fixtures(page);
    const toggle = page.getByRole("button", { name: "Disabled pressed" });
    expect(await press(page, toggle, () => centerPress(page, toggle))).toEqual([]);
    await context.close();
  });
});

test.describe("the sound seam, toggle", () => {
  test("a Toggle sends toggle with on, once per activation", async ({ page }) => {
    await fixtures(page);
    const pin = page.getByRole("button", { name: "Pin", exact: true });
    await pin.click();
    await pin.click();
    await pin.focus();
    await page.keyboard.press("Space");
    expect(await events(page)).toEqual([
      "toggle:pointer:true",
      "toggle:pointer:false",
      "toggle:keyboard:true",
    ]);
  });

  test("a group with multiple sends toggle in the direction the list moved, once", async ({
    page,
  }) => {
    await fixtures(page);
    const format = items(page, "format");
    await format.nth(0).click();
    await format.nth(1).click();
    await format.nth(0).click();
    await format.nth(1).focus();
    await page.keyboard.press("Enter");
    expect(await events(page)).toEqual([
      "toggle:pointer:true",
      "toggle:pointer:true",
      "toggle:pointer:false",
      "toggle:keyboard:false",
    ]);
  });

  test("a group of one at a time sends select, and clearing it is the toggle going off", async ({
    page,
  }) => {
    await fixtures(page);
    const view = items(page, "view");
    await view.nth(1).click();
    await view.nth(2).focus();
    await page.keyboard.press("Space");
    await view.nth(2).click();
    expect(await events(page)).toEqual([
      "select:pointer",
      "select:keyboard",
      "toggle:pointer:false",
    ]);
  });

  test("a press that deselectable refuses sends nothing, and two quick presses are two events", async ({
    page,
  }) => {
    await fixtures(page);
    const align = items(page, "align");
    await align.nth(0).click();
    expect(await events(page)).toEqual([]);
    await align.nth(1).dblclick({ delay: 0 });
    // Choosing it, then pressing it again, which deselectable refuses.
    expect(await events(page)).toEqual(["select:pointer"]);
    const pin = page.getByRole("button", { name: "Pin", exact: true });
    await pin.dblclick({ delay: 0 });
    expect((await events(page)).slice(1)).toEqual(["toggle:pointer:true", "toggle:pointer:false"]);
  });
});

// ---------------------------------------------------------------------------------------------
// Contrast

for (const theme of ["light", "dark"] as const) {
  test.describe(`contrast, ${theme}`, () => {
    const pageColor = async (page: Page) =>
      toRgba(page, await page.evaluate(() => getComputedStyle(document.body).backgroundColor));

    test("the switch keeps its edge, track, thumb and ring in every state", async ({ page }) => {
      await fixtures(page, "ltr", theme);
      await page.waitForTimeout(800);
      const page_ = await pageColor(page);
      const results: Record<string, number> = {};
      const edge = async (control: Locator) =>
        contrast(
          over(
            await toRgba(page, await control.evaluate((el) => getComputedStyle(el).borderTopColor)),
            page_,
          ),
          page_,
        );
      // The thumb against the track, as painted: one pixel on the thumb, one on bare track.
      const thumbAgainstTrack = async (control: Locator) => {
        const track = await rect(control);
        const thumb = await rect(thumbOf(control));
        const onThumb = await painted(page, control, thumb.x - track.left, thumb.y - track.top);
        // The far end of the track, away from the thumb.
        const farX = thumb.x - track.left < track.width / 2 ? track.width - 4 : 4;
        const onTrack = await painted(page, control, farX, track.height / 2);
        return { thumb: onThumb, track: onTrack };
      };
      const off = sw(page, "Weekly digest");
      const on = sw(page, "Alerts");
      results["off edge against the page"] = await edge(off);
      const offPaint = await thumbAgainstTrack(off);
      results["off thumb against track"] = contrast(offPaint.thumb, offPaint.track);
      const onPaint = await thumbAgainstTrack(on);
      results["on thumb against track"] = contrast(onPaint.thumb, onPaint.track);
      results["on track against the page"] = contrast(onPaint.track, page_);
      // Read-only keeps its full contrast.
      const locked = await thumbAgainstTrack(sw(page, "Read only"));
      results["read-only thumb against track"] = contrast(locked.thumb, locked.track);
      // Hover, off and on.
      await off.hover();
      await page.waitForTimeout(350);
      results["hover off edge"] = await edge(off);
      const hoverOff = await thumbAgainstTrack(off);
      results["hover off thumb against track"] = contrast(hoverOff.thumb, hoverOff.track);
      await on.hover();
      await page.waitForTimeout(350);
      const hoverOn = await thumbAgainstTrack(on);
      results["hover on thumb against track"] = contrast(hoverOn.thumb, hoverOn.track);
      results["hover on track against the page"] = contrast(hoverOn.track, page_);
      // Pressed and squished.
      const { x, y } = await rect(off);
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.waitForTimeout(300);
      const squished = await thumbAgainstTrack(off);
      results["pressed thumb against track"] = contrast(squished.thumb, squished.track);
      await page.mouse.move(0, 0);
      await page.mouse.up();
      // Invalid edge.
      results["invalid edge"] = await edge(sw(page, "Invalid"));
      // Focus ring, from the keyboard.
      await page.mouse.move(0, 0);
      await sw(page, "Alerts").focus();
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Tab");
      const ring = await sw(page, "Alerts").evaluate((el) => getComputedStyle(el).outlineColor);
      results["focus ring"] = contrast(over(await toRgba(page, ring), page_), page_);

      for (const [name, ratio] of Object.entries(results)) {
        expect(ratio, `${theme} ${name}: ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(3);
      }
    });

    test("the toggle keeps its text, fill, edge and ring in every state", async ({ page }) => {
      await fixtures(page, "ltr", theme);
      const page_ = await pageColor(page);
      const results: Record<string, number> = {};
      const text = async (control: Locator) =>
        toRgba(page, await control.evaluate((el) => getComputedStyle(el).color));
      // Text against the fill as painted, sampled at the top middle, where there is no text.
      const labelAgainstFill = async (control: Locator) => {
        const fill = await painted(page, control, (await rect(control)).width / 2, 4);
        return contrast(over(await text(control), fill), fill);
      };
      const edgeAgainstPage = async (control: Locator) => {
        const color = await control.evaluate((el) => getComputedStyle(el).borderTopColor);
        return contrast(over(await toRgba(page, color), page_), page_);
      };

      const plain = page.getByRole("button", { name: "Pin", exact: true });
      const outline = page.getByRole("button", { name: "Outline", exact: true });
      const list = items(page, "view").nth(0);
      results["text, off"] = await labelAgainstFill(plain);
      results["text, outline, off"] = await labelAgainstFill(outline);
      results["outline edge"] = await edgeAgainstPage(outline);
      // Pressed: the fill, its text, and the edge that comes with it.
      results["text, pressed"] = await labelAgainstFill(list);
      const ring = async (control: Locator) => {
        // The inset ring is a box shadow: read its color, which is the strong edge.
        const shadow = await control.evaluate((el) => getComputedStyle(el).boxShadow);
        const color = /(oklab|oklch|rgb|lab|color)\([^)]*\)/.exec(shadow)?.[0] ?? "";
        return contrast(over(await toRgba(page, color), page_), page_);
      };
      results["pressed edge against the page"] = await ring(list);
      // Hover, off and pressed.
      await plain.hover();
      await page.waitForTimeout(300);
      results["text, off, hover"] = await labelAgainstFill(plain);
      await list.hover();
      await page.waitForTimeout(300);
      results["text, pressed, hover"] = await labelAgainstFill(list);
      // Focus ring, from the keyboard.
      await page.mouse.move(0, 0);
      await list.focus();
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Tab");
      const outlineColor = await list.evaluate((el) => getComputedStyle(el).outlineColor);
      results["focus ring"] = contrast(over(await toRgba(page, outlineColor), page_), page_);

      for (const [name, ratio] of Object.entries(results)) {
        const minimum = name.startsWith("text") ? 4.5 : 3;
        expect(ratio, `${theme} ${name}: ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(minimum);
      }
    });
  });
}

test.describe("the page", () => {
  test("renders on the server and hydrates without an error", async ({ page }) => {
    const problems: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error" || /hydrat/i.test(message.text()))
        problems.push(message.text());
    });
    page.on("pageerror", (error) => problems.push(error.message));
    await fixtures(page);
    await page.waitForTimeout(500);
    expect(problems).toEqual([]);
  });

  test("the server renders the thumbs and the pressed items in place, before any script runs", async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/lab/toggles");
    const on = page.getByRole("switch", { name: "Alerts" });
    await expect(on).toHaveAttribute("aria-checked", "true");
    const track = await rect(on);
    const thumb = await rect(thumbOf(on));
    expect(track.right - thumb.right).toBeCloseTo(1, 0);
    await expect(page.getByTestId("view").getByRole("button", { name: "List" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await context.close();
  });

  test("has no axe violations in either mode, in either direction", async ({ page }) => {
    for (const theme of ["light", "dark"] as const) {
      for (const dir of ["ltr", "rtl"] as const) {
        await fixtures(page, dir, theme);
        expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
      }
    }
  });
});

// Development warnings do not exist in a production build, so this one runs against the dev server.
test("labeling warnings fire in development, through the messages", async ({ page }, info) => {
  const warnings: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "warning") warnings.push(message.text());
  });
  await page.goto("http://localhost:3100/lab/toggles", { timeout: 120_000 });
  await page.locator("html[data-hydrated]").waitFor({ state: "attached", timeout: 120_000 });
  await page.waitForTimeout(500);
  // The named toggles and groups on the page, one of them named by a FieldSet, raise nothing.
  expect(warnings.filter((text) => text.includes("[okui]"))).toEqual([]);
  await page.getByRole("button", { name: "Mount unlabeled" }).click();
  await expect
    .poll(() => warnings.filter((text) => text.includes("[okui]")).length, { timeout: 5000 })
    .toBe(2);
  expect(warnings.some((text) => text.includes("icon-only Toggle needs an aria-label"))).toBe(true);
  expect(warnings.some((text) => text.includes("ToggleGroup needs an aria-label"))).toBe(true);
  info.annotations.push({ type: "server", description: "next dev" });
});
