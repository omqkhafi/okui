// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readdirSync } from "node:fs";

import { EXAMPLES_ROOT, exampleHasOutcome, exampleSource } from "../../app/_lib/examples";

describe("Outcome block", () => {
  test("lines that feed it run in the example but are not in the printed source", () => {
    expect(exampleHasOutcome("calendar/basic")).toBe(true);
    const source = exampleSource("calendar/basic");
    expect(source).not.toMatch(/outcome|Outcome/);
    expect(source).toContain('defaultValue="2026-11-12"');
  });

  test("an example that reports nothing has no block", () => {
    expect(exampleHasOutcome("calendar/controlled")).toBe(false);
  });

  test("no printed source of any example mentions the Outcome hook", () => {
    for (const item of readdirSync(EXAMPLES_ROOT, { withFileTypes: true })) {
      if (!item.isDirectory()) continue;
      for (const file of readdirSync(`${EXAMPLES_ROOT}/${item.name}`)) {
        const match = /^(.+)\.tsx$/.exec(file);
        if (!match || match[1]!.endsWith(".ar")) continue;
        for (const locale of ["en", "ar"] as const) {
          expect(exampleSource(`${item.name}/${match[1]}`, locale)).not.toMatch(
            /useOutcome|@outcome/,
          );
        }
      }
    }
  });
});

describe("formatOutcome", () => {
  test("every kind of value is text the colorizer reads, with no value turned into null", async () => {
    const { formatOutcome } = await import("../../app/_components/mdx/outcome");
    expect(formatOutcome("se")).toBe('"se"');
    expect(formatOutcome(12)).toBe("12");
    expect(formatOutcome(null)).toBe("null");
    expect(formatOutcome(undefined)).toBe("undefined");
    expect(formatOutcome(Number.NaN)).toBe("NaN");
    expect(formatOutcome(10n)).toBe("10");
    expect(formatOutcome(["a", undefined])).toBe('[\n  "a",\n  undefined\n]');
    expect(formatOutcome({ a: Infinity })).toBe('{\n  "a": Infinity\n}');
  });
});
