// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const read = (path: string) => readFileSync(join(import.meta.dir, "../..", path), "utf8");

describe("scrollbars are off by default", () => {
  const foundation = read("registry/okui/styles/foundation.css");

  test("foundation puts the scrollbar away inside every component, and leaves the page's", () => {
    expect(foundation).toContain("[data-slot],\n  [data-slot] * {\n    scrollbar-width: none;");
    expect(foundation).toContain("[data-slot] *::-webkit-scrollbar");
    expect(foundation).not.toContain("html {");
  });

  test("ok-scrollbar brings a thin one back", () => {
    expect(foundation).toMatch(/@utility ok-scrollbar \{\s+scrollbar-width: thin;/);
  });

  test("no shipped component asks for a scrollbar outside its own switch", () => {
    const dir = join(import.meta.dir, "../../registry/okui/components");
    for (const file of readdirSync(dir)) {
      const src = readFileSync(join(dir, file), "utf8");
      expect(src.includes("[scrollbar-width:thin]")).toBe(false);
    }
  });

  test("Scroll Area native, and the scrollbar of Code Block and Gantt Chart, use ok-scrollbar", () => {
    expect(read("registry/okui/components/scroll-area.tsx")).toContain('native && "ok-scrollbar"');
    expect(read("registry/okui/components/code-block.tsx")).toContain(
      'scrollbar && "ok-scrollbar"',
    );
    expect(read("registry/okui/components/gantt-chart.tsx")).toContain("ok-scrollbar");
  });
});
