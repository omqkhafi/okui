// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Button } from "../../registry/okui/components/button";
import { Toggle } from "../../registry/okui/components/toggle";
import { controlSize, type ControlSize } from "../../registry/okui/lib/control";

// The button family is the first user of the control size bundle (`controlSize`, rule 2 of
// docs/design-system.md): every size takes its height, padding, gap, icon and text from
// `--ok-control-<size>-*`, so a Button and a Toggle (and an Input, when it moves) at the same size
// match to the pixel.
//
// PROVES: the class list a Button and a Toggle render at each size holds that size's whole bundle,
// from every variant, and holds no height, side padding or text size of its own. CANNOT PROVE: that
// the classes are generated, or what they measure; tests/e2e/geometry.e2e.ts reads that in a browser.

/** The classes of the first element of some markup, as written (the markup escapes a few characters). */
function classesOf(html: string): string[] {
  const attribute = /class="([^"]*)"/.exec(html);
  expect(attribute).not.toBeNull();
  const text = attribute![1]!
    .replaceAll("&#x27;", "'")
    .replaceAll("&gt;", ">")
    .replaceAll("&lt;", "<")
    .replaceAll("&quot;", '"')
    .replaceAll("&amp;", "&");
  return text.split(/\s+/);
}

// Raw sizes of a control: a height step, a side padding step, a font size in brackets.
const OWN = /^(?:[a-z-]+:)*(?:h-\d|min-h-\d|px-\d|text-\[)/;

type ButtonSize = NonNullable<Parameters<typeof Button>[0]["size"]>;

const BUTTON_SIZES: [prop: ButtonSize, size: ControlSize][] = [
  ["xs", "xs"],
  ["sm", "sm"],
  ["default", "md"],
  ["lg", "lg"],
  ["xl", "xl"],
  ["2xl", "2xl"],
];
const ICON_SIZES: [prop: ButtonSize, size: ControlSize][] = [
  ["icon-xs", "xs"],
  ["icon-sm", "sm"],
  ["icon", "md"],
  ["icon-lg", "lg"],
  ["icon-xl", "xl"],
  ["icon-2xl", "2xl"],
];
const VARIANTS = ["default", "destructive", "secondary", "ghost", "link"] as const;

describe("Button", () => {
  test("a size with text holds the whole bundle of its control size", () => {
    for (const [prop, size] of BUTTON_SIZES) {
      const { height, px, gap, icon, text } = controlSize(size);
      const classes = classesOf(renderToStaticMarkup(<Button size={prop}>Save</Button>));
      for (const name of [height, px, gap, icon, ...text.split(" ")]) {
        expect(classes, `${prop}: ${name}`).toContain(name);
      }
    }
  });

  test("an icon size has the bundle's height, is as wide, and takes its icon, gap and text", () => {
    for (const [prop, size] of ICON_SIZES) {
      const { height, gap, icon, text } = controlSize(size);
      const classes = classesOf(renderToStaticMarkup(<Button size={prop} aria-label="Save" />));
      for (const name of [height, `w-(--ok-control-${size})`, gap, icon, ...text.split(" ")]) {
        expect(classes, `${prop}: ${name}`).toContain(name);
      }
      // Square: no side padding of its own.
      expect(
        classes.filter((name) => /^px-/.test(name)),
        prop,
      ).toEqual([]);
    }
  });

  test("every variant at a size holds the same bundle", () => {
    for (const [prop, size] of [...BUTTON_SIZES, ...ICON_SIZES]) {
      const { height, gap, icon } = controlSize(size);
      for (const variant of VARIANTS) {
        const classes = classesOf(
          renderToStaticMarkup(<Button size={prop} variant={variant} aria-label="Save" />),
        );
        for (const name of [height, gap, icon])
          expect(classes, `${variant} ${prop}`).toContain(name);
      }
    }
  });

  test("the handles the family reads point at the same size's gap and icon", () => {
    for (const [prop, size] of [...BUTTON_SIZES, ...ICON_SIZES]) {
      const classes = classesOf(renderToStaticMarkup(<Button size={prop} aria-label="Save" />));
      expect(classes, prop).toContain(`[--ok-button-gap:var(--ok-control-${size}-gap)]`);
      expect(classes, prop).toContain(`[--ok-button-icon:var(--ok-control-${size}-icon)]`);
    }
  });

  test("a side that holds an icon takes a share of the size's padding, not a step", () => {
    for (const [prop, size] of BUTTON_SIZES) {
      const classes = classesOf(renderToStaticMarkup(<Button size={prop}>Save</Button>));
      for (const side of ["pe", "ps"]) {
        const trim = classes.find(
          (name) => name.startsWith(`has-data-[icon=inline-`) && name.includes(`:${side}-`),
        );
        expect(trim, `${prop} ${side}`).toMatch(
          new RegExp(`:${side}-\\[calc\\(var\\(--ok-control-${size}-px\\)\\*[\\d./]+\\)\\]$`),
        );
      }
    }
  });

  test("no size writes a height, a side padding or a font size of its own", () => {
    for (const [prop] of [...BUTTON_SIZES, ...ICON_SIZES]) {
      const classes = classesOf(renderToStaticMarkup(<Button size={prop} aria-label="Save" />));
      expect(
        classes.filter((name) => OWN.test(name)),
        prop,
      ).toEqual([]);
    }
  });
});

describe("Toggle", () => {
  const TOGGLE_SIZES = [
    ["sm", "sm"],
    ["default", "md"],
    ["lg", "lg"],
  ] as const;

  test("a size holds the whole bundle of its control size", () => {
    for (const [prop, size] of TOGGLE_SIZES) {
      const { height, px, gap, icon, text } = controlSize(size);
      const classes = classesOf(renderToStaticMarkup(<Toggle size={prop}>Bold</Toggle>));
      for (const name of [height, px, gap, icon, ...text.split(" ")]) {
        expect(classes, `${prop}: ${name}`).toContain(name);
      }
    }
  });

  test("it is never narrower than its height, and an icon alone takes no side padding", () => {
    for (const [prop, size] of TOGGLE_SIZES) {
      const classes = classesOf(renderToStaticMarkup(<Toggle size={prop} aria-label="Bold" />));
      expect(classes, prop).toContain(`min-w-(--ok-control-${size})`);
      expect(classes, prop).toContain("has-[>svg:only-child]:px-0");
    }
  });

  test("no size writes a height, a side padding or a font size of its own", () => {
    for (const [prop] of TOGGLE_SIZES) {
      const classes = classesOf(renderToStaticMarkup(<Toggle size={prop}>Bold</Toggle>));
      expect(
        classes.filter((name) => OWN.test(name)),
        prop,
      ).toEqual([]);
    }
  });
});
