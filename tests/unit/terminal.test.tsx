// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Terminal } from "../../registry/okui/components/terminal";
import { ar, en } from "../../registry/okui/lib/messages";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

describe("Terminal", () => {
  test("says what ran, in words, with the command kept left to right", () => {
    const out = html(<Terminal command="bun test" running />);
    expect(out).toContain(en.terminal.running);
    expect(out).toMatch(/<bdi dir="ltr"[^>]*>bun test<\/bdi>/);
    expect(out).toContain('data-state="running"');
    expect(out).toContain("ok-text-shimmer");
  });

  test("with no output it is a plain line, and a finished one says so", () => {
    const running = html(<Terminal command="bun test" running />);
    expect(running).not.toContain("aria-expanded");
    const done = html(<Terminal command="mkdir out" exitCode={0} />);
    expect(done).toContain(en.terminal.done);
    expect(done).toContain(en.terminal.exit("0"));
    expect(done).not.toContain("aria-expanded");
    const quiet = html(<Terminal command="true" />);
    expect(quiet).toContain(en.terminal.noOutput);
  });

  test("output makes it a line that opens, open while it runs and folded when done", () => {
    const running = html(<Terminal command="bun test" running output="1 pass" />);
    expect(running).toMatch(/aria-expanded="true"/);
    expect(running).toContain("1 pass");
    expect(running).toContain("$ bun test");
    expect(running).toContain('aria-busy="true"');
    const done = html(<Terminal command="bun test" exitCode={0} output="1 pass" />);
    expect(done).toMatch(/aria-expanded="false"/);
    expect(done).toContain('data-state="done"');
  });

  test("a failure says so, shows its code, and opens", () => {
    const out = html(<Terminal command="bun test" exitCode={1} output="1 fail" />);
    expect(out).toContain('data-state="error"');
    expect(out).toContain(en.terminal.error);
    expect(out).toContain(en.terminal.exit("1"));
    expect(out).toMatch(/aria-expanded="true"/);
    expect(out).toContain('data-status="error"');
  });

  test("ANSI escapes color the output and are not shown as text", () => {
    const out = html(<Terminal command="ls" running output={"\u001b[32mok\u001b[0m done"} />);
    expect(out).toContain("ok");
    expect(out).not.toContain("[32m");
    expect(out).not.toContain("\u001b");
  });

  test("a title replaces the written one", () => {
    const out = html(<Terminal command="bun i" exitCode={0} title="Installed the packages" />);
    expect(out).toContain("Installed the packages");
    expect(out).not.toContain(en.terminal.done);
  });

  test("a command that is still running is not a failure, whatever the code", () => {
    expect(html(<Terminal command="x" running exitCode={1} output="a" />)).toContain(
      'data-state="running"',
    );
  });

  test("uses logical classes only", () => {
    const out = html(<Terminal command="bun test" exitCode={1} output="x" />);
    expect(out).not.toMatch(/\b(ml|mr|pl|pr)-\d|text-(left|right)|rounded-(l|r)\b|border-(l|r)\b/);
  });
});

describe("messages", () => {
  test("both languages say every part", () => {
    for (const key of ["running", "done", "error", "noOutput"] as const) {
      expect(ar.terminal[key]).toMatch(/[؀-ۿ]/);
    }
    expect(ar.terminal.exit("1")).toContain("1");
    expect(ar.terminal.exit("1")).toMatch(/[؀-ۿ]/);
  });
});
