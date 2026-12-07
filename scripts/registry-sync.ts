// SPDX-License-Identifier: Apache-2.0
// Copies the CSS source files in registry/okui/styles into registry.json, so the
// stylesheet has one source of truth. Run with `bun run registry:sync`.
import { join } from "node:path";

import { declarations, findRule, parseCss, toRegistryCss, type RegistryCss } from "./css";

const root = join(import.meta.dir, "..");

async function readStyle(name: string) {
  return parseCss(await Bun.file(join(root, "registry/okui/styles", name)).text());
}

function stripDashes(vars: Record<string, string>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(vars).map(([key, value]) => [key.replace(/^--/, ""), value]),
  );
}

export async function foundationCss(): Promise<RegistryCss> {
  return toRegistryCss(await readStyle("foundation.css"));
}

export async function themeCssVars() {
  const nodes = await readStyle("theme-neutral.css");
  return {
    theme: stripDashes(declarations(findRule(nodes, "@theme inline"))),
    light: stripDashes(declarations(findRule(nodes, ":root"))),
    dark: stripDashes(declarations(findRule(nodes, ".dark"))),
  };
}

export async function syncRegistry(registry: { items: Record<string, unknown>[] }) {
  for (const item of registry.items) {
    if (item.name === "foundation") item.css = await foundationCss();
    if (item.name === "theme-neutral") item.cssVars = await themeCssVars();
  }
  return registry;
}

if (import.meta.main) {
  const path = join(root, "registry.json");
  const registry = await syncRegistry(await Bun.file(path).json());
  await Bun.write(path, `${JSON.stringify(registry, null, 2)}\n`);
}
