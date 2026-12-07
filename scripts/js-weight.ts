// SPDX-License-Identifier: Apache-2.0
// Reports the JavaScript each built page loads, gzipped. Run after `next build`:
//   bun scripts/js-weight.ts
// It reads the script tags of the prerendered HTML, so the numbers are what a first visit downloads.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const NEXT = join(process.cwd(), ".next");
const HTML = join(NEXT, "server", "app");

function pages(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? pages(path) : entry.name.endsWith(".html") ? [path] : [];
  });
}

const sizes = new Map<string, number>();
function gzipSize(src: string): number {
  let size = sizes.get(src);
  if (size === undefined) {
    size = gzipSync(readFileSync(join(NEXT, src.replace(/^\/_next\//, "")))).length;
    sizes.set(src, size);
  }
  return size;
}

const rows = pages(HTML)
  .filter((file) => !file.includes("_not-found"))
  .map((file) => {
    // `noModule` scripts are the legacy polyfills; browsers that run the site never download them.
    const scripts = new Set(
      [...readFileSync(file, "utf8").matchAll(/<script([^>]+)>/g)]
        .filter((m) => !m[1]!.includes("noModule"))
        .flatMap((m) => /src="(\/_next\/[^"]+\.js)/.exec(m[1]!)?.[1] ?? []),
    );
    const total = [...scripts].reduce((sum, src) => sum + gzipSize(src), 0);
    return {
      page: file.slice(HTML.length).replace(/\.html$/, ""),
      files: scripts.size,
      kb: total / 1024,
    };
  })
  .sort((a, b) => a.page.localeCompare(b.page));

for (const row of rows) {
  console.log(
    `${row.page.padEnd(28)} ${String(row.files).padStart(3)} files  ${row.kb.toFixed(1).padStart(6)} KB gzip`,
  );
}
