// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { declarations, parseCss, toRegistryCss, type RegistryCss } from "../../scripts/css";

const root = join(import.meta.dir, "../..");
const registry = JSON.parse(readFileSync(join(root, "registry.json"), "utf8")) as {
  items: { name: string; css?: RegistryCss }[];
};

const read = (name: string) =>
  parseCss(readFileSync(join(root, "registry/okui/styles", name), "utf8"));

/** Every custom property of a style file, by the chain of rules it sits in. */
function customProps(nodes: ReturnType<typeof parseCss>, path: string[] = []) {
  const out: { path: string[]; prop: string; value: string }[] = [];
  for (const [prop, value] of Object.entries(declarations(nodes)))
    if (prop.startsWith("--")) out.push({ path, prop, value });
  for (const node of nodes)
    if (node.kind === "rule") out.push(...customProps(node.children, [...path, node.prelude]));
  return out;
}

function lookup(css: RegistryCss, path: string[]) {
  let at: RegistryCss | string | undefined = css;
  for (const key of path) at = typeof at === "object" ? at[key] : undefined;
  return typeof at === "object" ? at : undefined;
}

describe.each([
  ["foundation", "foundation.css"],
  ["chart-tokens", "chart-tokens.css"],
])("registry item %s", (item, file) => {
  const css = registry.items.find((entry) => entry.name === item)!.css!;
  test("holds every custom property of its source with the same value", () => {
    const props = customProps(read(file)).filter((p) => !p.path.includes("@theme inline"));
    expect(props.length).toBeGreaterThan(0);
    const wrong = props.filter((p) => lookup(css, p.path)?.[p.prop] !== p.value);
    expect(wrong.map((p) => `${p.path.join(" > ")}: ${p.prop}`)).toEqual([]);
  });
});

describe("toRegistryCss", () => {
  test("merges sibling blocks with the same prelude, in source order", () => {
    const css = toRegistryCss(
      parseCss(
        "@layer ok { :where(:root) { --a: 1; } .x { color: red; } :where(:root) { --b: 2; } }",
      ),
    );
    expect(css).toEqual({
      "@layer ok": { ":where(:root)": { "--a": "1", "--b": "2" }, ".x": { color: "red" } },
    });
  });
  test("throws when a property gets two different values", () => {
    expect(() => toRegistryCss(parseCss(":root { --a: 1; } :root { --a: 2; }"))).toThrow(/--a/);
  });
  test("accepts the same value twice", () => {
    expect(toRegistryCss(parseCss(":root { --a: 1; } :root { --a: 1; }"))).toEqual({
      ":root": { "--a": "1" },
    });
  });
});
