// SPDX-License-Identifier: Apache-2.0
// Writes svg/<family>/<style>/<name>.svg for every icon in source/icons, and reference/golden.json.
// Usage: bun icons/reference/build-svg.ts [outDir]
import { mkdirSync } from "node:fs";
import { join } from "node:path";

import { ICON_FAMILIES, ICON_VARIANTS, toSvg } from "../../registry/okui/lib/icon-render";
import { goldenHash, goldenKey, readSourceIcons } from "./source";

const root = join(import.meta.dir, "..");
const out = process.argv[2] ?? join(root, "svg");
const icons = await readSourceIcons();
const golden: Record<string, Record<string, string>> = {};
const writes: Promise<number>[] = [];
for (const family of ICON_FAMILIES) {
  for (const variant of ICON_VARIANTS) {
    mkdirSync(join(out, family, variant), { recursive: true });
    golden[goldenKey(family, variant)] = {};
  }
}
for (const icon of icons) {
  for (const family of ICON_FAMILIES) {
    for (const variant of ICON_VARIANTS) {
      const svg = toSvg(icon, family, variant);
      writes.push(Bun.write(join(out, family, variant, `${icon.name}.svg`), svg));
      golden[goldenKey(family, variant)]![icon.name] = goldenHash(svg);
    }
  }
}
await Promise.all(writes);
await Bun.write(join(root, "reference", "golden.json"), JSON.stringify(golden, null, 2) + "\n");
console.log(`${icons.length} icons, ${writes.length} files -> ${out}`);
