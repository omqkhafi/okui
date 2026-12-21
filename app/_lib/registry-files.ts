// SPDX-License-Identifier: Apache-2.0
// What installing an item by hand involves, read from registry.json and the source files it names,
// which `shadcn build` sends as they are, so the Manual instructions on a page can never drift from
// what the CLI installs.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { iconItem, iconOfItem } from "./icon-items";

const ROOT = process.cwd();

type RegistryFile = { path: string; target?: string };
type RegistryItem = {
  name: string;
  files?: RegistryFile[];
  dependencies?: string[];
  registryDependencies?: string[];
};

export type InstallFile = {
  /** The registry item the file belongs to. */
  item: string;
  source: string;
  target: string;
  lines: number;
};

export type InstallPlan = {
  /** Item names to fetch from /r, the item itself last. */
  items: string[];
  files: InstallFile[];
  /** npm packages, with the versions the registry pins. */
  dependencies: string[];
};

function readRegistry(): RegistryItem[] {
  const file = join(/* turbopackIgnore: true */ ROOT, "registry.json");
  return (JSON.parse(readFileSync(file, "utf8")) as { items: RegistryItem[] }).items;
}

function countLines(file: RegistryFile): number {
  const text = readFileSync(join(/* turbopackIgnore: true */ ROOT, file.path), "utf8");
  return text.replace(/\n$/, "").split("\n").length;
}

/** The files and dependencies of an item and of the registry items it depends on. */
export function getInstallPlan(name: string): InstallPlan {
  const registry = readRegistry();
  // The item of one icon is built from icons/source and is not in registry.json (icon-items.ts).
  const find = (current: string): RegistryItem => {
    const item = registry.find((entry) => entry.name === current);
    if (item) return item;
    const icon = iconOfItem(current);
    if (!icon) throw new Error(`registry.json has no item "${current}"`);
    return iconItem(icon);
  };
  const order: string[] = [];
  const visiting = new Set<string>();
  const visit = (current: string) => {
    if (order.includes(current)) return;
    if (visiting.has(current))
      throw new Error(`registry.json has a dependency cycle at "${current}"`);
    visiting.add(current);
    const item = find(current);
    for (const dependency of item.registryDependencies ?? [])
      visit(dependency.replace(/^@okui\//, ""));
    visiting.delete(current);
    order.push(current);
  };
  visit(name);
  const items = order.map(find);
  // Two items can ship one helper, such as the digit functions. It is one file to copy.
  const files = new Map<string, InstallFile>();
  for (const item of items) {
    for (const file of item.files ?? []) {
      const target = file.target ?? file.path;
      if (files.has(target)) continue;
      files.set(target, {
        item: item.name,
        source: file.path,
        target,
        lines: countLines(file),
      });
    }
  }
  return {
    items: order,
    files: [...files.values()],
    dependencies: [...new Set(items.flatMap((item) => item.dependencies ?? []))],
  };
}
