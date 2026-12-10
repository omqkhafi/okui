// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup, renderToString } from "react-dom/server";

import { declarations, findRule } from "../../scripts/css";
import { Checkbox, CheckboxGroup } from "../../registry/okui/components/checkbox";
import { Field, FieldLabel } from "../../registry/okui/components/field";
import { RadioGroup, RadioGroupItem } from "../../registry/okui/components/radio-group";
import { CHOICE_SIZE, CHOICE_SURFACE } from "../../registry/okui/lib/choice";
import { ar, en } from "../../registry/okui/lib/messages";
import { validityText, type Control } from "../../registry/okui/lib/validity";
import { readStyle, root } from "./helpers/files";

const read = (path: string) => readFileSync(join(root, path), "utf8");
// The code without its comments, which say what the code leaves out.
const strip = (text: string) => text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const checkboxCode = strip(read("registry/okui/components/checkbox.tsx"));
const radioCode = strip(read("registry/okui/components/radio-group.tsx"));

const foundationNodes = await readStyle("foundation.css");
const tokens = declarations(findRule(findRule(foundationNodes, "@layer ok"), ":where(:root)"));

// What the server sends: the markup of the first render, which a browser hydrates.
const server = (element: React.ReactElement) => renderToString(element).replace(/<!-- -->/g, "");
const states = (html: string) =>
  [...html.matchAll(/role="(?:checkbox|radio)"[^>]*aria-checked="(\w+)"/g)].map(
    (match) => match[1],
  );

describe("Checkbox on the server", () => {
  test("renders unchecked, checked and indeterminate in the markup", () => {
    const html = server(
      <>
        <Checkbox aria-label="a" />
        <Checkbox aria-label="b" defaultChecked />
        <Checkbox aria-label="c" defaultChecked="indeterminate" />
      </>,
    );
    expect(states(html)).toEqual(["false", "true", "mixed"]);
    // The check is in the markup of a checked box, in place, with no starting style to play.
    expect(html.match(/data-slot="checkbox-indicator"/g)).toHaveLength(2);
    expect(html).not.toMatch(/\sdata-starting-style=/);
    expect(html).toContain('data-indeterminate=""');
  });

  test("has a hidden native input for the form, with name and value", () => {
    const html = server(
      <Checkbox aria-label="a" name="terms" value="yes" defaultChecked required />,
    );
    expect(html).toMatch(/<input[^>]*type="checkbox"[^>]*name="terms"[^>]*value="yes"/);
    expect(html).toMatch(/<input[^>]*checked=""/);
    expect(html).toContain('aria-required="true"');
  });

  test("takes its size from the tokens, and none is set on a box that does not ask", () => {
    expect(Object.values(CHOICE_SIZE)).toEqual([
      "[--ok-choice-size:var(--ok-choice-size-sm)]",
      "[--ok-choice-size:var(--ok-choice-size-md)]",
      "[--ok-choice-size:var(--ok-choice-size-lg)]",
    ]);
    const sm = server(<Checkbox aria-label="a" size="sm" />);
    expect(sm).toContain('data-size="sm"');
    expect(sm).toContain("[--ok-choice-size:var(--ok-choice-size-sm)]");
    expect(server(<Checkbox aria-label="a" />)).not.toContain("data-size");
  });

  test("a parent is right on the server: checked, unchecked or mixed from allValues", () => {
    const group = (defaultValue: string[]) =>
      server(
        <CheckboxGroup
          aria-label="Topics"
          defaultValue={defaultValue}
          allValues={["a", "b"]}
          name="t"
        >
          <Checkbox parent aria-label="All" />
          <Checkbox value="a" aria-label="A" />
          <Checkbox value="b" aria-label="B" />
        </CheckboxGroup>,
      );
    expect(states(group([]))).toEqual(["false", "false", "false"]);
    expect(states(group(["a"]))).toEqual(["mixed", "true", "false"]);
    expect(states(group(["a", "b"]))).toEqual(["true", "true", "true"]);
    // The group submits every checked value, and the parent submits nothing.
    const html = group(["a", "b"]);
    expect(
      html.match(
        /<input[^>]*name="t"[^>]*checked=""[^>]*value="(\w)"|<input[^>]*checked=""[^>]*name="t"/g,
      ),
    ).toHaveLength(2);
  });

  test("renders in a Field with its label, and hydrates the same markup twice", () => {
    const element = (
      <Field name="terms" orientation="horizontal">
        <Checkbox required />
        <FieldLabel>Accept</FieldLabel>
      </Field>
    );
    const first = server(element);
    expect(server(element)).toBe(first);
    expect(first).toContain('aria-labelledby="');
    expect(first).toContain('data-orientation="horizontal"');
    expect(renderToStaticMarkup(element)).toContain("Accept");
  });

  test("has no label or description of its own: they come from Field", () => {
    // @ts-expect-error no `label` prop
    void (<Checkbox label="No" />);
    // @ts-expect-error no `description` prop
    void (<Checkbox description="No" />);
    expect(checkboxCode).not.toMatch(/\b(label|description)\??:\s/);
  });
});

describe("RadioGroup on the server", () => {
  const radios = (props: Record<string, unknown> = {}) =>
    server(
      <RadioGroup aria-label="Plan" defaultValue="pro" {...props}>
        <RadioGroupItem value="free" aria-label="Free" />
        <RadioGroupItem value="pro" aria-label="Pro" />
        <RadioGroupItem value="team" aria-label="Team" />
      </RadioGroup>,
    );

  test("renders the chosen item once, with one dot, one tab stop and the form's inputs", () => {
    const html = radios({ name: "plan" });
    expect(states(html)).toEqual(["false", "true", "false"]);
    expect(html.match(/data-slot="radio-indicator"/g)).toHaveLength(1);
    expect(html.match(/tabindex="0"/g)).toHaveLength(1);
    expect(html.match(/<input[^>]*type="radio"[^>]*name="plan"/g)).toHaveLength(3);
    // No ghost dot: the one dot rests as it is, with no hidden or shrunk starting style.
    const dot = /<span data-slot="radio-indicator"[^>]*>/.exec(html)![0];
    expect(dot).not.toMatch(/opacity:\s*0|scale/);
  });

  test("a group of nothing chosen renders no dot", () => {
    const html = server(
      <RadioGroup aria-label="Plan">
        <RadioGroupItem value="a" aria-label="A" />
      </RadioGroup>,
    );
    expect(html).not.toContain("radio-indicator");
  });

  test("is a vertical grid by default, a class changes it, and there is no orientation prop", () => {
    expect(radios()).toContain('class="grid gap-3"');
    expect(radios({ className: "flex gap-6" })).toMatch(/class="[^"]*\bflex gap-6/);
    expect(radios({ className: "flex gap-6" })).not.toMatch(
      /class="[^"]*\bgrid\b[^"]*"[^>]*role="radiogroup"/,
    );
    expect(radioCode).not.toContain("orientation");
  });

  test("sets the size on the group, and an item may override it", () => {
    const html = server(
      <RadioGroup aria-label="Plan" size="lg" defaultValue="a">
        <RadioGroupItem value="a" aria-label="A" />
        <RadioGroupItem value="b" aria-label="B" size="sm" />
      </RadioGroup>,
    );
    expect(html).toContain('data-size="lg"');
    expect(html).toContain('data-size="sm"');
    expect(html.match(/\[--ok-choice-size:var\(--ok-choice-size-lg\)\]/g)).toHaveLength(1);
    expect(html.match(/\[--ok-choice-size:var\(--ok-choice-size-sm\)\]/g)).toHaveLength(1);
  });
});

describe("what the two files may use", () => {
  test("Checkbox draws its own marks, with no motion library and no Icon", () => {
    expect(checkboxCode).not.toMatch(/from\s+["'](motion|motion\/react|motion\/react-m)["']/);
    expect(checkboxCode).not.toMatch(/components\/okui\/icon|hugeicons/);
    expect(checkboxCode).toContain("<svg");
    // The draw and the enter and exit are CSS on UI SDK's own states.
    expect(checkboxCode).toContain("data-starting-style");
    expect(checkboxCode).toContain("data-ending-style");
  });

  test("RadioGroup loads the layout features of motion on demand, and does not use Icon", () => {
    expect(radioCode).toMatch(/import\("motion\/react"\)\.then\(\(mod\) => mod\.domMax\)/);
    expect(radioCode).not.toMatch(/import\s*\{[^}]*domMax/);
    expect(radioCode).toContain("layoutId");
    expect(radioCode).not.toMatch(/components\/okui\/icon|hugeicons/);
  });

  test("the box is on UI SDK parts, presses through ok-press and nudges when blocked", () => {
    for (const code of [checkboxCode, radioCode]) {
      expect(code).toContain("@ui-sdk/react/");
      expect(code).toContain("useBlockedPress");
      expect(code).toContain("CHOICE_SURFACE");
    }
    expect(CHOICE_SURFACE).toContain("ok-press");
    expect(CHOICE_SURFACE).toContain("ok-nudge");
    expect(CHOICE_SURFACE).toContain("[--ok-press-scale:var(--ok-press-scale-choice)]");
    // A disabled control may swallow pointer events, so it gives them to its parent and labels.
    expect(CHOICE_SURFACE).toContain("data-disabled:pointer-events-none");
  });

  test("the hit area is 24 px, and 44 px on a coarse pointer, around a box that stays small", () => {
    expect(CHOICE_SURFACE).toContain("max(100%,var(--ok-control-xs))");
    expect(CHOICE_SURFACE).toContain("pointer-coarse:after:[--hit:max(100%,var(--ok-hit-min))]");
    expect(tokens["--ok-control-xs"]).toBe("1.5rem");
    expect(tokens["--ok-hit-min"]).toBe("44px");
  });

  test("states: invalid from aria-invalid or data-invalid, read-only keeps no hover or press", () => {
    expect(CHOICE_SURFACE).toContain(
      "[&:is([aria-invalid=true],[data-invalid])]:border-destructive",
    );
    expect(CHOICE_SURFACE).toContain("not-data-readonly:hover:");
    expect(CHOICE_SURFACE).toContain("data-readonly:active:transform-none!");
    // Disabled dims, and read-only does not.
    expect(CHOICE_SURFACE).toContain("data-disabled:opacity-50");
    expect(CHOICE_SURFACE).not.toContain("data-readonly:opacity");
  });
});

describe("the foundation of a choice", () => {
  test("the sizes are 14, 16 and 20 px, and the press is 0.92", () => {
    expect([
      tokens["--ok-choice-size-sm"],
      tokens["--ok-choice-size-md"],
      tokens["--ok-choice-size-lg"],
    ]).toEqual(["14px", "16px", "20px"]);
    expect(tokens["--ok-press-scale-choice"]).toBe("0.92");
  });

  test("the nudge is the shake keyframe, lighter and shorter, and only when motion is welcome", () => {
    expect(Number.parseFloat(tokens["--ok-nudge-distance"]!)).toBeLessThan(
      Number.parseFloat(tokens["--ok-shake-distance"]!),
    );
    expect(tokens["--ok-dur-nudge"]).toBe("200ms");
    const css = read("registry/okui/styles/foundation.css");
    expect(css).toMatch(/translate:\s*calc\(var\(--ok-shake-distance\) \* -1\) 0/);
    const motion = /@media \(prefers-reduced-motion: no-preference\) \{([\s\S]*?)\n\}/.exec(
      css,
    )![1]!;
    expect(motion).toMatch(
      /\.ok-nudge\[data-nudging\]\s*\{[^}]*--ok-shake-distance:\s*var\(--ok-nudge-distance\);[^}]*animation:\s*ok-shake var\(--ok-dur-nudge\)/,
    );
    // The invalid shake still uses the shake token.
    expect(motion).toMatch(
      /\.ok-shake\[data-invalid\][^{]*\{[^}]*animation:\s*ok-shake var\(--ok-dur-shake\)/,
    );
  });

  test("under reduced motion the choice press and the nudge are off", () => {
    const reduced = findRule(
      findRule(foundationNodes, "@layer ok"),
      "@media (prefers-reduced-motion: reduce)",
    );
    const values = declarations(findRule(reduced, ":where(:root)"));
    expect(values["--ok-press-scale-choice"]).toBe("1 !important");
    expect(values["--ok-dur-nudge"]).toBe("1ms !important");
  });

  test("the blocked-press hook is shared: it reads the control's own state when a press happens", () => {
    const hook = strip(read("registry/okui/hooks/use-blocked-press.ts"));
    expect(hook).toContain("export function useBlockedPress");
    expect(hook).toContain("export function nudge");
    expect(hook).toContain("prefers-reduced-motion: reduce");
    // It sets one attribute, and changes no state, focus or event of the control.
    expect(hook).toContain('setAttribute("data-nudging", "")');
    expect(hook).not.toMatch(/\.focus\(\)|\.click\(\)|dispatchEvent|useFeedback/);
  });
});

describe("a required group in a Field", () => {
  const input = (fields: Record<string, unknown>) =>
    ({
      localName: "input",
      type: "checkbox",
      validity: { valueMissing: true },
      matches: (selector: string) =>
        selector === "[data-slot=checkbox-group-input]" && !!fields["group"],
      ...fields,
    }) as unknown as Control;

  test("the group of checkboxes says to choose at least one, in both languages", () => {
    expect(validityText(input({ group: true }), "valueMissing", en, "en")).toBe(
      "Choose at least one option",
    );
    expect(validityText(input({ group: true }), "valueMissing", ar, "ar")).toBe(
      "اختر خيارًا واحدًا على الأقل",
    );
  });

  test("a single checkbox and a radio group keep their own texts", () => {
    expect(validityText(input({}), "valueMissing", en, "en")).toBe("Check this box to continue");
    expect(validityText(input({ type: "radio" }), "valueMissing", en, "en")).toBe(
      "Choose one option",
    );
    expect(validityText(input({ type: "radio" }), "valueMissing", ar, "ar")).toBe(
      "اختر أحد الخيارات",
    );
  });
});
