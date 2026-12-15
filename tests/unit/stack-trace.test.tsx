// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { StackTrace } from "../../registry/okui/components/stack-trace";
import { ar, en } from "../../registry/okui/lib/messages";
import { isInternalFrame, parseStack } from "../../registry/okui/lib/stack-trace";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

const V8 = `TypeError: Cannot read properties of undefined (reading 'id')
    at getUser (/app/src/users.ts:42:17)
    at async Promise.all (index 0)
    at new Foo (/app/node_modules/react/index.js:10:2)
    at render (/app/node_modules/react-dom/index.js:5:1)
    at /app/src/main.ts:3:1
    at node:internal/modules/run_main:12:3`;

const GECKO = `boom@https://a.test/app.js:10:5
@https://a.test/b.js:1:1
walk@[native code]`;

describe("parseStack", () => {
  test("reads the header and the frames of a V8 stack", () => {
    const parsed = parseStack(V8);
    expect(parsed.name).toBe("TypeError");
    expect(parsed.message).toBe("Cannot read properties of undefined (reading 'id')");
    expect(parsed.frames).toHaveLength(6);
    expect(parsed.frames[0]).toMatchObject({
      fn: "getUser",
      file: "/app/src/users.ts",
      line: 42,
      column: 17,
    });
  });

  test("a frame with no function, an async one and a constructor", () => {
    const parsed = parseStack(V8);
    expect(parsed.frames[4]).toMatchObject({ file: "/app/src/main.ts", line: 3 });
    expect(parsed.frames[4]?.fn).toBeUndefined();
    expect(parsed.frames[1]?.fn).toBe("async Promise.all");
    expect(parsed.frames[2]?.fn).toBe("new Foo");
  });

  test("reads Firefox and Safari frames", () => {
    const parsed = parseStack(`Error: x\n${GECKO}`);
    expect(parsed.frames).toHaveLength(3);
    expect(parsed.frames[0]).toMatchObject({
      fn: "boom",
      file: "https://a.test/app.js",
      line: 10,
      column: 5,
    });
    expect(parsed.frames[1]?.fn).toBeUndefined();
    expect(parsed.frames[2]).toMatchObject({ native: true, internal: true });
  });

  test("marks packages, the runtime and the bundler as not yours", () => {
    const parsed = parseStack(V8);
    expect(parsed.frames.map((frame) => frame.internal)).toEqual([
      false,
      false,
      true,
      true,
      false,
      true,
    ]);
    expect(isInternalFrame({ file: "webpack-internal:///./x.js", native: false })).toBe(true);
    expect(isInternalFrame({ file: "C:\\app\\node_modules\\a\\b.js", native: false })).toBe(true);
    expect(isInternalFrame({ file: "/app/src/a.ts", native: false })).toBe(false);
  });

  test("a rule of your own replaces the default", () => {
    const parsed = parseStack(V8, (frame) => frame.file?.includes("/users") ?? false);
    expect(parsed.frames[0]?.internal).toBe(true);
    expect(parsed.frames[2]?.internal).toBe(false);
  });

  test("a header with several lines keeps them, and one with no name has none", () => {
    expect(parseStack("Error: a\nb\n    at f (x.ts:1:1)").message).toBe("a\nb");
    const none = parseStack("something went wrong\n    at f (x.ts:1:1)");
    expect(none.name).toBe("");
    expect(none.message).toBe("something went wrong");
  });

  test("text with no frames is all header, and a Windows path is not cut", () => {
    expect(parseStack("Error: nothing").frames).toEqual([]);
    expect(parseStack("Error: a\n    at f (C:\\app\\a.ts:3:4)").frames[0]).toMatchObject({
      file: "C:\\app\\a.ts",
      line: 3,
      column: 4,
    });
  });
});

describe("StackTrace", () => {
  test("is a closed line with the error and the number of frames", () => {
    const out = html(<StackTrace error={V8} />);
    expect(out).toContain("TypeError: Cannot read properties of undefined");
    expect(out).toContain(en.stackTrace.frames(6));
    expect(out).toMatch(/aria-expanded="false"/);
    expect(out).toContain('data-status="error"');
    expect(out).toContain(`<span class="sr-only">${en.stackTrace.error}: </span>`);
  });

  test("opened, it lists your frames and folds each run of the others", () => {
    const out = html(<StackTrace error={V8} defaultOpen />);
    expect(out.match(/data-slot="stack-frame"/g)?.length).toBe(3);
    expect(out.match(/data-slot="stack-run"/g)?.length).toBe(2);
    expect(out).toContain(en.stackTrace.showInternal(2));
    expect(out).toContain(en.stackTrace.showInternal(1));
    expect(out).toContain("/app/src/users.ts:42:17");
    expect(out).not.toContain("node_modules/react/index.js");
  });

  test("foldInternal off lists every frame, as does a stack with none of yours", () => {
    const all = html(<StackTrace error={V8} defaultOpen foldInternal={false} />);
    expect(all.match(/data-slot="stack-frame"/g)?.length).toBe(6);
    expect(all).not.toContain('data-slot="stack-run"');
    const library = html(
      <StackTrace error={"Error: x\n    at a (/app/node_modules/a.js:1:1)"} defaultOpen />,
    );
    expect(library).toContain('data-slot="stack-frame"');
    expect(library).not.toContain('data-slot="stack-run"');
  });

  test("a frame of yours leads to its file when frameHref gives an address", () => {
    const out = html(
      <StackTrace
        error={V8}
        defaultOpen
        frameHref={(frame) => `vscode://file${frame.file}:${frame.line}`}
      />,
    );
    expect(out).toContain('href="vscode://file/app/src/users.ts:42"');
    expect(out).not.toContain("node_modules/react/index.js");
  });

  test("onFrameClick makes a button of a frame, and plain text is plain", () => {
    const pressed = html(<StackTrace error={V8} defaultOpen onFrameClick={() => {}} />);
    expect(pressed).toMatch(/<button[^>]*>(<span[^>]*>)?\/app\/src\/users\.ts:42:17/);
    const plain = html(<StackTrace error={V8} defaultOpen />);
    expect(plain).not.toMatch(/<a [^>]*href/);
    expect(plain).not.toMatch(/<button[^>]*>(<span[^>]*>)?\/app\/src\/users\.ts/);
  });

  test("takes an error object and prefers its own name and message", () => {
    const out = html(<StackTrace error={{ name: "RangeError", message: "Too deep", stack: V8 }} />);
    expect(out).toContain("RangeError: Too deep");
  });

  test("a message with several lines shows all of them when opened", () => {
    const out = html(
      <StackTrace error={"Error: first\nsecond line\n    at f (x.ts:1:1)"} defaultOpen />,
    );
    expect(out).toContain("second line");
    expect(out.indexOf("Error: first")).toBeLessThan(out.indexOf("second line"));
  });

  test("with no frames it says so, and has a copy button either way", () => {
    const none = html(<StackTrace error="Error: nothing" defaultOpen />);
    expect(none).toContain(en.stackTrace.noFrames);
    expect(none).not.toContain("0 frames");
    expect(html(<StackTrace error={V8} defaultOpen />)).toContain(en.stackTrace.copy);
  });

  test("the location stays left to right and uses logical classes only", () => {
    const out = html(<StackTrace error={V8} defaultOpen />);
    expect(out).toMatch(
      /<li[^>]*data-slot="stack-frame"[^>]*dir="ltr"|<li[^>]*dir="ltr"[^>]*data-slot="stack-frame"/,
    );
    expect(out).not.toMatch(/\b(ml|mr|pl|pr)-\d|text-(left|right)|rounded-(l|r)\b|border-(l|r)\b/);
  });
});

describe("messages", () => {
  test("counts have the Arabic forms", () => {
    expect(en.stackTrace.frames(1)).toBe("1 frame");
    expect(en.stackTrace.frames(12)).toBe("12 frames");
    expect(ar.stackTrace.frames(1)).toBe("إطار واحد");
    expect(ar.stackTrace.frames(2)).toBe("إطاران");
    expect(ar.stackTrace.frames(5)).toBe("5 إطارات");
    expect(ar.stackTrace.frames(12)).toBe("12 إطارًا");
    expect(ar.stackTrace.showInternal(3)).toContain("3 إطارات");
    expect(ar.stackTrace.hideInternal(1)).toContain("إطار واحد");
    expect(ar.stackTrace.showInternal(2)).toBe("إظهار إطارين من المكتبات");
  });

  test("both languages say every part", () => {
    for (const key of ["copy", "copied", "copyFailed", "error", "noFrames"] as const) {
      expect(ar.stackTrace[key]).toMatch(/[\u0600-\u06FF]/);
    }
  });
});
