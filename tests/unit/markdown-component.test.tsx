// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Markdown } from "../../registry/okui/components/markdown";
import { ar, en } from "../../registry/okui/lib/messages";

const html = (text: string, streaming = false) =>
  renderToStaticMarkup(<Markdown streaming={streaming}>{text}</Markdown>);

describe("Markdown", () => {
  test("every block of text takes the direction of its own first letter", () => {
    const out = html("# عنوان\n\nفقرة\n\n- بند\n\n> اقتباس");
    expect(out).toContain('<h1 dir="auto"');
    expect(out).toContain('<p dir="auto"');
    expect(out).toContain('<ul dir="auto"');
    expect(out).toContain('<blockquote dir="auto"');
  });

  test("inline code is always left to right", () => {
    expect(html("قم بتشغيل `bun test` الآن")).toContain('<code dir="ltr"');
  });

  test("a web link opens in a new tab and says so; a relative one does not", () => {
    const out = html("[a](https://example.com) and [b](/docs)");
    expect(out).toContain('href="https://example.com"');
    expect(out).toContain('target="_blank"');
    expect(out).toContain('rel="noopener noreferrer"');
    expect(out).toContain(en.markdown.opensInNewTab);
    expect(out.match(/target="_blank"/g)?.length).toBe(1);
  });

  test("an address that is not safe is text, and HTML is text", () => {
    const out = html("[x](javascript:alert(1)) <img src=x onerror=alert(1)> <script>1</script>");
    expect(out).not.toContain('href="javascript');
    expect(out).not.toContain("<img");
    expect(out).not.toContain("<script");
    expect(out).toContain("&lt;script&gt;");
  });

  test("fenced code goes to Code, and says when it is still being written", () => {
    const done = html("```ts\nconst a = 1;\n```");
    expect(done).toContain('data-slot="code"');
    const open = html("```ts\nconst a = 1;", true);
    expect(open).toContain("const");
    expect(open).not.toContain("```");
  });

  test("a table has a named region and column headers", () => {
    const out = html("| a | b |\n|:-|-:|\n| 1 | 2 |");
    expect(out).toContain(`aria-label="${en.markdown.table}"`);
    expect(out).toContain('scope="col"');
    expect(out).toContain("text-end");
  });

  test("a task says whether it is done", () => {
    const out = html("- [x] one\n- [ ] two");
    expect(out).toContain(`aria-label="${en.markdown.taskDone}"`);
    expect(out).toContain(`aria-label="${en.markdown.taskTodo}"`);
  });

  test("an unfinished marker never shows while streaming", () => {
    const out = html("A **bold and", true);
    expect(out).toContain("<strong");
    expect(out).not.toContain("**");
  });

  test("no letter is wrapped in an element of its own", () => {
    const out = html("مرحبا بكم في أوكي");
    expect(out).toContain("مرحبا بكم في أوكي");
  });
});

describe("messages", () => {
  test("both languages name the parts", () => {
    for (const key of ["opensInNewTab", "table", "taskDone", "taskTodo"] as const) {
      expect(en.markdown[key].length).toBeGreaterThan(0);
      expect(ar.markdown[key]).toMatch(/[؀-ۿ]/);
    }
  });
});

describe("Markdown, tables and inline code", () => {
  const table = "| a | b |\n| - | - |\n| 1 | 2 |\n| 3 | 4 |";
  test("table cells sit on the row ladder and rows take fill steps", () => {
    const out = html(table);
    expect(out).toContain("h-(--ok-markdown-row)");
    expect(out).toContain("--ok-row-md");
    expect(out).toContain("even:bg-(--ok-fill-1)");
    expect(out).not.toContain("bg-muted");
    const sm = renderToStaticMarkup(<Markdown size="sm">{table}</Markdown>);
    expect(sm).toContain("--ok-row-sm");
  });

  test("inline code is 0.9em, like the other blocks", () => {
    const out = html("a `b` c");
    expect(out).toContain("text-[0.9em]");
    expect(out).not.toContain("0.875em");
    expect(out).toContain("rounded-inner");
  });
});
