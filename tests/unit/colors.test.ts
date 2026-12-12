// SPDX-License-Identifier: Apache-2.0
import { expect, test } from "bun:test";
import { join } from "node:path";

import { readPalettes, renderPalettes } from "../../scripts/colors-sync";

test("app/_lib/tailwind-colors.ts is in sync with Tailwind; run `bun run colors:sync` if this fails", async () => {
  const root = join(import.meta.dir, "../..");
  const css = await Bun.file(join(root, "node_modules/tailwindcss/theme.css")).text();
  const generated = await Bun.file(join(root, "app/_lib/tailwind-colors.ts")).text();
  // The file is formatted after it is written, so compare the numbers, not the layout.
  const digits = (text: string) => text.replace(/\s+/g, "").replace(/,(?=[\]}])/g, "");
  expect(digits(generated)).toBe(digits(renderPalettes(readPalettes(css))));
});
