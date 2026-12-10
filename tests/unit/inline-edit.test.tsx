// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToString } from "react-dom/server";

import { InlineEdit } from "../../registry/okui/components/inline-edit";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { FieldLookProvider } from "../../registry/okui/hooks/use-field-look";
import {
  inlineEditProblem,
  isThenable,
  normalizeInlineText,
  saveFailureMessage,
} from "../../registry/okui/lib/inline-edit";
import { ar, en } from "../../registry/okui/lib/messages";
import { luminance, type Oklch } from "./helpers/color";
import { root } from "./helpers/files";
import { findPhysical } from "./helpers/physical";

const source = readFileSync(join(root, "registry/okui/components/inline-edit.tsx"), "utf8");
const rules = readFileSync(join(root, "registry/okui/lib/inline-edit.ts"), "utf8");
const theme = readFileSync(join(root, "registry/okui/styles/theme-neutral.css"), "utf8");
const server = (element: React.ReactElement) => renderToString(element).replace(/<!-- -->/g, "");
const attr = (html: string, name: string) => new RegExp(`${name}="([^"]*)"`).exec(html)?.[1];
const rootTag = (html: string) => /<div[^>]*data-slot="inline-edit"[^>]*>/.exec(html)![0];
const slotTag = (html: string, slot: string) =>
  new RegExp(`<[a-z0-9]+[^>]*data-slot="${slot}"[^>]*>`).exec(html)?.[0];

describe("the rules a draft is held to", () => {
  const check = (text: string, options: Parameters<typeof inlineEditProblem>[1]) =>
    inlineEditProblem(text, options, en);

  test("a text that breaks no rule has no problem", () => {
    expect(check("Atlas", { required: true, minLength: 3, maxLength: 9 })).toBeNull();
  });

  test("required refuses an empty text, and nothing else does", () => {
    expect(check("", { required: true })).toBe(en.fieldErrors.valueMissing.text);
    expect(check("", { minLength: 3, maxLength: 9, pattern: /\d/ })).toBeNull();
    expect(check("", {})).toBeNull();
  });

  test("minLength and maxLength count the characters a person sees", () => {
    expect(check("ab", { minLength: 3 })).toBe(en.fieldErrors.tooShort(3));
    expect(check("abc", { minLength: 3 })).toBeNull();
    expect(check("abcd", { maxLength: 3 })).toBe(en.fieldErrors.tooLong(3));
    // An emoji is two UTF-16 units and one character.
    expect(check("😀😀", { maxLength: 2 })).toBeNull();
    expect(check("😀😀😀", { maxLength: 2 })).toBe(en.fieldErrors.tooLong(2));
  });

  test("a string pattern is anchored, as the pattern attribute is", () => {
    expect(check("abc", { pattern: "[a-z]+" })).toBeNull();
    expect(check("abc1", { pattern: "[a-z]+" })).toBe(en.fieldErrors.patternMismatch());
    expect(check("1abc", { pattern: "[a-z]+" })).toBe(en.fieldErrors.patternMismatch());
  });

  test("a RegExp is used as written, and its flags never make it remember", () => {
    const sticky = /abc/g;
    expect(check("xabcx", { pattern: sticky })).toBeNull();
    expect(check("xabcx", { pattern: sticky })).toBeNull();
    expect(check("xyz", { pattern: /abc/ })).toBe(en.fieldErrors.patternMismatch());
  });

  test("a pattern that is not an expression refuses nothing", () => {
    expect(check("abc", { pattern: "[" })).toBeNull();
  });

  test("validate is asked first and its message wins", () => {
    expect(check("", { required: true, validate: () => "Taken" })).toBe("Taken");
    expect(check("ab", { minLength: 3, validate: () => "Taken" })).toBe("Taken");
    expect(check("abc", { validate: () => null })).toBeNull();
    expect(check("abc", { validate: () => undefined })).toBeNull();
  });

  test("the messages are in the language of the page", () => {
    expect(inlineEditProblem("", { required: true }, ar)).toBe(ar.fieldErrors.valueMissing.text);
    expect(inlineEditProblem("a", { minLength: 3 }, ar)).toBe(ar.fieldErrors.tooShort(3));
  });
});

describe("what a text goes through before it is saved", () => {
  test("it is trimmed unless that is turned off", () => {
    expect(normalizeInlineText("  Atlas  ", {})).toBe("Atlas");
    expect(normalizeInlineText("  Atlas  ", { trim: false })).toBe("  Atlas  ");
  });

  test("its digits are written in one numeral system", () => {
    expect(normalizeInlineText("٠١٢ 345", { numerals: "latin" })).toBe("012 345");
    expect(normalizeInlineText("012", { numerals: "arabic" })).toBe("٠١٢");
    expect(normalizeInlineText("012", { numerals: false })).toBe("012");
  });

  test("an interior space is kept", () => {
    expect(normalizeInlineText(" a  b ", {})).toBe("a  b");
  });
});

describe("a save that takes time and one that fails", () => {
  test("a promise, or anything with then, is waited for", () => {
    expect(isThenable(Promise.resolve())).toBe(true);
    expect(isThenable({ then() {} })).toBe(true);
    expect(isThenable(undefined)).toBe(false);
    expect(isThenable(null)).toBe(false);
    expect(isThenable("then")).toBe(false);
  });

  test("a failure says its own message, or the fallback", () => {
    expect(saveFailureMessage(new Error("Name taken"), "Fallback")).toBe("Name taken");
    expect(saveFailureMessage("Offline", "Fallback")).toBe("Offline");
    expect(saveFailureMessage(new Error("  "), "Fallback")).toBe("Fallback");
    expect(saveFailureMessage(undefined, "Fallback")).toBe("Fallback");
    expect(saveFailureMessage({}, "Fallback")).toBe("Fallback");
  });
});

describe("InlineEdit on the server", () => {
  test("is a div with its slot, look and size, and the text is a button with a name", () => {
    const html = server(<InlineEdit label="Project name" defaultValue="Atlas" />);
    const tag = rootTag(html);
    expect(attr(tag, "data-variant")).toBe("outline");
    expect(attr(tag, "data-size")).toBe("default");
    expect(attr(tag, "data-activation")).toBe("click");
    expect(tag).not.toContain("data-editing");
    const button = slotTag(html, "inline-edit-view")!;
    expect(button.startsWith("<button")).toBe(true);
    expect(attr(button, "type")).toBe("button");
    expect(attr(button, "aria-label")).toBe("Project name: Atlas. Edit");
    expect(html).toContain(">Atlas<");
  });

  test("the name of the button says the text and the word for edit, in Arabic on an Arabic page", () => {
    const html = server(
      <MessagesProvider lang="ar">
        <InlineEdit label="اسم المشروع" defaultValue="أطلس" />
      </MessagesProvider>,
    );
    expect(attr(slotTag(html, "inline-edit-view")!, "aria-label")).toBe("اسم المشروع: أطلس. تحرير");
  });

  test("without a label the name is the text and the word for edit", () => {
    const html = server(<InlineEdit defaultValue="Atlas" />);
    expect(attr(slotTag(html, "inline-edit-view")!, "aria-label")).toBe("Atlas. Edit");
  });

  test("an empty text shows the placeholder, muted, and the name says it is empty or the placeholder", () => {
    const html = server(<InlineEdit label="Name" placeholder="Add a name" />);
    expect(html).toContain(">Add a name<");
    expect(slotTag(html, "inline-edit-value")).toContain("text-muted-foreground");
    expect(attr(slotTag(html, "inline-edit-view")!, "aria-label")).toBe("Name: Add a name. Edit");
    const bare = server(<InlineEdit label="Name" />);
    expect(attr(slotTag(bare, "inline-edit-view")!, "aria-label")).toBe("Name: Empty. Edit");
  });

  test("the text direction follows the text", () => {
    expect(
      slotTag(server(<InlineEdit label="x" defaultValue="أطلس" />), "inline-edit-value"),
    ).toContain('dir="auto"');
  });

  test("as sets the element that holds the text, and the button is inside it", () => {
    for (const tag of ["h1", "h2", "h3", "h4", "h5", "h6", "p", "div", "span"] as const) {
      const html = server(<InlineEdit as={tag} label="x" defaultValue="a" />);
      expect(html).toMatch(new RegExp(`<${tag}[^>]*data-slot="inline-edit-text"[^>]*><button`));
    }
  });

  test("the pencil is decorative, and there is one unless it is turned off", () => {
    const html = server(<InlineEdit label="x" defaultValue="a" />);
    expect(attr(slotTag(html, "inline-edit-status")!, "aria-hidden")).toBe("true");
    expect(server(<InlineEdit label="x" defaultValue="a" editIcon={false} />)).not.toContain(
      "inline-edit-status",
    );
  });

  test("the room for the pencil is reserved on the button and set on the root", () => {
    const html = server(<InlineEdit label="x" defaultValue="a" />);
    expect(rootTag(html)).toContain("--ok-ie-room:2rem");
    expect(slotTag(html, "inline-edit-view")).toContain("pe-(--ok-ie-room)");
    const none = server(<InlineEdit label="x" defaultValue="a" editIcon={false} />);
    expect(rootTag(none)).not.toContain("--ok-ie-room");
    const controls = server(<InlineEdit label="x" defaultValue="a" controls />);
    expect(rootTag(controls)).toContain("--ok-ie-btn");
    expect(rootTag(controls)).toContain("--ok-ie-room:calc(var(--ok-ie-btn) * 2 + 0.75rem)");
  });

  test("readOnly is plain text with no button, and disabled is dimmed and also not a button", () => {
    const readonly = server(<InlineEdit label="x" defaultValue="a" readOnly />);
    expect(readonly).not.toContain("<button");
    expect(rootTag(readonly)).toContain("data-readonly");
    const disabled = server(<InlineEdit label="x" defaultValue="a" disabled />);
    expect(disabled).not.toContain("<button");
    expect(rootTag(disabled)).toContain("data-disabled");
    expect(slotTag(disabled, "inline-edit-view")).toContain("opacity-50");
  });

  test("button mode leaves the text as text and adds a button of its own with the name", () => {
    const html = server(<InlineEdit label="Name" defaultValue="a" activationMode="button" />);
    expect(html.match(/<button/g)).toHaveLength(1);
    const trigger = /<button[^>]*data-inline-edit="trigger"[^>]*>/.exec(html)![0];
    expect(attr(trigger, "aria-label")).toBe("Name: a. Edit");
    expect(slotTag(html, "inline-edit-view")!.startsWith("<span")).toBe(true);
  });

  test("a named form value is a hidden input with the saved text, and it is not sent when disabled", () => {
    const html = server(<InlineEdit label="x" defaultValue="Atlas" name="title" form="f" />);
    expect(html).toMatch(/<input type="hidden" form="f" name="title" value="Atlas"/);
    expect(server(<InlineEdit label="x" defaultValue="a" name="t" disabled />)).toMatch(
      /<input[^>]*type="hidden"[^>]*disabled/,
    );
    expect(server(<InlineEdit label="x" defaultValue="a" />)).not.toContain('type="hidden"');
  });

  test("the error region is a polite live region the field can point to, empty until there is an error", () => {
    const html = server(<InlineEdit label="x" defaultValue="a" />);
    const region = slotTag(html, "inline-edit-error")!;
    expect(attr(region, "aria-live")).toBe("polite");
    expect(attr(region, "id")).toBeTruthy();
    expect(html).toMatch(/data-slot="inline-edit-error"[^>]*><\/p>/);
  });

  test("the root keeps its id and other props, and className is merged last", () => {
    const tag = rootTag(
      server(<InlineEdit label="x" defaultValue="a" id="title" className="text-2xl" />),
    );
    expect(attr(tag, "id")).toBe("title");
    expect(attr(tag, "class")!.endsWith("text-2xl")).toBe(true);
  });

  test("fullWidth fills the container, and the default is as wide as the text", () => {
    expect(
      attr(rootTag(server(<InlineEdit label="x" defaultValue="a" fullWidth />)), "class"),
    ).toContain("w-full");
    expect(attr(rootTag(server(<InlineEdit label="x" defaultValue="a" />)), "class")).toContain(
      "w-fit",
    );
  });

  test("the first render has no transition in the markup", () => {
    const html = server(<InlineEdit label="x" defaultValue="a" />);
    expect(html).not.toMatch(/opacity:\s*0[;"]/);
    expect(server(<InlineEdit label="x" defaultValue="a" animated={false} />)).toContain(">a<");
  });
});

describe("InlineEdit with the editor open", () => {
  test("defaultEditing renders the field with the saved text, and the button stays, hidden", () => {
    const html = server(<InlineEdit label="Name" defaultValue="Atlas" defaultEditing />);
    expect(rootTag(html)).toContain("data-editing");
    expect(html).toMatch(/<input[^>]*value="Atlas"/);
    expect(html).toMatch(/<input[^>]*aria-label="Name"/);
    // The button keeps its place, so the field takes exactly its box.
    expect(html).toMatch(/data-slot="inline-edit-text"[^>]*class="[^"]*invisible/);
    expect(slotTag(html, "inline-edit-editor")).toContain("w-0 min-w-full");
  });

  test("a field is an Input, or a Textarea with multiline, and a select with options", () => {
    const text = server(<InlineEdit label="x" defaultValue="a" defaultEditing />);
    expect(text).toContain('data-slot="input"');
    const area = server(<InlineEdit label="x" defaultValue="a" defaultEditing multiline />);
    expect(area).toContain("<textarea");
    expect(area).toContain('data-slot="textarea"');
    const choice = server(
      <InlineEdit
        label="x"
        defaultValue="b"
        defaultEditing
        options={[
          { value: "a", label: "Draft" },
          { value: "b", label: "Published" },
        ]}
      />,
    );
    expect(choice).toContain('data-slot="select-trigger"');
    expect(choice).toContain("Published");
  });

  test("the button of a select shows the label of the option", () => {
    const html = server(
      <InlineEdit
        label="Status"
        defaultValue="b"
        options={[
          { value: "a", label: "Draft" },
          { value: "b", label: "Published" },
        ]}
      />,
    );
    expect(html).toContain(">Published<");
    expect(attr(slotTag(html, "inline-edit-view")!, "aria-label")).toBe("Status: Published. Edit");
  });

  test("the field takes the box of the button: its height and text come from the button", () => {
    const html = server(<InlineEdit label="x" defaultValue="a" defaultEditing />);
    const field = /<input[^>]*>/.exec(html)![0];
    expect(field).toContain("h-auto");
    expect(field).toContain("w-full");
    expect(field).toContain("text-[length:inherit]");
  });

  test("an editor of your own is rendered, with its props, and the editor can use hooks", () => {
    const html = server(
      <InlineEdit
        label="Seats"
        defaultValue="5"
        defaultEditing
        renderEditor={({ value, props }) => (
          <output data-editor="yes" aria-label={props["aria-label"]}>
            {value}
          </output>
        )}
      />,
    );
    expect(html).toMatch(/<output data-editor="yes" aria-label="Seats">5<\/output>/);
  });

  test("controls are two named buttons that do not take the focus from the field", () => {
    const html = server(<InlineEdit label="x" defaultValue="a" defaultEditing controls />);
    const controls = slotTag(html, "inline-edit-controls");
    expect(controls).toBeTruthy();
    expect(html).toContain(`aria-label="${en.inlineEditSave}"`);
    expect(html).toContain(`aria-label="${en.inlineEditCancel}"`);
    expect(html.match(/<button[^>]*type="button"/g)!.length).toBeGreaterThanOrEqual(3);
  });

  test("the look and the focus ring follow the field rules", () => {
    const soft = server(<InlineEdit label="x" defaultValue="a" defaultEditing variant="soft" />);
    expect(soft).toContain("bg-foreground/8");
    const ringed = server(
      <FieldLookProvider variant="soft" focusRing>
        <InlineEdit label="x" defaultValue="a" defaultEditing />
      </FieldLookProvider>,
    );
    expect(ringed).toBe(
      server(<InlineEdit label="x" defaultValue="a" defaultEditing variant="soft" focusRing />),
    );
  });

  test("a bare field with a halo keeps its text where it was", () => {
    const html = server(
      <InlineEdit label="x" defaultValue="a" defaultEditing variant="bare" focusRing />,
    );
    expect(/<input[^>]*>/.exec(html)![0]).toContain("-mx-2.5");
  });

  test("the field takes the type, the numerals and a maximum length", () => {
    const html = server(
      <InlineEdit
        label="x"
        defaultValue="a"
        defaultEditing
        type="tel"
        numerals="arabic"
        maxLength={12}
        required
      />,
    );
    const field = /<input[^>]*>/.exec(html)![0];
    expect(attr(field, "type")).toBe("tel");
    expect(attr(field, "maxLength")).toBe("12");
    expect(attr(field, "aria-required")).toBe("true");
    // `required` is a rule of the save, not the attribute that blocks a form.
    expect(field).not.toMatch(/\srequired[\s=>]/);
  });

  test("the digits of the text are written in the numerals asked for", () => {
    const html = server(<InlineEdit label="x" defaultValue="0555 123" numerals="arabic" />);
    expect(html).toContain(">٠٥٥٥ ١٢٣<");
  });
});

describe("InlineEdit messages", () => {
  const KEYS = [
    "inlineEditName",
    "inlineEditNameUnlabeled",
    "inlineEditEmpty",
    "inlineEditSave",
    "inlineEditCancel",
    "inlineEditSaving",
    "inlineEditSaved",
    "inlineEditCanceled",
    "inlineEditSaveFailed",
    "inlineEditRolledBack",
    "inlineEditRetry",
    "inlineEditNeedsLabel",
  ] as const;

  test("every message exists in both languages, and they differ", () => {
    for (const key of KEYS) {
      expect(en[key].length).toBeGreaterThan(0);
      expect(ar[key].length).toBeGreaterThan(0);
      expect(ar[key]).not.toBe(en[key]);
      expect(ar[key]).toMatch(/[؀-ۿ]/);
    }
  });

  test("the name of the button has its two places in both languages", () => {
    for (const table of [en, ar]) {
      expect(table.inlineEditName).toContain("{label}");
      expect(table.inlineEditName).toContain("{value}");
      expect(table.inlineEditNameUnlabeled).toContain("{value}");
      expect(table.inlineEditNameUnlabeled).not.toContain("{label}");
    }
  });
});

describe("InlineEdit source", () => {
  test("starts with the license line and has no physical direction", () => {
    expect(source.startsWith("// SPDX-License-Identifier: Apache-2.0")).toBe(true);
    expect(rules.startsWith("// SPDX-License-Identifier: Apache-2.0")).toBe(true);
    expect(findPhysical(source, "inline-edit.tsx")).toEqual([]);
    expect(findPhysical(rules, "inline-edit.ts")).toEqual([]);
  });

  test("never writes left or right, even in a comment", () => {
    expect(source).not.toMatch(/\b(left|right)\b/i);
    expect(rules).not.toMatch(/\b(left|right)\b/i);
  });

  test("every radius is a token of the theme", () => {
    const radii = source.match(/rounded[\w-]*(\([^)\s]*\)|\[[^\]\s]*\])?/g) ?? [];
    expect(radii.length).toBeGreaterThan(0);
    for (const radius of radii) expect(radius).toMatch(/^rounded-\(--ok-radius-[\w-]+\)$/);
  });

  test("colors come from the theme, never a fixed one", () => {
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(source).not.toMatch(/\b(rgb|hsl|oklch)\(/);
    expect(source).not.toMatch(
      /\b(bg|text|border)-(red|green|blue|amber|yellow|orange|gray|slate|zinc)-/,
    );
  });

  test("class names are written out, never built in a template", () => {
    expect(source).not.toMatch(/(?:bg|text|border|col|row|size|mt|mb|pe|ps)-\$\{/);
  });

  test("the text comes from the messages table, not from the component", () => {
    for (const text of Object.values(en).filter((value) => typeof value === "string")) {
      if (text.length < 8) continue;
      expect(source).not.toContain(`"${text}"`);
    }
    expect(source).toContain("inlineEditSaved");
    expect(source).toContain("inlineEditCanceled");
  });

  test("it imports only what the registry allows", () => {
    const imports = [...source.matchAll(/from "([^"]+)"/g)].map((match) => match[1]);
    for (const from of imports) {
      expect(from).toMatch(
        /^(react|@hugeicons\/core-free-icons|@ui-sdk\/core|motion\/react(-m)?|@\/lib\/utils|@\/(lib|components|hooks)\/okui\/[a-z-]+)$/,
      );
    }
  });

  test("the editing is the behavior of UI SDK, not a copy of it", () => {
    expect(source).toContain("createInlineEdit<EditState>");
    expect(source).toContain("bindInput");
    expect(source).toContain("inputKeydown");
    expect(source).toContain("announce(");
  });

  test("the icons are the free Hugeicons pack", () => {
    expect(source).toMatch(/from "@hugeicons\/core-free-icons"/);
    expect(source).not.toMatch(/hugeicons-pro|lucide/);
  });

  test("the motion respects reduced motion", () => {
    expect(source).toContain("useReducedMotion");
    expect(source).toContain('reducedMotion="user"');
  });

  test("the buttons are Buttons, never submit buttons, and nothing is clickable but a control", () => {
    expect(source).toContain('from "@/components/okui/button"');
    expect(source).not.toMatch(/<div[^>]*onClick=/);
    expect(source).not.toMatch(/type="submit"/);
  });

  test("the pure rules import nothing but the digits and the messages", () => {
    const imports = [...rules.matchAll(/from "([^"]+)"/g)].map((match) => match[1]);
    expect(imports.sort()).toEqual(["@/lib/okui/digits", "@/lib/okui/messages"]);
  });
});

// The contrast of the text, the edge and the marks in both themes, from the generated theme. A
// tint of the foreground over the page is mixed in the space the browser mixes in (OKLab).
function tokens(block: string) {
  return Object.fromEntries(
    [...block.matchAll(/--([\w-]+):\s*(oklch\([^)]+\));/g)].map((match) => [match[1]!, match[2]!]),
  );
}
const light = tokens(/:root\s*\{([^}]*)\}/.exec(theme)![1]!);
const dark = tokens(/\.dark\s*\{([^}]*)\}/.exec(theme)![1]!);

function parse(value: string): Oklch {
  const match = /oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\)/.exec(value)!;
  return { l: Number(match[1]), c: Number(match[2]), h: Number(match[3]) };
}
const toLab = ({ l, c, h }: Oklch) => ({
  l,
  a: c * Math.cos((h * Math.PI) / 180),
  b: c * Math.sin((h * Math.PI) / 180),
});
function mix(top: string, share: number, bottom: string): Oklch {
  const x = toLab(parse(top));
  const y = toLab(parse(bottom));
  const a = x.a * share + y.a * (1 - share);
  const b = x.b * share + y.b * (1 - share);
  return {
    l: x.l * share + y.l * (1 - share),
    c: Math.hypot(a, b),
    h: ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360,
  };
}
const ratio = (a: Oklch, b: Oklch) => {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

describe("InlineEdit contrast, in light and dark", () => {
  test("the tints the button takes are the shares the test mixes", () => {
    expect(source).toContain("hover:bg-foreground/4");
    expect(source).toContain("hover:bg-foreground/8");
    expect(source).toContain("hover:bg-foreground/6");
    expect(source).toContain("[--ok-edge:var(--border-strong,var(--border))]");
  });

  for (const [name, t] of [
    ["light", light],
    ["dark", dark],
  ] as const) {
    const page = parse(t["background"]!);

    test(`${name}: the text and the placeholder are 4.5:1 on the page and on every hover tint`, () => {
      for (const share of [0, 0.04, 0.06, 0.08]) {
        const surface = mix(t["foreground"]!, share, t["background"]!);
        expect(ratio(parse(t["foreground"]!), surface)).toBeGreaterThanOrEqual(4.5);
        expect(ratio(parse(t["muted-foreground"]!), surface)).toBeGreaterThanOrEqual(4.5);
      }
    });

    test(`${name}: the edge is 3:1, and the pencil and the check are 3:1`, () => {
      expect(ratio(parse(t["border-strong"]!), page)).toBeGreaterThanOrEqual(3);
      expect(ratio(parse(t["muted-foreground"]!), page)).toBeGreaterThanOrEqual(3);
      expect(ratio(parse(t["success"]!), page)).toBeGreaterThanOrEqual(3);
    });

    test(`${name}: the error is 4.5:1 on the page`, () => {
      expect(ratio(parse(t["destructive"]!), page)).toBeGreaterThanOrEqual(4.5);
    });
  }
});
