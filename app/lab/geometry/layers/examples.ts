// SPDX-License-Identifier: Apache-2.0
// Which docs examples the layers case draws: every file of `content/examples/<item>/`, by item and
// language. The Arabic page draws the examples that have an Arabic twin. One list, so the lab page
// and the spec read the same files.
import { readdirSync } from "node:fs";
import { join } from "node:path";

export const LAYER_LOCALES = ["en", "ar"] as const;
export type LayerLocale = (typeof LAYER_LOCALES)[number];

const ROOT = join(/* turbopackIgnore: true */ process.cwd(), "content", "examples");

/** The examples of an item for a language, by name (`overview`), in file order. */
export function layerExamples(item: string, locale: LayerLocale): string[] {
  const files = readdirSync(join(ROOT, item)).filter(
    (file) => file.endsWith(".tsx") && file !== "index.tsx",
  );
  const english = files
    .filter((file) => !file.endsWith(".ar.tsx"))
    .map((file) => file.slice(0, -4));
  if (locale === "en") return english.sort();
  const twins = new Set(
    files.filter((file) => file.endsWith(".ar.tsx")).map((file) => file.slice(0, -7)),
  );
  return english.filter((name) => twins.has(name)).sort();
}

/** Every item that has examples. */
export function layerItems(): string[] {
  return readdirSync(ROOT, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}
