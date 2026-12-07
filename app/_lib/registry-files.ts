// SPDX-License-Identifier: Apache-2.0
// What installing an item by hand involves, read from registry.json and the built items in
// public/r, so the Manual instructions on a page can never drift from what the CLI installs.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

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

// The built item holds the file text the CLI sends; before `registry:build` ran, the source file does.
function countLines(item: string, file: RegistryFile): number {
  const built = join(/* turbopackIgnore: true */ ROOT, "public", "r", `${item}.json`);
  let text: string | undefined;
  if (existsSync(built)) {
    const files = (
      JSON.parse(readFileSync(built, "utf8")) as { files?: { path: string; content?: string }[] }
    ).files;
    text = files?.find((entry) => entry.path === file.path)?.content;
  }
  text ??= readFileSync(join(/* turbopackIgnore: true */ ROOT, file.path), "utf8");
  return text.replace(/\n$/, "").split("\n").length;
}

/** The files and dependencies of an item and of the registry items it depends on. */
export function getInstallPlan(name: string): InstallPlan {
  const registry = readRegistry();
  const order: string[] = [];
  const visit = (current: string) => {
    if (order.includes(current)) return;
    const item = registry.find((entry) => entry.name === current);
    if (!item) throw new Error(`registry.json has no item "${current}"`);
    for (const dependency of item.registryDependencies ?? [])
      visit(dependency.replace(/^@okui\//, ""));
    order.push(current);
  };
  visit(name);
  const items = order.map((current) => registry.find((entry) => entry.name === current)!);
  return {
    items: order,
    files: items.flatMap((item) =>
      (item.files ?? []).map((file) => ({
        item: item.name,
        source: file.path,
        target: file.target ?? file.path,
        lines: countLines(item.name, file),
      })),
    ),
    dependencies: [...new Set(items.flatMap((item) => item.dependencies ?? []))],
  };
}
