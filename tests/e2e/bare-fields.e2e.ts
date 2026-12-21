// SPDX-License-Identifier: Apache-2.0
import { expect, test, type Page } from "@playwright/test";

import { open } from "./helpers";

// A `bare` field is the text alone: no edge, no fill, no radius and no side padding, at rest, under the
// pointer, while it has the keyboard focus and when it holds a value. While it has the focus it shows
// the caret and nothing else. `focusLine` adds one thing, a thin line under the text, and `focusRing`
// adds a rounded box with its halo. Every bare field is on /lab/bare-fields in those three modes, and
// this spec reads the computed style of each one's box (its `data-variant="bare"` root).
//
// What the audit found on the way, and this holds shut (see the PR for the table):
//   - the browser's own focus outline (`outline-style: auto`), drawn as a rounded white and dark ring
//     on a bare Input while it had the focus, because `outline-transparent` only sets its color;
//   - a transparent border that still had a width (Select, Tag input);
//   - a fill and a radius (an expanding field), padding at the end edge (Input group, Scrub input), a
//     fill on hover (Inline edit's text);
//   - the line under the text, which was the default mark of every bare field.

type Mode = "plain" | "line" | "ring";

const FIELDS = [
  "input",
  "input-filled",
  "input-clearable",
  "input-search",
  "input-email",
  "input-url",
  "input-suggestions",
  "textarea",
  "input-group",
  "number-input",
  "password-field",
  "phone-input",
  "tag-input",
  "mention-input",
  "inline-edit",
  "expanding-field",
  "date-input",
  "time-input",
  "date-picker",
  "select",
  "combobox",
  "scrub-input",
  "rich-text-editor",
  "color-picker",
] as const;

// Room a field keeps at one edge for something that sits there (an icon, a clear button, a country
// code, an addon, a handle): that is the content's, not the box's. The other edge has none.
const ROOM: Partial<Record<(typeof FIELDS)[number], "start" | "end">> = {
  "input-clearable": "end",
  "input-search": "start",
  "input-url": "start",
  "input-group": "start",
  "password-field": "end",
  "phone-input": "start",
  "inline-edit": "end",
  "scrub-input": "start",
};
// Fields whose own parts keep a little padding, radius or fill for something other than the box:
// the segments of a date (the active one is filled, like selected text), the input among chips, and
// the field of an expanding field.
const PARTS = new Set(["date-input", "time-input", "date-picker", "tag-input", "expanding-field"]);
// The text is not what takes the focus: a segment of a date has no caret, so it keeps its own fill.
const OWN_FOCUS = new Set(["date-input", "time-input", "date-picker"]);

type Box = {
  border: string;
  alpha: number;
  image: string;
  radius: string;
  padStart: number;
  padEnd: number;
  shadow: string;
  outline: string;
};

// The field's own element: it names its variant, except a date field, whose frame holds it. A rich
// text editor also holds a bare toolbar, so its own slot comes first.
const ROOT =
  '[data-slot="rich-text-editor"], [data-variant="bare"], [data-slot="date-picker-field"], [data-slot="date-input-frame"] > div';

/** A shadow list without its layers that draw nothing (Tailwind's own five empty layers read as none). */
function visibleShadow(value: string) {
  if (value === "none") return "none";
  const layers: string[] = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i <= value.length; i++) {
    const char = value[i];
    if (char === "(") depth++;
    else if (char === ")") depth--;
    else if ((char === "," && depth === 0) || i === value.length) {
      layers.push(value.slice(from, i).trim());
      from = i + 1;
    }
  }
  const drawn = layers.filter((layer) => {
    const transparent = /^rgba?\(\s*0,\s*0,\s*0,\s*0\)/.test(layer);
    const flat = /\)\s+0px 0px 0px 0px(\s+inset)?$/.test(layer);
    return !transparent && !flat;
  });
  return drawn.length === 0 ? "none" : drawn.join(", ");
}

/** The box of a field's root and of the control that has the focus, read from the computed style. */
async function read(page: Page, name: string, mode: Mode) {
  const read = (await page.evaluate(
    ([name, mode, ROOT]) => {
      const cell = document.querySelector(`[data-bare="${name}"][data-mode="${mode}"]`)!;
      const root = cell.querySelector<HTMLElement>(ROOT)!;
      const of = (el: Element | null) => {
        if (!el) return null;
        const c = getComputedStyle(el);
        const alpha = /rgba?\(.*,\s*([\d.]+)\)$/.exec(c.backgroundColor)?.[1];
        const slash = /\/\s*([\d.]+%?)\)$/.exec(c.backgroundColor)?.[1];
        return {
          border: ["Top", "Right", "Bottom", "Left"]
            .map((side) => c.getPropertyValue(`border-${side.toLowerCase()}-width`))
            .join(" "),
          alpha:
            alpha !== undefined
              ? Number(alpha)
              : slash !== undefined
                ? Number.parseFloat(slash)
                : 1,
          image: c.backgroundImage,
          radius: c.borderTopLeftRadius,
          padStart: Number.parseFloat(c.paddingInlineStart),
          padEnd: Number.parseFloat(c.paddingInlineEnd),
          shadow: c.boxShadow,
          outline:
            c.outlineStyle === "none" || Number.parseFloat(c.outlineWidth) === 0
              ? "none"
              : `${c.outlineStyle} ${c.outlineWidth}`,
        };
      };
      const active = cell.contains(document.activeElement) ? document.activeElement : null;
      // Every element from the focused one up to the cell: the mark sits on the one the focus lands in.
      const chain: Element[] = [];
      for (let el = active; el && el !== cell; el = el.parentElement) chain.push(el);
      return {
        root: of(root),
        active: of(active === root ? null : active),
        chain: chain.map((el) => of(el)!),
      };
    },
    [name, mode, ROOT] as const,
  )) as { root: Box; active: Box | null; chain: Box[] };
  const clean = (box: Box | null) => (box ? { ...box, shadow: visibleShadow(box.shadow) } : null);
  const chain = read.chain.map((box) => clean(box)!);
  return {
    root: clean(read.root)!,
    active: clean(read.active),
    // What the focus draws, from the element it is in up to the field: lines and outlines.
    lines: chain.map((box) => box.shadow).filter((shadow) => shadow !== "none"),
    outlines: chain.map((box) => box.outline).filter((outline) => outline !== "none"),
  };
}

function expectNoBox(name: (typeof FIELDS)[number], box: Box, where: string) {
  const at = `${name} / ${where}`;
  expect(box.border, `${at}: border`).toBe("0px 0px 0px 0px");
  expect(box.alpha, `${at}: fill`).toBe(0);
  expect(box.image, `${at}: gradient`).toBe("none");
  if (!PARTS.has(name)) expect(box.radius, `${at}: radius`).toBe("0px");
  const room = ROOM[name];
  if (!PARTS.has(name)) {
    if (room !== "start") expect(box.padStart, `${at}: start padding`).toBe(0);
    if (room !== "end") expect(box.padEnd, `${at}: end padding`).toBe(0);
  }
}

async function focusField(page: Page, name: string, mode: Mode) {
  const cell = page.locator(`[data-bare="${name}"][data-mode="${mode}"]`);
  // The editor loads after the page: its toolbar buttons are there first, and are not the field.
  if (name === "rich-text-editor") await cell.locator("[contenteditable=true]").first().waitFor();
  // A key first, so the browser is in keyboard modality and a script focus is `:focus-visible`.
  await page.keyboard.press("Shift");
  // The text control if there is one, then the trigger or the button that stands for it.
  for (const selector of [
    "[contenteditable=true]:visible",
    "textarea:visible:not([data-slot=select-form-input])",
    "input:visible",
    "[role=combobox]:visible",
    "button:visible",
  ]) {
    const target = cell.locator(selector).first();
    if ((await target.count()) > 0) {
      await target.focus();
      // Inline edit shows its text as a button; the field is the input that opens on Enter.
      if (name === "inline-edit") {
        await page.keyboard.press("Enter");
        await cell.locator("input:visible").first().waitFor();
      }
      break;
    }
  }
  await page.waitForTimeout(300);
}

test.describe("bare fields", () => {
  for (const name of FIELDS) {
    test(`${name}: no box at rest, on hover or on focus, and the caret alone marks the focus`, async ({
      page,
    }) => {
      await open(page, "/lab/bare-fields");
      const cell = page.locator(`[data-bare="${name}"][data-mode="plain"]`);
      await cell.scrollIntoViewIfNeeded();

      const rest = await read(page, name, "plain");
      expectNoBox(name, rest.root, "rest");
      expect(rest.root.shadow, `${name}: shadow at rest`).toBe("none");
      expect(rest.root.outline, `${name}: outline at rest`).toBe("none");

      await cell.locator(ROOT).first().hover();
      await page.waitForTimeout(300);
      const hover = await read(page, name, "plain");
      expectNoBox(name, hover.root, "hover");
      expect(hover.root.shadow, `${name}: shadow on hover`).toBe("none");
      await page.mouse.move(0, 0);

      await focusField(page, name, "plain");
      const focus = await read(page, name, "plain");
      expectNoBox(name, focus.root, "focus");
      expect(focus.lines, `${name}: no line on focus`).toEqual([]);
      if (!OWN_FOCUS.has(name)) {
        expect(focus.outlines, `${name}: no outline on focus`).toEqual([]);
        if (focus.active) expect(focus.active.alpha, `${name}: no fill on the control`).toBe(0);
      }
    });

    test(`${name}: focusLine draws one line under the text on focus and nothing else`, async ({
      page,
    }) => {
      await open(page, "/lab/bare-fields");
      await page.locator(`[data-bare="${name}"][data-mode="line"]`).scrollIntoViewIfNeeded();

      const rest = await read(page, name, "line");
      expectNoBox(name, rest.root, "rest");
      expect(rest.root.shadow, `${name}: no line at rest`).toBe("none");

      await focusField(page, name, "line");
      const focus = await read(page, name, "line");
      expectNoBox(name, focus.root, "focus");
      if (!OWN_FOCUS.has(name))
        expect(focus.outlines, `${name}: no outline with the line`).toEqual([]);
      // One inset shadow, 1px under the text and no more.
      expect(focus.lines, `${name}: one line`).toHaveLength(1);
      expect(focus.lines[0], `${name}: the line`).toMatch(/0px -1px 0px 0px inset$/);
      expect(focus.lines[0]!.match(/inset/g), `${name}: one inset layer`).toHaveLength(1);
    });

    test(`${name}: focusRing draws a rounded box and its halo, and no line`, async ({ page }) => {
      await open(page, "/lab/bare-fields");
      await page.locator(`[data-bare="${name}"][data-mode="ring"]`).scrollIntoViewIfNeeded();

      const rest = await read(page, name, "ring");
      expect(rest.root.alpha, `${name}: no fill at rest`).toBe(0);
      expect(rest.root.shadow, `${name}: no line at rest`).toBe("none");

      await focusField(page, name, "ring");
      const focus = await read(page, name, "ring");
      expect(focus.lines, `${name}: the ring is not a line`).toEqual([]);
      if (!OWN_FOCUS.has(name)) {
        expect(focus.outlines, `${name}: the halo`).toHaveLength(1);
        expect(focus.outlines[0], `${name}: the halo`).toMatch(/^solid /);
      }
    });
  }
});

// The docs example the report came from: the first Bare Input on /docs/components/input (caret only).
test("the bare Input on the docs page has no box while it is typed in", async ({ page }) => {
  await open(page, "/en/docs/components/input");
  // The Variants section has a tab for each look; the bare one holds the three examples.
  await page.getByRole("tab", { name: "Bare", exact: true }).first().click();
  await page.locator("#variant-bare").scrollIntoViewIfNeeded();
  const field = page.locator('input[placeholder="Bare"]:visible').first();
  await field.scrollIntoViewIfNeeded();
  const box = () =>
    field.evaluate((el) => {
      const c = getComputedStyle(el);
      return {
        border: c.borderTopWidth + c.borderBottomWidth,
        background: c.backgroundColor,
        shadow: c.boxShadow,
        outline: c.outlineStyle,
        radius: c.borderTopLeftRadius,
      };
    });
  const flat = {
    border: "0px0px",
    background: "rgba(0, 0, 0, 0)",
    shadow: "none",
    outline: "none",
    radius: "0px",
  };
  expect(await box()).toEqual(flat);
  await field.hover();
  expect(await box()).toEqual(flat);
  await field.click();
  await page.keyboard.type("Hello");
  // Typing after a click: the caret is all there is.
  expect(await box()).toEqual(flat);
});
