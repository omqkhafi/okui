// SPDX-License-Identifier: Apache-2.0
import { readFileSync } from "node:fs";

import { parseCss, type CssNode } from "../../../scripts/css";
import { stripComments } from "./classes";
import { relShipped } from "./design-rules";
import { shippedFiles } from "./files";

// Every `--ok-*` custom property that shipped code declares or reads. The style files are read with
// the repo's CSS parser (scripts/css.ts); TypeScript is read as text with its comments blanked,
// because the names sit in class strings (`[--ok-button-gap:0.5rem]`, `h-(--ok-control-md)`), in style
// objects (`{ "--ok-breadcrumb-max": v }`) and in template strings (`--ok-control-${size}-px`).
//
// A name written with a `${…}` is a pattern: `--ok-control-${size}-px` stands for every name of that
// shape, so a template read keeps the tokens it can reach in use.

export type TokenUse = {
  /** The name as written, with `${…}` left in. */
  name: string;
  kind: "declare" | "read";
  /** Relative to registry/okui: `components/button.tsx`, `styles/foundation.css`. */
  file: string;
};

const NAME = /--ok-[a-z0-9-]*(?:\$\{[^}]*\}[a-z0-9-]*)*/g;

/** A name that may hold `${…}` as a pattern for the names it can stand for. */
export function namePattern(name: string): RegExp {
  return new RegExp(`^${name.replace(/\$\{[^}]*\}/g, "[a-z0-9-]+").replace(/-$/, "-[a-z0-9-]*")}$`);
}

function fromCss(nodes: CssNode[], file: string, out: TokenUse[]) {
  for (const node of nodes) {
    if (node.kind === "decl") {
      if (node.prop.startsWith("--ok-")) out.push({ name: node.prop, kind: "declare", file });
      for (const match of node.value.matchAll(NAME))
        out.push({ name: match[0], kind: "read", file });
    } else if (node.kind === "statement") {
      for (const match of node.text.matchAll(NAME))
        out.push({ name: match[0], kind: "read", file });
    } else {
      for (const match of node.prelude.matchAll(NAME))
        out.push({ name: match[0], kind: "read", file });
      fromCss(node.children, file, out);
    }
  }
}

/**
 * The name is given a value where it is followed by a colon (`[--ok-x:1rem]`, `--ok-x: 1rem`), is the
 * quoted key of a style object, is a computed key (`["--ok-x" as string]`) or is set with setProperty.
 * Anything else is a read: `var(--ok-x)`, `h-(--ok-x)`, `getPropertyValue("--ok-x")`, a name in a map.
 */
export function tokenUsesOf(source: string, file: string): TokenUse[] {
  const text = stripComments(source);
  const out: TokenUse[] = [];
  for (const match of text.matchAll(NAME)) {
    const end = match.index! + match[0].length;
    const after = text.slice(end, end + 8);
    const before = text.slice(Math.max(0, match.index! - 40), match.index!);
    const declare =
      after.startsWith(":") ||
      /^[`"']\]?\s*:/.test(after) ||
      /^[`"']\s+as\b/.test(after) ||
      /setProperty\(\s*[`"']$/.test(before);
    out.push({ name: match[0], kind: declare ? "declare" : "read", file });
  }
  return out;
}

let cache: TokenUse[] | undefined;
export function tokenUses(): TokenUse[] {
  if (cache) return cache;
  const out: TokenUse[] = [];
  for (const path of shippedFiles()) {
    const file = relShipped(path);
    if (file.startsWith("lib/icons/")) continue;
    const source = readFileSync(path, "utf8");
    if (path.endsWith(".css")) fromCss(parseCss(source), file, out);
    else if (/\.tsx?$/.test(path)) out.push(...tokenUsesOf(source, file));
  }
  cache = out;
  return out;
}

/** The names the style files declare: foundation.css, chart-tokens.css and theme-neutral.css. */
export function styleTokens(uses = tokenUses()): Set<string> {
  return new Set(
    uses
      .filter((use) => use.kind === "declare" && use.file.startsWith("styles/"))
      .map((use) => use.name),
  );
}

/** The names foundation.css declares: the tokens of the system. */
export function foundationTokens(uses = tokenUses()): Set<string> {
  return new Set(
    uses
      .filter((use) => use.kind === "declare" && use.file === "styles/foundation.css")
      .map((use) => use.name),
  );
}
