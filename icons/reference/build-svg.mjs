// SPDX-License-Identifier: Apache-2.0
// Writes svg/<family>/<style>/<name>.svg for every icon in source/icons, and reference/golden.json.
// Usage: bun reference/build-svg.mjs [outDir]      (node works too)
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { FAMILIES, STYLES, toSvg } from "./render.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = process.argv[2] ?? join(root, "svg");
const dir = join(root, "source", "icons");
const names = readdirSync(dir)
  .filter((f) => f.endsWith(".json"))
  .sort();
const golden = {};
let count = 0;
for (const family of FAMILIES) {
  for (const style of STYLES) {
    mkdirSync(join(out, family, style), { recursive: true });
    golden[`${family}/${style}`] = {};
  }
}
for (const file of names) {
  const icon = JSON.parse(readFileSync(join(dir, file), "utf8"));
  for (const family of FAMILIES) {
    for (const style of STYLES) {
      const svg = toSvg(icon, family, style);
      writeFileSync(join(out, family, style, `${icon.name}.svg`), svg);
      golden[`${family}/${style}`][icon.name] = createHash("sha256")
        .update(svg)
        .digest("hex")
        .slice(0, 10);
      count += 1;
    }
  }
}
writeFileSync(join(root, "reference", "golden.json"), JSON.stringify(golden, null, 2) + "\n");
console.log(`${names.length} icons, ${count} files -> ${out}`);
