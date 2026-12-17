// SPDX-License-Identifier: Apache-2.0
//
// Decision D82: every text field shows a mark when it takes the keyboard focus, in every look (the
// flat fields have two, `soft` and `bare`; the rest still have three), and `focusRing` only adds the halo. A click shows the deeper fill of a flat field without the mark:
// Foundation clears `--ok-field-mark` while the pointer moves the focus. What these tests hold:
//
//   - the class maps of each look carry a mark whether `focusRing` is on or off;
//   - every field draws its look through that one source (the markup carries the mark);
//   - the mark color is at least 3:1 away from what it replaces, in every theme the generator makes.
//
// What the browser shows is asserted by `tests/e2e/looks.e2e.ts`.
import { readFileSync } from "node:fs";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { contrastRatio, type Oklch } from "../../app/_lib/color";
import { ACCENT_NAMES, BASE_NAMES } from "../../app/_lib/palettes";
import { generateTheme, type Tokens } from "../../app/_lib/theme-gen";
import { Button } from "../../registry/okui/components/button";
import { Calendar } from "../../registry/okui/components/calendar";
import { Card } from "../../registry/okui/components/card";
import { Checkbox } from "../../registry/okui/components/checkbox";
import { CodeInput } from "../../registry/okui/components/code-input";
import { DateInput, TimeInput } from "../../registry/okui/components/date-input";
import { DatePicker } from "../../registry/okui/components/date-picker";
import { ExpandingSearch } from "../../registry/okui/components/expanding-search";
import { Input, InputGroup, InputGroupInput } from "../../registry/okui/components/input";
import { PromptInput, PromptInputTextarea } from "../../registry/okui/components/prompt-input";
import { Menu, Menubar, MenuTrigger } from "../../registry/okui/components/menu";
import { MentionInput } from "../../registry/okui/components/mention-input";
import { PhoneInput } from "../../registry/okui/components/phone-input";
import { Radio, RadioItem } from "../../registry/okui/components/radio";
import { Segmented, SegmentedItem } from "../../registry/okui/components/segmented";
import { Select, SelectTrigger } from "../../registry/okui/components/select";
import { Switch } from "../../registry/okui/components/switch";
import { TagInput } from "../../registry/okui/components/tag-input";
import { Textarea } from "../../registry/okui/components/textarea";
import { Toggle } from "../../registry/okui/components/toggle";
import { FieldLookProvider } from "../../registry/okui/hooks/use-field-look";
import { FOCUS_LINE } from "../../registry/okui/lib/control";
import {
  CARD_FOCUS,
  CONTROL_FOCUS,
  CONTROL_FOCUS_EDGED,
  CONTROL_FOCUS_INSET,
  FIELD_FOCUS,
  FIELD_MARK_SLOT,
} from "../../registry/okui/lib/look-maps";
import { parseOklchString } from "../../app/_lib/color";

const LOOKS = ["outline", "soft", "bare"] as const;

// What each look draws, whatever the structure. `outline` strengthens the edge it has and draws
// nothing else; `soft` has no edge, so it draws a thin ring set off the surface and lifts the fill;
// `bare` draws nothing, the caret is its mark, and a 1px line under the text only with `focusLine`
// (`FOCUS_LINE`, below). Each reads the one `--ok-mark` color.
const DRAWS = {
  outline: ["border-(--ok-mark)!"],
  soft: [
    "outline-solid",
    "outline-1",
    "outline-offset-2",
    "outline-(--ok-mark)",
    "var(--foreground)_9%",
  ],
  bare: [],
} as const;

// What a look must never draw: a doubled edge, a dark edge on a look that has none, a 2px line.
const NEVER = {
  outline: ["inset-ring", "outline-offset-2"],
  soft: ["border-(--ok-mark)", "inset-ring", "shadow-[inset"],
  bare: ["inset-ring", "-2px", "outline-solid", "shadow-"],
} as const;

// The halo `focusRing` adds: an outline around the edge, a 2px ring that fills the gap under the
// soft mark, a box with its padding around the bare line.
const HALO = {
  outline: "[outline:var(--ok-ring-width)",
  soft: "ring-2",
  bare: "[outline:var(--ok-ring-width)",
} as const;

const MARK_COLOR = {
  outline: "[--ok-mark:color-mix(",
  soft: "[--ok-mark:var(--ok-field-mark,var(--ok-ring-color))]",
  bare: "[--ok-mark:var(--ok-field-mark,var(--ok-ring-color))]",
} as const;

// A control's mark is the same color; it needs no switch for the pointer, since a click does not
// give a button `:focus-visible`. The Code input's box follows where the typing goes, so it stays.
const CONTROL_COLOR = {
  outline: MARK_COLOR.outline,
  soft: "[--ok-mark:var(--ok-ring-color)]",
  bare: "[--ok-mark:var(--ok-ring-color)]",
} as const;

describe("the class maps carry a focus mark, with focusRing on or off", () => {
  for (const structure of ["self", "within", "part", "editor"] as const) {
    for (const look of LOOKS) {
      for (const ring of ["quiet", "ring"] as const) {
        test(`${structure} / ${look} / ${ring}`, () => {
          const classes = FIELD_FOCUS[structure][look][ring];
          expect(classes).toContain(MARK_COLOR[look]);
          for (const draws of DRAWS[look]) expect(classes).toContain(draws);
          const usual = classes.split(" ").filter((name) => !name.startsWith("contrast-more:"));
          for (const never of NEVER[look]) expect(usual.join(" ")).not.toContain(never);
        });
      }
      test(`${structure} / ${look}: quiet has no halo, ring adds it and keeps the mark`, () => {
        const { quiet, ring } = FIELD_FOCUS[structure][look];
        expect(quiet).not.toContain(HALO[look]);
        expect(quiet).not.toContain("outline-none");
        expect(ring).toContain(HALO[look]);
        // The mark is the same in both; only the halo differs.
        for (const draws of DRAWS[look]) {
          expect(quiet).toContain(draws);
          expect(ring).toContain(draws);
        }
      });
    }
  }

  test("a look with no edge keeps no edge on focus: the mark is not a border", () => {
    for (const structure of ["self", "within", "part", "editor"] as const) {
      expect(FIELD_FOCUS[structure].soft.quiet).not.toContain("border-");
      expect(FIELD_FOCUS[structure].soft.ring).not.toContain("border-");
    }
  });

  test("under more contrast every 1px mark is 2px, in a color close to the text", () => {
    const thin = [
      ...(["self", "within", "part", "editor"] as const).flatMap((structure) => [
        FIELD_FOCUS[structure].soft.quiet,
        // The line of a bare field, with the mark color it reads.
        `${FIELD_FOCUS[structure].bare.quiet} ${FOCUS_LINE[structure]}`,
      ]),
      ...[CONTROL_FOCUS, CONTROL_FOCUS_INSET, CARD_FOCUS, FIELD_MARK_SLOT].flatMap((map) => [
        map.soft,
        map.bare,
      ]),
    ];
    for (const classes of thin) {
      const more = classes.split(" ").filter((name) => name.startsWith("contrast-more:"));
      expect(
        more.some((name) => name.includes("var(--ok-mark-share,15%),var(--foreground))")),
      ).toBe(true);
      expect(more.some((name) => /(outline-2|border-b-2|_-2px_)/.test(name))).toBe(true);
    }
  });

  test("what turns the ring red keeps the whole red under more contrast", () => {
    const red = /([^ "'`]*):\[--ok-ring-color:var\(--destructive\)\]/g;
    const files = new Bun.Glob("registry/okui/{components,lib}/*.{ts,tsx}");
    for (const path of files.scanSync(".")) {
      const source = readFileSync(path, "utf8");
      for (const [, when] of source.matchAll(red)) {
        expect({ path, share: source.includes(`${when}:[--ok-mark-share:100%]`) }).toEqual({
          path,
          share: true,
        });
      }
    }
  });

  test("the mark of the Code input's box is the same color in each look", () => {
    for (const look of LOOKS) {
      expect(FIELD_MARK_SLOT[look]).toContain("--ok-mark");
      expect(FIELD_MARK_SLOT[look]).toContain(CONTROL_COLOR[look]);
    }
    expect(FIELD_MARK_SLOT.outline).toContain("border-(--ok-mark)");
    expect(FIELD_MARK_SLOT.soft).toContain("outline-offset-2");
    expect(FIELD_MARK_SLOT.bare).toContain("border-b");
  });
});

// The controls that are not text fields draw the mark of their look too: the same color, and a
// weight and offset per look. They always show it; there is no `focusRing` for them.
describe("the controls' marks speak the language of the fields", () => {
  test("each look has one weight, one offset and the same color family as its field mark", () => {
    expect(CONTROL_FOCUS.outline).toContain("focus-visible:outline-2");
    expect(CONTROL_FOCUS.soft).toContain("focus-visible:outline-1");
    expect(CONTROL_FOCUS.soft).toContain("focus-visible:outline-offset-2");
    expect(CONTROL_FOCUS.bare).toContain("focus-visible:outline-1");
    expect(CONTROL_FOCUS.bare).toContain("focus-visible:outline-offset-1");
    for (const look of LOOKS) {
      expect(CONTROL_FOCUS[look]).toContain(CONTROL_COLOR[look]);
      expect(CONTROL_FOCUS_EDGED[look]).toContain(CONTROL_COLOR[look]);
      expect(CONTROL_FOCUS_INSET[look]).toContain(CONTROL_COLOR[look]);
      expect(CONTROL_FOCUS_INSET[look]).toContain("-outline-offset-");
      expect(CONTROL_FOCUS[look]).not.toContain("--ok-ring-width");
    }
  });

  test("a control with its own edge strengthens it in `outline`, as a field does", () => {
    expect(CONTROL_FOCUS_EDGED.outline).toContain("focus-visible:border-(--ok-mark)!");
    expect(CONTROL_FOCUS_EDGED.outline).not.toContain("outline-offset");
    expect(CONTROL_FOCUS_EDGED.soft).toBe(CONTROL_FOCUS.soft);
    expect(CONTROL_FOCUS_EDGED.bare).toBe(CONTROL_FOCUS.bare);
  });
});

const items = [{ value: "a", label: "A" }];

// Every text field, drawn the way `tests/unit/field-look.test.tsx` draws them, with the class a
// focused one wears. A field that is not here has no mark of its own to hold to this.
const FIELDS: Record<string, (props: Record<string, unknown>) => React.ReactElement> = {
  Input: (p) => <Input aria-label="x" {...p} />,
  "Input type=date": (p) => <Input type="date" aria-label="x" {...p} />,
  "Input type=time": (p) => <Input type="time" aria-label="x" {...p} />,
  "Input type=email": (p) => <Input type="email" aria-label="x" {...p} />,
  Textarea: (p) => <Textarea aria-label="x" {...p} />,
  PromptInput: (p) => (
    <PromptInput {...p}>
      <PromptInputTextarea />
    </PromptInput>
  ),
  InputGroup: (p) => (
    <InputGroup {...p}>
      <InputGroupInput aria-label="x" />
    </InputGroup>
  ),
  PhoneInput: (p) => <PhoneInput aria-label="x" {...p} />,
  MentionInput: (p) => (
    <MentionInput aria-label="x" triggers={[{ char: "@", type: "person", items: [] }]} {...p} />
  ),
  Select: (p) => (
    <Select items={items} {...p}>
      <SelectTrigger aria-label="x" />
    </Select>
  ),
  TagInput: (p) => <TagInput aria-label="x" defaultValue={["a"]} {...p} />,
  DateInput: (p) => <DateInput aria-label="x" {...p} />,
  TimeInput: (p) => <TimeInput aria-label="x" {...p} />,
  DatePicker: (p) => <DatePicker aria-label="x" {...p} />,
  CodeInput: (p) => <CodeInput aria-label="x" {...p} />,
  ExpandingSearch: (p) => <ExpandingSearch label="x" {...p} />,
};

const html = (element: React.ReactElement) => renderToStaticMarkup(element);

// The fields that moved to the flat style have the two variants `soft` and `bare`; the others still
// have the three looks.
const FLAT = new Set([
  "Input",
  "Input type=date",
  "Input type=time",
  "Input type=email",
  "Textarea",
  "InputGroup",
  "PromptInput",
  "PhoneInput",
  "DateInput",
  "TimeInput",
  "CodeInput",
  "Select",
  "TagInput",
  "MentionInput",
  "DatePicker",
]);
const FLAT_LOOKS = ["soft", "bare"] as const;

describe("every text field wears the mark in each look, with focusRing off and on", () => {
  for (const [name, render] of Object.entries(FIELDS)) {
    for (const look of FLAT.has(name) ? FLAT_LOOKS : LOOKS) {
      for (const focusRing of [false, true]) {
        test(`${name} / ${look} / focusRing ${focusRing}`, () => {
          // A bare code draws the glider only when asked: with `focusLine` or `focusRing`.
          const bareQuiet = name === "CodeInput" && look === "bare" && !focusRing;
          const markup = html(render({ variant: look, focusRing }));
          if (bareQuiet) {
            expect(markup).not.toContain("--ok-mark");
            expect(html(render({ variant: look, focusLine: true }))).toContain(
              "after:bg-(--ok-mark)",
            );
            return;
          }
          expect(markup).toContain("--ok-mark");
          // The class that draws it, as the look draws it (the Code input draws one gliding box).
          const draws =
            name === "CodeInput"
              ? look === "soft"
                ? ["outline-solid", "outline-1", "outline-offset-2", "outline-(--ok-mark)"]
                : ["ring-ring/25"]
              : DRAWS[look];
          for (const cls of draws) expect(markup).toContain(cls);
          // A bare field has no line of its own; it takes `focusLine` to draw one.
          if (look === "bare" && name !== "CodeInput") {
            expect(markup).not.toContain("shadow-[inset_0_-1px_0_0_var(--ok-mark)]");
            expect(html(render({ variant: look, focusRing, focusLine: true }))).toContain(
              "shadow-[inset_0_-1px_0_0_var(--ok-mark)]",
            );
          }
        });
      }
    }
  }
});

// ---- The controls -----------------------------------------------------------------------------

describe("every control that takes the keyboard focus wears the mark of its look", () => {
  test("Switch, Checkbox and Radio draw one edged mark, whatever the page look is", () => {
    for (const look of LOOKS) {
      const markup = html(
        <FieldLookProvider variant={look}>
          <Switch aria-label="s" />
          <Checkbox aria-label="c" />
          <Radio aria-label="r">
            <RadioItem value="a" aria-label="a" />
          </Radio>
        </FieldLookProvider>,
      );
      expect(markup.split(CONTROL_FOCUS_EDGED.soft).length - 1).toBe(3);
      expect(markup).not.toContain("ok-focus-ring");
    }
  });
  test("Segmented draws one mark inside the track, whatever the page look is", () => {
    for (const look of LOOKS) {
      const markup = html(
        <FieldLookProvider variant={look}>
          <Segmented aria-label="x" defaultValue="a">
            <SegmentedItem value="a">A</SegmentedItem>
          </Segmented>
        </FieldLookProvider>,
      );
      expect(markup).toContain(CONTROL_FOCUS_INSET.soft);
      expect(markup).not.toContain("ok-focus-ring");
    }
  });
  test("Toggle draws one mark, whatever the page look is", () => {
    for (const look of LOOKS) {
      const markup = html(
        <FieldLookProvider variant={look}>
          <Toggle aria-label="x" />
          <Toggle aria-label="y" variant="soft" />
        </FieldLookProvider>,
      );
      expect(markup.split(CONTROL_FOCUS.soft).length - 1).toBe(2);
      expect(markup).not.toContain("ok-focus-ring");
    }
  });
  test("Button draws one mark, whatever the page look is", () => {
    for (const look of LOOKS) {
      const markup = html(
        <FieldLookProvider variant={look}>
          <Button>x</Button>
          <Button variant="secondary">x</Button>
        </FieldLookProvider>,
      );
      expect(markup.split(CONTROL_FOCUS.soft).length - 1).toBe(2);
      expect(markup).not.toContain("ok-focus-ring");
    }
  });
  test("Calendar and an interactive Card draw one mark, whatever the page look is", () => {
    for (const look of LOOKS) {
      const calendar = html(
        <FieldLookProvider variant={look}>
          <Calendar aria-label="x" />
        </FieldLookProvider>,
      );
      expect(calendar).toContain(CONTROL_FOCUS_INSET.soft);
      const card = html(
        <FieldLookProvider variant={look}>
          <Card interactive>x</Card>
        </FieldLookProvider>,
      );
      expect(card).toContain(CARD_FOCUS.soft);
      expect(card).not.toContain("--ok-ring-width");
    }
  });
  test("Menubar trigger draws the one inset mark, whatever the page look is", () => {
    for (const look of LOOKS) {
      const markup = html(
        <FieldLookProvider variant={look}>
          <Menubar aria-label="x">
            <Menu>
              <MenuTrigger>File</MenuTrigger>
            </Menu>
          </Menubar>
        </FieldLookProvider>,
      );
      expect(markup).toContain(CONTROL_FOCUS_INSET.soft);
    }
  });
});

// ---- The color --------------------------------------------------------------------------------

// `color-mix(in oklab, ring 15%, foreground)`, as the browser mixes it.
function mark(ring: Oklch, foreground: Oklch): Oklch {
  const lab = (color: Oklch) => ({
    l: color.l,
    a: color.c * Math.cos((color.h * Math.PI) / 180),
    b: color.c * Math.sin((color.h * Math.PI) / 180),
  });
  const r = lab(ring);
  const f = lab(foreground);
  const mix = (x: number, y: number) => x * 0.15 + y * 0.85;
  const a = mix(r.a, f.a);
  const b = mix(r.b, f.b);
  return {
    l: mix(r.l, f.l),
    c: Math.hypot(a, b),
    h: ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360,
  };
}

const read = (tokens: Tokens, name: string) => parseOklchString(tokens[name]!)!;

// Each look's mark at 3:1 against what it sits on (WCAG 1.4.11):
//   outline  the strong mark, against the edge it strengthens and the page;
//   soft     the ring color, against the page, a card and a popup, which is what a ring set off
//            the surface sits on, and against the fills a soft control can sit in (muted, secondary);
//   bare     the ring color, against the same surfaces: a line under the text or an offset line.
function marks(tokens: Tokens) {
  const strong = mark(read(tokens, "ring"), read(tokens, "foreground"));
  const ring = read(tokens, "ring");
  const out: Record<string, number> = {
    "outline mark against the edge it strengthens": contrastRatio(
      strong,
      read(tokens, "border-strong"),
    ),
    "outline mark against the page": contrastRatio(strong, read(tokens, "background")),
  };
  for (const surface of ["background", "card", "popover", "muted", "secondary"]) {
    out[`ring color against --${surface}`] = contrastRatio(ring, read(tokens, surface));
  }
  return out;
}

describe("the mark is at least 3:1 away from what it replaces or sits on, in every theme", () => {
  const themes: [string, Tokens, Tokens][] = [];
  for (const name of BASE_NAMES) {
    const { light, dark } = generateTheme({
      base: { kind: "palette", name },
      accent: { kind: "base" },
    });
    themes.push([`base ${name}`, light, dark]);
  }
  for (const name of ACCENT_NAMES) {
    const { light, dark } = generateTheme({
      base: { kind: "palette", name: "neutral" },
      accent: { kind: "palette", name },
    });
    themes.push([`accent ${name}`, light, dark]);
  }
  for (const [name, light, dark] of themes) {
    for (const [mode, tokens] of [
      ["light", light],
      ["dark", dark],
    ] as const) {
      test(`${name}, ${mode}`, () => {
        for (const [what, ratio] of Object.entries(marks(tokens))) {
          expect(ratio, what).toBeGreaterThanOrEqual(3);
        }
      });
    }
  }
});
