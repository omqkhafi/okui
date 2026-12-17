// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { join } from "node:path";

import postcss, { type AtRule, type Container, type Declaration, type Rule } from "postcss";
import { compile } from "tailwindcss";
import { transformCss } from "@shadcn/registry/internal/updaters/update-css";

// A registry item's `css` is not copied as text: the shadcn CLI turns it into rules and writes them out
// again into the consumer's stylesheet, and it writes some shapes out wrong:
//
//   - a rule nested in an at-rule that is itself nested in a rule (`@utility x { @variant v { &[a], &[b] { … } } }`)
//     comes out as an empty `@variant v {}` and a `@variant v[a], &[b] { … }` (the marquee fade, which broke
//     the consumer's build);
//   - an at-rule nested in a nested rule (`@utility x { &[a] { @variant rtl { … } } }`) is lifted to the
//     `@utility` itself and loses its selector, so it applies to every rule of the utility.
//
//   - an at-rule with declarations under an `@utility` (`@utility x { @variant rtl { … } }`) is written
//     out, but the CLI looks for it as a rule when the item is written again, finds none, and adds it
//     once more: every install of an item that depends on the foundation grew the CSS.
//
// What the CLI keeps, and keeps once: declarations, rules by their selector (`&:where([dir="rtl"], …)`
// stands for `rtl`), and a top-level `@media` with its rules. A query a utility needs is a top-level one.
//
// This runs the CLI's own writer over each item's `css`. Tailwind accepts some of the broken output, so
// compiling it is not enough: the written stylesheet must hold every declaration at the same nesting
// (the same chain of selectors and at-rules) as the item's source, and nothing else. The result is also
// compiled, as a consumer's build does.

const root = join(import.meta.dir, "..", "..");
const registry = await Bun.file(join(root, "registry.json")).json();

type Source = { [key: string]: string | Source };
type Item = { name: string; css?: Source };
const items = (registry.items as Item[]).filter((item) => item.css);

const BASE = '@import "tailwindcss";\n';

const space = (text: string) => text.replace(/\s+/g, " ").trim();

// Every declaration of the source as `chain | property: value`, the chain being the keys above it.
function declarations(source: Source, chain: string[] = []): string[] {
  return Object.entries(source).flatMap(([key, value]) =>
    typeof value === "string"
      ? [`${chain.join(" > ")} | ${key}: ${space(value)}`]
      : declarations(value, [...chain, space(key)]),
  );
}

// The same list read from the written CSS.
function written(css: string): string[] {
  const out: string[] = [];
  const name = (node: Container) =>
    node.type === "rule"
      ? space((node as Rule).selector)
      : node.type === "atrule"
        ? space(`@${(node as AtRule).name} ${(node as AtRule).params}`)
        : "";
  postcss.parse(css).walkDecls((decl: Declaration) => {
    const chain: string[] = [];
    for (let node = decl.parent; node && node.type !== "root"; node = node.parent) {
      chain.unshift(name(node as Container));
    }
    out.push(
      `${chain.join(" > ")} | ${decl.prop}: ${space(decl.value)}${decl.important ? " !important" : ""}`,
    );
  });
  return out;
}

async function build(css: string): Promise<string> {
  const compiler = await compile(css, {
    base: root,
    loadStylesheet: async (id, base) => {
      if (id !== "tailwindcss") throw new Error(`unexpected import ${id} from ${base}`);
      const path = join(root, "node_modules/tailwindcss/index.css");
      return {
        path,
        base: join(root, "node_modules/tailwindcss"),
        content: await Bun.file(path).text(),
      };
    },
  });
  return compiler.build([]);
}

describe("registry css as a consumer's build sees it", () => {
  test("some items carry css", () => {
    expect(items.length).toBeGreaterThan(0);
  });

  for (const item of items) {
    test(`${item.name}: the CLI writes every declaration where the source has it, and Tailwind compiles it`, async () => {
      const css = await transformCss(BASE, item.css as never);
      expect(written(css).sort()).toEqual(declarations(item.css as Source).sort());
      await build(css);
    });

    // Every item that depends on the foundation installs it again, so its css is written over itself.
    test(`${item.name}: writing it over itself changes nothing`, async () => {
      const once = await transformCss(BASE, item.css as never);
      expect(await transformCss(once, item.css as never)).toBe(once);
    });
  }
});
