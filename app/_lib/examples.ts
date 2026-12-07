// SPDX-License-Identifier: Apache-2.0
// Examples are real files in content/examples/<item>/<name>.tsx. The preview imports the file
// and the Code tab prints the same file, so what is shown is what runs.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ComponentType } from "react";

export const EXAMPLES_ROOT = join(/* turbopackIgnore: true */ process.cwd(), "content", "examples");

/** `name` is "<item>/<name>", for example "icon/basic". */
export function examplePath(name: string): string {
  if (!/^[a-z0-9-]+\/[a-z0-9-]+$/.test(name)) throw new Error(`Invalid example name "${name}"`);
  return join(EXAMPLES_ROOT, `${name}.tsx`);
}

export function exampleSource(name: string): string {
  return readFileSync(examplePath(name), "utf8");
}

export async function loadExample(name: string): Promise<ComponentType> {
  examplePath(name);
  const loaded = (await import(`../../content/examples/${name}.tsx`)) as {
    default: ComponentType;
  };
  return loaded.default;
}
