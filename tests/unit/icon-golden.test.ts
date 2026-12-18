// SPDX-License-Identifier: Apache-2.0
import { expect, test } from "bun:test";

import { goldenHash, goldenKey, readSourceIcons } from "../../icons/reference/source";
import { ICON_FAMILIES, ICON_VARIANTS, toSvg } from "../../registry/okui/lib/icon-render";

// icons/reference/golden.json is the visual reference: a hash of the SVG of every icon, family and
// style at stroke 1.5. `bun icons/reference/build-svg.ts` writes it after a drawing changes.
test("the renderer draws every icon, family and style as golden.json has it", async () => {
  const golden: Record<string, Record<string, string>> = await Bun.file(
    `${import.meta.dir}/../../icons/reference/golden.json`,
  ).json();
  const icons = await readSourceIcons();
  const got: Record<string, Record<string, string>> = {};
  let count = 0;
  for (const family of ICON_FAMILIES) {
    for (const variant of ICON_VARIANTS) {
      const hashes: Record<string, string> = {};
      for (const icon of icons) {
        hashes[icon.name] = goldenHash(toSvg(icon, family, variant));
        count++;
      }
      got[goldenKey(family, variant)] = hashes;
    }
  }
  expect(count).toBe(18_670);
  expect(got).toEqual(golden);
});
