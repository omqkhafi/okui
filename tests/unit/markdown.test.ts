// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";

import {
  parseInline,
  parseMarkdown,
  safeHref,
  type MarkdownBlock,
  type MarkdownInline,
} from "../../registry/okui/lib/markdown";

// The inline tree as a compact string: [b]strong[/b], [i]em[/i], [s]del[/s], `code`, {href|text}.
const show = (nodes: MarkdownInline[]): string =>
  nodes
    .map((node) => {
      switch (node.type) {
        case "text":
          return node.value;
        case "strong":
          return `[b]${show(node.children)}[/b]`;
        case "em":
          return `[i]${show(node.children)}[/i]`;
        case "del":
          return `[s]${show(node.children)}[/s]`;
        case "code":
          return `\`${node.value}\``;
        case "link":
          return `{${node.href ?? "-"}|${show(node.children)}}`;
        case "break":
          return "<br>";
      }
    })
    .join("");

const inline = (src: string, final = true) => show(parseInline(src, final));
const types = (blocks: MarkdownBlock[]) => blocks.map((block) => block.type);

describe("inline", () => {
  test("emphasis, strong, strikethrough and code", () => {
    expect(inline("a **b** *c* ~~d~~ `e`")).toBe("a [b]b[/b] [i]c[/i] [s]d[/s] `e`");
    expect(inline("***both***")).toBe("[i][b]both[/b][/i]");
    expect(inline("a `` ` `` b")).toBe("a ``` b");
  });

  test("underscores inside a word are not emphasis", () => {
    expect(inline("snake_case_name and __bold__")).toBe("snake_case_name and [b]bold[/b]");
  });

  test("a lone marker is text", () => {
    expect(inline("2 * 3 * 4")).toBe("2 * 3 * 4");
    expect(inline("a ~ b ~~ c")).toBe("a ~ b ~~ c");
  });

  test("escapes", () => {
    expect(inline("\\*not\\* \\# \\a")).toBe("*not* # \\a");
  });

  test("links, autolinks and bare addresses", () => {
    expect(inline("[docs](https://a.dev/x)")).toBe("{https://a.dev/x|docs}");
    expect(inline("[a [b] c](/p)")).toBe("{/p|a [b] c}");
    expect(inline("see <https://a.dev> now")).toBe("see {https://a.dev|https://a.dev} now");
    expect(inline("go to https://a.dev/x.")).toBe("go to {https://a.dev/x|https://a.dev/x}.");
    expect(inline("(https://a.dev/a_(b))")).toBe("({https://a.dev/a_(b)|https://a.dev/a_(b)})");
    expect(inline("![alt](https://a.dev/i.png)")).toBe("{https://a.dev/i.png|alt}");
  });

  test("an address that is not safe is not a link", () => {
    expect(safeHref("javascript:alert(1)")).toBeNull();
    expect(safeHref("JaVaScRiPt:alert(1)")).toBeNull();
    expect(safeHref("java\tscript:alert(1)")).toBeNull();
    expect(safeHref("data:text/html,x")).toBeNull();
    expect(safeHref("vbscript:x")).toBeNull();
    expect(safeHref("//evil.example")).toBeNull();
    expect(safeHref("https://a.dev")).toBe("https://a.dev");
    expect(safeHref("mailto:a@b.dev")).toBe("mailto:a@b.dev");
    expect(safeHref("/docs")).toBe("/docs");
    expect(safeHref("#usage")).toBe("#usage");
    expect(safeHref("docs/page")).toBe("docs/page");
    expect(inline("[x](javascript:alert(1))")).toBe("{-|x}");
  });

  test("raw HTML stays text", () => {
    expect(inline("<script>alert(1)</script> <b>x</b>")).toBe("<script>alert(1)</script> <b>x</b>");
  });

  test("line breaks", () => {
    expect(inline("a  \nb")).toBe("a<br>b");
    expect(inline("a\\\nb")).toBe("a<br>b");
    expect(inline("a\nb")).toBe("a b");
  });

  test("Arabic text and mixed direction are left alone", () => {
    expect(inline("**مرحبا** بك في `bun test`")).toBe("[b]مرحبا[/b] بك في `bun test`");
    expect(inline("الملف_الأول_هنا")).toBe("الملف_الأول_هنا");
  });
});

describe("inline while text is arriving", () => {
  test("an open marker is closed at the end, and never shows", () => {
    expect(inline("a **bold", false)).toBe("a [b]bold[/b]");
    expect(inline("a *it", false)).toBe("a [i]it[/i]");
    expect(inline("a ~~gone", false)).toBe("a [s]gone[/s]");
    expect(inline("a `co", false)).toBe("a `co`");
    expect(inline("a **bold *and", false)).toBe("a [b]bold [i]and[/i][/b]");
  });

  test("a marker with nothing after it yet is hidden", () => {
    expect(inline("a **", false)).toBe("a ");
    expect(inline("a *", false)).toBe("a ");
    expect(inline("a `", false)).toBe("a ");
  });

  test("a half-typed link shows its text only", () => {
    expect(inline("[docs](https://a.d", false)).toBe("docs");
    expect(inline("see [docs", false)).toBe("see docs");
    expect(inline("[docs]", false)).toBe("[docs]");
  });

  test("when the text is final an open marker is just text", () => {
    expect(inline("a **bold", true)).toBe("a **bold");
  });
});

describe("blocks", () => {
  test("headings", () => {
    const [h1, h3, none] = parseMarkdown("# One\n\n### Three ###\n\n####### seven");
    expect(h1).toMatchObject({ type: "heading", level: 1 });
    expect(h3).toMatchObject({ type: "heading", level: 3 });
    expect(none?.type).toBe("paragraph");
    expect(types(parseMarkdown("#hashtag"))).toEqual(["paragraph"]);
  });

  test("paragraphs, rules and quotes", () => {
    const blocks = parseMarkdown("a\nb\n\n---\n\n> q1\n> q2\n\nafter");
    expect(types(blocks)).toEqual(["paragraph", "rule", "blockquote", "paragraph"]);
    const quote = blocks[2];
    expect(quote?.type === "blockquote" && types(quote.children)).toEqual(["paragraph"]);
  });

  test("a fence keeps its text exactly, and says when it is not closed", () => {
    const [done] = parseMarkdown('```ts title="a.ts"\nconst a = 1;\n  b();\n```');
    expect(done).toMatchObject({
      type: "code",
      language: "ts",
      value: "const a = 1;\n  b();",
      complete: true,
    });
    const [open] = parseMarkdown("```bash\nbun test\n- not a list\n# not a heading", {
      streaming: true,
    });
    expect(open).toMatchObject({ type: "code", complete: false });
    expect(open?.type === "code" && open.value).toBe("bun test\n- not a list\n# not a heading");
    const [tilde] = parseMarkdown("~~~\n```\n~~~");
    expect(tilde?.type === "code" && tilde.value).toBe("```");
  });

  test("a longer fence is closed only by an equal or longer one", () => {
    const [block] = parseMarkdown("````md\n```js\nx\n```\n````");
    expect(block?.type === "code" && block.value).toBe("```js\nx\n```");
  });

  test("lists: bullets, numbers, tasks and nesting", () => {
    const [list] = parseMarkdown("- a\n- b\n  - c\n  - d\n- [x] e\n- [ ] f");
    expect(list?.type).toBe("list");
    if (list?.type !== "list") return;
    expect(list.ordered).toBe(false);
    expect(list.items.length).toBe(4);
    expect(list.items[1]?.children.map((block) => block.type)).toEqual(["paragraph", "list"]);
    expect(list.items[2]?.checked).toBe(true);
    expect(list.items[3]?.checked).toBe(false);
    expect(list.items[0]?.checked).toBeNull();

    const [ordered] = parseMarkdown("3. x\n4. y");
    expect(ordered).toMatchObject({ type: "list", ordered: true, start: 3 });
  });

  test("a model's nesting under a number is read, whatever the indent", () => {
    for (const indent of ["  ", "   ", "    "]) {
      const [list] = parseMarkdown(`1. one\n${indent}- a\n${indent}- b\n2. two`);
      expect(list?.type === "list" && list.items.length).toBe(2);
      const first = list?.type === "list" ? list.items[0] : undefined;
      expect(first?.children.map((block) => block.type)).toEqual(["paragraph", "list"]);
    }
  });

  test("a list holds a fenced block", () => {
    const [list] = parseMarkdown("1. Run:\n   ```sh\n   bun test\n   ```\n2. Done");
    const first = list?.type === "list" ? list.items[0] : undefined;
    expect(first?.children.map((block) => block.type)).toEqual(["paragraph", "code"]);
  });

  test("a bullet interrupts a paragraph, a number other than one does not", () => {
    expect(types(parseMarkdown("text\n- item"))).toEqual(["paragraph", "list"]);
    expect(types(parseMarkdown("text\n2. item"))).toEqual(["paragraph"]);
  });

  test("tables", () => {
    const [table] = parseMarkdown("| a | b |\n|:--|--:|\n| 1 | `x\\|y` |\n| 2 |");
    expect(table?.type).toBe("table");
    if (table?.type !== "table") return;
    expect(table.align).toEqual(["start", "end"]);
    expect(table.header.map(show)).toEqual(["a", "b"]);
    expect(table.rows.map((row) => row.map(show))).toEqual([
      ["1", "`x|y`"],
      ["2", ""],
    ]);
    // Without a row of dashes it is a paragraph.
    expect(types(parseMarkdown("| a | b |\n| 1 | 2 |"))).toEqual(["paragraph"]);
  });

  test("every block keeps its source", () => {
    const blocks = parseMarkdown("# T\n\nbody\n\n- a\n- b");
    expect(blocks.map((block) => block.source)).toEqual(["# T", "body", "- a\n- b"]);
  });
});

describe("streaming", () => {
  const DOCUMENT = [
    "# Title with **bold**",
    "",
    "Some *emphasis*, `code`, a [link](https://example.com/a_b) and ~~strike~~.",
    "",
    "1. First",
    "   - nested **item**",
    "2. Second",
    "",
    "> a quote",
    "",
    "| a | b |",
    "| - | - |",
    "| 1 | 2 |",
    "",
    "```ts",
    "const a = `x`; // **not bold**",
    "```",
    "",
    "الفقرة العربية مع **خط عريض** و`كود`.",
  ].join("\n");

  test("every prefix of a document reads, and its finished blocks never change", () => {
    let previous: MarkdownBlock[] = [];
    for (let end = 0; end <= DOCUMENT.length; end++) {
      const blocks = parseMarkdown(DOCUMENT.slice(0, end), { streaming: true });
      // All blocks but the last are the ones the reader already has.
      for (let index = 0; index < previous.length - 1; index++) {
        expect(blocks[index]?.source).toBe(previous[index]?.source);
      }
      previous = blocks;
    }
    expect(types(previous)).toEqual([
      "heading",
      "paragraph",
      "list",
      "blockquote",
      "table",
      "code",
      "paragraph",
    ]);
  });

  test("an open marker never reaches the text of any prefix", () => {
    const text = "Some **bold and *both* words** and `code` and ~~gone~~ end";
    for (let end = 1; end <= text.length; end++) {
      const [block] = parseMarkdown(text.slice(0, end), { streaming: true });
      const shown = block?.type === "paragraph" ? show(block.children) : "";
      // Markers that were written appear only as structure, never as text.
      const plain = shown.replace(/\[\/?[bis]\]|`/g, "");
      expect(plain).not.toMatch(/[*~]/);
    }
  });

  test("the same text read whole and read in chunks agrees", () => {
    const whole = JSON.stringify(parseMarkdown(DOCUMENT));
    const streamed = JSON.stringify(parseMarkdown(DOCUMENT, { streaming: true }));
    expect(streamed).toBe(whole);
  });

  test("never throws, on anything", () => {
    const junk = [
      "",
      "\n\n\n",
      "```",
      "|",
      "|-|",
      "- ",
      "1.",
      "> ",
      "[](",
      "![](",
      "<",
      "\\",
      "**",
      "~~~",
      "* * *",
      "\u0000",
      "\r\n\r\n",
    ];
    for (const text of junk) {
      expect(() => parseMarkdown(text)).not.toThrow();
      expect(() => parseMarkdown(text, { streaming: true })).not.toThrow();
    }
    for (let seed = 0; seed < 300; seed++) {
      let value = "";
      const alphabet = "*_~`[]()<>!#-+|:.\n \\abc1>";
      let state = seed + 1;
      for (let n = 0; n < 60; n++) {
        state = (state * 1103515245 + 12345) & 0x7fffffff;
        value += alphabet[state % alphabet.length];
      }
      expect(() => parseMarkdown(value)).not.toThrow();
      expect(() => parseMarkdown(value, { streaming: true })).not.toThrow();
    }
  });
});
