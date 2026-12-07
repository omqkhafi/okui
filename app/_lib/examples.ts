// SPDX-License-Identifier: Apache-2.0
// Examples are real files in content/examples/<item>/<name>.tsx. The preview runs the file (loaded
// by lazy-example.tsx through the item's index.ts) and the Code tab prints the same file, so what
// is shown is what runs. This module only reads source text on the server.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { assertExampleName } from "./example-name";

export const EXAMPLES_ROOT = join(/* turbopackIgnore: true */ process.cwd(), "content", "examples");

export function examplePath(name: string): string {
  assertExampleName(name);
  return join(EXAMPLES_ROOT, `${name}.tsx`);
}

export function exampleSource(name: string): string {
  return readFileSync(examplePath(name), "utf8");
}
