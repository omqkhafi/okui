// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToString } from "react-dom/server";

import { ExpandingSearch } from "../../registry/okui/components/expanding-search";
import { FieldLookProvider } from "../../registry/okui/hooks/use-field-look";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";
import { luminance, type Oklch } from "./helpers/color";
import { root } from "./helpers/files";
import { findPhysical } from "./helpers/physical";

const source = readFileSync(join(root, "registry/okui/components/expanding-search.tsx"), "utf8");
const server = (element: React.ReactElement) => renderToString(element).replace(/<!-- -->/g, "");
const tag = (html: string, pattern: RegExp) => pattern.exec(html)?.[0];
const ITEMS = [{ id: "a", title: "Alpha", group: "Docs" }];

describe("ExpandingSearch on the server", () => {
  test("closed, it is a search landmark with a named button that says it is collapsed", () => {
    const html = server(<ExpandingSearch label="Search docs" items={ITEMS} />);
    expect(tag(html, /<div[^>]*role="search"[^>]*>/)).toContain('aria-label="Search docs"');
    const button = tag(html, /<button[^>]*aria-expanded[^>]*>/)!;
    expect(button).toContain('aria-expanded="false"');
    expect(button).toContain('aria-label="Search docs"');
    expect(tag(html, /<div[^>]*role="search"[^>]*>/)).toContain('data-state="closed"');
  });

  test("the field is inert while closed, and not once it is open", () => {
    const closed = server(<ExpandingSearch items={ITEMS} />);
    const open = server(<ExpandingSearch defaultOpen items={ITEMS} />);
    expect(closed).toContain('inert=""');
    expect(open).not.toContain('inert=""');
    expect(tag(open, /<button[^>]*aria-expanded[^>]*>/)).toContain('aria-expanded="true"');
  });

  test("the name and the placeholder come from the messages in the language of the page", () => {
    const html = server(
      <MessagesProvider lang="ar">
        <ExpandingSearch items={ITEMS} />
      </MessagesProvider>,
    );
    expect(html).toContain(`aria-label="${ar.search}"`);
    expect(html).toContain(`placeholder="${ar.search}"`);
    expect(server(<ExpandingSearch items={ITEMS} />)).toContain(`aria-label="${en.search}"`);
  });

  test("the closed width is the control token and the open width follows expandedWidth", () => {
    expect(server(<ExpandingSearch items={ITEMS} />)).toContain("width:var(--ok-control-md)");
    expect(server(<ExpandingSearch size="lg" items={ITEMS} />)).toContain(
      "width:var(--ok-control-lg)",
    );
    expect(server(<ExpandingSearch defaultOpen expandedWidth={400} items={ITEMS} />)).toContain(
      "width:400px",
    );
    expect(server(<ExpandingSearch defaultOpen fill items={ITEMS} />)).toContain("width:100%");
    expect(server(<ExpandingSearch collapsedWidth={200} items={ITEMS} />)).toContain("width:200px");
  });

  test("an overlay keeps the room of the button and lifts the field out of the flow", () => {
    const html = server(<ExpandingSearch items={ITEMS} />);
    expect(tag(html, /<div[^>]*role="search"[^>]*>/)).toContain("height:var(--ok-control-md)");
    expect(html).toContain("max-w-[calc(100vw-2rem)]");
    const flow = server(<ExpandingSearch overlay={false} items={ITEMS} />);
    expect(flow).not.toContain("max-w-[calc(100vw-2rem)]");
  });

  test("anchor puts the field at the start, the end or the middle with logical classes", () => {
    expect(server(<ExpandingSearch anchor="start" items={ITEMS} />)).toMatch(
      /field"[^>]*\bstart-0\b/,
    );
    expect(server(<ExpandingSearch anchor="end" items={ITEMS} />)).toMatch(/field"[^>]*\bend-0\b/);
    expect(server(<ExpandingSearch anchor="center" items={ITEMS} />)).toContain("mx-auto");
  });

  test("a shortcut puts aria-keyshortcuts on the button and the field, and none leaves it off", () => {
    const html = server(<ExpandingSearch shortcut="mod+k" items={ITEMS} />);
    expect(html.match(/aria-keyshortcuts="[^"]+"/g)?.length).toBe(2);
    expect(server(<ExpandingSearch items={ITEMS} />)).not.toContain("aria-keyshortcuts");
  });

  test("a wide closed button shows the placeholder and the key cap", () => {
    const html = server(
      <ExpandingSearch label="Docs" collapsedWidth={220} shortcut="/" items={ITEMS} />,
    );
    expect(html).toContain("<kbd");
    expect(html).toContain(">Docs<");
  });

  test("loading puts a spinner in the field and marks it busy", () => {
    const html = server(<ExpandingSearch defaultOpen loading items={ITEMS} />);
    expect(html).toContain('aria-busy="true"');
    expect(server(<ExpandingSearch defaultOpen items={ITEMS} />)).not.toContain("aria-busy");
  });

  test("the clear button is only there with text, and clearable={false} removes it", () => {
    const filled = server(<ExpandingSearch defaultOpen defaultValue="al" items={ITEMS} />);
    expect(filled).toContain(`aria-label="${en.clear}"`);
    expect(
      server(<ExpandingSearch defaultOpen defaultValue="al" clearable={false} items={ITEMS} />),
    ).not.toContain(`aria-label="${en.clear}"`);
  });

  test("a disabled search is a disabled button and never opens", () => {
    const html = server(<ExpandingSearch disabled defaultOpen items={ITEMS} />);
    expect(tag(html, /<button[^>]*aria-expanded[^>]*>/)).toContain('aria-expanded="false"');
    expect(tag(html, /<button[^>]*aria-expanded[^>]*>/)).toContain("disabled");
  });

  test("variant and focusRing come from the field look, as on every field", () => {
    const plain = server(<ExpandingSearch items={ITEMS} />);
    expect(plain).toContain('data-variant="soft"');
    expect(plain).not.toContain("outline:var(--ok-ring-width)");
    expect(server(<ExpandingSearch variant="soft" items={ITEMS} />)).toContain(
      'data-variant="soft"',
    );
    expect(server(<ExpandingSearch focusRing variant="outline" items={ITEMS} />)).toContain(
      "outline:var(--ok-ring-width)",
    );
    const inherited = server(
      <FieldLookProvider variant="bare" focusRing>
        <ExpandingSearch items={ITEMS} />
      </FieldLookProvider>,
    );
    expect(inherited).toContain('data-variant="bare"');
    expect(inherited).toContain("outline:var(--ok-ring-width)");
  });
});

describe("ExpandingSearch source", () => {
  test("starts with the license line and has no physical direction", () => {
    expect(source.startsWith("// SPDX-License-Identifier: Apache-2.0")).toBe(true);
    expect(findPhysical(source, "expanding-search.tsx")).toEqual([]);
  });

  test("never writes left or right, even in a comment", () => {
    expect(source).not.toMatch(/\b(left|right)\b/i);
  });

  test("every radius is a token of the theme, or the one the box hands down", () => {
    const radii = source.match(/rounded[\w-]*(\([^)\s]*\)|\[[^\]\s]*\])?/g) ?? [];
    for (const radius of new Set(radii)) {
      expect(radius).toMatch(/^rounded-(\(--ok-radius-[a-z0-9-]+\)|\[inherit\]|none)$/);
    }
  });

  test("colors come from the theme, never a fixed one", () => {
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(source).not.toMatch(/\b(rgb|hsl|oklch)\(/);
  });

  test("class names are written out, never built in a template", () => {
    expect(source).not.toMatch(/(?:bg|text|border|col|row|size|mt|mb|ps|pe)-\$\{/);
  });

  test("the text comes from the messages table, not from the component", () => {
    for (const text of Object.values(en).filter((value) => typeof value === "string")) {
      if (text.length < 8) continue;
      expect(source).not.toContain(`"${text}"`);
    }
    for (const key of [
      "expandingSearchRecent",
      "expandingSearchResults",
      "expandingSearchEmptyHint",
      "expandingSearchError",
    ] as const) {
      expect(en[key]).toBeTruthy();
      expect(ar[key]).toMatch(/[؀-ۿ]/);
    }
  });

  test("a shortcut hint is only asked for a key that exists", () => {
    expect(source).not.toMatch(/useShortcutHint\(\s*[a-z]+\s*\?\?\s*""/);
    expect(source).toContain("if (!shortcut) return children(null)");
  });

  test("it imports only what the registry allows", () => {
    const imports = [...source.matchAll(/from "([^"]+)"/g)].map((match) => match[1]);
    for (const from of imports) {
      expect(from).toMatch(
        /^(react|@ui-sdk\/react\/(autocomplete|shortcuts)|motion\/react(-m)?|@\/lib\/utils|@\/(lib|components|hooks)\/okui\/[a-z-]+|@\/lib\/okui\/icons\/[a-z0-9-]+)$/,
      );
    }
  });
});

// Contrast, from the generated theme. A fill that is a share of a token over the page is computed in
// the space the browser mixes in (OKLab).
const theme = readFileSync(join(root, "registry/okui/styles/theme-neutral.css"), "utf8");
function tokens(block: string) {
  return Object.fromEntries(
    [...block.matchAll(/--([\w-]+):\s*(oklch\([^)]+\));/g)].map((match) => [match[1]!, match[2]!]),
  );
}
const parse = (value: string): Oklch => {
  const match = /oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\)/.exec(value)!;
  return { l: Number(match[1]), c: Number(match[2]), h: Number(match[3]) };
};
const lab = ({ l, c, h }: Oklch) => ({
  l,
  a: c * Math.cos((h * Math.PI) / 180),
  b: c * Math.sin((h * Math.PI) / 180),
});
function mix(top: string, share: number, bottom: string): Oklch {
  const x = lab(parse(top));
  const y = lab(parse(bottom));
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

describe("ExpandingSearch contrast, in light and dark", () => {
  for (const [name, block] of [
    ["light", /:root\s*\{([^}]*)\}/],
    ["dark", /\.dark\s*\{([^}]*)\}/],
  ] as const) {
    const t = tokens(block.exec(theme)![1]!);
    const page = parse(t["background"]!);
    test(`${name}: the field and the results read at 4.5:1, the edge and the ring at 3:1`, () => {
      const outline = mix(t["input"]!, 0.3, t["background"]!);
      const soft = mix(t["foreground"]!, 0.08, t["background"]!);
      for (const surface of [page, outline, soft]) {
        expect(ratio(parse(t["foreground"]!), surface)).toBeGreaterThanOrEqual(4.5);
        // The placeholder, the magnifier and the clear button.
        expect(ratio(parse(t["muted-foreground"]!), surface)).toBeGreaterThanOrEqual(4.5);
      }
      const popup = parse(t["popover"]!);
      expect(ratio(parse(t["popover-foreground"]!), popup)).toBeGreaterThanOrEqual(4.5);
      // The heading and the second line of a result.
      expect(ratio(parse(t["muted-foreground"]!), popup)).toBeGreaterThanOrEqual(4.5);
      // A highlighted result, and its second line at the share the row gives it.
      const accent = parse(t["accent"]!);
      expect(ratio(parse(t["accent-foreground"]!), accent)).toBeGreaterThanOrEqual(4.5);
      expect(
        ratio(mix(t["accent-foreground"]!, 0.75, t["accent"]!), accent),
      ).toBeGreaterThanOrEqual(4.5);
      expect(ratio(parse(t["border-strong"]!), page)).toBeGreaterThanOrEqual(3);
      expect(ratio(parse(t["ring"]!), page)).toBeGreaterThanOrEqual(3);
    });
  }
});
