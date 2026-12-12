// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";

import {
  DEFAULT_FLOATING_TOOLBAR,
  SLASH_MARKS,
  slashBlocks,
  ALL_FEATURES,
  DEFAULT_FEATURES,
  DEFAULT_TOOLBAR,
  TOOL_KEYS,
  countWords,
  firstStrongDirection,
  isEmptyDoc,
  jsonToMarkdown,
  jsonToText,
  markdownToJson,
  measure,
  normalizeDoc,
  resolveHref,
  resolveToolbar,
  safeHref,
  safeSrc,
  serializeValue,
  toolEnabled,
  type RichTextJSON,
} from "../../registry/okui/lib/rich-text";

const doc = (...content: RichTextJSON[]): RichTextJSON => ({ type: "doc", content });
const p = (...content: RichTextJSON[]): RichTextJSON => ({ type: "paragraph", content });
const t = (text: string, ...marks: string[]): RichTextJSON => ({
  type: "text",
  text,
  ...(marks.length ? { marks: marks.map((type) => ({ type })) } : {}),
});

describe("links", () => {
  test("a bare host gets https, an email becomes mailto, paths and anchors stay", () => {
    expect(resolveHref("example.com/docs")).toEqual({ href: "https://example.com/docs" });
    expect(resolveHref("maya@example.com")).toEqual({ href: "mailto:maya@example.com" });
    expect(resolveHref("/docs/start")).toEqual({ href: "/docs/start" });
    expect(resolveHref("#intro")).toEqual({ href: "#intro" });
    expect(resolveHref("tel:+966500000000")).toEqual({ href: "tel:+966500000000" });
  });

  test("empty, malformed and script addresses are refused with a reason", () => {
    expect(resolveHref("  ")).toEqual({ problem: "empty" });
    expect(resolveHref("not a link")).toEqual({ problem: "invalid" });
    expect(resolveHref("javascript:alert(1)")).toEqual({ problem: "protocol" });
    expect(resolveHref("data:text/html,<script>alert(1)</script>")).toEqual({
      problem: "protocol",
    });
    expect(resolveHref("ftp://example.com/file")).toEqual({ problem: "protocol" });
    expect(resolveHref("//evil.example.com")).toEqual({ problem: "invalid" });
  });

  test("an editor can allow other protocols, and safeHref follows", () => {
    expect(resolveHref("ftp://example.com/file", ["ftp"])).toEqual({
      href: "ftp://example.com/file",
    });
    expect(safeHref("javascript:alert(1)")).toBeNull();
    expect(safeHref(42)).toBeNull();
  });

  test("a picture is https, http or a path, never data or a script", () => {
    expect(safeSrc("https://example.com/a.png")).toBe("https://example.com/a.png");
    expect(safeSrc("/img/a.png")).toBe("/img/a.png");
    expect(safeSrc("data:image/png;base64,AAAA")).toBeNull();
    expect(safeSrc("javascript:alert(1)")).toBeNull();
    expect(safeSrc("//evil.example/a.png")).toBeNull();
    expect(safeSrc("https://a.com/x y.png")).toBeNull();
  });
});

describe("normalizeDoc", () => {
  test("never returns an empty document, whatever it is given", () => {
    for (const input of [
      null,
      undefined,
      4,
      "x",
      [],
      {},
      { type: "doc" },
      { type: "doc", content: [] },
    ]) {
      expect(normalizeDoc(input)).toEqual(doc({ type: "paragraph" }));
    }
  });

  test("drops marks and links that are not allowed or not safe", () => {
    const dirty = doc(
      p({
        type: "text",
        text: "x",
        marks: [
          { type: "bold" },
          { type: "onclick" },
          { type: "link", attrs: { href: "javascript:alert(1)" } },
        ],
      }),
      p({
        type: "text",
        text: "y",
        marks: [{ type: "link", attrs: { href: "example.com", target: "_self", rel: "opener" } }],
      }),
    );
    const clean = normalizeDoc(dirty);
    expect(clean.content![0]!.content![0]!.marks).toEqual([{ type: "bold" }]);
    expect(clean.content![1]!.content![0]!.marks).toEqual([
      { type: "link", attrs: { href: "https://example.com" } },
    ]);
  });

  test("code is the only mark on a piece of code", () => {
    const clean = normalizeDoc(doc(p(t("x", "bold", "italic", "code"))));
    expect(clean.content![0]!.content![0]!.marks).toEqual([{ type: "code" }]);
  });

  test("a feature that is off is unwrapped, not lost", () => {
    const input = doc(
      { type: "heading", attrs: { level: 2 }, content: [t("Title")] },
      { type: "blockquote", content: [p(t("Quoted"))] },
      {
        type: "bulletList",
        content: [{ type: "listItem", content: [p(t("one"))] }],
      },
      { type: "horizontalRule" },
    );
    const clean = normalizeDoc(input, { features: ["bold"] });
    expect(clean.content!.map((node) => node.type)).toEqual([
      "paragraph",
      "paragraph",
      "paragraph",
    ]);
    expect(jsonToText(clean)).toBe("Title\nQuoted\none");
  });

  test("a heading level is clamped, a list item starts with a paragraph", () => {
    const clean = normalizeDoc(
      doc(
        { type: "heading", attrs: { level: 9 }, content: [t("a")] },
        {
          type: "bulletList",
          content: [{ type: "listItem", content: [{ type: "horizontalRule" }] }],
        },
      ),
    );
    expect(clean.content![0]!.attrs).toEqual({ level: 4 });
    expect(clean.content![1]!.content![0]!.content![0]).toEqual({ type: "paragraph" });
  });

  test("direction and alignment only from the allowed values, and only when the feature is on", () => {
    const input = doc({
      type: "paragraph",
      attrs: { dir: "rtl", align: "center", style: "color:red", onclick: "x" },
      content: [t("مرحبا")],
    });
    expect(normalizeDoc(input).content![0]!.attrs).toEqual({ dir: "rtl", align: "center" });
    expect(normalizeDoc(input, { features: ["bold"] }).content![0]!.attrs).toBeUndefined();
    const bad = doc({
      type: "paragraph",
      attrs: { dir: "expression(x)", align: "left" },
      content: [t("a")],
    });
    expect(normalizeDoc(bad).content![0]!.attrs).toBeUndefined();
  });

  test("images need the feature and a safe address, and keep only src, alt and title", () => {
    const image = (src: string): RichTextJSON => ({
      type: "image",
      attrs: { src, alt: "a", onerror: "x" },
    });
    expect(
      normalizeDoc(doc(image("https://a.com/x.png")), { features: [...ALL_FEATURES] }).content![0],
    ).toEqual({
      type: "image",
      attrs: { src: "https://a.com/x.png", alt: "a" },
    });
    expect(normalizeDoc(doc(image("https://a.com/x.png"))).content![0]!.type).toBe("paragraph");
    expect(
      normalizeDoc(doc(image("javascript:alert(1)")), { features: [...ALL_FEATURES] }).content![0]!
        .type,
    ).toBe("paragraph");
  });

  test("unknown nodes keep their text; scripts are not nodes at all", () => {
    const clean = normalizeDoc(
      doc({ type: "script", content: [t("alert(1)")] }, { type: "iframe", attrs: { src: "x" } }),
    );
    expect(jsonToText(clean)).toBe("alert(1)");
    expect(JSON.stringify(clean)).not.toContain("iframe");
  });

  test("tables flatten when the feature is off", () => {
    const table: RichTextJSON = {
      type: "table",
      content: [
        {
          type: "tableRow",
          content: [
            { type: "tableCell", content: [p(t("a"))] },
            { type: "tableHeader", content: [p(t("b"))] },
          ],
        },
      ],
    };
    expect(normalizeDoc(doc(table)).content!.map((node) => node.type)).toEqual([
      "paragraph",
      "paragraph",
    ]);
    expect(normalizeDoc(doc(table), { features: [...ALL_FEATURES] }).content![0]!.type).toBe(
      "table",
    );
  });
});

describe("Markdown", () => {
  const roundTrip = (markdown: string) =>
    jsonToMarkdown(normalizeDoc(markdownToJson(markdown), { features: [...ALL_FEATURES] }));

  test("reads the blocks", () => {
    const parsed = markdownToJson(
      "# Title\n\nText with **bold** and _it_.\n\n- a\n- b\n\n1. x\n2. y\n\n> quote\n\n```ts\nlet a = 1;\n```\n\n---",
    );
    expect(parsed.content!.map((node) => node.type)).toEqual([
      "heading",
      "paragraph",
      "bulletList",
      "orderedList",
      "blockquote",
      "codeBlock",
      "horizontalRule",
    ]);
    expect(parsed.content![5]!.attrs).toEqual({ language: "ts" });
  });

  test("reads nested and task lists", () => {
    const parsed = markdownToJson("- [x] done\n- [ ] open\n  - nested");
    expect(parsed.content![0]!.type).toBe("taskList");
    expect(parsed.content![0]!.content![0]!.attrs).toEqual({ checked: true });
    expect(parsed.content![0]!.content![1]!.content!.map((node) => node.type)).toEqual([
      "paragraph",
      "bulletList",
    ]);
  });

  test("reads tables with a header row", () => {
    const parsed = markdownToJson("| a | b |\n| --- | --- |\n| 1 | 2 |");
    const table = parsed.content![0]!;
    expect(table.type).toBe("table");
    expect(table.content![0]!.content![0]!.type).toBe("tableHeader");
    expect(table.content![1]!.content![1]!.type).toBe("tableCell");
  });

  test("reads links, code, strike and escapes", () => {
    const parsed = markdownToJson("See [docs](https://example.com), `x`, ~~old~~ and \\*not\\*.");
    const nodes = parsed.content![0]!.content!;
    expect(nodes.find((node) => node.marks?.[0]?.type === "link")).toEqual({
      type: "text",
      text: "docs",
      marks: [{ type: "link", attrs: { href: "https://example.com" } }],
    });
    expect(nodes.some((node) => node.marks?.[0]?.type === "code")).toBe(true);
    expect(nodes.some((node) => node.marks?.[0]?.type === "strike")).toBe(true);
    expect(jsonToText(parsed)).toBe("See docs, x, old and *not*.");
  });

  test("a dangerous link in Markdown is dropped by normalizeDoc", () => {
    const clean = normalizeDoc(markdownToJson("[x](javascript:alert(1))"));
    expect(clean.content![0]!.content![0]!.marks).toBeUndefined();
  });

  test("writes what it reads", () => {
    for (const source of [
      "# Title\n\nText with **bold** and _italic_ and ~~gone~~.",
      "- a\n- b\n  - c",
      "1. one\n2. two",
      "- [x] done\n- [ ] open",
      "> quoted\n>\n> twice",
      "```ts\nlet a = 1;\n```",
      "| a | b |\n| --- | --- |\n| 1 | 2 |",
      "---",
    ]) {
      expect(roundTrip(source)).toBe(source);
    }
  });

  test("Arabic text and mixed direction survive", () => {
    const source = "## مرحبًا بالعالم\n\nنص **غامق** مع كلمة English في المنتصف.";
    expect(roundTrip(source)).toBe(source);
  });

  test("a paragraph that looks like a block is escaped", () => {
    const markdown = jsonToMarkdown(doc(p(t("# not a heading")), p(t("1. nor a list"))));
    expect(markdown).toBe("\\# not a heading\n\n1\\. nor a list");
    expect(jsonToText(markdownToJson(markdown))).toBe("# not a heading\n1. nor a list");
  });

  test("underline, sub and sup use inline tags", () => {
    expect(
      jsonToMarkdown(doc(p(t("a", "underline"), t("b", "subscript"), t("c", "superscript")))),
    ).toBe("<u>a</u><sub>b</sub><sup>c</sup>");
  });
});

describe("text, counts and emptiness", () => {
  test("text has one block per line, and counts words in any script", () => {
    const value = doc(p(t("Hello world")), p(t("مرحبا بالعالم")), { type: "horizontalRule" });
    expect(jsonToText(value)).toBe("Hello world\nمرحبا بالعالم");
    expect(measure(value).words).toBe(4);
    expect(countWords("")).toBe(0);
    expect(countWords("one, two - three; 4")).toBe(4);
  });

  test("empty means no text and no picture, divider or table", () => {
    expect(isEmptyDoc(doc(p()))).toBe(true);
    expect(isEmptyDoc(doc(p(t("  "))))).toBe(true);
    expect(isEmptyDoc(doc(p(t("x"))))).toBe(false);
    expect(isEmptyDoc(doc({ type: "horizontalRule" }))).toBe(false);
  });

  test("the first strong letter decides the direction", () => {
    expect(firstStrongDirection("مرحبا hello")).toBe("rtl");
    expect(firstStrongDirection("hello مرحبا")).toBe("ltr");
    expect(firstStrongDirection("123 -- ؟ שלום")).toBe("rtl");
    expect(firstStrongDirection("123 !?")).toBeNull();
  });
});

describe("tools and features", () => {
  test("images and tables are off unless asked for", () => {
    expect(DEFAULT_FEATURES).not.toContain("image");
    expect(DEFAULT_FEATURES).not.toContain("table");
    expect(resolveToolbar(undefined, DEFAULT_FEATURES)).not.toContain("image");
    expect(resolveToolbar(undefined, ALL_FEATURES)).toContain("table");
  });

  test("a toolbar drops tools whose feature is off, and tidy its separators", () => {
    const out = resolveToolbar(["|", "bold", "|", "|", "link", "|"], ["bold"]);
    expect(out).toEqual(["bold"]);
    expect(resolveToolbar(["bold", "|", "italic", "bold"], ["bold", "italic"])).toEqual([
      "bold",
      "|",
      "italic",
    ]);
  });

  test("indent follows the lists, clear follows the marks", () => {
    expect(toolEnabled("indent", ["taskList"])).toBe(true);
    expect(toolEnabled("indent", ["bold"])).toBe(false);
    expect(toolEnabled("clear", ["bold"])).toBe(true);
    expect(toolEnabled("clear", ["heading"])).toBe(false);
  });

  test("every default tool is a known tool and has a feature that turns it on", () => {
    for (const item of DEFAULT_TOOLBAR) {
      if (item !== "|") expect(toolEnabled(item, ALL_FEATURES)).toBe(true);
    }
  });

  test("shortcut keys use mod and never clash", () => {
    const keys = Object.values(TOOL_KEYS).flatMap((one) => one!.split(" "));
    expect(new Set(keys).size).toBe(keys.length);
    for (const one of keys) expect(one.startsWith("mod+")).toBe(true);
  });
});

describe("serializeValue", () => {
  test("each format", () => {
    const value = { html: "<p>a</p>", json: doc(p(t("a"))), markdown: "a" };
    expect(serializeValue(value, "html")).toBe("<p>a</p>");
    expect(serializeValue(value, "markdown")).toBe("a");
    expect(JSON.parse(serializeValue(value, "json"))).toEqual(value.json);
  });
});

describe("the block menu and the floating toolbar", () => {
  test("the menu lists the blocks of the features that are on, and always the paragraph", () => {
    expect(slashBlocks(["bold"])).toEqual(["paragraph"]);
    expect(slashBlocks(["heading", "bulletList", "codeBlock"])).toEqual([
      "paragraph",
      "heading1",
      "heading2",
      "heading3",
      "bulletList",
      "codeBlock",
    ]);
    expect(slashBlocks(ALL_FEATURES)).toContain("table");
    expect(slashBlocks(DEFAULT_FEATURES)).not.toContain("table");
  });

  test("every block has a Markdown mark to show, or none", () => {
    expect(SLASH_MARKS.heading2).toBe("##");
    expect(SLASH_MARKS.paragraph).toBe("");
    for (const block of slashBlocks(ALL_FEATURES)) expect(block in SLASH_MARKS).toBe(true);
  });

  test("the floating toolbar keeps only what the features allow", () => {
    expect(resolveToolbar(DEFAULT_FLOATING_TOOLBAR, ["bold", "link"])).toEqual([
      "bold",
      "|",
      "link",
    ]);
    expect(resolveToolbar(DEFAULT_FLOATING_TOOLBAR, ["heading"])).toEqual(["block"]);
  });
});
