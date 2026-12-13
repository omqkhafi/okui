// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { readSourceIcon } from "../../icons/reference/source";
import { ICON_LIST } from "../../scripts/icons-list";
import { iconExportName } from "../../app/_lib/icon-items";
import { iconModulesDir } from "../../scripts/icons-sync";
import { root } from "./helpers/files";

function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory())
      return entry.name === ".work" || path === iconModulesDir ? [] : sources(path);
    return /\.(tsx?|mdx)$/.test(entry.name) ? [path] : [];
  });
}

describe("icon modules", () => {
  test("registry/okui/lib/icons holds exactly the listed icons", () => {
    expect(readdirSync(iconModulesDir).sort()).toEqual(
      ICON_LIST.map((name) => `${name}.ts`).sort(),
    );
  });

  test("each module is its source drawing: run `bun run icons:sync` after a change", async () => {
    for (const name of ICON_LIST) {
      const source = await readSourceIcon(name);
      const loaded = await import(join(iconModulesDir, `${name}.ts`));
      expect(Object.keys(loaded)).toEqual([iconExportName(name)]);
      expect(loaded[iconExportName(name)]).toEqual({
        name,
        ...(source.rtl ? { rtl: source.rtl } : {}),
        ...(source.override ? { override: source.override } : {}),
        families: source.families,
      });
    }
  });

  test("every listed icon is imported somewhere", () => {
    const imported = new Set(
      ["registry", "app", "content", "tests"]
        .flatMap((dir) => sources(join(root, dir)))
        .flatMap((file) =>
          [...readFileSync(file, "utf8").matchAll(/@\/lib\/okui\/icons\/([a-z0-9-]+)/g)].map(
            (match) => match[1]!,
          ),
        ),
    );
    expect(ICON_LIST.filter((name) => !imported.has(name))).toEqual([]);
  });
});
