// SPDX-License-Identifier: Apache-2.0
// Reading icons/source, for the tools and tests. Nothing shipped imports it.
import { readdirSync } from "node:fs";
import { join } from "node:path";

import type { IconData, IconFamily, IconVariant } from "../../registry/okui/lib/icon-render";

/** One file of icons/source/icons: the drawing, and what the set says about it. */
export type SourceIcon = IconData & {
  category: string;
  subcategory: string;
  /** Other names people look for this icon under. None is the name of an icon, and none is used twice. */
  aliases?: string[];
  tags: { en: string[]; ar: string[] };
  status?: "review";
  note?: string;
  /** The set the drawing is adapted from, whose notice its module keeps. */
  adapted?: "hugeicons";
};

export const sourceDir = join(import.meta.dir, "..", "source");

export async function readSourceIcon(name: string): Promise<SourceIcon> {
  return Bun.file(join(sourceDir, "icons", `${name}.json`)).json();
}

/** Every icon, in file name order. */
export async function readSourceIcons(): Promise<SourceIcon[]> {
  const files = readdirSync(join(sourceDir, "icons"))
    .filter((file) => file.endsWith(".json"))
    .sort();
  return Promise.all(files.map((file) => readSourceIcon(file.slice(0, -".json".length))));
}

export const goldenKey = (family: IconFamily, variant: IconVariant) => `${family}/${variant}`;

export const goldenHash = (svg: string) =>
  new Bun.CryptoHasher("sha256").update(svg).digest("hex").slice(0, 10);
