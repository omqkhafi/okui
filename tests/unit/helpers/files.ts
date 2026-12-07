// SPDX-License-Identifier: Apache-2.0
import { readdirSync } from "node:fs";
import { join } from "node:path";

import { parseCss } from "../../../scripts/css";

export const root = join(import.meta.dir, "..", "..", "..");
export const shippedRoot = join(root, "registry", "okui");

export function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

export function shippedFiles(): string[] {
  return walk(shippedRoot);
}

export async function readStyle(name: string) {
  return parseCss(await Bun.file(join(shippedRoot, "styles", name)).text());
}
