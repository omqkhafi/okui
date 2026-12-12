// SPDX-License-Identifier: Apache-2.0
// Writes the registry item of every icon, and of every subcategory, into the built registry. It runs
// after `shadcn build`, as the second half of `bun run registry:build`.
//
// These items are built and never committed: they are a pure function of icons/source, as public/r is
// of registry/. Committed, they would be some 1,700 modules that change in bulk with every redraw and as
// many entries in registry.json. The module text comes from the same generator and formatter as the
// committed modules of registry/okui/lib/icons, so an icon installed twice is the same file twice.
import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
  ICON_GROUP_PREFIX,
  ICON_ITEM_DEPENDENCIES,
  ICON_ITEM_PREFIX,
  iconFile,
  iconGroupName,
  iconItemName,
  iconWords,
} from "../app/_lib/icon-items";
import { readIconCategories } from "../app/_lib/icon-set";
import { readSourceIcons, type SourceIcon } from "../icons/reference/source";
import { iconModule } from "./icons-sync";

const root = join(import.meta.dir, "..");

type Item = {
  $schema: string;
  name: string;
  type: "registry:lib";
  title: string;
  description: string;
  registryDependencies: string[];
  files: { path: string; content: string; type: string; target: string }[];
  meta: { license: string };
};

/** The formatted text of each icon's module, by name. */
export async function formattedModules(icons: readonly SourceIcon[]): Promise<Map<string, string>> {
  const dir = await mkdtemp(join(tmpdir(), "okui-icons-"));
  try {
    await Promise.all(
      icons.map((icon) => Bun.write(join(dir, `${icon.name}.ts`), iconModule(icon))),
    );
    // Run from the repository, so the binary and its configuration are the ones `icons:sync` uses.
    await Bun.$`bun --bun oxfmt -c ${join(root, ".oxfmtrc.json")} ${dir}`.cwd(root).quiet();
    const texts = await Promise.all(
      icons.map(async (icon) => {
        const text = await Bun.file(join(dir, `${icon.name}.ts`)).text();
        return [icon.name, text] as const;
      }),
    );
    return new Map(texts);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

/** Every icon item, then every subcategory item. */
export async function iconRegistryItems(): Promise<Item[]> {
  const icons = await readSourceIcons();
  const categories = readIconCategories();
  const modules = await formattedModules(icons);
  const file = (name: string) => {
    const content = modules.get(name);
    if (content === undefined) throw new Error(`categories.json names an unknown icon: ${name}`);
    return { ...iconFile(name), content };
  };
  const item = (name: string, title: string, description: string, names: string[]): Item => ({
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name,
    type: "registry:lib",
    title,
    description,
    registryDependencies: ICON_ITEM_DEPENDENCIES,
    files: names.map(file),
    meta: { license: "Apache-2.0" },
  });
  return [
    ...icons.map((icon) =>
      item(
        iconItemName(icon.name),
        `${iconWords(icon.name).join(" ")} icon`,
        `The ${icon.name} icon of the OKUI set. Tags: ${icon.tags.en.join(", ")}.`,
        [icon.name],
      ),
    ),
    ...categories.flatMap((category) =>
      category.subcategories.map((sub) =>
        item(
          iconGroupName(sub.id),
          `${sub.name.en} icons`,
          `The ${sub.icons.length} icons of ${category.name.en}, ${sub.name.en}.`,
          sub.icons,
        ),
      ),
    ),
  ];
}

const isIconItem = (name: string) =>
  name.startsWith(ICON_ITEM_PREFIX) || name.startsWith(ICON_GROUP_PREFIX);

/** Writes the items into `out` and lists them in its registry index. */
export async function buildIconRegistry(out: string): Promise<number> {
  const items = await iconRegistryItems();
  await Promise.all(
    items.map((entry) => Bun.write(join(out, `${entry.name}.json`), `${JSON.stringify(entry)}\n`)),
  );
  // Then the items of icons that are gone. In this order a server reading `out` never misses one.
  const written = new Set(items.map((entry) => `${entry.name}.json`));
  for (const file of await readdir(out)) {
    if (isIconItem(file) && file.endsWith(".json") && !written.has(file)) await rm(join(out, file));
  }
  const indexPath = join(out, "registry.json");
  const index: { items: { name: string }[] } = await Bun.file(indexPath).json();
  index.items = [
    ...index.items.filter((entry) => !isIconItem(entry.name)),
    // The index lists the files of an item without their text.
    ...items.map(({ name, type, title, description, registryDependencies, files, meta }) => ({
      name,
      type,
      title,
      description,
      registryDependencies,
      files: files.map((file) => ({ path: file.path, type: file.type, target: file.target })),
      meta,
    })),
  ];
  await Bun.write(indexPath, `${JSON.stringify(index, null, 2)}\n`);
  return items.length;
}

if (import.meta.main) {
  const count = await buildIconRegistry(join(root, "public", "r"));
  console.log(`${count} icon items -> public/r`);
}
