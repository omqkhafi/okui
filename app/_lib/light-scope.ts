// SPDX-License-Identifier: Apache-2.0
import { readFileSync } from "node:fs";
import { join } from "node:path";

// The neutral theme defines light colors on :root and dark colors on .dark. A preview that is
// light inside a dark page needs the :root values on a class too, so this derives `.light` from the
// shipped file instead of keeping a second copy of the tokens.
export function lightScopeCss(): string {
  const css = readFileSync(
    join(/* turbopackIgnore: true */ process.cwd(), "registry/okui/styles/theme-neutral.css"),
    "utf8",
  );
  const body = /:root\s*\{([^}]*)\}/.exec(css)?.[1];
  if (!body) throw new Error("theme-neutral.css has no :root block");
  return `.light{${body.replace(/\s+/g, " ").trim()}}`;
}
