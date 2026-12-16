// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Button } from "../../registry/okui/components/button";
import { Input, InputGroup, InputGroupInput } from "../../registry/okui/components/input";
import { Segmented, SegmentedItem } from "../../registry/okui/components/segmented";
import { Textarea } from "../../registry/okui/components/textarea";
import { Toggle } from "../../registry/okui/components/toggle";
import { controlSize, type ControlSize } from "../../registry/okui/lib/control";

// The button family and Segmented are the users of the control size bundle (`controlSize`, rule 2 of
// docs/design-system.md): every size takes its height, padding, gap, icon and text from
// `--ok-control-<size>-*`, so a Button and a Toggle (and an Input, when it moves) at the same size
// match to the pixel.
//
// PROVES: the class list a Button and a Toggle render at each size holds that size's whole bundle,
// from every variant, and holds no height, side padding or text size of its own. A Segmented is the
// same at the six sizes: the control takes its height and radius from the ladder, and every item the
// padding, gap, icon and text of the same size. CANNOT PROVE: that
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

describe("Segmented", () => {
  type SegmentedSize = NonNullable<Parameters<typeof Segmented>[0]["size"]>;
  const SEGMENTED_SIZES: [prop: SegmentedSize, size: ControlSize][] = [
    ["xs", "xs"],
    ["sm", "sm"],
    ["default", "md"],
    ["lg", "lg"],
    ["xl", "xl"],
    ["2xl", "2xl"],
  ];
  const segmented = (size: SegmentedSize, props: Partial<Parameters<typeof Segmented>[0]> = {}) =>
    renderToStaticMarkup(
      <Segmented aria-label="View" defaultValue="list" size={size} {...props}>
        <SegmentedItem value="list">List</SegmentedItem>
        <SegmentedItem value="grid">Grid</SegmentedItem>
      </Segmented>,
    );
  /** The classes of every element of some markup that has a `data-slot`, one list each. */
  const slotted = (html: string, slot: string) =>
    (html.match(/<[a-z]+ [^>]*>/g) ?? [])
      .filter((tag) => tag.includes(`data-slot="${slot}"`))
      .map((tag) => classesOf(tag));

  test("the control is as high as its size's control token, with its radius", () => {
    for (const [prop, size] of SEGMENTED_SIZES) {
      const radius = size === "md" ? "" : `-${size}`;
      const [root] = slotted(segmented(prop), "segmented-control");
      expect(root, prop).toContain(`[--ok-segmented-h:var(--ok-control-${size})]`);
      expect(root, prop).toContain(`[--ok-segmented-radius:var(--ok-radius-control${radius})]`);
    }
  });

  test("every item holds the whole bundle of its size, but the height", () => {
    for (const [prop, size] of SEGMENTED_SIZES) {
      const { px, gap, icon, text } = controlSize(size);
      const items = slotted(segmented(prop), "segmented-control-item");
      expect(items, prop).toHaveLength(2);
      for (const classes of items) {
        for (const name of [px, gap, icon, ...text.split(" ")]) {
          expect(classes, `${prop}: ${name}`).toContain(name);
        }
        // The item is as high as what the control's padding leaves, from the control token.
        expect(classes, prop).toContain("h-(--ok-segmented-item)");
      }
    }
  });

  test("an item of one size holds nothing of another size's bundle", () => {
    const sizes = SEGMENTED_SIZES.map(([, size]) => size);
    for (const [prop, size] of SEGMENTED_SIZES) {
      const [item] = slotted(segmented(prop), "segmented-control-item");
      for (const other of sizes.filter((one) => one !== size)) {
        const { px, gap, icon } = controlSize(other);
        for (const name of [px, gap, icon]) expect(item, `${prop}: ${name}`).not.toContain(name);
      }
    }
  });

  test("both variants and both orientations hold the same bundle", () => {
    for (const [prop, size] of SEGMENTED_SIZES) {
      const { px, gap, icon } = controlSize(size);
      for (const props of [{ variant: "solid" }, { orientation: "vertical" }] as const) {
        const [item] = slotted(segmented(prop, props), "segmented-control-item");
        for (const name of [px, gap, icon]) expect(item, `${prop}: ${name}`).toContain(name);
      }
    }
  });

  test("an item beside the control writes no height, side padding or font size of its own", () => {
    for (const [prop] of SEGMENTED_SIZES) {
      const html = segmented(prop);
      for (const classes of [
        ...slotted(html, "segmented-control"),
        ...slotted(html, "segmented-control-item"),
      ]) {
        // A system color under forced colors is `text-[HighlightText]`, not a size.
        expect(
          classes.filter((name) => OWN.test(name) && !name.includes("forced-colors:")),
          prop,
        ).toEqual([]);
      }
    }
  });
});

describe("Input", () => {
  type InputSize = NonNullable<Parameters<typeof Input>[0]["size"]>;
  const INPUT_SIZES: [prop: InputSize, size: ControlSize][] = [
    ["xs", "xs"],
    ["sm", "sm"],
    ["default", "md"],
    ["lg", "lg"],
    ["xl", "xl"],
    ["2xl", "2xl"],
  ];

  test("a soft field holds the whole bundle of its control size, so it lines up with a Button", () => {
    for (const [prop, size] of INPUT_SIZES) {
      const { height, px, text } = controlSize(size);
      const classes = classesOf(renderToStaticMarkup(<Input size={prop} aria-label="Name" />));
      for (const name of [height, px, ...text.split(" ")]) {
        expect(classes, `${prop}: ${name}`).toContain(name);
      }
    }
  });

  test("a bare field has the bundle's height and text but no side padding", () => {
    for (const [prop, size] of INPUT_SIZES) {
      const { height, text } = controlSize(size);
      const classes = classesOf(
        renderToStaticMarkup(<Input size={prop} variant="bare" aria-label="Name" />),
      );
      for (const name of [height, ...text.split(" ")]) {
        expect(classes, `${prop}: ${name}`).toContain(name);
      }
      expect(
        classes.filter((name) => /^px-/.test(name)),
        prop,
      ).toEqual([]);
    }
  });

  test("the handles a field reads point at the same size's padding, gap and icon", () => {
    for (const [prop, size] of INPUT_SIZES) {
      const html = renderToStaticMarkup(<Input size={prop} prefix="@" aria-label="Name" />);
      for (const name of ["px", "gap", "icon"]) {
        expect(html, `${prop}: ${name}`).toContain(
          `[--ok-input-${name}:var(--ok-control-${size}-${name})]`,
        );
      }
    }
  });

  test("no size writes a height, a side padding or a font size of its own", () => {
    for (const [prop] of INPUT_SIZES) {
      for (const variant of ["soft", "bare"] as const) {
        const classes = classesOf(
          renderToStaticMarkup(<Input size={prop} variant={variant} aria-label="Name" />),
        );
        expect(
          classes.filter((name) => OWN.test(name)),
          `${variant} ${prop}`,
        ).toEqual([]);
      }
    }
  });

  test("an input group at a size has the bundle's height and text, and its input fills it", () => {
    for (const [prop, size] of INPUT_SIZES) {
      const { height, text } = controlSize(size);
      const html = renderToStaticMarkup(
        <InputGroup size={prop}>
          <InputGroupInput aria-label="Name" />
        </InputGroup>,
      );
      const classes = classesOf(html);
      for (const name of [height, ...text.split(" ")]) {
        expect(classes, `${prop}: ${name}`).toContain(name);
      }
      expect(html, prop).toContain(`[--ok-input-px:var(--ok-control-${size}-px)]`);
    }
  });
});

describe("Textarea", () => {
  test("a soft field takes the padding and text of its control size", () => {
    const SIZES = [
      ["xs", "xs"],
      ["sm", "sm"],
      ["default", "md"],
      ["lg", "lg"],
      ["xl", "xl"],
      ["2xl", "2xl"],
    ] as const;
    for (const [prop, size] of SIZES) {
      const { px, text } = controlSize(size);
      const classes = classesOf(renderToStaticMarkup(<Textarea size={prop} aria-label="Note" />));
      for (const name of [px, ...text.split(" ")]) {
        expect(classes, `${prop}: ${name}`).toContain(name);
      }
    }
  });
});
