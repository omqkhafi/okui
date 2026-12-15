// SPDX-License-Identifier: Apache-2.0
import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";

import { parseCss, type CssNode } from "../../../scripts/css";

// ---- File snapshots -------------------------------------------------------------------------

export type Snapshot = Record<string, string>;
export type SnapshotDiff = { added: string[]; changed: string[]; removed: string[] };

const SKIP = new Set(["node_modules", ".next", ".git", "next-env.d.ts", "tsconfig.tsbuildinfo"]);

async function walk(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries
      .filter((entry) => !SKIP.has(entry.name))
      .map((entry) =>
        entry.isDirectory()
          ? walk(join(dir, entry.name))
          : Promise.resolve([join(dir, entry.name)]),
      ),
  );
  return nested.flat();
}

export async function snapshot(dir: string): Promise<Snapshot> {
  const files = await walk(dir);
  const out: Snapshot = {};
  for (const file of files.sort()) {
    out[relative(dir, file)] = Bun.hash(await readFile(file)).toString(16);
  }
  return out;
}

export function diffSnapshots(before: Snapshot, after: Snapshot): SnapshotDiff {
  return {
    added: Object.keys(after).filter((path) => !(path in before)),
    changed: Object.keys(after).filter((path) => path in before && before[path] !== after[path]),
    removed: Object.keys(before).filter((path) => !(path in after)),
  };
}

// ---- CSS ------------------------------------------------------------------------------------

// Minified output drops the last `;` in a block, which `parseCss` would lose.
export function parse(css: string): CssNode[] {
  return parseCss(css.replace(/\}/g, ";}"));
}

export async function compiledCss(dir: string): Promise<string> {
  const files = (await walk(join(dir, ".next", "static"))).filter((file) => file.endsWith(".css"));
  if (files.length === 0) throw new Error(`no compiled CSS under ${dir}/.next/static`);
  return (await Promise.all(files.sort().map((file) => readFile(file, "utf8")))).join("\n");
}

export type CssEntry = { path: string; prop: string; value: string };

// Every declaration (and bodiless statement) as `path { prop: value }`, so a rule moving or two
// blocks merging does not read as a change. `path` is the chain of at-rules and selectors.
export function flatten(nodes: CssNode[], path: string[] = []): CssEntry[] {
  return nodes.flatMap((node): CssEntry[] => {
    if (node.kind === "decl")
      return [{ path: path.join(" | "), prop: node.prop, value: node.value }];
    if (node.kind === "statement") return [{ path: path.join(" | "), prop: node.text, value: "" }];
    // A minifier merges rules with equal bodies into one selector list, and a new utility can
    // regroup an old one. Each selector is its own path, so a regrouping is not a change.
    const selectors = node.prelude.startsWith("@") ? [node.prelude] : splitSelectors(node.prelude);
    return selectors.flatMap((selector) => flatten(node.children, [...path, selector]));
  });
}

function splitSelectors(list: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < list.length; i++) {
    const char = list[i];
    if (char === "\\") i++;
    else if (char === "(" || char === "[") depth++;
    else if (char === ")" || char === "]") depth--;
    else if (char === "," && depth === 0) {
      parts.push(list.slice(start, i).trim());
      start = i + 1;
    }
  }
  parts.push(list.slice(start).trim());
  return parts;
}

const key = (entry: CssEntry) => `${entry.path} { ${entry.prop}: ${entry.value} }`;

export function diffCss(before: string, after: string) {
  const a = new Map(flatten(parse(before)).map((entry) => [key(entry), entry]));
  const b = new Map(flatten(parse(after)).map((entry) => [key(entry), entry]));
  return {
    added: [...b].filter(([k]) => !a.has(k)).map(([, entry]) => entry),
    removed: [...a].filter(([k]) => !b.has(k)).map(([, entry]) => entry),
  };
}

// The shadow scale foundation sets on purpose: Tailwind's --shadow-* tokens and the utilities built on
// them. It is the one place where an install changes how a host's existing classes look.
export const isShadowScale = (entry: CssEntry) =>
  entry.prop.startsWith("--shadow-") ||
  /^@layer utilities \| (?:[^|]*\| )?\.shadow-/.test(entry.path);

// What the items may add to a host's compiled CSS: --ok-* properties, the chart tokens, ok-* rules and
// the layer order statement.
export function isOkEntry(entry: CssEntry): boolean {
  if (entry.prop.startsWith("--ok-")) return true;
  if (entry.prop.startsWith("--chart-") && entry.path.startsWith("@layer ok")) return true;
  if (/^@layer\s+(ui-sdk|ok)(\s*,\s*(ui-sdk|ok))*$/.test(entry.prop)) return true;
  // The rule that hides scrollbars inside OKUI components. It is scoped to [data-slot], which no host
  // element has, so it changes no pixel of the host's own page.
  if (
    /^@layer ok \| \[data-slot\](?: \*)?(?: ?::-webkit-scrollbar)?$/.test(entry.path) &&
    (entry.prop === "scrollbar-width" || entry.prop === "display")
  )
    return true;
  return /\.ok-|\[data-ok-|@keyframes ok-/.test(entry.path);
}

// Button's classes compile to Tailwind utilities, and so does anything else the host's scan finds in
// the packages the item installs. A utility is scoped to a class name that nothing in the host uses
// yet, so it changes no existing pixel.
const isUtility = (entry: CssEntry) => entry.path.startsWith("@layer utilities | ");

// What Tailwind writes beside a utility so that it works: the registrations of its own --tw-*
// properties and the keyframes of its animate-* utilities. Nothing reads them until the class is used.
const isUtilitySupport = (entry: CssEntry) =>
  entry.path.startsWith("@layer properties | ") ||
  /^@property --tw-|^@keyframes (spin|ping|pulse|bounce)( \||$)/.test(entry.path);

// Tailwind also emits a theme variable once CSS refers to it with var(). The ok block refers to
// --radius-sm/xl/3xl, and a utility to its own color or spacing, so those host theme variables
// appear too. They change nothing on their own.
export function unexpectedAdditions(added: CssEntry[]): CssEntry[] {
  const referenced = new Set(
    added
      .filter((entry) => isOkEntry(entry) || isUtility(entry))
      .flatMap((entry) => [...entry.value.matchAll(/var\((--[\w-]+)/g)].map((m) => m[1])),
  );
  return added.filter(
    (entry) =>
      !isOkEntry(entry) &&
      !isUtility(entry) &&
      !isUtilitySupport(entry) &&
      !(
        /^@layer theme \| (@supports [^|]+ \| )?:(root|host)$/.test(entry.path) &&
        referenced.has(entry.prop)
      ),
  );
}

export const describeEntry = key;

export type SourceNode = { id: string; json: string };

// Top-level nodes of a CSS source file that exist only in `after` or only in `before` (multiset difference).
export function diffSource(before: string, after: string) {
  const nodes = (source: string): SourceNode[] =>
    parse(source).map((node) => ({
      id: node.kind === "rule" ? node.prelude : node.kind === "statement" ? node.text : node.prop,
      json: JSON.stringify(node),
    }));
  const minus = (a: SourceNode[], b: SourceNode[]) => {
    const rest = [...b];
    return a.filter((node) => {
      const index = rest.findIndex((other) => other.json === node.json);
      if (index < 0) return true;
      rest.splice(index, 1);
      return false;
    });
  };
  const [a, b] = [nodes(before), nodes(after)];
  return { added: minus(b, a), removed: minus(a, b) };
}
