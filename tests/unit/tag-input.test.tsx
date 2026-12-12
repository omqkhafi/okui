// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";

import { TagInput } from "../../registry/okui/components/tag-input";
import { FieldLookProvider } from "../../registry/okui/hooks/use-field-look";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";
import { luminance, type Oklch } from "./helpers/color";
import { root } from "./helpers/files";
import { findPhysical } from "./helpers/physical";

const source = readFileSync(join(root, "registry/okui/components/tag-input.tsx"), "utf8");
const theme = readFileSync(join(root, "registry/okui/styles/theme-neutral.css"), "utf8");
const html = (element: React.ReactElement) => renderToStaticMarkup(element);
const arabic = (element: React.ReactElement) =>
  renderToStaticMarkup(<MessagesProvider lang="ar">{element}</MessagesProvider>);
const chips = (markup: string) => [...markup.matchAll(/<div[^>]*data-slot="combobox-chip"[^>]*>/g)];
// The entries a form would send: the SDK adds hidden inputs of its own with no name.
const hidden = (markup: string) =>
  [...markup.matchAll(/<input[^>]*type="hidden"[^>]*name="[^"]*"[^>]*>/g)].map((match) => match[0]);
const attr = (tag: string, name: string) => new RegExp(`${name}="([^"]*)"`).exec(tag)?.[1];

describe("TagInput on the server", () => {
  test("is a group named Tags, with a combobox for the text", () => {
    const markup = html(<TagInput />);
    expect(markup).toMatch(/role="group"[^>]*aria-label="Tags"|aria-label="Tags"[^>]*role="group"/);
    expect(markup).toContain('role="combobox"');
    expect(markup).toContain('placeholder="Add a tag"');
  });

  test("an aria-label names the group and the text", () => {
    const markup = html(<TagInput aria-label="Topics" />);
    expect(markup.match(/aria-label="Topics"/g)).toHaveLength(2);
  });

  test("on an Arabic page the name and the placeholder are Arabic", () => {
    const markup = arabic(<TagInput />);
    expect(markup).toContain(`aria-label="${ar.tagInputLabel}"`);
    expect(markup).toContain(`placeholder="${ar.tagInputPlaceholder}"`);
    expect(ar.tagInputLabel).toMatch(/\p{Script=Arabic}/u);
  });

  test("tags from defaultValue and value are chips with a remove button named after them", () => {
    const markup = html(<TagInput defaultValue={["design", "motion"]} />);
    expect(chips(markup)).toHaveLength(2);
    expect(markup).toContain('aria-label="Remove design"');
    expect(markup).toContain('aria-label="Remove motion"');
    expect(html(<TagInput value={["a"]} />)).toContain('aria-label="Remove a"');
    // The placeholder is for an empty field.
    expect(markup).not.toContain("placeholder=");
  });

  test("the remove button is named in Arabic on an Arabic page", () => {
    expect(arabic(<TagInput defaultValue={["تصميم"]} />)).toContain('aria-label="إزالة تصميم"');
  });

  test("objects show their label and keep their value", () => {
    const markup = html(
      <TagInput name="people" defaultValue={[{ value: "u-1", label: "Hollis Grant" }]} />,
    );
    expect(markup).toContain("Hollis Grant");
    expect(hidden(markup).map((tag) => attr(tag, "value"))).toEqual(["u-1"]);
  });

  test("a name sends one hidden entry per tag, or one joined entry", () => {
    expect(
      hidden(html(<TagInput name="t" defaultValue={["a", "b"]} />)).map((t) => attr(t, "value")),
    ).toEqual(["a", "b"]);
    const joined = hidden(
      html(<TagInput name="t" submitSeparator="," defaultValue={["a", "b"]} />),
    );
    expect(joined.map((t) => attr(t, "value"))).toEqual(["a,b"]);
    expect(attr(joined[0]!, "name")).toBe("t");
    expect(hidden(html(<TagInput defaultValue={["a"]} />))).toEqual([]);
    expect(hidden(html(<TagInput name="t" disabled defaultValue={["a"]} />))).toEqual([]);
  });

  test("required asks for a tag only while there is none", () => {
    expect(html(<TagInput required />)).toMatch(
      /<input[^>]*role="combobox"[^>]*required|<input[^>]*required[^>]*role="combobox"/,
    );
    expect(html(<TagInput required defaultValue={["a"]} />)).not.toMatch(
      /<input[^>]*role="combobox"[^>]* required/,
    );
  });

  test("read-only and disabled tags have no remove button", () => {
    expect(html(<TagInput readOnly defaultValue={["a"]} />)).not.toContain("Remove a");
    expect(html(<TagInput disabled defaultValue={["a"]} />)).not.toContain("Remove a");
    expect(html(<TagInput disabled defaultValue={["a"]} />)).toContain('data-disabled=""');
  });

  test("a tag that fails a check is marked and named as invalid", () => {
    const markup = html(<TagInput pattern={/^\d+$/} defaultValue={["12", "ab"]} />);
    const [good, bad] = chips(markup);
    expect(attr(good![0], "data-invalid")).toBeUndefined();
    expect(attr(bad![0], "data-invalid")).toBe("");
    expect(attr(bad![0], "aria-label")).toBe("ab is not valid");
    expect(markup).toMatch(
      /role="combobox"[^>]*aria-invalid="true"|aria-invalid="true"[^>]*role="combobox"/,
    );
  });

  test("a message from validate is the reason on the tag", () => {
    const markup = html(<TagInput validate={() => "Too odd"} defaultValue={["x"]} />);
    expect(attr(chips(markup)[0]![0], "aria-label")).toBe("x: Too odd");
    expect(attr(chips(markup)[0]![0], "title")).toBe("Too odd");
  });

  test("minLength and maxLength check a tag, and maxLength limits the typing", () => {
    const markup = html(
      <TagInput minLength={3} maxLength={5} defaultValue={["ab", "abcdef", "abcd"]} />,
    );
    expect(chips(markup).map((chip) => attr(chip[0], "data-invalid"))).toEqual(["", "", undefined]);
    expect(markup).toContain('maxLength="5"');
  });

  test("maxVisible hides the rest behind a +N while the field has no focus", () => {
    const markup = html(<TagInput maxVisible={2} defaultValue={["a", "b", "c", "d"]} />);
    expect(chips(markup)).toHaveLength(2);
    expect(markup).toContain('aria-label="Show 2 more tags"');
    expect(markup).toContain("+2");
  });

  test("showCount writes how many of how many, in the numerals asked for", () => {
    expect(html(<TagInput max={5} showCount defaultValue={["a", "b"]} />)).toContain("2/5");
    expect(
      html(<TagInput max={5} showCount numerals="arabic" defaultValue={["a", "b"]} />),
    ).toContain("٢/٥");
    expect(html(<TagInput showCount defaultValue={["a"]} />)).not.toContain("1/");
  });

  test("clearable shows a button named in the language of the page", () => {
    expect(html(<TagInput clearable defaultValue={["a"]} />)).toContain(en.clearSelection);
    expect(arabic(<TagInput clearable defaultValue={["a"]} />)).toContain(ar.clearSelection);
  });

  test("it is 20rem wide, or as wide as its container", () => {
    expect(html(<TagInput />)).toContain("w-80");
    expect(html(<TagInput fullWidth />)).toContain("w-full");
  });

  test("slots go before the tags and after the buttons", () => {
    const markup = html(
      <TagInput
        startContent={<i data-testid="start" />}
        endContent={<i data-testid="end" />}
        defaultValue={["a"]}
      />,
    );
    const chip = markup.indexOf('data-slot="combobox-chip"');
    expect(markup.indexOf('data-testid="start"')).toBeLessThan(chip);
    expect(markup.indexOf('data-testid="end"')).toBeGreaterThan(chip);
  });

  test("the loading spinner shows while loading", () => {
    expect(html(<TagInput loading />)).not.toBe(html(<TagInput />));
  });

  test("a status that is polite is in the field, empty at first", () => {
    expect(html(<TagInput />)).toMatch(
      /<span role="status" aria-live="polite" class="sr-only"><\/span>/,
    );
  });
});

describe("TagInput looks", () => {
  test("outline, soft and bare differ, and focusRing changes the halo", () => {
    const looks = (["outline", "soft", "bare"] as const).map((variant) =>
      html(<TagInput variant={variant} />),
    );
    expect(new Set(looks).size).toBe(3);
    expect(attr(/<div[^>]*data-slot="tag-input"[^>]*>/.exec(looks[1]!)![0], "data-variant")).toBe(
      "soft",
    );
    expect(html(<TagInput focusRing />)).not.toBe(html(<TagInput />));
  });

  test("a FieldLookProvider sets the variant, and the prop wins", () => {
    const inherited = html(
      <FieldLookProvider variant="soft">
        <TagInput />
      </FieldLookProvider>,
    );
    expect(inherited).toContain('data-variant="soft"');
    expect(
      html(
        <FieldLookProvider variant="soft">
          <TagInput variant="bare" />
        </FieldLookProvider>,
      ),
    ).toContain('data-variant="bare"');
  });

  test("six sizes are six different fields", () => {
    const sizes = (["xs", "sm", "default", "lg", "xl", "2xl"] as const).map((size) =>
      html(<TagInput size={size} defaultValue={["a"]} />),
    );
    expect(new Set(sizes).size).toBe(6);
  });
});

describe("TagInput messages", () => {
  const KEYS = [
    "tagInputLabel",
    "tagAdded",
    "tagsAdded",
    "tagRemoved",
    "tagsCleared",
    "tagDuplicate",
    "tagInvalid",
    "tagNotListed",
    "tagLimitReached",
    "tagsHiddenMore",
    "tagCreate",
    "tagInputPlaceholder",
    "tagInputHint",
  ] as const;

  test("every message is in English and in Arabic, and the Arabic is Arabic", () => {
    for (const key of KEYS) {
      expect(en[key].length).toBeGreaterThan(2);
      expect(ar[key]).toMatch(/\p{Script=Arabic}/u);
    }
  });

  test("a message keeps the same placeholders in both languages", () => {
    const holes = (text: string) =>
      [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();
    for (const key of KEYS) expect(holes(ar[key])).toEqual(holes(en[key]));
  });

  test("the component has no English of its own", () => {
    expect(source).not.toMatch(/["'`](Add a tag|Remove |Tags["'`]|already added|not valid)/);
  });
});

describe("TagInput source", () => {
  test("starts with the license and uses only logical CSS", () => {
    expect(source.startsWith("// SPDX-License-Identifier: Apache-2.0")).toBe(true);
    expect(findPhysical(source, "tag-input.tsx")).toEqual([]);
    // Not even in a comment: the words that name a physical side.
    expect(source).not.toMatch(/\b(left|right)\b/i);
  });

  test("curves come from the radius tokens, and colors from the theme", () => {
    expect(source).not.toMatch(/rounded-(sm|md|lg|xl|2xl|full)\b/);
    expect(source).not.toMatch(/\b(rgb|hsl|oklch)\(/);
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(source).not.toMatch(/border-radius:\s*\d/);
  });

  test("icons come from Hugeicons and class names are written out", () => {
    expect(source).toContain('from "@hugeicons/core-free-icons"');
    expect(source).not.toMatch(/className=\{?`[^`]*\$\{/);
    expect(source).not.toMatch(/from "lucide-react"/);
  });

  test("it is built on the UI SDK combobox and its async options", () => {
    expect(source).toContain('from "@ui-sdk/react/combobox"');
    expect(source).toContain('from "@ui-sdk/react/async-options"');
    expect(source).toContain("multiple");
  });

  test("no Radix and no Base UI", () => {
    expect(source).not.toMatch(/@radix-ui|@base-ui|asChild/);
  });
});

// The contrast of the tags, from the generated theme.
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

describe("TagInput contrast, in light and dark", () => {
  test("the shares the test mixes are the ones the component sets", () => {
    expect(source).toContain("bg-foreground/12");
    expect(source).toContain("group-data-[variant=soft]/field:bg-foreground/16");
    expect(source).toContain("data-invalid:bg-destructive/10");
    expect(source).toContain("focus-visible:bg-foreground/28");
    expect(source).toContain("data-invalid:focus-visible:bg-destructive/20");
  });

  for (const [name, t] of [
    ["light", light],
    ["dark", dark],
  ] as const) {
    const page = parse(t["background"]!);

    test(`${name}: the text of a tag is 4.5:1 on its fill, and while it is selected`, () => {
      const foreground = parse(t["foreground"]!);
      // The soft look's tag sits on a field already tinted by 8%, so its 16% is about 22% there.
      for (const share of [0.12, 0.16, 0.22, 0.28]) {
        expect(
          ratio(foreground, mix(t["foreground"]!, share, t["background"]!)),
        ).toBeGreaterThanOrEqual(4.5);
      }
    });

    test(`${name}: an invalid tag is 4.5:1 on its wash, and selected`, () => {
      const destructive = parse(t["destructive"]!);
      expect(
        ratio(destructive, mix(t["destructive"]!, 0.1, t["background"]!)),
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        ratio(destructive, mix(t["destructive"]!, 0.2, t["background"]!)),
      ).toBeGreaterThanOrEqual(4.5);
    });

    test(`${name}: the placeholder and the +N are 4.5:1 on the page, and the edge 3:1`, () => {
      expect(ratio(parse(t["muted-foreground"]!), page)).toBeGreaterThanOrEqual(4.5);
      expect(ratio(parse(t["border-strong"]!), page)).toBeGreaterThanOrEqual(3);
    });
  }
});
