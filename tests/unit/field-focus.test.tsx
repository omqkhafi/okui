// SPDX-License-Identifier: Apache-2.0
//
// Decision D82: every text field shows a mark when it takes the keyboard focus, in all three looks,
// and `focusRing` only adds the halo. What these tests hold:
//
//   - the class maps of each look carry a mark whether `focusRing` is on or off;
//   - every field draws its look through that one source (the markup carries the mark);
//   - the mark color is at least 3:1 away from what it replaces, in every theme the generator makes.
//
// What the browser shows is asserted by `tests/e2e/looks.e2e.ts`.
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { contrastRatio, type Oklch } from "../../app/_lib/color";
import { ACCENT_NAMES, BASE_NAMES } from "../../app/_lib/palettes";
import { generateTheme, type Tokens } from "../../app/_lib/theme-gen";
import { CodeInput } from "../../registry/okui/components/code-input";
import { DateInput, TimeInput } from "../../registry/okui/components/date-input";
import { DatePicker } from "../../registry/okui/components/date-picker";
import { ExpandingSearch } from "../../registry/okui/components/expanding-search";
import { Input, InputGroup, InputGroupInput } from "../../registry/okui/components/input";
import { MentionInput } from "../../registry/okui/components/mention-input";
import { PhoneInput } from "../../registry/okui/components/phone-input";
import { Select, SelectTrigger } from "../../registry/okui/components/select";
import { TagInput } from "../../registry/okui/components/tag-input";
import { Textarea } from "../../registry/okui/components/textarea";
import { FIELD_FOCUS, FIELD_MARK_SLOT } from "../../registry/okui/lib/look-maps";
import { parseOklchString } from "../../app/_lib/color";

const LOOKS = ["outline", "soft", "bare"] as const;

// What each look draws, whatever the structure: the edge made stronger with a line inside it, a thin
// edge on the fill, a line under the text. Each reads the one `--ok-mark` color.
const DRAWS = {
  outline: ["border-(--ok-mark)!", "inset-ring-1", "inset-ring-(--ok-mark)"],
  soft: ["inset-ring-1", "inset-ring-(--ok-mark)"],
  bare: ["shadow-[inset_0_-2px_0_0_var(--ok-mark)]"],
} as const;

describe("the class maps carry a focus mark, with focusRing on or off", () => {
  for (const structure of ["self", "within", "part"] as const) {
    for (const look of LOOKS) {
      for (const ring of ["quiet", "ring"] as const) {
        test(`${structure} / ${look} / ${ring}`, () => {
          const classes = FIELD_FOCUS[structure][look][ring];
          expect(classes).toContain("[--ok-mark:color-mix(");
          for (const draws of DRAWS[look]) expect(classes).toContain(draws);
        });
      }
      test(`${structure} / ${look}: quiet hides the halo, ring leaves it`, () => {
        const { quiet, ring } = FIELD_FOCUS[structure][look];
        expect(quiet).toContain("outline-none!");
        expect(ring).not.toContain("outline-none!");
        // The mark is the same in both; only the halo differs.
        for (const draws of DRAWS[look]) {
          expect(quiet).toContain(draws);
          expect(ring).toContain(draws);
        }
      });
    }
  }

  test("a field with no edge keeps no edge on focus, unless it is invalid", () => {
    for (const look of ["soft", "bare"] as const) {
      expect(FIELD_FOCUS.self.soft.quiet).toContain("border-transparent!");
      expect(FIELD_FOCUS.within[look].quiet).toContain("border-transparent!");
      expect(FIELD_FOCUS.part[look].quiet).toContain("border-transparent!");
    }
    expect(FIELD_FOCUS.within.soft.quiet).toContain("aria-invalid");
    expect(FIELD_FOCUS.part.soft.quiet).toContain("data-problem");
  });

  test("the mark of the Code input's box is the same color", () => {
    expect(FIELD_MARK_SLOT).toContain("--ok-mark");
    expect(FIELD_MARK_SLOT).toContain("border-(--ok-mark)");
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

describe("every text field wears the mark in each look, with focusRing off and on", () => {
  for (const [name, render] of Object.entries(FIELDS)) {
    for (const look of LOOKS) {
      for (const focusRing of [false, true]) {
        test(`${name} / ${look} / focusRing ${focusRing}`, () => {
          const markup = html(render({ variant: look, focusRing }));
          expect(markup).toContain("--ok-mark");
          // The class that draws it, as the look draws it (the Code input draws a box instead).
          const draws = name === "CodeInput" ? ["border-(--ok-mark)"] : DRAWS[look];
          for (const cls of draws) expect(markup).toContain(cls);
        });
      }
    }
  }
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

// The edge the mark replaces (`--border-strong`), the fill of a soft field (`--muted`) and the page
// a bare field's line sits on (`--background`): each at 3:1 (WCAG 1.4.11).
function marks(tokens: Tokens) {
  const color = mark(read(tokens, "ring"), read(tokens, "foreground"));
  return {
    "against the edge it strengthens": contrastRatio(color, read(tokens, "border-strong")),
    "against the fill of a soft field": contrastRatio(color, read(tokens, "muted")),
    "against the page under a bare line": contrastRatio(color, read(tokens, "background")),
  };
}

describe("the mark is at least 3:1 away from what it replaces, in every theme", () => {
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
