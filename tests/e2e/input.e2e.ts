// SPDX-License-Identifier: Apache-2.0
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

import { contrast, open, over, toRgba } from "./helpers";

type Dir = "ltr" | "rtl";
type Theme = "light" | "dark";

const COMBOS = (["ltr", "rtl"] as const).flatMap((dir) =>
  (["light", "dark"] as const).map((theme) => ({ dir, theme })),
);

// The fixtures page, set to a direction and a theme. The direction is set on <html>, as a host does.
async function fixtures(page: Page, dir: Dir = "ltr", theme: Theme = "light") {
  await page.addInitScript((value) => localStorage.setItem("ok-theme", value), theme);
  await open(page, "/lab/inputs");
  await page.evaluate((value) => (document.documentElement.dir = value), dir);
}

const control = (page: Page, name: string) => page.getByRole("textbox", { name, exact: true });
const probe = (page: Page) =>
  page.evaluate(() => window.__inputs ?? { feedback: [], submitted: [] });
const rect = (locator: Locator) =>
  locator.evaluate((el) => {
    const { left, right, top, bottom, width, height } = el.getBoundingClientRect();
    return { left, right, top, bottom, width, height };
  });
const style = (locator: Locator, property: string, pseudo?: string) =>
  locator.evaluate(
    (el, [name, part]) => getComputedStyle(el, part || null).getPropertyValue(name!),
    [property, pseudo ?? ""],
  );
const focused = (page: Page) =>
  page.evaluate(() => {
    const el = document.activeElement;
    return el?.getAttribute("aria-label") ?? el?.getAttribute("id") ?? el?.tagName ?? "";
  });
// A token as the browser resolves it, to compare with what a control really draws.
const token = (page: Page, name: string) =>
  page.evaluate((value) => {
    const element = document.createElement("i");
    element.style.color = `var(${value})`;
    document.body.append(element);
    const color = getComputedStyle(element).color;
    element.remove();
    return color;
  }, name);
// A color mixed from a token, as the browser resolves it: how a flat field draws a state (`bg-destructive/12`).
const tint = (page: Page, name: string, percent: number) =>
  page.evaluate(
    ([value, share]) => {
      const element = document.createElement("i");
      element.style.backgroundColor = `color-mix(in oklab, var(${value}) ${share}%, transparent)`;
      document.body.append(element);
      const color = getComputedStyle(element).backgroundColor;
      element.remove();
      return color;
    },
    [name, percent] as const,
  );
// The keyboard mark of a field: a 1px line 2px off the box in the ring color (D82), which must hold 3:1
// against the page and against a card, the two surfaces a field sits on.
async function expectMark(page: Page, field: Locator) {
  expect(await style(field, "outline-style")).toBe("solid");
  expect(await style(field, "outline-width")).toBe("1px");
  expect(await style(field, "outline-offset")).toBe("2px");
  await expect.poll(() => style(field, "outline-color")).toBe(await token(page, "--ring"));
  const mark = await toRgba(page, await style(field, "outline-color"));
  for (const surface of ["--background", "--card"]) {
    const ground = await toRgba(page, await token(page, surface));
    expect(
      contrast(over(mark, ground), ground),
      `the mark against ${surface}`,
    ).toBeGreaterThanOrEqual(3);
  }
}
// The animations a rule of the page started. The transitions on the same element are not those.
const keyframes = (locator: Locator) =>
  locator.evaluate((el) =>
    el
      .getAnimations()
      .filter((animation): animation is CSSAnimation => animation instanceof CSSAnimation)
      .map((animation) => ({
        name: animation.animationName,
        duration: animation.effect?.getComputedTiming().duration,
        iterations: animation.effect?.getComputedTiming().iterations,
      })),
  );

for (const { dir, theme } of COMBOS) {
  test.describe(`${dir} ${theme}`, () => {
    test("a press on the label focuses its control; on a disabled one it does nothing", async ({
      page,
    }) => {
      await fixtures(page, dir, theme);
      await page.getByText("Full name", { exact: true }).click();
      await expect(page.locator("#fx-name")).toBeFocused();
      await page.getByText("Wrapped", { exact: true }).click();
      await expect(page.locator("#fx-wrap")).toBeFocused();

      await expect(page.locator("#fx-off")).toBeDisabled();
      // Playwright treats the label of a disabled control as disabled too, so the press is forced.
      await page.getByText("Off one", { exact: true }).click({ force: true });
      expect(await focused(page)).not.toBe("fx-off");
    });

    test("the required marker is drawn by CSS and is not part of the text", async ({ page }) => {
      await fixtures(page, dir, theme);
      const label = page.getByText("Full name", { exact: true });
      await expect(label).toHaveAttribute("data-required", "");
      expect(await style(label, "content", "::after")).toContain("*");
      expect(await label.evaluate((el) => el.textContent)).toBe("Full name");
      // No leading-none: a line is taller than the font it carries.
      const [lineHeight, fontSize] = await label.evaluate((el) => {
        const { lineHeight, fontSize } = getComputedStyle(el);
        return [Number.parseFloat(lineHeight), Number.parseFloat(fontSize)];
      });
      expect(lineHeight).toBeGreaterThan(fontSize! * 1.2);
    });

    test("an Input and a Button of the same size are the same height", async ({ page }) => {
      await fixtures(page, dir, theme);
      for (const [size, px] of [
        ["sm", 28],
        ["default", 32],
        ["lg", 36],
      ] as const) {
        const button = await rect(page.getByTestId(`button-${size}`));
        const input = await rect(page.getByTestId(`input-${size}`));
        const group = await rect(page.getByTestId(`group-${size}`));
        expect({ size, button: button.height, input: input.height, group: group.height }).toEqual({
          size,
          button: px,
          input: px,
          group: px,
        });
        // They sit on one line.
        expect(Math.abs(button.top - input.top)).toBeLessThanOrEqual(1);
      }
    });

    test("free text follows what is typed; identity text is ltr and stays at the left", async ({
      page,
    }) => {
      await fixtures(page, dir, theme);
      const dirOf = (type: string) => page.getByTestId(`type-${type}`).getAttribute("dir");
      for (const type of ["text", "search"]) expect(await dirOf(type)).toBe("auto");
      for (const type of ["email", "url", "tel", "number", "password", "code"]) {
        expect(await dirOf(type), type).toBe("ltr");
      }
      // Dates and times stay as the browser draws them.
      for (const type of ["date", "time"]) expect(await dirOf(type), type).toBeNull();

      // Since #20 an address, a number or a code is left to right and stays at the left on every page
      // (`alwaysLeft`): its own start edge, which is the left, not the page's.
      const align = await style(page.getByTestId("type-email"), "text-align");
      expect(align).toBe("start");
      expect(await style(page.getByTestId("type-text"), "text-align")).toBe("start");

      // Arabic typed into free text turns the field right to left; into an email, it does not.
      const text = page.getByTestId("type-text");
      await text.fill("مرحبا بالعالم");
      expect(await text.evaluate((el) => el.matches(":dir(rtl)"))).toBe(true);
      await text.fill("hello");
      expect(await text.evaluate((el) => el.matches(":dir(ltr)"))).toBe(true);
      const email = page.getByTestId("type-email");
      await email.fill("مرحبا");
      expect(await email.evaluate((el) => el.matches(":dir(ltr)"))).toBe(true);
    });

    test("digits: tel converts typed Eastern digits and keeps the caret; text keeps them", async ({
      page,
    }) => {
      await fixtures(page, dir, theme);
      const caret = (locator: Locator) =>
        locator.evaluate((el: HTMLInputElement) => el.selectionStart);
      const tel = page.getByTestId("digits-tel");
      await tel.click();
      await page.keyboard.type("12");
      await page.keyboard.press("ArrowLeft");
      await page.keyboard.type("٥");
      await expect(tel).toHaveValue("152");
      // The caret is right after what was typed, so the next digit lands next to it.
      expect(await caret(tel)).toBe(2);
      await page.keyboard.type("۷");
      await expect(tel).toHaveValue("1572");
      expect(await caret(tel)).toBe(3);

      // A selection is replaced, and a run of digits arrives whole.
      await tel.evaluate((el: HTMLInputElement) => el.setSelectionRange(1, 3));
      await page.keyboard.insertText("٠٩");
      await expect(tel).toHaveValue("1092");
      expect(await caret(tel)).toBe(3);

      // Other characters are left alone.
      await tel.fill("");
      await page.keyboard.type("+٩٦٦ 5");
      await expect(tel).toHaveValue("+966 5");

      const on = page.getByTestId("digits-on");
      await on.click();
      await page.keyboard.type("٣ab٤");
      await expect(on).toHaveValue("3ab4");

      const off = page.getByTestId("digits-off");
      await off.click();
      await page.keyboard.type("٣٤");
      await expect(off).toHaveValue("٣٤");
    });

    test("digits: a paste, and text written by autofill, are converted with the caret kept", async ({
      page,
    }) => {
      await fixtures(page, dir, theme);
      const tel = page.getByTestId("digits-tel");
      await tel.fill("1234");
      await tel.evaluate((el: HTMLInputElement) => el.setSelectionRange(2, 2));
      await tel.evaluate((el) => {
        const data = new DataTransfer();
        data.setData("text/plain", "٧٨");
        el.dispatchEvent(
          new InputEvent("beforeinput", {
            inputType: "insertFromPaste",
            dataTransfer: data,
            bubbles: true,
            cancelable: true,
          }),
        );
      });
      await expect(tel).toHaveValue("127834");
      expect(await tel.evaluate((el: HTMLInputElement) => el.selectionStart)).toBe(4);

      // Autofill and input methods write the value as it is; the field converts it in place.
      await tel.evaluate((el: HTMLInputElement) => {
        const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
        set.call(el, "٩٩٩");
        el.setSelectionRange(1, 1);
        el.dispatchEvent(new Event("input", { bubbles: true }));
      });
      await expect(tel).toHaveValue("999");
      expect(await tel.evaluate((el: HTMLInputElement) => el.selectionStart)).toBe(1);
    });

    // The flat style (#40): a field draws no edge. Each state is a step of its fill, and the keyboard mark
    // is a 1px line 2px off the box.
    test("states: the fill steps, the invalid and valid tints, and the mark come from the tokens", async ({
      page,
    }) => {
      await fixtures(page, dir, theme);
      const rest = control(page, "Full name");
      for (const target of [rest, page.getByTestId("invalid"), page.getByTestId("valid")]) {
        expect(await style(target, "border-top-width")).toBe("0px");
      }
      expect(await style(page.getByTestId("invalid"), "background-color")).toBe(
        await tint(page, "--destructive", 12),
      );
      expect(await style(page.getByTestId("valid"), "background-color")).toBe(
        await tint(page, "--success", 10),
      );
      expect(await style(rest, "border-top-left-radius")).not.toBe("0px");

      // Hover steps the fill; an invalid field stays tinted and edgeless under the pointer.
      // The step is a wash of the text color laid over the fill, so it shows in the image of the
      // background, and the color under it stays the field's own.
      const fill = async () =>
        `${await style(rest, "background-color")} ${await style(rest, "background-image")}`;
      const restFill = await fill();
      await rest.hover();
      await expect.poll(fill).not.toBe(restFill);
      await page.getByTestId("invalid").hover();
      await page.waitForTimeout(250);
      expect(await style(page.getByTestId("invalid"), "border-top-width")).toBe("0px");

      // Focus-visible draws the mark.
      await page.mouse.move(0, 0);
      await page.locator("#fx-name").focus();
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Tab");
      await expectMark(page, rest);
    });

    test("read-only is focusable with full-contrast text and no fill; disabled is skipped", async ({
      page,
    }) => {
      await fixtures(page, dir, theme);
      const readOnly = page.locator("#fx-ro");
      await readOnly.focus();
      await expect(readOnly).toBeFocused();
      await expect(readOnly).toHaveAttribute("data-readonly", "");
      expect(await style(readOnly, "background-color")).toBe("rgba(0, 0, 0, 0)");
      expect(await style(readOnly, "opacity")).toBe("1");
      expect(await style(control(page, "Full name"), "background-color")).not.toBe(
        "rgba(0, 0, 0, 0)",
      );
      await page.locator("#fx-name").focus();
      const visited: string[] = [];
      for (let i = 0; i < 4; i++) {
        await page.keyboard.press("Tab");
        visited.push(await focused(page));
      }
      expect(visited).not.toContain("fx-off");
      expect(visited).toContain("fx-ro");
    });

    test("a form submits its values, skips the disabled field, and reset restores them", async ({
      page,
    }) => {
      await fixtures(page, dir, theme);
      await page.getByRole("button", { name: "Send" }).click();
      expect((await probe(page)).submitted).toEqual([
        JSON.stringify({ first: "Ali", ro: "yes", note: "hello" }),
      ]);
      await control(page, "First").fill("Sara");
      await control(page, "Note").fill("changed");
      await page.getByRole("button", { name: "Reset" }).click();
      await expect(control(page, "First")).toHaveValue("Ali");
      await expect(control(page, "Note")).toHaveValue("hello");
      await expect(control(page, "Locked")).toHaveValue("no");
    });

    test("the invalid shake runs once when data-invalid appears, and not under reduced motion", async ({
      page,
    }) => {
      await fixtures(page, dir, theme);
      const field = control(page, "Controlled");
      expect(await keyframes(field)).toEqual([]);
      await field.evaluate((el) => el.setAttribute("data-invalid", ""));
      expect(await keyframes(field)).toEqual([{ name: "ok-shake", duration: 450, iterations: 1 }]);
      await page.waitForTimeout(600);
      expect(await keyframes(field)).toEqual([]);

      await page.emulateMedia({ reducedMotion: "reduce" });
      await field.evaluate((el) => el.removeAttribute("data-invalid"));
      await field.evaluate((el) => el.setAttribute("data-invalid", ""));
      expect(await keyframes(field)).toEqual([]);
      // The focus transition is the token, and under reduced motion the token is one millisecond.
      expect(await style(field, "transition-duration")).toBe("0.001s");

      // A group shakes when the control inside it turns invalid.
      await page.emulateMedia({ reducedMotion: "no-preference" });
      const group = page.getByTestId("g-icon");
      await group.getByRole("textbox").evaluate((el) => el.setAttribute("data-invalid", ""));
      expect((await keyframes(group)).map((animation) => animation.name)).toEqual(["ok-shake"]);
    });

    test("an addon is placed by order: before and after the control in both directions", async ({
      page,
    }) => {
      await fixtures(page, dir, theme);
      const group = page.getByTestId("g-text");
      const input = await rect(group.getByRole("textbox"));
      const prefix = await rect(page.getByTestId("g-prefix"));
      const suffix = await rect(page.getByTestId("g-suffix"));
      if (dir === "ltr") {
        expect(prefix.right).toBeLessThanOrEqual(input.left + 1);
        expect(suffix.left).toBeGreaterThanOrEqual(input.right - 1);
      } else {
        expect(prefix.left).toBeGreaterThanOrEqual(input.right - 1);
        expect(suffix.right).toBeLessThanOrEqual(input.left + 1);
      }
      // The addons come after the control in the markup, so Tab meets the control first.
      const order = await group.evaluate((el) =>
        [...el.children].map((child) => child.getAttribute("data-slot")),
      );
      expect(order[0]).toBe("input");
      // The header sits above the text control, the footer below it.
      const header = await rect(page.getByTestId("g-header"));
      const area = await rect(page.getByTestId("g-text-area").getByRole("textbox"));
      const footer = await rect(page.getByTestId("g-footer"));
      expect(header.bottom).toBeLessThanOrEqual(area.top + 1);
      expect(footer.top).toBeGreaterThanOrEqual(area.bottom - 1);
    });

    test("a press on an addon focuses the control, unless the press is on a button", async ({
      page,
    }) => {
      await fixtures(page, dir, theme);
      await page.getByTestId("g-prefix").click();
      await expect(control(page, "Website")).toBeFocused();
      await page.locator("body").click({ position: { x: 2, y: 2 } });
      await page.getByTestId("g-suffix").click();
      await expect(control(page, "Website")).toBeFocused();
      await page.getByTestId("g-icon").locator("[data-slot=input-group-addon]").click();
      await expect(control(page, "Search")).toBeFocused();

      await page.getByTestId("g-copy").click();
      await expect(page.getByTestId("g-copy")).toBeFocused();
      await expect(control(page, "Copy link")).not.toBeFocused();
    });

    test("the group draws the mark and the invalid tint; the control inside draws none", async ({
      page,
    }) => {
      await fixtures(page, dir, theme);
      const group = page.getByTestId("g-button");
      const input = control(page, "Copy link");
      await page.mouse.move(0, 0);
      await input.focus();
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Tab");
      await expect(input).toBeFocused();
      await expectMark(page, group);
      expect(await style(input, "outline-style")).toBe("none");
      expect(await style(input, "border-top-width")).toBe("0px");

      // A focused button inside the group keeps its own ring, and the group's goes away.
      await page.keyboard.press("Tab");
      await expect(page.getByTestId("g-copy")).toBeFocused();
      expect(await style(group, "outline-style")).toBe("none");
      expect(await style(page.getByTestId("g-copy"), "outline-style")).toBe("solid");

      // An invalid group is tinted, like an invalid field, and draws no edge.
      expect(await style(page.getByTestId("g-invalid"), "border-top-width")).toBe("0px");
      expect(await style(page.getByTestId("g-invalid"), "background-color")).toBe(
        await tint(page, "--destructive", 12),
      );
    });

    test("Tab reaches the control, then the button, and Shift+Tab goes back", async ({ page }) => {
      await fixtures(page, dir, theme);
      const input = control(page, "Copy link");
      await control(page, "Website").focus();
      await page.keyboard.press("Tab");
      await expect(input).toBeFocused();
      await page.keyboard.press("Tab");
      await expect(page.getByTestId("g-copy")).toBeFocused();
      await page.keyboard.press("Shift+Tab");
      await expect(input).toBeFocused();
      await page.keyboard.press("Shift+Tab");
      await expect(control(page, "Website")).toBeFocused();
    });

    test("clear: shown only with text, named from messages, returns focus, Escape clears first", async ({
      page,
    }) => {
      await fixtures(page, dir, theme);
      const group = page.getByTestId("g-icon");
      const input = control(page, "Search");
      const clear = group.getByRole("button", { name: "Clear" });
      await expect(clear).toHaveCount(0);
      await input.fill("hello");
      await expect(clear).toHaveCount(1);

      // In Arabic the name is Arabic, from the provider.
      await expect(page.getByTestId("g-ar").getByRole("button", { name: "مسح" })).toHaveCount(1);

      await clear.click();
      await expect(input).toHaveValue("");
      await expect(input).toBeFocused();
      await expect(clear).toHaveCount(0);
      expect((await probe(page)).feedback).toEqual(["press:pointer"]);

      await input.fill("again");
      await clear.focus();
      await page.keyboard.press("Enter");
      await expect(input).toHaveValue("");
      await expect(input).toBeFocused();
      expect((await probe(page)).feedback).toEqual(["press:pointer", "press:keyboard"]);

      // Escape in a filled field clears it and marks the key handled, so a dialog around it stays
      // open. The next one finds the field empty and is left for the page.
      await input.fill("third");
      await page.evaluate(() => {
        const handled: boolean[] = [];
        (window as unknown as { __escapes: boolean[] }).__escapes = handled;
        document.addEventListener("keydown", (event) => {
          if (event.key === "Escape") handled.push(event.defaultPrevented);
        });
      });
      const escapes = () =>
        page.evaluate(() => (window as unknown as { __escapes: boolean[] }).__escapes);
      await page.keyboard.press("Escape");
      await expect(input).toHaveValue("");
      expect(await escapes()).toEqual([true]);
      await page.keyboard.press("Escape");
      expect(await escapes()).toEqual([true, false]);
    });
  });
}

test.describe("textarea", () => {
  const measure = (locator: Locator) =>
    locator.evaluate((el: HTMLTextAreaElement) => ({
      height: el.getBoundingClientRect().height,
      scrolls: el.scrollHeight > el.clientHeight + 1,
    }));
  const height = async (locator: Locator) => (await measure(locator)).height;
  const rem = (page: Page) =>
    page.evaluate(() => Number.parseFloat(getComputedStyle(document.documentElement).fontSize));

  for (const dir of ["ltr", "rtl"] as const) {
    test(`${dir}: it grows with typing, paste, reset and width, from 4rem to the token maximum`, async ({
      page,
    }) => {
      await fixtures(page, dir, "light");
      const area = page.getByTestId("grow");
      const unit = await rem(page);
      const min = await height(area);
      expect(min).toBeCloseTo(4 * unit, 0);
      const maxToken = await page.evaluate(() =>
        getComputedStyle(document.documentElement).getPropertyValue("--ok-textarea-max").trim(),
      );
      expect(maxToken).toBe("16rem");

      await area.click();
      for (let i = 0; i < 6; i++) await page.keyboard.type(`line ${i}\n`);
      const grown = await measure(area);
      expect(grown.height).toBeGreaterThan(min);
      expect(grown.scrolls).toBe(false);

      // A long text stops at the maximum and scrolls inside.
      await area.fill("x\n".repeat(80));
      const capped = await measure(area);
      expect(capped.height).toBeCloseTo(16 * unit, 0);
      expect(capped.scrolls).toBe(true);

      // Shrinks back when the text goes.
      await area.fill("one line");
      expect(await height(area)).toBeCloseTo(min, 0);

      // A narrower box wraps the same text onto more lines, and a wider one takes them back.
      await area.fill("word ".repeat(40));
      const wide = await height(area);
      await page.getByRole("button", { name: "Narrow" }).click();
      await expect.poll(() => height(area)).toBeGreaterThan(wide);
      await page.getByRole("button", { name: "Narrow" }).click();
      await expect.poll(() => height(area)).toBeLessThanOrEqual(wide + 1);

      // A paste goes through the browser's own insertion.
      await area.fill("");
      await area.evaluate((el: HTMLTextAreaElement) => {
        el.focus();
        document.execCommand("insertText", false, "pasted\n".repeat(20));
      });
      expect(await height(area)).toBeGreaterThan(min);
    });

    test(`${dir}: a form reset shrinks a grown field back`, async ({ page }) => {
      await fixtures(page, dir, "light");
      const note = page.getByTestId("note");
      const min = await height(note);
      await note.fill("a\nb\nc\nd\ne\nf\ng\nh\ni\nj");
      expect(await height(note)).toBeGreaterThan(min + 20);
      await page.getByRole("button", { name: "Reset" }).click();
      await expect(note).toHaveValue("hello");
      await expect.poll(() => height(note)).toBeCloseTo(min, 0);
    });

    test(`${dir}: free text follows what is typed, and autoResize off keeps the rows`, async ({
      page,
    }) => {
      await fixtures(page, dir, "light");
      const area = page.getByTestId("grow");
      expect(await area.getAttribute("dir")).toBe("auto");
      // The used direction, not :dir(), which Firefox does not update for dir=auto.
      const direction = (el: HTMLElement) => getComputedStyle(el).direction;
      await area.fill("مرحبا");
      await expect.poll(() => area.evaluate(direction)).toBe("rtl");
      await area.fill("hello");
      await expect.poll(() => area.evaluate(direction)).toBe("ltr");

      const fixed = page.getByTestId("fixed");
      const before = await height(fixed);
      await fixed.fill("a\n".repeat(10));
      expect(await height(fixed)).toBe(before);
      expect((await measure(fixed)).scrolls).toBe(true);
    });
  }

  test("the group's counter follows the text and the group draws the edge and the ring", async ({
    page,
  }) => {
    await fixtures(page);
    const group = page.getByTestId("g-text-area");
    const area = group.getByRole("textbox");
    await area.fill("12345");
    await expect(page.getByTestId("counter")).toHaveText("5 / 200");
    expect(await style(area, "border-top-width")).toBe("0px");
    await page.mouse.move(0, 0);
    await area.focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    expect(await style(area, "outline-style")).toBe("none");
    expect(await style(group, "outline-style")).toBe("solid");
  });
});

test("an Input or Textarea with no name warns in development, once", async ({ page }) => {
  const base = "http://localhost:3100";
  const warnings: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "warning") warnings.push(message.text());
  });
  await page.goto(`${base}/lab/inputs`, { timeout: 120_000 });
  await page.locator("html[data-hydrated]").waitFor({ state: "attached", timeout: 120_000 });
  await page.waitForTimeout(500);
  // Every control on the page has a label or an aria-label.
  expect(warnings.filter((text) => text.includes("[okui]"))).toEqual([]);
  await page.getByRole("button", { name: "Mount unnamed" }).click();
  await expect
    .poll(() => warnings.filter((text) => text.includes("[okui]")).length, { timeout: 5000 })
    .toBe(1);
  expect(warnings.some((text) => text.includes("Input or Textarea needs"))).toBe(true);
});

test.describe("accessibility and rendering", () => {
  const violations = async (page: Page) => (await new AxeBuilder({ page }).analyze()).violations;

  for (const theme of ["light", "dark"] as const) {
    test(`axe: /lab/inputs, ${theme}`, async ({ page }) => {
      await page.addInitScript((value) => localStorage.setItem("ok-theme", value), theme);
      await open(page, "/lab/inputs");
      await page.waitForFunction(() =>
        document.getAnimations().every((animation) => animation.playState === "finished"),
      );
      expect(await violations(page)).toEqual([]);
    });
  }

  for (const route of [
    "/lab/inputs",
    "/en/docs/components/input",
    "/ar/docs/components/input",
    "/en/docs/components/input/email",
    "/en/docs/components/input/search",
    "/en/docs/components/input/url",
    "/en/docs/components/input/password",
    "/ar/docs/components/input/password",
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

  test("the server markup is complete before any script runs", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/lab/inputs");
    await expect(page.locator("#fx-name")).toHaveAttribute("dir", "auto");
    await expect(page.getByTestId("type-email")).toHaveAttribute("dir", "ltr");
    await expect(page.getByTestId("g-text-area").getByRole("textbox")).toHaveAttribute(
      "dir",
      "auto",
    );
    await expect(page.getByTestId("email-input")).toHaveAttribute("dir", "ltr");
    await expect(page.getByTestId("password-field")).toHaveAttribute("type", "password");
    const signup = page.getByTestId("password-signup");
    const described = await signup.getAttribute("aria-describedby");
    expect(described?.split(" ").length).toBeGreaterThanOrEqual(2);
    await context.close();
  });

  test("password strength and rules describe the field after hydration", async ({ page }) => {
    const problems: string[] = [];
    page.on("pageerror", (error) => problems.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") problems.push(message.text());
    });
    await open(page, "/lab/inputs");
    const signup = page.getByTestId("password-signup");
    const described = await signup.getAttribute("aria-describedby");
    expect(described).toBeTruthy();
    for (const id of described!.split(" ")) {
      await expect(page.locator(`[id="${id}"]`)).toBeVisible();
    }
    await page.getByRole("button", { name: "Toggle password rules" }).click();
    const after = await signup.getAttribute("aria-describedby");
    expect(after?.split(" ").length).toBe(1);
    await expect(page.getByRole("list", { name: "Password requirements" })).toHaveCount(0);
    expect(problems).toEqual([]);
  });
});
