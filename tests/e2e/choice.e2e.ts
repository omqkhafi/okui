// SPDX-License-Identifier: Apache-2.0
import AxeBuilder from "@axe-core/playwright";
import { devices, expect, test, type Locator, type Page } from "@playwright/test";

import { open } from "./helpers";

type Dir = "ltr" | "rtl";
type Theme = "light" | "dark";

// The fixtures page, set to a direction, a theme and a language. They are set on <html>, as a host does.
async function fixtures(page: Page, dir: Dir = "ltr", theme: Theme = "light", lang = "en") {
  await page.addInitScript((value) => localStorage.setItem("ok-theme", value), theme);
  await open(page, "/lab/choice");
  await page.evaluate(
    ([d, l]) => {
      document.documentElement.dir = d!;
      document.documentElement.lang = l!;
      window.__choice?.language?.(l!);
    },
    [dir, lang],
  );
}

const submitted = (page: Page) => page.evaluate(() => window.__choice?.submitted ?? []);
const events = (page: Page) =>
  page.evaluate(() =>
    (window.__choice?.events ?? []).filter((event) => !event.startsWith("press:")),
  );
const checked = (box: Locator) => box.getAttribute("aria-checked");
const rect = (locator: Locator) =>
  locator.evaluate((el) => {
    const { left, right, top, bottom, width, height } = el.getBoundingClientRect();
    return { left, right, top, bottom, width, height, x: left + width / 2, y: top + height / 2 };
  });
const focused = (page: Page) =>
  page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    return el ? `${el.getAttribute("role") ?? el.localName}:${el.textContent?.trim() ?? ""}` : "";
  });

test.describe("checkbox", () => {
  test("Space toggles it, and Enter submits the form without toggling it", async ({ page }) => {
    await fixtures(page);
    const terms = page.getByRole("checkbox", { name: "Accept the terms" });
    await terms.focus();
    await page.keyboard.press("Space");
    expect(await checked(terms)).toBe("true");
    await page.keyboard.press("Enter");
    // The form is valid now, so it submitted, and the box is still checked.
    expect(await submitted(page)).toEqual(["terms=yes&news=weekly"]);
    expect(await checked(terms)).toBe("true");
    await page.keyboard.press("Space");
    expect(await checked(terms)).toBe("false");
  });

  test("a click on the box or on its label toggles it once", async ({ page }) => {
    await fixtures(page);
    const news = page.getByRole("checkbox", { name: "Weekly newsletter" });
    await page.getByText("Weekly newsletter").click();
    expect(await checked(news)).toBe("false");
    await news.click();
    expect(await checked(news)).toBe("true");
    const plain = page.getByRole("checkbox", { name: "Plain label" });
    await page.getByText("Plain label").click();
    expect(await checked(plain)).toBe("true");
  });

  test("an indeterminate box becomes checked on a press, and it submits nothing while mixed", async ({
    page,
  }) => {
    await fixtures(page);
    const mixed = page.getByRole("checkbox", { name: "Mixed" });
    expect(await checked(mixed)).toBe("mixed");
    await page.getByRole("checkbox", { name: "Accept the terms" }).click();
    await page.getByRole("button", { name: "Submit", exact: true }).click();
    expect(await submitted(page)).toEqual(["terms=yes&news=weekly"]);
    await mixed.click();
    expect(await checked(mixed)).toBe("true");
    await page.getByRole("button", { name: "Submit", exact: true }).click();
    expect(await submitted(page)).toEqual([
      "terms=yes&news=weekly",
      "terms=yes&news=weekly&mixed=m",
    ]);
  });

  test("a form submits name=value of the checked boxes, blocks on required, and resets", async ({
    page,
  }) => {
    await fixtures(page);
    const submit = page.getByRole("button", { name: "Submit", exact: true });
    // The required box is unchecked: the browser blocks the submit.
    await submit.click();
    expect(await submitted(page)).toEqual([]);
    await page.getByRole("checkbox", { name: "Accept the terms" }).click();
    await page.getByRole("checkbox", { name: "Weekly newsletter" }).click();
    await submit.click();
    // Unchecked and mixed submit nothing.
    expect(await submitted(page)).toEqual(["terms=yes"]);
    await page.getByRole("button", { name: "Reset", exact: true }).click();
    // A reset is applied on the next tick, after the form's own event.
    const state = (name: string) => page.getByRole("checkbox", { name });
    await expect(state("Accept the terms")).toHaveAttribute("aria-checked", "false");
    await expect(state("Weekly newsletter")).toHaveAttribute("aria-checked", "true");
    await expect(state("Mixed")).toHaveAttribute("aria-checked", "mixed");
  });

  test("a group submits every checked value, and the parent is checked, unchecked or mixed", async ({
    page,
  }) => {
    await fixtures(page);
    const parent = page.getByRole("checkbox", { name: "Select all" });
    const save = page.getByRole("button", { name: "Save topics" });
    expect(await checked(parent)).toBe("mixed");
    await save.click();
    expect(await submitted(page)).toEqual(["topics=design"]);
    // Pressing mixed checks all of them. The parent submits nothing itself.
    await parent.click();
    expect(await checked(parent)).toBe("true");
    await save.click();
    expect((await submitted(page)).at(-1)).toBe("topics=design&topics=code&topics=writing");
    await parent.click();
    expect(await checked(parent)).toBe("false");
    await save.click();
    expect((await submitted(page)).at(-1)).toBe("");
    await page.getByRole("checkbox", { name: "code" }).click();
    expect(await checked(parent)).toBe("mixed");
    await page.getByRole("button", { name: "Reset topics" }).click();
    await expect(page.getByRole("checkbox", { name: "code" })).toHaveAttribute(
      "aria-checked",
      "false",
    );
    await expect(page.getByRole("checkbox", { name: "design" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await expect(parent).toHaveAttribute("aria-checked", "mixed");
  });

  test("the server renders the parent in the right state, before any script runs", async ({
    page,
  }) => {
    const html = await (await page.request.get("/lab/choice")).text();
    const group = /data-testid="topics"[\s\S]*?data-slot="checkbox-group"/.exec(html)![0];
    const states = [
      ...html.slice(html.indexOf(group)).matchAll(/role="checkbox"[^>]*aria-checked="(\w+)"/g),
    ];
    // Select all, then design (checked), code and writing: right in the markup, with no script.
    expect(states.slice(0, 4).map((match) => match[1])).toEqual([
      "mixed",
      "true",
      "false",
      "false",
    ]);
    expect(html).toMatch(/name="topics" checked="" value="design"/);
  });

  test("a required checkbox and a required group show the text of their own kind", async ({
    page,
  }) => {
    for (const [lang, expected] of [
      ["en", ["Choose at least one option", "Choose one option", "Check this box to continue"]],
      ["ar", ["اختر خيارًا واحدًا على الأقل", "اختر أحد الخيارات", "حدّد هذا الخيار للمتابعة"]],
    ] as const) {
      await fixtures(page, lang === "ar" ? "rtl" : "ltr", "light", lang);
      const form = page.locator("#cx-required");
      await form.getByRole("button").click();
      const errors = form.locator("[data-slot=field-error]");
      await expect(errors).toHaveText(expected);
      // Focus moves to the first invalid control: the checkbox group.
      expect(
        await page.evaluate(() => !!document.activeElement?.closest("[data-slot=checkbox-group]")),
      ).toBe(true);
      expect(await submitted(page)).toEqual([]);
      // A choice takes the error away.
      await form.getByRole("checkbox", { name: "email" }).click();
      await expect(errors).toHaveCount(2);
    }
  });

  test("a disabled set disables its group, and a press on it changes nothing", async ({ page }) => {
    await fixtures(page);
    const set = page.locator("#cx-fieldset");
    const a = set.getByRole("checkbox", { name: "a" });
    const b = set.getByRole("checkbox", { name: "b" });
    await expect(a).toHaveAttribute("data-disabled", "");
    await centerPress(page, b);
    const { x, y } = await rect(set.getByText("b", { exact: true }));
    await page.mouse.click(x, y);
    expect(await checked(a)).toBe("true");
    expect(await checked(b)).toBe("false");
  });

  test("a horizontal Field puts the box at the inline-start", async ({ page }) => {
    for (const dir of ["ltr", "rtl"] as const) {
      await fixtures(page, dir);
      const box = await rect(page.getByRole("checkbox", { name: "Weekly newsletter" }));
      const label = await rect(page.getByText("Weekly newsletter", { exact: true }));
      if (dir === "ltr") expect(box.right).toBeLessThanOrEqual(label.left);
      else expect(box.left).toBeGreaterThanOrEqual(label.right);
    }
  });
});

test.describe("sizes and hit area", () => {
  const SIZES = { sm: 14, default: 16, lg: 20 } as const;

  test("a box is 14, 16 or 20 px, and the label stays centered on it", async ({ page }) => {
    await fixtures(page);
    for (const [size, px] of Object.entries(SIZES)) {
      const box = page
        .locator("#cx-checkbox-sizes")
        .getByRole("checkbox")
        .nth(Object.keys(SIZES).indexOf(size));
      const rects = await rect(box);
      expect(rects.width).toBe(px);
      expect(rects.height).toBe(px);
      const label = box.locator("xpath=ancestor::label");
      const text = await label.evaluate((el) => {
        const range = document.createRange();
        range.selectNodeContents(el.lastChild!);
        const { top, bottom } = range.getBoundingClientRect();
        return (top + bottom) / 2;
      });
      expect(Math.abs(rects.y - text)).toBeLessThanOrEqual(1.5);
    }
  });

  test("a radio group sizes its items, and an item may override", async ({ page }) => {
    await fixtures(page);
    const widths = async (name: string) =>
      Promise.all(
        (await page.getByRole("radiogroup", { name }).getByRole("radio").all()).map(
          async (radio) => (await rect(radio)).width,
        ),
      );
    expect(await widths("Small")).toEqual([14, 14]);
    expect(await widths("Large")).toEqual([20, 20]);
    expect(await widths("Override")).toEqual([14, 20]);
  });

  test("the press target is at least 24 px, and 44 px on a coarse pointer", async ({
    page,
    browser,
    browserName,
  }) => {
    await fixtures(page);
    const target = (box: Locator) =>
      box.evaluate((el) => {
        const after = getComputedStyle(el, "::after");
        return [Number.parseFloat(after.width), Number.parseFloat(after.height)];
      });
    for (const index of [0, 1, 2]) {
      const [width, height] = await target(
        page.locator("#cx-checkbox-sizes").getByRole("checkbox").nth(index),
      );
      expect(width).toBeGreaterThanOrEqual(24);
      expect(height).toBeGreaterThanOrEqual(24);
    }
    // Firefox cannot emulate a coarse pointer on desktop, so only the fine pointer is checked there.
    if (browserName === "firefox") return;
    const phone = await browser.newContext({ ...devices["Pixel 7"] });
    const mobile = await phone.newPage();
    await mobile.goto("/lab/choice");
    await mobile.locator("html[data-hydrated]").waitFor({ state: "attached" });
    for (const index of [0, 1, 2]) {
      const [width, height] = await target(
        mobile.locator("#cx-checkbox-sizes").getByRole("checkbox").nth(index),
      );
      expect(width).toBeGreaterThanOrEqual(44);
      expect(height).toBeGreaterThanOrEqual(44);
    }
    // A tap just outside the 14 px box, inside its press target, still toggles it.
    const small = mobile.locator("#cx-checkbox-sizes").getByRole("checkbox").first();
    const box = await rect(small);
    await mobile.touchscreen.tap(box.left - 8, box.y);
    expect(await checked(small)).toBe("false");
    await phone.close();
  });

  test("the press target of a 14 px box takes a click 8 px from its edge", async ({ page }) => {
    await fixtures(page);
    const small = page.locator("#cx-checkbox-sizes").getByRole("checkbox").first();
    const box = await rect(small);
    await page.mouse.click(box.left - 5, box.y);
    expect(await checked(small)).toBe("false");
  });
});

test.describe("radio group", () => {
  const speed = (page: Page) => page.getByTestId("speed").getByRole("radio");

  test("one tab stop, and arrows move the choice with a loop", async ({ page }) => {
    await fixtures(page);
    const radios = speed(page);
    expect(await radios.evaluateAll((all) => all.map((r) => (r as HTMLElement).tabIndex))).toEqual([
      0, -1, -1,
    ]);
    await radios.first().focus();
    // Tab leaves the group in one step.
    await page.keyboard.press("Tab");
    expect(await focused(page)).toBe("button:Ship");
    await page.keyboard.press("Shift+Tab");
    expect(await focused(page)).toBe("radio:");
    await page.keyboard.press("ArrowDown");
    expect(await checked(radios.nth(1))).toBe("true");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    // From the last it loops to the first.
    expect(await checked(radios.nth(0))).toBe("true");
    await page.keyboard.press("ArrowUp");
    expect(await checked(radios.nth(2))).toBe("true");
    await page.keyboard.press("ArrowRight");
    expect(await checked(radios.nth(0))).toBe("true");
    await page.keyboard.press("ArrowLeft");
    expect(await checked(radios.nth(2))).toBe("true");
  });

  test("Home and End are not claimed by the group", async ({ page }) => {
    await fixtures(page);
    const radios = speed(page);
    await radios.first().focus();
    await page.keyboard.press("End");
    expect(await checked(radios.first())).toBe("true");
    await page.keyboard.press("Home");
    expect(await checked(radios.first())).toBe("true");
  });

  test("the arrows swap in right-to-left, and up and down keep their direction", async ({
    page,
  }) => {
    await fixtures(page, "rtl");
    const radios = speed(page);
    await radios.first().focus();
    await page.keyboard.press("ArrowLeft");
    expect(await checked(radios.nth(1))).toBe("true");
    await page.keyboard.press("ArrowRight");
    expect(await checked(radios.nth(0))).toBe("true");
    await page.keyboard.press("ArrowDown");
    expect(await checked(radios.nth(1))).toBe("true");
    await page.keyboard.press("ArrowUp");
    expect(await checked(radios.nth(0))).toBe("true");
  });

  test("Space chooses, and Enter submits the form without choosing", async ({ page }) => {
    await fixtures(page);
    const radios = speed(page);
    await page.keyboard.press("Tab");
    await radios.nth(1).evaluate((el) => (el as HTMLElement).focus());
    await page.keyboard.press("Enter");
    expect(await checked(radios.nth(1))).toBe("false");
    expect(await submitted(page)).toEqual(["speed=standard"]);
    await page.keyboard.press("Space");
    expect(await checked(radios.nth(1))).toBe("true");
  });

  test("a form submits the value, and a reset returns to the default", async ({ page }) => {
    await fixtures(page);
    await page.getByText("overnight", { exact: true }).click();
    await page.getByRole("button", { name: "Ship" }).click();
    expect(await submitted(page)).toEqual(["speed=overnight"]);
    await page.getByRole("button", { name: "Reset speed" }).click();
    await expect(speed(page).first()).toHaveAttribute("aria-checked", "true");
  });

  test("the group is a grid by default, and a class makes it a row", async ({ page }) => {
    await fixtures(page);
    const display = (id: string) =>
      page.getByTestId(id).evaluate((el) => getComputedStyle(el).display);
    expect(await display("speed")).toBe("grid");
    expect(await display("row")).toBe("flex");
  });

  test("the server renders one dot, in place and fully visible", async ({ page }) => {
    const html = await (await page.request.get("/lab/choice")).text();
    const speedGroup = /data-testid="speed"[\s\S]*?<\/div><\/div>/.exec(html)![0];
    const dots = speedGroup.match(/<span data-slot="radio-indicator"[^>]*>/g) ?? [];
    expect(dots).toHaveLength(1);
    // Rendered as it rests: no hidden or shrunk starting style that a script would then play.
    expect(dots[0]).not.toMatch(/opacity:\s*0|scale/);
    await fixtures(page);
    const dot = page.getByTestId("speed").locator("[data-slot=radio-indicator]");
    await expect(dot).toHaveCount(1);
    const radio = await rect(speed(page).first());
    const inside = await rect(dot);
    expect(Math.abs(inside.x - radio.x)).toBeLessThan(0.5);
    expect(Math.abs(inside.y - radio.y)).toBeLessThan(0.5);
    expect(await dot.evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
  });
});

// The horizontal position of the dot once per frame for a while, around an action.
async function glide(page: Page, ms: number, act: () => Promise<void>) {
  await page.evaluate((duration) => {
    const seen: number[] = [];
    const start = performance.now();
    const tick = () => {
      const dot = document.querySelector("[data-testid=row] [data-slot=radio-indicator]");
      if (dot) {
        const box = dot.getBoundingClientRect();
        seen.push(Math.round((box.left + box.width / 2) * 10) / 10);
      }
      if (performance.now() - start < duration) requestAnimationFrame(tick);
    };
    (window as unknown as { __dots: number[] }).__dots = seen;
    requestAnimationFrame(tick);
  }, ms);
  await act();
  await page.waitForTimeout(ms + 100);
  return page.evaluate(() => (window as unknown as { __dots: number[] }).__dots);
}

test.describe("choice cards", () => {
  test("a Field around a radio is a card: the stretched label chooses it from anywhere, and the chosen one has the border", async ({
    page,
  }) => {
    await fixtures(page);
    const group = page.getByRole("radiogroup", { name: "Plan card" });
    const free = group.getByRole("radio", { name: "Free" });
    await free.scrollIntoViewIfNeeded();
    const card = group
      .locator(":scope > [data-orientation=horizontal]")
      .filter({ has: page.getByRole("radio", { name: "Free" }) });
    const box = await rect(card);
    // A press on the far corner of the card, away from the radio, chooses it.
    await page.mouse.click(box.right - 6, box.bottom - 6);
    expect(await checked(free)).toBe("true");
    const border = (locator: Locator) =>
      locator.evaluate((el) => getComputedStyle(el).borderTopColor);
    const other = group
      .locator("[data-orientation]")
      .filter({ has: page.getByRole("radio", { name: "Pro" }) });
    expect(await border(card)).not.toBe(await border(other));
  });
});

test.describe("the dot glides", () => {
  for (const dir of ["ltr", "rtl"] as const) {
    test(`between options in ${dir}, along the real positions`, async ({ page }) => {
      await fixtures(page, dir);
      // Let Motion load its layout features first.
      await page.waitForTimeout(800);
      const radios = page.getByTestId("row").getByRole("radio");
      const from = (await rect(radios.nth(0))).x;
      const to = (await rect(radios.nth(2))).x;
      const seen = await glide(page, 700, () => radios.nth(2).click());
      const between = seen.filter((x) => x > Math.min(from, to) + 1 && x < Math.max(from, to) - 1);
      expect(between.length).toBeGreaterThan(2);
      // It moves toward the target without turning back, whichever way that is.
      const sign = Math.sign(to - from);
      for (let i = 1; i < seen.length; i++)
        expect((seen[i]! - seen[i - 1]!) * sign).toBeGreaterThanOrEqual(-0.5);
      expect(Math.abs(seen.at(-1)! - to)).toBeLessThan(0.6);
      expect(await page.getByTestId("row").locator("[data-slot=radio-indicator]").count()).toBe(1);
    });
  }

  test("reduced motion: the dot is there at once", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await fixtures(page);
    await page.waitForTimeout(800);
    const radios = page.getByTestId("row").getByRole("radio");
    const from = (await rect(radios.nth(0))).x;
    const to = (await rect(radios.nth(2))).x;
    const seen = await glide(page, 500, () => radios.nth(2).click());
    // It is at the start, then at the end. At most one frame, if any, is anywhere between.
    expect(
      seen.filter((x) => Math.abs(x - from) > 1 && Math.abs(x - to) > 1).length,
    ).toBeLessThanOrEqual(1);
    expect(Math.abs(seen.at(-1)! - to)).toBeLessThan(0.6);
    await context.close();
  });
});

// What the nudge of a control did: the animations it ran, read once the press is done.
async function press(page: Page, box: Locator, act: () => Promise<void>) {
  // The mouse works in viewport coordinates, so the box must be on screen first.
  await box.scrollIntoViewIfNeeded();
  await box.evaluate((el) => {
    const seen: [string, number, string][] = [];
    (window as unknown as { __nudges: typeof seen }).__nudges = seen;
    el.addEventListener("animationstart", (event) => {
      const name = (event as AnimationEvent).animationName;
      const effect = el
        .getAnimations()
        .find((a) => (a as CSSAnimation).animationName === name)?.effect;
      seen.push([
        name,
        Number(effect?.getTiming().duration),
        getComputedStyle(el).getPropertyValue("--ok-shake-distance"),
      ]);
    });
  });
  await act();
  await page.waitForTimeout(450);
  return page.evaluate(
    () => (window as unknown as { __nudges: [string, number, string][] }).__nudges,
  );
}

const centerPress = async (page: Page, box: Locator) => {
  const { x, y } = await rect(box);
  await page.mouse.click(x, y);
};

test.describe("a blocked press", () => {
  test("on a disabled box, plays one nudge and changes, emits and focuses nothing", async ({
    page,
  }) => {
    await fixtures(page);
    const box = page.getByRole("checkbox", { name: "Disabled checked" });
    await page.getByRole("checkbox", { name: "Plain label" }).focus();
    const before = await focused(page);
    const played = await press(page, box, () => centerPress(page, box));
    expect(played).toEqual([["ok-shake", 200, "2px"]]);
    expect(await checked(box)).toBe("true");
    expect(await events(page)).toEqual([]);
    expect(await focused(page)).toBe(before);
    // A lighter shake than the invalid one: the third value is the nudge distance, not the 4px of a shake.
  });

  test("also from the label and from the press target around the box", async ({ page }) => {
    await fixtures(page);
    const box = page.getByRole("checkbox", { name: "Disabled checked" });
    const label = page.getByText("Disabled checked", { exact: true });
    expect(
      await press(page, box, async () => {
        const { x, y } = await rect(label);
        await page.mouse.click(x, y);
      }),
    ).toEqual([["ok-shake", 200, "2px"]]);
    const { right, y } = await rect(box);
    expect(await press(page, box, () => page.mouse.click(right + 3, y))).toEqual([
      ["ok-shake", 200, "2px"],
    ]);
    expect(await checked(box)).toBe("true");
    expect(await events(page)).toEqual([]);
  });

  test("a read-only box and a read-only group nudge and keep their value", async ({ page }) => {
    await fixtures(page);
    const box = page.getByRole("checkbox", { name: "Read only" });
    await page.getByRole("checkbox", { name: "Disabled checked" }).scrollIntoViewIfNeeded();
    await page.getByRole("checkbox", { name: "Invalid" }).focus();
    expect(await press(page, box, () => centerPress(page, box))).toEqual([
      ["ok-shake", 200, "2px"],
    ]);
    expect(await checked(box)).toBe("true");
    // A press on it takes no focus: the box that had it keeps it. Tab still reaches it.
    expect(await focused(page)).toBe("checkbox:");
    expect(await page.evaluate(() => document.activeElement?.getAttribute("aria-checked"))).toBe(
      "false",
    );
    const radios = page.getByRole("radiogroup", { name: "Locked" }).getByRole("radio");
    expect(await press(page, radios.nth(1), () => centerPress(page, radios.nth(1)))).toEqual([
      ["ok-shake", 200, "2px"],
    ]);
    expect(await checked(radios.nth(0))).toBe("true");
    expect(await checked(radios.nth(1))).toBe("false");
    expect(await events(page)).toEqual([]);
    // Read-only is focusable, and it still submits.
    await box.focus();
    expect(await focused(page)).toBe("checkbox:");
    await page.getByRole("button", { name: "Save states" }).click();
    expect((await submitted(page)).at(-1)).toBe("locked=on");
  });

  test("a disabled group nudges its radios, and a press on an enabled box does not", async ({
    page,
  }) => {
    await fixtures(page);
    const radio = page.getByRole("radiogroup", { name: "Off" }).getByRole("radio").nth(1);
    expect(await press(page, radio, () => centerPress(page, radio))).toEqual([
      ["ok-shake", 200, "2px"],
    ]);
    expect(await checked(radio)).toBe("false");
    const news = page.getByRole("checkbox", { name: "Plain label" });
    expect(await press(page, news, () => centerPress(page, news))).toEqual([]);
    expect(await events(page)).toEqual(["toggle:pointer:true"]);
  });

  test("nothing plays under reduced motion", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await fixtures(page);
    const box = page.getByRole("checkbox", { name: "Disabled checked" });
    expect(await press(page, box, () => centerPress(page, box))).toEqual([]);
    expect(await box.getAttribute("data-nudging")).toBeNull();
    await context.close();
  });
});

test.describe("the sound seam", () => {
  test("a checkbox emits toggle with on, once per activation, by pointer and by key", async ({
    page,
  }) => {
    await fixtures(page);
    const plain = page.getByRole("checkbox", { name: "Plain label" });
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
    const plain = page.getByRole("checkbox", { name: "Plain label" });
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
    const speed = page.getByTestId("speed").getByRole("radio");
    await speed.nth(1).dblclick({ delay: 0 });
    // The second press on a chosen radio chooses nothing new.
    expect((await events(page)).slice(4)).toEqual(["select:pointer"]);
  });

  test("a radio emits select for a click and for an arrow", async ({ page }) => {
    await fixtures(page);
    const speed = page.getByTestId("speed").getByRole("radio");
    await speed.nth(1).click();
    await page.keyboard.press("ArrowDown");
    expect(await events(page)).toEqual(["select:pointer", "select:keyboard"]);
  });

  test("a reset, and the parent changing its children, are not extra events", async ({ page }) => {
    await fixtures(page);
    await page.getByRole("checkbox", { name: "Weekly newsletter" }).click();
    await page.getByRole("button", { name: "Reset", exact: true }).click();
    await page.getByRole("button", { name: "Reset speed" }).click();
    expect(await events(page)).toEqual(["toggle:pointer:false"]);
  });

  test("a checkbox in a group reports once, and so does the parent, in the direction it moved", async ({
    page,
  }) => {
    await fixtures(page);
    await page.getByRole("checkbox", { name: "code" }).click();
    await page.getByRole("checkbox", { name: "Select all" }).click();
    await page.getByRole("checkbox", { name: "Select all" }).click();
    expect(await events(page)).toEqual([
      "toggle:pointer:true",
      "toggle:pointer:true",
      "toggle:pointer:false",
    ]);
    await page.getByRole("checkbox", { name: "Select all" }).focus();
    await page.keyboard.press("Space");
    expect((await events(page)).slice(3)).toEqual(["toggle:keyboard:true"]);
  });
});

// A color as the browser paints it, over the page: [r, g, b] in 0..255.
async function paint(page: Page, read: () => string[]) {
  void read;
  return page;
}
void paint;

// The relative luminance contrast of two [r, g, b, a] colors, the second one opaque.
const luminance = ([r, g, b]: number[]) => {
  const lin = (c: number) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r!) + 0.7152 * lin(g!) + 0.0722 * lin(b!);
};
const contrast = (a: number[], b: number[]) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
};

// Any CSS color to sRGB with alpha, by painting one pixel.
const toRgba = (page: Page, color: string) =>
  page.evaluate((value) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const context = canvas.getContext("2d", { willReadFrequently: true })!;
    context.fillStyle = value;
    context.fillRect(0, 0, 1, 1);
    return [...context.getImageData(0, 0, 1, 1).data];
  }, color);

const over = (top: number[], bottom: number[]) => {
  const alpha = top[3]! / 255;
  return [0, 1, 2].map((i) => top[i]! * alpha + bottom[i]! * (1 - alpha));
};

for (const theme of ["light", "dark"] as const) {
  test.describe(`contrast, ${theme}`, () => {
    // The page behind the controls, then each state's edge, fill and check against it.
    test("the box, the check and the ring keep their contrast in every state", async ({ page }) => {
      await fixtures(page, "ltr", theme);
      const colors = async (box: Locator) =>
        box.evaluate((el) => {
          const style = getComputedStyle(el);
          const mark = el.querySelector("[data-slot=checkbox-indicator]");
          return {
            edge: style.borderTopColor,
            fill: style.backgroundColor,
            check: mark ? getComputedStyle(mark).color : "",
            ring: style.outlineColor,
            opacity: style.opacity,
          };
        });
      const page_ = await toRgba(
        page,
        await page.evaluate(() => getComputedStyle(document.body).backgroundColor),
      );
      const solid = (rgba: number[]) => over(rgba, page_);
      const results: Record<string, number> = {};

      // Unchecked: the edge against the page.
      const plain = page.getByRole("checkbox", { name: "Plain label" });
      const unchecked = await colors(plain);
      results["unchecked edge"] = contrast(solid(await toRgba(page, unchecked.edge)), page_);
      // Checked and mixed: the fill against the page, the check against the fill.
      for (const [name, box] of [
        ["checked", page.getByRole("checkbox", { name: "Weekly newsletter" })],
        ["mixed", page.getByRole("checkbox", { name: "Mixed" })],
        ["read only", page.getByRole("checkbox", { name: "Read only" })],
      ] as const) {
        const state = await colors(box);
        expect(state.opacity).toBe("1");
        const fill = solid(await toRgba(page, state.fill));
        results[`${name} fill`] = contrast(fill, page_);
        results[`${name} check`] = contrast(solid(await toRgba(page, state.check)), fill);
      }
      // Hover: unchecked edge and checked fill.
      await plain.hover();
      await page.waitForTimeout(250);
      results["hover edge"] = contrast(
        solid(await toRgba(page, (await colors(plain)).edge)),
        page_,
      );
      const news = page.getByRole("checkbox", { name: "Weekly newsletter" });
      await news.hover();
      await page.waitForTimeout(250);
      const hovered = await colors(news);
      const hoverFill = solid(await toRgba(page, hovered.fill));
      results["hover fill"] = contrast(hoverFill, page_);
      results["hover check"] = contrast(solid(await toRgba(page, hovered.check)), hoverFill);
      // Invalid: the destructive edge.
      const invalid = await colors(page.getByRole("checkbox", { name: "Invalid" }));
      results["invalid edge"] = contrast(solid(await toRgba(page, invalid.edge)), page_);
      // Focus ring, from the keyboard.
      await page.mouse.move(0, 0);
      await page.getByRole("checkbox", { name: "Accept the terms" }).focus();
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Tab");
      const ring = await colors(page.getByRole("checkbox", { name: "Accept the terms" }));
      results["focus ring"] = contrast(solid(await toRgba(page, ring.ring)), page_);

      for (const [name, ratio] of Object.entries(results)) {
        const minimum = name.endsWith("check") ? 4.5 : 3;
        expect(ratio, `${theme} ${name}: ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(minimum);
      }
    });

    test("a radio's edge, fill and dot keep theirs too", async ({ page }) => {
      await fixtures(page, "ltr", theme);
      const page_ = await toRgba(
        page,
        await page.evaluate(() => getComputedStyle(document.body).backgroundColor),
      );
      const radios = page.getByTestId("speed").getByRole("radio");
      const read = (box: Locator) =>
        box.evaluate((el) => {
          const dot = el.querySelector("[data-slot=radio-indicator]");
          return {
            edge: getComputedStyle(el).borderTopColor,
            fill: getComputedStyle(el).backgroundColor,
            dot: dot ? getComputedStyle(dot).backgroundColor : "",
          };
        });
      const off = await read(radios.nth(1));
      expect(contrast(over(await toRgba(page, off.edge), page_), page_)).toBeGreaterThanOrEqual(3);
      const on = await read(radios.nth(0));
      const fill = over(await toRgba(page, on.fill), page_);
      expect(contrast(fill, page_)).toBeGreaterThanOrEqual(3);
      expect(contrast(over(await toRgba(page, on.dot), fill), fill)).toBeGreaterThanOrEqual(4.5);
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

  test("has no axe violations in either mode", async ({ page }) => {
    for (const theme of ["light", "dark"] as const) {
      await fixtures(page, "ltr", theme);
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    }
  });
});
