// SPDX-License-Identifier: Apache-2.0
// Examples are real files in content/examples/<item>/<name>.tsx. The preview runs the file (loaded
// by lazy-example.tsx through the item's index.ts) and the Code tab prints the same file, so what
// is shown is what runs. This module only reads source text on the server.
//
// The copy of an example (labels, placeholders, buttons, messages) is the language of the page. An
// example whose text is language has an Arabic twin, <name>.ar.tsx, next to it: the Arabic page
// runs and prints that file, and any other page the English one. A twin is a whole file, so what
// a reader copies is complete in their language.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { assertExampleName } from "./example-name";
import type { Locale } from "./locale";

export const EXAMPLES_ROOT = join(/* turbopackIgnore: true */ process.cwd(), "content", "examples");

/** The path of an example under `content/examples`, in the language of the page. */
export function exampleFile(name: string, locale: Locale = "en"): string {
  assertExampleName(name);
  const twin = `${name}.ar.tsx`;
  return locale === "ar" && existsSync(join(EXAMPLES_ROOT, twin)) ? twin : `${name}.tsx`;
}

export function examplePath(name: string, locale: Locale = "en"): string {
  return join(EXAMPLES_ROOT, exampleFile(name, locale));
}

// A line that ends in `// @outcome` feeds the Outcome block of the stage (`useOutcome`). It is part of
// the example that runs, never of the source that is printed and copied.
const OUTCOME_LINE = /\s*\/\/ @outcome\s*$/;

function fileSource(name: string, locale: Locale): string {
  return readFileSync(examplePath(name, locale), "utf8");
}

/** The source of an example as a reader copies it, without the lines for the Outcome block. */
export function exampleSource(name: string, locale: Locale = "en"): string {
  return fileSource(name, locale)
    .split("\n")
    .filter((line) => !OUTCOME_LINE.test(line))
    .join("\n");
}

/** Whether the example reports its value to the Outcome block of its stage. */
export function exampleHasOutcome(name: string, locale: Locale = "en"): boolean {
  return fileSource(name, locale)
    .split("\n")
    .some((line) => OUTCOME_LINE.test(line));
}
