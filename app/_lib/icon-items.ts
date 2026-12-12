// SPDX-License-Identifier: Apache-2.0
// The names and file layout of the registry's icon items: one item per icon of the set and one per
// subcategory. They are built into public/r by scripts/icons-registry.ts and are not written into
// registry.json, so everything that needs to know about them (the sync of component dependencies,
// the Manual install tab, the Icons page and the tests) reads it from here. Pure.

export const ICON_ITEM_PREFIX = "icon-";
export const ICON_GROUP_PREFIX = "icons-";

/** The words of an icon's name, each with a capital: `home-add` is `Home`, `Add`. */
export const iconWords = (icon: string) =>
  icon.split("-").map((word) => word.slice(0, 1).toUpperCase() + word.slice(1));

/** The name a module exports: `home-add` is `HomeAddIcon`. */
export const iconExportName = (icon: string) => `${iconWords(icon).join("")}Icon`;

/** The registry item of one icon: `home-add` is `icon-home-add`. */
export const iconItemName = (icon: string) => `${ICON_ITEM_PREFIX}${icon}`;

/** The registry item that brings every icon of a subcategory: `icons-commerce`. */
export const iconGroupName = (subcategory: string) => `${ICON_GROUP_PREFIX}${subcategory}`;

/** Where icon modules are installed, under the project's aliases. */
export const ICONS_DIR = "lib/okui/icons/";

/** The one file of an icon, and where it is installed. */
export const iconFile = (icon: string) => ({
  path: `registry/okui/lib/icons/${icon}.ts`,
  type: "registry:lib",
  target: `${ICONS_DIR}${icon}.ts`,
});

/** What every icon item depends on: the component and the renderer the data is drawn with. */
export const ICON_ITEM_DEPENDENCIES = ["@okui/icon"];

/** The item of one icon, without the text of its file. */
export const iconItem = (icon: string) => ({
  name: iconItemName(icon),
  type: "registry:lib",
  files: [iconFile(icon)],
  registryDependencies: ICON_ITEM_DEPENDENCIES,
});

/** An item's dependencies without the icons, which `registry:sync` adds from what it imports. */
export const ownDependencies = (dependencies: readonly string[] | undefined) =>
  dependencies?.filter((dependency) => !dependency.startsWith(`@okui/${ICON_ITEM_PREFIX}`));

/** The names of the icons a source file imports, in the order they first appear. */
export function iconImports(source: string): string[] {
  return [
    ...new Set(
      [...source.matchAll(/from "@\/lib\/okui\/icons\/([a-z0-9-]+)"/g)].map((match) => match[1]!),
    ),
  ];
}

/** The icon an item name stands for, or `null` when it is not the item of one icon. */
export function iconOfItem(item: string): string | null {
  return item.startsWith(ICON_ITEM_PREFIX) ? item.slice(ICON_ITEM_PREFIX.length) : null;
}

/** The files of an install, the icon modules apart: they are listed together. */
export function splitIconFiles<T extends { item: string }>(files: readonly T[]) {
  return {
    icons: files.filter((file) => iconOfItem(file.item) !== null),
    rest: files.filter((file) => iconOfItem(file.item) === null),
  };
}
