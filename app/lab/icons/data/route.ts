// SPDX-License-Identifier: Apache-2.0
// The lab page draws every icon of icons/source, not only the generated modules, so the drawings are
// one static file it fetches rather than code in its bundle.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import type { LabIcon, LabSet } from "../data";

export const dynamic = "force-static";

const SOURCE = join(process.cwd(), "icons", "source");
const read = <T>(...path: string[]) =>
  JSON.parse(readFileSync(join(/* turbopackIgnore: true */ SOURCE, ...path), "utf8")) as T;

export function GET() {
  const icons: LabSet["icons"] = {};
  for (const file of readdirSync(join(/* turbopackIgnore: true */ SOURCE, "icons")).sort()) {
    if (!file.endsWith(".json")) continue;
    const { name, tags, status, note, rtl, override, families } = read<LabIcon & { name: string }>(
      "icons",
      file,
    );
    icons[name] = { tags, status, note, rtl, override, families };
  }
  const { categories } = read<Pick<LabSet, "categories">>("categories.json");
  return Response.json({ categories, icons } satisfies LabSet);
}
