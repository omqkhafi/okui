// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup, renderToString } from "react-dom/server";

import { declarations, findRule } from "../../scripts/css";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
  FieldValidIndicator,
} from "../../registry/okui/components/field";
import { Input } from "../../registry/okui/components/input";
import { MessagesProvider, useMessages } from "../../registry/okui/hooks/use-messages";
import { DURATION_MS } from "../../registry/okui/lib/motion";
import { ar, en, mergeMessages, type Locale } from "../../registry/okui/lib/messages";
import { validityText, type Control } from "../../registry/okui/lib/validity";
import { over, rgbContrast, toRgb } from "./helpers/color";
import { readStyle, root } from "./helpers/files";
import { ownDependencies } from "../../app/_lib/icon-items";

const read = (path: string) => readFileSync(join(root, path), "utf8");
const source = read("registry/okui/components/field.tsx");
// The code without its comments, which say what the code leaves out.
const code = source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const foundation = declarations(
  findRule(findRule(await readStyle("foundation.css"), "@layer ok"), ":where(:root)"),
);
const themeNodes = await readStyle("theme-neutral.css");
const modes = {
  light: declarations(findRule(themeNodes, ":root")),
  dark: declarations(findRule(themeNodes, ".dark")),
};

describe("the text of every problem, exactly", () => {
  const e = en.fieldErrors;
  const a = ar.fieldErrors;

  test("required, by kind of control", () => {
    expect(e.valueMissing).toEqual({
      text: "This field is required",
      checkbox: "Check this box to continue",
      radioGroup: "Choose one option",
      checkboxGroup: "Choose at least one option",
      select: "Choose an option from the list",
      file: "Choose a file",
    });
    expect(a.valueMissing).toEqual({
      text: "هذا الحقل مطلوب",
      checkbox: "حدّد هذا الخيار للمتابعة",
      radioGroup: "اختر أحد الخيارات",
      checkboxGroup: "اختر خيارًا واحدًا على الأقل",
      select: "اختر من القائمة",
      file: "اختر ملفًا",
    });
  });

  test("the wrong kind of value", () => {
    expect(e.typeMismatch).toEqual({
      email: "Enter a valid email address",
      url: "Enter a valid URL",
      other: "The value you entered isn't valid",
    });
    expect(a.typeMismatch).toEqual({
      email: "أدخل بريدًا إلكترونيًا صحيحًا",
      url: "أدخل رابطًا صحيحًا",
      other: "القيمة المدخلة غير صحيحة",
    });
  });

  test("the format, with the title of the control appended after a colon", () => {
    expect(e.patternMismatch()).toBe("Match the requested format");
    expect(e.patternMismatch("three capital letters")).toBe(
      "Match the requested format: three capital letters",
    );
    expect(a.patternMismatch()).toBe("اتبع الصيغة المطلوبة");
    expect(a.patternMismatch("ثلاثة أحرف كبيرة")).toBe("اتبع الصيغة المطلوبة: ثلاثة أحرف كبيرة");
  });

  test("the range, the step and bad input", () => {
    expect(e.rangeUnderflow("18")).toBe("Value must be 18 or more");
    expect(e.rangeOverflow("65")).toBe("Value must be 65 or less");
    expect(a.rangeUnderflow("18")).toBe("يجب ألا تقل القيمة عن 18");
    expect(a.rangeOverflow("65")).toBe("يجب ألا تزيد القيمة عن 65");
    expect(e.stepMismatch("5", "10")).toBe("Enter a valid value; the two nearest are 5 and 10");
    expect(a.stepMismatch("5", "10")).toBe("أدخل قيمة صالحة، أقرب قيمتين 5 و10");
    expect(e.stepMismatchFallback).toBe("Enter a valid value");
    expect(a.stepMismatchFallback).toBe("أدخل قيمة صالحة");
    expect(e.badInput).toEqual({ number: "Enter a valid number", other: "Enter a valid value" });
    expect(a.badInput).toEqual({ number: "أدخل رقمًا صحيحًا", other: "أدخل قيمة صالحة" });
  });

  test("the optional marker", () => {
    expect(en.fieldOptional).toBe("(optional)");
    expect(ar.fieldOptional).toBe("(اختياري)");
  });

  test("Arabic counts take the form of their plural category", () => {
    const short: [number, string][] = [
      [1, "أدخل حرفًا واحدًا على الأقل"],
      [2, "أدخل حرفين على الأقل"],
      [3, "أدخل 3 أحرف على الأقل"],
      [10, "أدخل 10 أحرف على الأقل"],
      [11, "أدخل 11 حرفًا على الأقل"],
      [100, "أدخل 100 حرفًا على الأقل"],
    ];
    for (const [n, text] of short) expect(a.tooShort(n)).toBe(text);
    const long: [number, string][] = [
      [1, "يجب ألا يزيد عن حرف واحد"],
      [2, "يجب ألا يزيد عن حرفين"],
      [3, "يجب ألا يزيد عن 3 أحرف"],
      [10, "يجب ألا يزيد عن 10 أحرف"],
      [11, "يجب ألا يزيد عن 11 حرفًا"],
      [100, "يجب ألا يزيد عن 100 حرفًا"],
    ];
    for (const [n, text] of long) expect(a.tooLong(n)).toBe(text);
  });

  test("English counts are singular for one only", () => {
    expect(e.tooShort(1)).toBe("Enter at least 1 character");
    expect(e.tooShort(2)).toBe("Enter at least 2 characters");
    expect(e.tooShort(11)).toBe("Enter at least 11 characters");
    expect(e.tooLong(1)).toBe("Use no more than 1 character");
    expect(e.tooLong(100)).toBe("Use no more than 100 characters");
  });

  test("numbers are Western digits in both languages, through Intl", () => {
    expect(a.tooShort(1000)).toBe("أدخل 1,000 حرفًا على الأقل");
    expect(e.tooLong(1000)).toBe("Use no more than 1,000 characters");
    expect(a.tooShort(12)).not.toMatch(/[٠-٩]/);
  });

  test("no sentence ends with a period, names a field, or asks politely", () => {
    const sentences = (locale: Locale) => {
      const table = locale === "ar" ? a : e;
      return [
        ...Object.values(table.valueMissing),
        ...Object.values(table.typeMismatch),
        ...Object.values(table.badInput),
        table.patternMismatch(),
        table.patternMismatch("x"),
        table.tooShort(1),
        table.tooShort(5),
        table.tooLong(3),
        table.rangeUnderflow("1"),
        table.rangeOverflow("1"),
        table.stepMismatch("1", "2"),
        table.stepMismatchFallback,
      ];
    };
    for (const locale of ["en", "ar"] as const) {
      for (const text of sentences(locale)) {
        expect(text.endsWith(".")).toBe(false);
        expect(text.toLowerCase()).not.toContain("please");
        expect(text).not.toContain("يرجى");
        expect(text).not.toContain("من فضلك");
      }
    }
  });
});

// A control as far as validityText reads it. The browser tests cover the real ones.
function control(fields: Partial<Record<string, unknown>> & { problem?: string }): Control {
  const { problem, ...rest } = fields;
  return {
    localName: "input",
    type: "text",
    min: "",
    max: "",
    step: "",
    defaultValue: "",
    value: "",
    title: "",
    minLength: -1,
    maxLength: -1,
    validationMessage: "",
    willValidate: true,
    matches: () => false,
    validity: { [problem ?? "valid"]: true, customError: problem === "customError" },
    ...rest,
  } as unknown as Control;
}

describe("reading a control", () => {
  const text = (c: Control, locale: Locale, key?: Parameters<typeof validityText>[1]) =>
    validityText(c, key, locale === "ar" ? ar : en, locale);

  test("required follows the kind of control", () => {
    const missing = (fields: Record<string, unknown>) =>
      text(control({ problem: "valueMissing", ...fields }), "en");
    expect(missing({})).toBe("This field is required");
    expect(missing({ type: "checkbox" })).toBe("Check this box to continue");
    expect(missing({ type: "radio" })).toBe("Choose one option");
    // The group of checkboxes is required through an input of its own.
    expect(
      missing({
        type: "checkbox",
        matches: (selector: string) => selector.includes("checkbox-group-input"),
      }),
    ).toBe("Choose at least one option");
    expect(missing({ type: "file" })).toBe("Choose a file");
    expect(missing({ localName: "select", type: "select-one" })).toBe(
      "Choose an option from the list",
    );
    expect(text(control({ problem: "valueMissing", type: "file" }), "ar")).toBe("اختر ملفًا");
  });

  test("the type mismatch is for the email, the URL or any other", () => {
    const mismatch = (type: string, locale: Locale) =>
      text(control({ problem: "typeMismatch", type }), locale);
    expect(mismatch("email", "en")).toBe("Enter a valid email address");
    expect(mismatch("url", "ar")).toBe("أدخل رابطًا صحيحًا");
    expect(mismatch("tel", "en")).toBe("The value you entered isn't valid");
  });

  test("a pattern takes the title of the control", () => {
    expect(text(control({ problem: "patternMismatch" }), "en")).toBe("Match the requested format");
    expect(text(control({ problem: "patternMismatch", title: "  three letters " }), "en")).toBe(
      "Match the requested format: three letters",
    );
  });

  test("lengths come from the control", () => {
    expect(text(control({ problem: "tooShort", minLength: 8 }), "ar")).toBe("أدخل 8 أحرف على الأقل");
    expect(text(control({ problem: "tooLong", maxLength: 1 }), "en")).toBe(
      "Use no more than 1 character",
    );
  });

  test("a number bound is a number; a date bound is a date, in Western digits", () => {
    expect(text(control({ problem: "rangeUnderflow", type: "number", min: "18" }), "en")).toBe(
      "Value must be 18 or more",
    );
    expect(text(control({ problem: "rangeOverflow", type: "number", max: "1000" }), "ar")).toBe(
      "يجب ألا تزيد القيمة عن 1,000",
    );
    const date = control({ problem: "rangeUnderflow", type: "date", min: "2025-03-01" });
    expect(text(date, "en")).toBe("Value must be March 1, 2025 or more");
    expect(text(date, "ar")).toMatch(/^يجب ألا تقل القيمة عن .*2025/);
    expect(text(date, "ar")).not.toMatch(/[٠-٩]/);
  });

  test("a step offers the two nearest values, or nothing", () => {
    const step = (fields: Record<string, unknown>) =>
      control({ problem: "stepMismatch", type: "number", ...fields });
    expect(text(step({ min: "0", step: "5", value: "7" }), "en")).toBe(
      "Enter a valid value; the two nearest are 5 and 10",
    );
    expect(text(step({ min: "0", step: "0.1", value: "0.35" }), "ar")).toBe(
      "أدخل قيمة صالحة، أقرب قيمتين 0.3 و0.4",
    );
    // From the default value when there is no min, and from zero when there is neither.
    expect(text(step({ defaultValue: "1", step: "2", value: "4" }), "en")).toBe(
      "Enter a valid value; the two nearest are 3 and 5",
    );
    // Outside min and max, a date, or a text control: it cannot be computed.
    expect(text(step({ min: "0", max: "8", step: "5", value: "7" }), "en")).toBe(
      "Enter a valid value",
    );
    expect(text(control({ problem: "stepMismatch", type: "date" }), "ar")).toBe("أدخل قيمة صالحة");
  });

  test("bad input is a number or a value", () => {
    expect(text(control({ problem: "badInput", type: "number" }), "ar")).toBe("أدخل رقمًا صحيحًا");
    expect(text(control({ problem: "badInput", type: "date" }), "en")).toBe("Enter a valid value");
  });

  test("without a name the first problem is shown; a message set by the page passes through", () => {
    expect(
      text(
        control({ problem: "valueMissing", validity: { valueMissing: true, tooShort: true } }),
        "en",
      ),
    ).toBe("This field is required");
    expect(
      text(control({ problem: "customError", validationMessage: "Taken already" }), "ar"),
    ).toBe("Taken already");
    expect(text(control({}), "en")).toBeUndefined();
    expect(validityText(undefined, "valueMissing", en, "en")).toBeUndefined();
  });
});

describe("replacing the table", () => {
  test("a team's entries win, the rest stay, and nothing is changed in place", () => {
    const changed = mergeMessages(en, {
      fieldOptional: "(if you like)",
      fieldErrors: { valueMissing: { text: "Required" }, tooShort: (n) => `Min ${n}` },
    });
    expect(changed.fieldOptional).toBe("(if you like)");
    expect(changed.fieldErrors.valueMissing.text).toBe("Required");
    expect(changed.fieldErrors.valueMissing.file).toBe("Choose a file");
    expect(changed.fieldErrors.tooShort(3)).toBe("Min 3");
    expect(changed.fieldErrors.tooLong(3)).toBe("Use no more than 3 characters");
    expect(en.fieldErrors.valueMissing.text).toBe("This field is required");
    expect(mergeMessages(en, undefined)).toBe(en);
  });

  test("MessagesProvider replaces it for one language and leaves the other", () => {
    function Probe() {
      const messages = useMessages();
      return <p>{`${messages.fieldOptional}|${messages.fieldErrors.valueMissing.text}`}</p>;
    }
    const overrides = { ar: { fieldOptional: "(اختياري هنا)" } };
    expect(
      renderToStaticMarkup(
        <MessagesProvider lang="ar" messages={overrides}>
          <Probe />
        </MessagesProvider>,
      ),
    ).toContain("(اختياري هنا)|هذا الحقل مطلوب");
    expect(
      renderToStaticMarkup(
        <MessagesProvider lang="en" messages={overrides}>
          <Probe />
        </MessagesProvider>,
      ),
    ).toContain("(optional)|This field is required");
  });
});

describe("on the server", () => {
  const form = (lang: string) =>
    renderToString(
      <MessagesProvider lang={lang}>
        <FieldSet>
          <FieldLegend variant="label">Account</FieldLegend>
          <FieldGroup>
            <Field name="email" invalid>
              <FieldLabel optional>Email</FieldLabel>
              <Input type="email" />
              <FieldDescription>Used to sign in</FieldDescription>
              <FieldError>Taken already</FieldError>
              <FieldValidIndicator />
            </Field>
            <FieldSeparator>or</FieldSeparator>
          </FieldGroup>
        </FieldSet>
      </MessagesProvider>,
    );

  test("it renders without throwing, wired by ids that agree", () => {
    const html = form("en");
    const control = /<input[^>]*>/.exec(html)![0];
    const describedBy = /aria-describedby="([^"]+)"/.exec(control)![1]!.split(" ");
    expect(describedBy).toHaveLength(2);
    for (const id of describedBy) expect(html).toContain(`id="${id}"`);
    expect(control).toContain('aria-invalid="true"');
    expect(control).toContain('aria-labelledby="');
    expect(html).toMatch(/<label[^>]* for="[^"]+"/);
  });

  test("an error that is there from the start is not drawn closed", () => {
    expect(form("en")).toContain("height:auto;opacity:1");
    expect(form("en")).not.toContain("height:0");
  });

  test("the marker is in the language of the page", () => {
    expect(form("en")).toContain("(optional)");
    expect(form("ar")).toContain("(اختياري)");
  });

  test("the valid indicator takes no place until the field is valid", () => {
    expect(form("en")).not.toContain("field-valid-indicator");
  });

  test("the separator is a separator, the title is its own slot, a legend knows its variant", () => {
    const html = renderToStaticMarkup(
      <FieldGroup>
        <FieldSeparator>or</FieldSeparator>
        <FieldSeparator />
        <Field>
          <FieldContent>
            <FieldTitle>Plan</FieldTitle>
          </FieldContent>
        </Field>
        <FieldSet>
          <FieldLegend>Legend</FieldLegend>
        </FieldSet>
        <FieldSet>
          <FieldLegend variant="label">Label</FieldLegend>
        </FieldSet>
      </FieldGroup>,
    );
    expect(html.match(/role="separator"/g)).toHaveLength(2);
    expect(html).toContain('data-slot="field-separator"');
    expect(html).toContain('data-content=""');
    expect(html).toContain('data-slot="field-title"');
    expect(html).not.toContain('data-slot="field-label"');
    expect(html).toContain('data-variant="legend"');
    expect(html).toContain('data-variant="label"');
    expect(html).toContain("<fieldset");
    expect(html).toContain("<legend");
    expect(html).toContain('data-slot="field-group"');
  });

  test("the three orientations, and the responsive one answers to its group", () => {
    const orientation = (value: "vertical" | "horizontal" | "responsive") =>
      /<div[^>]*data-orientation="[^"]+"[^>]*>/.exec(
        renderToStaticMarkup(<Field orientation={value} />),
      )![0];
    expect(orientation("vertical")).toContain("flex-col");
    expect(orientation("horizontal")).toContain("flex-row");
    expect(orientation("responsive")).toContain("@md/field-group:flex-row");
    expect(orientation("responsive")).not.toContain(" md:");
    expect(renderToStaticMarkup(<FieldGroup />)).toContain("@container/field-group");
  });
});

describe("the source", () => {
  test("it is built on the UI SDK parts, with no hand-written wiring", () => {
    expect(source).toContain('from "@ui-sdk/react/field"');
    expect(code).not.toMatch(/aria-invalid|data-invalid=|aria-describedby/);
  });

  test("it adds no role=alert", () => {
    expect(code).not.toMatch(/role="alert"|role: "alert"|aria-live/);
  });

  test("it has no dependency on Input, Textarea or Button, and Input does not know Field", () => {
    expect(source).not.toMatch(/okui\/(input|textarea|button)"/);
    expect(read("registry/okui/components/input.tsx")).not.toMatch(/okui\/field["']/);
    expect(read("registry/okui/components/textarea.tsx")).not.toMatch(/okui\/field["']/);
  });

  test("no sentence is written in the component", () => {
    expect(code).not.toMatch(/["'`>][A-Z][a-z]+ [a-z]+ [a-z]+/);
    expect(code).not.toMatch(/optional\)|اختياري/);
  });

  test("description, error, label, legend and title follow the Arabic line-height rule", () => {
    const withText = ["FieldDescription", "FieldError", "FieldLegend", "FieldTitle"];
    for (const name of withText) {
      const body = new RegExp(`function ${name}\\b[\\s\\S]*?\\n}\\n`).exec(source)![0];
      expect(body, name).toContain("ok-text");
    }
    expect(read("registry/okui/components/label.tsx")).toContain('"ok-text flex');
    expect(source).not.toContain("leading-none");
  });

  test("the label wears the look of Label and draws its asterisk from data-required", () => {
    expect(source).toContain("labelClassName");
    const label = read("registry/okui/components/label.tsx");
    expect(label).toContain("data-required:after:content-['*'_/_'']");
  });

  test("motion loads on demand, and the motion is one spring from motion.ts", () => {
    expect(source).toContain('import("motion/react").then((mod) => mod.domAnimation)');
    expect(source).toContain("AnimatePresence");
    expect(source).toContain("SPRING_SWAP");
    expect(source).not.toMatch(/stiffness|damping/);
  });
});

describe("the check draws itself", () => {
  const css = read("registry/okui/styles/foundation.css");

  test("it takes the draw duration, the same in CSS and in TypeScript", () => {
    expect(foundation["--ok-dur-draw"]).toBe(`${DURATION_MS.draw}ms`);
    expect(DURATION_MS.draw).toBeGreaterThanOrEqual(300);
    expect(DURATION_MS.draw).toBeLessThanOrEqual(400);
  });

  test("the stroke is drawn once, only when motion is allowed, with nothing to undo otherwise", () => {
    expect(css).toMatch(
      /@media \(prefers-reduced-motion: no-preference\)\s*\{[\s\S]*?\.ok-draw path\s*\{[^}]*stroke-dasharray/,
    );
    // One block only: the shadcn CLI merges at-rules by their query, so a twin would replace the first.
    expect(css.match(/@media \(prefers-reduced-motion: no-preference\)/g)).toHaveLength(1);
    expect(css).toMatch(/animation:\s*ok-draw var\(--ok-dur-draw\)/);
    expect(css).not.toMatch(/ok-draw[^{]*\{[^}]*infinite/);
    // The dash is only ever set inside the media query, so the check is whole without it.
    const outside = css.replace(
      /@media \(prefers-reduced-motion: no-preference\)\s*\{[\s\S]*?\n\}\n/g,
      "",
    );
    expect(outside).not.toContain("stroke-dasharray");
  });
});

// The label is the text color, a description is muted, an error and a label in an invalid field
// are the destructive color, and the check is the success color. All on the page and on a card,
// where a field often sits. A disabled field is dimmed and exempt from contrast.
describe("contrast, computed from the tokens", () => {
  for (const mode of ["light", "dark"] as const) {
    const color = (name: string) => toRgb(modes[mode][`--${name}`] ?? "");
    for (const surface of ["background", "card", "popover"]) {
      const behind = color(surface);
      test(`${mode} on ${surface}: label, description, error and invalid label are 4.5:1`, () => {
        for (const text of ["foreground", "muted-foreground", "destructive"]) {
          expect({ text, ratio: rgbContrast(color(text), behind) >= 4.5 }).toEqual({
            text,
            ratio: true,
          });
        }
      });
      test(`${mode} on ${surface}: the valid check and the asterisk are 3:1`, () => {
        expect(rgbContrast(color("success"), behind)).toBeGreaterThanOrEqual(3);
        expect(rgbContrast(color("destructive"), behind)).toBeGreaterThanOrEqual(3);
      });
      test(`${mode} on ${surface}: a description over a filled control surface is still 4.5:1`, () => {
        const fill = over(color("input"), behind, 0.5);
        expect(rgbContrast(color("muted-foreground"), fill)).toBeGreaterThanOrEqual(4.5);
      });
    }
  }
});

describe("registry item", () => {
  test("field depends on foundation, label and icon, and pins its packages", async () => {
    const registry = await Bun.file(join(root, "registry.json")).json();
    const item = registry.items.find((entry: { name: string }) => entry.name === "field");
    expect(ownDependencies(item.registryDependencies)).toEqual([
      "@okui/foundation",
      "@okui/label",
      "@okui/icon",
    ]);
    expect(
      item.dependencies.map((dependency: string) => dependency.replace(/@[^@]+$/, "")),
    ).toEqual(["@ui-sdk/react", "@ui-sdk/core", "class-variance-authority", "motion"]);
    expect(item.files.map((file: { target: string }) => file.target)).toEqual([
      "components/okui/field.tsx",
      "lib/okui/validity.ts",
    ]);
  });
});
