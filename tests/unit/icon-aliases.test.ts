// SPDX-License-Identifier: Apache-2.0
import { expect, test } from "bun:test";

import { readSourceIcons } from "../../icons/reference/source";
import { searchText } from "../../app/_lib/icons-view";

test("an alias is kebab-case, is not the name of an icon, and stands for one icon", async () => {
  const icons = await readSourceIcons();
  const names = new Set(icons.map((icon) => icon.name));
  const owner = new Map<string, string>();
  const wrong: string[] = [];
  for (const icon of icons) {
    for (const alias of icon.aliases ?? []) {
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(alias))
        wrong.push(`${icon.name}: ${alias} is not kebab-case`);
      if (names.has(alias)) wrong.push(`${icon.name}: ${alias} is the name of an icon`);
      const other = owner.get(alias);
      if (other) wrong.push(`${icon.name}: ${alias} is also an alias of ${other}`);
      owner.set(alias, icon.name);
    }
  }
  expect(wrong).toEqual([]);
  expect(owner.size).toBeGreaterThan(500);
});

test("the search finds an icon by an alias, spaced or not", () => {
  const text = searchText("attachment", {
    aliases: ["paperclip", "file-clip"],
    tags: { en: [], ar: [] },
  });
  expect(text).toContain("paperclip");
  expect(text).toContain("file clip");
});
