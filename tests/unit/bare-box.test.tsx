// SPDX-License-Identifier: Apache-2.0
//
// A `bare` field is the text alone: no edge, no fill, no radius, no side padding and no shadow, at rest
// and on focus. While it has the focus it shows the caret and nothing else. `focusLine` adds one
// thing, a line under the text, and `focusRing` a rounded box with its halo. What these tests hold is
// the classes; `tests/e2e/bare-fields.e2e.ts` reads what the browser computes from them.
import { readFileSync } from "node:fs";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Input, InputGroup, InputGroupInput } from "../../registry/okui/components/input";
import { Textarea } from "../../registry/okui/components/textarea";
import {
  BARE_CONTROL,
  FIELD_BOX,
  fieldFocus,
  FOCUS_LINE,
  GROUP_BOX,
} from "../../registry/okui/lib/control";
import { FIELD_FOCUS } from "../../registry/okui/lib/look-maps";

const STRUCTURES = ["self", "within", "part", "editor"] as const;

/** The class without its variants: a class under `focus-visible:` and a `has-[...]` is just its last part. */
function base(name: string) {
  let depth = 0;
  let cut = -1;
  for (let i = 0; i < name.length; i++) {
    const char = name[i];
    if (char === "[" || char === "(") depth++;
    else if (char === "]" || char === ")") depth--;
    else if (char === ":" && depth === 0) cut = i;
  }
  return name.slice(cut + 1);
}

/** The variants a class sits under, as written. */
function variants(name: string) {
  const own = base(name);
  return name.slice(0, name.length - own.length);
}

// What puts a box on a field, and the values of the same classes that put none.
const BOX = /^(border($|-)|bg-|rounded|p[xse]-|shadow)/;
const NONE = new Set([
  "border-0",
  "border-transparent",
  "border-none",
  "bg-transparent",
  "bg-none",
  "rounded-none",
  "px-0",
  "ps-0",
  "pe-0",
  "shadow-none",
]);

/** The classes of a bare field that draw a box. High contrast mode has its own border, below. */
function boxClasses(classes: string) {
  return (
    classes
      .split(/\s+/)
      .filter(Boolean)
      .filter((name) => !variants(name).includes("forced-colors:"))
      // Room beside an addon (an icon, a button) only while the group has one: it holds the addon, it is no box.
      .filter((name) => !variants(name).includes("[data-align="))
      .filter((name) => BOX.test(base(name)) && !NONE.has(base(name)))
  );
}

const classOf = (markup: string, slot: string) => {
  const tag = new RegExp(`<[a-z]+[^>]*data-slot="${slot}"[^>]*>`).exec(markup);
  const value = tag && /class="([^"]*)"/.exec(tag[0]);
  if (!value) throw new Error(`no ${slot} in ${markup.slice(0, 200)}`);
  return value[1]!.replaceAll("&gt;", ">").replaceAll("&amp;", "&");
};

describe("what a bare field is made of", () => {
  test("the box of an Input, a Textarea and a group has no edge, fill, radius, padding or shadow", () => {
    expect(boxClasses(FIELD_BOX.bare)).toEqual([]);
    expect(boxClasses(GROUP_BOX.bare)).toEqual([]);
    expect(FIELD_BOX.bare).toContain("bg-transparent");
    expect(GROUP_BOX.bare).toContain("bg-transparent");
  });

  test("the rendered Input, Textarea and group hold no box class, at rest or on focus", () => {
    const input = classOf(renderToStaticMarkup(<Input aria-label="x" variant="bare" />), "input");
    const area = classOf(
      renderToStaticMarkup(<Textarea aria-label="x" variant="bare" />),
      "textarea",
    );
    const group = classOf(
      renderToStaticMarkup(
        <InputGroup variant="bare">
          <InputGroupInput aria-label="x" />
        </InputGroup>,
      ),
      "input-group",
    );
    expect(boxClasses(input)).toEqual([]);
    expect(boxClasses(area)).toEqual([]);
    expect(boxClasses(group)).toEqual([]);
  });

  test("the browser's own focus outline is switched off, not just made clear", () => {
    // `outline-transparent` sets the color only. The user agent sheet turns on `outline-style: auto`
    // for `:focus-visible`, and Chromium draws that as a rounded ring whatever the color.
    for (const box of [FIELD_BOX.bare, GROUP_BOX.bare]) {
      expect(box.split(/\s+/)).toContain("outline-none");
      expect(box).not.toContain("outline-transparent");
    }
  });

  test("high contrast mode gives a bare field a border back, and nothing else does", () => {
    for (const box of [FIELD_BOX.bare, GROUP_BOX.bare]) {
      expect(box.split(/\s+/)).toContain("forced-colors:border");
    }
  });

  test("a filled value is not painted by the browser's autofill", () => {
    for (const box of [FIELD_BOX.bare, GROUP_BOX.bare]) {
      expect(box).toContain("ok-bare-autofill");
    }
  });

  test("the control inside a group, and the group's input, take no padding of their own", () => {
    expect(boxClasses(BARE_CONTROL)).toEqual([]);
    const group = renderToStaticMarkup(
      <InputGroup variant="bare">
        <InputGroupInput aria-label="x" />
      </InputGroup>,
    );
    // An addon's gap is the more specific rule, so only the edge with nothing against it is zeroed.
    expect(group).toContain("group-data-[variant=bare]/input-group:px-0");
  });
});

describe("the focus of a bare field", () => {
  for (const structure of STRUCTURES) {
    test(`${structure}: with nothing asked for it draws no line, edge, fill or box`, () => {
      const quiet = FIELD_FOCUS[structure].bare.quiet;
      expect(boxClasses(quiet)).toEqual([]);
      expect(quiet).not.toContain("outline-solid");
      expect(quiet).not.toContain("inset");
      expect(fieldFocus(structure, "bare")).toBe(quiet);
      expect(fieldFocus(structure, "bare", { focusRing: false, focusLine: false })).toBe(quiet);
    });

    test(`${structure}: focusLine adds the bottom line and nothing else`, () => {
      const plain = fieldFocus(structure, "bare");
      const line = fieldFocus(structure, "bare", { focusLine: true });
      expect(line.startsWith(plain)).toBe(true);
      const added = line.slice(plain.length).trim().split(/\s+/);
      expect(added).toEqual(FOCUS_LINE[structure].split(/\s+/));
      // One 1px inset line, 2px under more contrast, in the mark color: no edge, fill or box.
      expect(added).toHaveLength(2);
      expect(added[0]).toContain("shadow-[inset_0_-1px_0_0_var(--ok-mark)]");
      expect(added[1]).toStartWith("contrast-more:");
      expect(added[1]).toContain("shadow-[inset_0_-2px_0_0_var(--ok-mark)]");
      for (const name of added) {
        expect(base(name)).toMatch(/^shadow-\[inset_0_-[12]px_0_0_var\(--ok-mark\)\]$/);
      }
    });

    test(`${structure}: focusRing is the box and its halo, and focusLine goes with it`, () => {
      const ring = fieldFocus(structure, "bare", { focusRing: true });
      expect(ring).toBe(FIELD_FOCUS[structure].bare.ring);
      expect(ring).toContain("rounded-(--ok-radius-control) px-2.5");
      expect(ring).not.toContain("shadow-[inset");
      const both = fieldFocus(structure, "bare", { focusRing: true, focusLine: true });
      expect(both).toBe(`${ring} ${FOCUS_LINE[structure]}`);
    });

    test(`${structure}: focusLine means nothing on soft, which always draws its mark`, () => {
      for (const focusRing of [false, true]) {
        expect(fieldFocus(structure, "soft", { focusRing, focusLine: true })).toBe(
          fieldFocus(structure, "soft", { focusRing }),
        );
      }
    });
  }

  test("a rendered Input and group add exactly the line for focusLine", () => {
    const line = FOCUS_LINE.self.split(" ");
    const plain = classOf(renderToStaticMarkup(<Input aria-label="x" variant="bare" />), "input");
    const lined = classOf(
      renderToStaticMarkup(<Input aria-label="x" variant="bare" focusLine />),
      "input",
    );
    const had = new Set(plain.split(" "));
    expect(lined.split(" ").filter((name) => !had.has(name))).toEqual(line);
    expect(plain.split(" ").filter((name) => !lined.split(" ").includes(name))).toEqual([]);

    const group = (focusLine: boolean) =>
      classOf(
        renderToStaticMarkup(
          <InputGroup variant="bare" focusLine={focusLine}>
            <InputGroupInput aria-label="x" />
          </InputGroup>,
        ),
        "input-group",
      );
    const base_ = new Set(group(false).split(" "));
    expect(
      group(true)
        .split(" ")
        .filter((name) => !base_.has(name)),
    ).toEqual(FOCUS_LINE.within.split(" "));
  });

  test("a Textarea adds the same line", () => {
    const plain = classOf(
      renderToStaticMarkup(<Textarea aria-label="x" variant="bare" />),
      "textarea",
    );
    const lined = classOf(
      renderToStaticMarkup(<Textarea aria-label="x" variant="bare" focusLine />),
      "textarea",
    );
    const had = new Set(plain.split(" "));
    expect(lined.split(" ").filter((name) => !had.has(name))).toEqual(FOCUS_LINE.self.split(" "));
  });

  test("a soft field is drawn the same with and without focusLine", () => {
    expect(renderToStaticMarkup(<Input aria-label="x" focusLine />)).toBe(
      renderToStaticMarkup(<Input aria-label="x" />),
    );
  });

  test("every field reads its focus through fieldFocus, so each takes focusLine", () => {
    const files = new Bun.Glob("registry/okui/components/*.tsx");
    for (const path of files.scanSync(".")) {
      const source = readFileSync(path, "utf8");
      expect({ path, direct: /FIELD_FOCUS\.(self|within|part|editor)\[/.test(source) }).toEqual({
        path,
        direct: false,
      });
      if (/fieldFocus\(/.test(source)) {
        expect({ path, prop: /focusLine\??[:=]/.test(source) }).toEqual({ path, prop: true });
      }
    }
  });
});
