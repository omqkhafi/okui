// SPDX-License-Identifier: Apache-2.0
// Copies the CSS source files in registry/okui/styles into registry.json, so the
// stylesheet has one source of truth. Run with `bun run registry:sync`.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { iconImports, iconItemName, ownDependencies } from "../app/_lib/icon-items";
import { DEFAULT_PRESET } from "../app/_lib/preset-code";
import { presetItem } from "../app/_lib/preset-item";
import { DEFAULT_CHOICE, generateTheme, themeCss, themeItems } from "../app/_lib/theme-gen";
import { declarations, findRule, parseCss, toRegistryCss, type RegistryCss } from "./css";

const root = join(import.meta.dir, "..");

async function readStyle(name: string) {
  return parseCss(await Bun.file(join(root, "registry/okui/styles", name)).text());
}

export async function foundationCss(): Promise<RegistryCss> {
  const css = toRegistryCss(await readStyle("foundation.css"));
  // The Tailwind variables go in the item's cssVars.theme, as the theme items do, and not in css.
  delete css["@theme inline"];
  return css;
}

/** The Tailwind theme variables of foundation.css (the shadow scale), without their dashes. */
export async function foundationTheme(): Promise<Record<string, string>> {
  const rule = declarations(findRule(await readStyle("foundation.css"), "@theme inline"));
  return Object.fromEntries(Object.entries(rule).map(([name, value]) => [name.slice(2), value]));
}

/**
 * The chart tokens of chart-tokens.css, as the item's `css`. Not `cssVars`: the installer would write
 * them into the host's own :root, .dark and @theme inline.
 */
export async function chartTokensCss(): Promise<RegistryCss> {
  return toRegistryCss(await readStyle("chart-tokens.css"));
}

/** The text of registry/okui/styles/theme-neutral.css: the neutral theme, from the generator. */
export function neutralThemeFile(): string {
  return `/* SPDX-License-Identifier: Apache-2.0 */\n${themeCss(generateTheme(DEFAULT_CHOICE))}\n`;
}

/**
 * The dependencies of an item, with one `@okui/icon-<name>` for each icon its files import, so
 * installing a component brings the icons it draws and no other.
 */
export function withIconDependencies(item: Record<string, unknown>): string[] | undefined {
  const own = ownDependencies(item.registryDependencies as string[] | undefined);
  const files = (item.files as { path: string }[] | undefined) ?? [];
  const icons = new Set(
    files.flatMap((file) => iconImports(readFileSync(join(root, file.path), "utf8"))),
  );
  if (icons.size === 0) return own;
  return [...(own ?? []), ...[...icons].sort().map((icon) => `@okui/${iconItemName(icon)}`)];
}

/**
 * Pins every dependency `name@version` to the version package.json holds for that package, so a
 * bump of package.json reaches the registry on the next sync. A package package.json does not list
 * keeps its pin, and one it lists as a range cannot be pinned and is an error.
 */
export function pinDependencies(
  dependencies: string[] | undefined,
  versions: Record<string, string>,
): string[] | undefined {
  return dependencies?.map((entry) => {
    const at = entry.lastIndexOf("@");
    if (at <= 0) return entry;
    const name = entry.slice(0, at);
    const version = versions[name];
    if (version === undefined) return entry;
    if (!/^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/.test(version)) {
      throw new Error(`${name} is "${version}" in package.json: a registry pin must be exact`);
    }
    return `${name}@${version}`;
  });
}

/** The versions of package.json, dependencies and dev dependencies. */
export function packageVersions(): Record<string, string> {
  const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  return { ...pkg.devDependencies, ...pkg.dependencies };
}

// The theme items are made by the generator (app/_lib/theme-gen.ts): nine bases and the accents.
// They replace whatever theme items registry.json holds, in the place of the first one. The `init`
// item is the default preset (app/_lib/preset-item.ts), with no file of its own: Foundation ships the
// default look.
export async function syncRegistry(registry: { items: Record<string, unknown>[] }) {
  const versions = packageVersions();
  for (const item of registry.items) {
    if (item.name === "foundation") {
      item.cssVars = { theme: await foundationTheme() };
      item.css = await foundationCss();
    }
    if (item.name === "chart-tokens") {
      delete item.cssVars;
      item.css = await chartTokensCss();
    }
    if (Array.isArray(item.dependencies)) {
      item.dependencies = pinDependencies(item.dependencies as string[], versions);
    }
    const dependencies = withIconDependencies(item);
    if (dependencies) item.registryDependencies = dependencies;
  }
  const init = presetItem(DEFAULT_PRESET, { withLook: false });
  const initAt = registry.items.findIndex((item) => item.name === "init");
  if (initAt === -1) registry.items.unshift(init);
  else registry.items[initAt] = init;
  const isTheme = (item: Record<string, unknown>) => String(item.name).startsWith("theme-");
  const at = registry.items.findIndex(isTheme);
  const rest = registry.items.filter((item) => !isTheme(item));
  rest.splice(at === -1 ? rest.length : at, 0, ...themeItems());
  registry.items = rest;
  return registry;
}

if (import.meta.main) {
  await Bun.write(join(root, "registry/okui/styles/theme-neutral.css"), neutralThemeFile());
  const path = join(root, "registry.json");
  const registry = await syncRegistry(await Bun.file(path).json());
  await Bun.write(path, `${JSON.stringify(registry, null, 2)}\n`);
  // The file is kept in the formatter's layout, so a sync leaves no formatting diff.
  await Bun.$`bun --bun oxfmt ${path}`.quiet();
}
