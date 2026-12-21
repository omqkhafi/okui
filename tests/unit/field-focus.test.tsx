// SPDX-License-Identifier: Apache-2.0
//
// Decision D82: every text field shows a mark when it takes the keyboard focus, in each of its two
// looks (`soft` and `bare`), and `focusRing` only adds the halo. A click shows the deeper fill of a
// field without the mark: Foundation clears `--ok-field-mark` while the pointer moves the focus.
// What these tests hold:
//
//   - the class maps of each look carry a mark whether `focusRing` is on or off;
//   - every field draws its look through that one source (the markup carries the mark);
//   - the mark color is at least 3:1 away from what it replaces, in every theme the generator makes.

import { readFileSync } from "node:fs";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { contrastRatio } from "../../app/_lib/color";
import { ACCENT_NAMES, BASE_NAMES } from "../../app/_lib/palettes";
import { generateTheme, type Tokens } from "../../app/_lib/theme-gen";
import { Button } from "../../registry/okui/components/button";
import { Calendar } from "../../registry/okui/components/calendar";
import { Card } from "../../registry/okui/components/card";
import { Checkbox } from "../../registry/okui/components/checkbox";
import { CodeInput } from "../../registry/okui/components/code-input";
import { DateInput, TimeInput } from "../../registry/okui/components/date-input";
import { DatePicker } from "../../registry/okui/components/date-picker";
import { EmailInput } from "../../registry/okui/components/email-input";
import {
  ExpandingInput,
  Input,
  InputGroup,
  InputGroupInput,
} from "../../registry/okui/components/input";
import { PasswordField } from "../../registry/okui/components/password-field";
import { SearchInput } from "../../registry/okui/components/search-input";
import { UrlInput } from "../../registry/okui/components/url-input";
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
  CONTROL_FOCUS_INSET,
  FIELD_FOCUS,
} from "../../registry/okui/lib/look-maps";
import { parseOklchString } from "../../app/_lib/color";

const LOOKS = ["soft", "bare"] as const;

// What each look draws, whatever the structure. `soft` has no edge, so it draws a thin ring set off
// the surface and lifts the fill; `bare` draws nothing, the caret is its mark, and a 1px line under
// the text only with `focusLine` (`FOCUS_LINE`, below). Each reads the one `--ok-mark` color.
const DRAWS = {
  soft: [
    "outline-solid",
    "outline-1",
    "outline-offset-2",
    "outline-(--ok-mark)",
    "var(--foreground)_9%",
  ],
  bare: [],
} as const;

// What a look must never draw: a border, an inset ring, a 2px line.
const NEVER = {
  soft: ["border-(--ok-mark)", "inset-ring", "shadow-[inset"],
  bare: ["inset-ring", "-2px", "outline-solid", "shadow-"],
} as const;

// The halo `focusRing` adds: a 2px ring that fills the gap under the soft mark, a box with its
// padding around the bare line.
const HALO = {
  soft: "ring-2",
  bare: "[outline:var(--ok-ring-width)",
} as const;

const MARK_COLOR = {
  soft: "[--ok-mark:var(--ok-field-mark,var(--ok-ring-color))]",
  bare: "[--ok-mark:var(--ok-field-mark,var(--ok-ring-color))]",
} as const;

// A control's mark is the same color; it needs no switch for the pointer, since a click does not
// give a button `:focus-visible`.
const CONTROL_COLOR = "[--ok-mark:var(--ok-ring-color)]";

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
      CONTROL_FOCUS,
      CONTROL_FOCUS_INSET,
      CARD_FOCUS,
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
});

// The controls that are not text fields draw the same mark: the color of the fields', one weight and
// one offset. They always show it; there is no `focusRing` for them.
describe("the controls' marks speak the language of the fields", () => {
  test("one weight, one offset and the same color family as the field mark", () => {
    expect(CONTROL_FOCUS).toContain("focus-visible:outline-1");
    expect(CONTROL_FOCUS).toContain("focus-visible:outline-offset-2");
    expect(CONTROL_FOCUS).toContain(CONTROL_COLOR);
    expect(CONTROL_FOCUS_INSET).toContain(CONTROL_COLOR);
    expect(CONTROL_FOCUS_INSET).toContain("-outline-offset-");
    expect(CONTROL_FOCUS).not.toContain("--ok-ring-width");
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
  EmailInput: (p) => <EmailInput aria-label="x" {...p} />,
  SearchInput: (p) => <SearchInput aria-label="x" {...p} />,
  UrlInput: (p) => <UrlInput aria-label="x" {...p} />,
  PasswordField: (p) => <PasswordField aria-label="x" {...p} />,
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
  "Input expanding": (p) => (
    <ExpandingInput>
      <Input aria-label="x" {...p} />
    </ExpandingInput>
  ),
};

const html = (element: React.ReactElement) => renderToStaticMarkup(element);

describe("every text field wears the mark in each look, with focusRing off and on", () => {
  for (const [name, render] of Object.entries(FIELDS)) {
    for (const look of LOOKS) {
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
      expect(markup.split(CONTROL_FOCUS).length - 1).toBe(3);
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
      expect(markup).toContain(CONTROL_FOCUS_INSET);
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
      expect(markup.split(CONTROL_FOCUS).length - 1).toBe(2);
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
      expect(markup.split(CONTROL_FOCUS).length - 1).toBe(2);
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
      expect(calendar).toContain(CONTROL_FOCUS_INSET);
      const card = html(
        <FieldLookProvider variant={look}>
          <Card interactive>x</Card>
        </FieldLookProvider>,
      );
      expect(card).toContain(CARD_FOCUS);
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
      expect(markup).toContain(CONTROL_FOCUS_INSET);
    }
  });
});

// ---- The color --------------------------------------------------------------------------------

const read = (tokens: Tokens, name: string) => parseOklchString(tokens[name]!)!;

// The mark at 3:1 against what it sits on (WCAG 1.4.11): the ring color, against the page, a card
// and a popup, which is what a ring set off the surface sits on, and against the fills a soft control
// can sit in (muted, secondary).
function marks(tokens: Tokens) {
  const ring = read(tokens, "ring");
  const out: Record<string, number> = {};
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
