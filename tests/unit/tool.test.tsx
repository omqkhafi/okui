// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Tool, toolText, type ToolState } from "../../registry/okui/components/tool";
import { ar, en } from "../../registry/okui/lib/messages";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

describe("toolText", () => {
  test("text as it is, anything else as JSON", () => {
    expect(toolText("a b")).toEqual({ code: "a b", language: "text" });
    expect(toolText({ a: 1 })).toEqual({ code: '{\n  "a": 1\n}', language: "json" });
    expect(toolText(3)).toEqual({ code: "3", language: "json" });
    expect(toolText(null)).toEqual({ code: "null", language: "json" });
  });
  test("a value that cannot be written still shows", () => {
    const loop: Record<string, unknown> = {};
    loop.self = loop;
    expect(toolText(loop).language).toBe("text");
    expect(toolText(undefined).code).toBe("undefined");
  });
});

describe("Tool", () => {
  const STATES: [ToolState, string][] = [
    ["pending", en.tool.pending],
    ["approval", en.tool.approval],
    ["running", en.tool.running],
    ["done", en.tool.done],
    ["error", en.tool.error],
    ["denied", en.tool.denied],
  ];

  test("the title says the state in words, then the name", () => {
    for (const [state, phrase] of STATES) {
      const out = html(<Tool name="search_files" state={state} />);
      expect(out).toContain(`data-state="${state}"`);
      expect(out).toContain(phrase);
      expect(out).toContain("search_files");
    }
  });

  test("the name is code, kept left to right", () => {
    const out = html(<Tool name="search_files" state="done" />);
    expect(out).toMatch(/<bdi dir="ltr"[^>]*>search_files<\/bdi>/);
  });

  test("only a running call shimmers, and a failed one is marked as an error", () => {
    expect(html(<Tool name="a" state="running" />)).toContain("ok-text-shimmer");
    expect(html(<Tool name="a" state="done" />)).not.toContain("ok-text-shimmer");
    expect(html(<Tool name="a" state="error" />)).toContain('data-status="error"');
    expect(html(<Tool name="a" state="approval" />)).toContain('data-status="pending"');
  });

  test("with nothing to show it is a plain line", () => {
    const out = html(<Tool name="a" state="running" />);
    expect(out).not.toContain("aria-expanded");
    expect(out).not.toContain("<button");
  });

  test("with input or output it is a line that opens", () => {
    expect(html(<Tool name="a" state="done" input={{ q: 1 }} />)).toContain("aria-expanded");
    expect(html(<Tool name="a" state="done" output="x" />)).toContain("aria-expanded");
    expect(html(<Tool name="a" state="error" error="boom" />)).toContain("aria-expanded");
  });

  test("it opens while running and on a failure, and folds when done", () => {
    expect(html(<Tool name="a" state="running" input="x" />)).toMatch(/aria-expanded="true"/);
    expect(html(<Tool name="a" state="error" error="boom" />)).toMatch(/aria-expanded="true"/);
    expect(html(<Tool name="a" state="done" input="x" output="y" />)).toMatch(
      /aria-expanded="false"/,
    );
  });

  test("the sections are labelled, and show what was given", () => {
    const out = html(
      <Tool name="a" state="error" input={{ q: "cats" }} output="partial" error="timed out" />,
    );
    expect(out).toContain(en.tool.inputLabel);
    expect(out).toContain(en.tool.outputLabel);
    expect(out).toContain(en.tool.errorLabel);
    expect(out).toContain("cats");
    expect(out).toContain("partial");
    expect(out).toContain("timed out");
  });

  test("an element for output is drawn as it is", () => {
    const out = html(<Tool name="a" state="running" output={<em data-x="yes">custom</em>} />);
    expect(out).toContain('data-x="yes"');
  });

  test("a title replaces the written one, and a description follows it", () => {
    const out = html(<Tool name="a" state="done" title="Searched 12 files" description="0.4 s" />);
    expect(out).toContain("Searched 12 files");
    expect(out).toContain("0.4 s");
    expect(out).not.toContain(en.tool.done);
  });

  test("uses logical classes only", () => {
    const out = html(<Tool name="a" state="error" input="x" output="y" error="z" />);
    expect(out).not.toMatch(/\b(ml|mr|pl|pr)-\d|text-(left|right)|rounded-(l|r)\b|border-(l|r)\b/);
  });
});

describe("messages", () => {
  test("both languages say every state", () => {
    for (const key of Object.keys(en.tool) as (keyof typeof en.tool)[]) {
      expect(ar.tool[key]).toMatch(/[؀-ۿ]/);
    }
  });
});
