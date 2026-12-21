// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { join } from "node:path";

import {
  added,
  closure,
  installBytes,
  itemSizes,
  packageName,
  parseBudgets,
  report,
  type Measures,
  type RegistryItem,
} from "../../scripts/perf-report";

const file = (target: string, content: string) => ({ path: target, target, content });
const items = new Map<string, RegistryItem>(
  [
    { name: "base", files: [file("lib/a.ts", "export const a = 1;")] },
    { name: "mid", registryDependencies: ["@okui/base"], files: [file("lib/b.ts", "b")] },
    { name: "top", registryDependencies: ["@okui/mid", "@okui/base"], css: { ":root": {} } },
    { name: "icon-x", files: [file("lib/x.ts", "x")] },
  ].map((item) => [item.name, item]),
);

describe("item sizes", () => {
  test("the closure holds every registry dependency once", () => {
    expect(
      closure("top", items)
        .map((item) => item.name)
        .sort(),
    ).toEqual(["base", "mid", "top"]);
  });

  test("a missing dependency is an error, not a smaller number", () => {
    const broken = new Map([["a", { name: "a", registryDependencies: ["@okui/gone"] }]]);
    expect(() => closure("a", broken)).toThrow("gone");
  });

  test("a target installed by two items counts once, and merged CSS counts", () => {
    const twice = [items.get("base")!, { ...items.get("base")!, name: "copy" }];
    expect(installBytes(twice)).toBe(installBytes([items.get("base")!]));
    expect(installBytes(closure("top", items))).toBeGreaterThan(
      installBytes(closure("mid", items)),
    );
  });

  test("single icons are not rows", () => {
    expect(Object.keys(itemSizes(items))).toEqual(["base", "mid", "top"]);
  });
});

test("package names lose their version, scoped or not", () => {
  expect(packageName("@ui-sdk/core@0.1.0")).toBe("@ui-sdk/core");
  expect(packageName("motion@15.0.3")).toBe("motion");
  expect(packageName("@scope/name")).toBe("@scope/name");
  expect(added(["a", "b"], ["a"])).toEqual(["b"]);
});

test("PERF.md holds the three budgets", async () => {
  const budgets = parseBudgets(await Bun.file(join(import.meta.dir, "../../PERF.md")).text());
  expect(budgets.itemKb).toBeGreaterThan(0);
  expect(budgets.iconBytes).toBeGreaterThan(0);
  expect(budgets.newDependencies).toBe(0);
  expect(() => parseBudgets("")).toThrow("item-kb");
});

describe("the report", () => {
  const budgets = { itemKb: 1, iconBytes: 100, newDependencies: 0 };
  const icons = [{ family: "rounded", style: "stroke", icons: 2, bytes: 300 }];
  const base: Measures = { items: { a: 500, old: 10 }, icons, dependencies: ["motion"] };
  const head: Measures = { items: { a: 2000, b: 5 }, icons, dependencies: ["left-pad", "motion"] };

  test("flags what is over budget, the changes and the new dependencies", () => {
    const text = report(head, base, budgets, "main");
    expect(text).toContain("| a | 2.0 KB | +1.5 KB | 1 KB | ⚠️ over |");
    expect(text).toContain("| b | 0.0 KB | new | 1 KB | under |");
    expect(text).toContain("⚠️ `left-pad`");
    expect(text).toContain("Items removed: old");
    expect(text).toContain("| rounded / stroke | 2 | 0.3 KB | 0 | 150 B | 100 B | ⚠️ over |");
  });

  test("says so when there is no base", () => {
    const text = report(head, null, budgets, "main");
    expect(text).toContain("no base");
    expect(text).toContain("| a | 2.0 KB | n/a |");
  });
});
