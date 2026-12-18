// SPDX-License-Identifier: Apache-2.0
// Reading icons/source for the site, at build time: the Icons page and the lab page are sent the
// whole set as one static JSON file, so no drawing is code in any page's scripts.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { iconGroupName } from "./icon-items";
import type { IconSet, SetCategory, SetIcon } from "./icons-view";
import type { Locale } from "./locale";
import { installToken } from "./site";

const SOURCE = join(/* turbopackIgnore: true */ process.cwd(), "icons", "source");

const read = <T>(...path: string[]) =>
  JSON.parse(readFileSync(join(/* turbopackIgnore: true */ SOURCE, ...path), "utf8")) as T;

export function readIconCategories(): SetCategory[] {
  return read<{ categories: SetCategory[] }>("categories.json").categories;
}

/** Every group that installs as one item, for the table of the Icons page and its twin. */
export const iconGroupRows = (locale: Locale) =>
  readIconCategories().flatMap((category) =>
    category.subcategories.map((sub) => ({
      name: sub.name[locale],
      token: installToken(iconGroupName(sub.id)),
      count: sub.icons.length,
    })),
  );

/** Every icon. `review` keeps the designer's marks, which only the lab page shows. */
export function readIconSet({ review = false } = {}): IconSet {
  const icons: Record<string, SetIcon> = {};
  for (const file of readdirSync(join(/* turbopackIgnore: true */ SOURCE, "icons")).sort()) {
    if (!file.endsWith(".json")) continue;
    const { name, aliases, tags, status, note, rtl, override, families } = read<
      SetIcon & { name: string }
    >("icons", file);
    icons[name] = {
      ...(aliases ? { aliases } : null),
      tags,
      rtl,
      override,
      families,
      ...(review ? { status, note } : null),
    };
  }
  return { categories: readIconCategories(), icons };
}
