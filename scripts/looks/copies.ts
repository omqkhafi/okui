// SPDX-License-Identifier: Apache-2.0
// Look strings that are written out in more than one file.
import { Glob } from "bun";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { root } from "./shared";

/** The shared name a copied look string could take, from what it sets. */
export function suggest(text: string) {
  if (text.includes("outline-none")) return "`FIELD_FOCUS` (one focus map for the text fields)";
  if (text.includes("bg-card")) return "`SURFACE_LOOK` (already in use-field-look)";
  if (
    /bg-secondary|bg-popover|shadow-lg/.test(text) ||
    text.includes("border-transparent shadow-none")
  )
    return "`POPUP_LOOK` (new, in use-field-look)";
  if (text.includes("bg-muted")) return "`FIELD_LOOK` (new, in use-field-look)";
  return "`FIELD_LOOK`";
}

/** Every `outline:`, `soft:` and `bare:` string in a look map that appears in two or more files. */
export function copiedLooks() {
  const seen = new Map<string, Set<string>>();
  for (const file of new Glob("registry/okui/{components,lib,hooks}/**/*.{ts,tsx}").scanSync({
    cwd: root,
  })) {
    const lines = readFileSync(join(root, file), "utf8").split("\n");
    lines.forEach((line, i) => {
      const match = /^\s*(outline|soft|bare|muted):\s*(?:`|")(.{12,})(?:`|"),?\s*$/.exec(line);
      if (!match) return;
      const key = `${match[1]}: ${match[2]}`;
      seen.set(key, (seen.get(key) ?? new Set()).add(`${file}:${i + 1}`));
    });
  }
  const copies = [...seen].filter(
    ([, files]) => new Set([...files].map((f) => f.split(":")[0])).size > 1,
  );
  return copies.sort((a, b) => b[1].size - a[1].size);
}
