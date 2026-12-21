// SPDX-License-Identifier: Apache-2.0
// The size report of PERF.md: gzip bytes per registry item with its registry dependencies, the icon
// payload per family and style, and new npm dependencies, against a base commit and the budgets.
// Report only: a size never changes the exit code. Run after `bun run registry:build`:
//
//   bun run report:size                       this tree against the budgets
//   bun run report:size --base origin/main    also against a ref, which is built in a temporary worktree
//
// In Actions the table goes to the job summary; elsewhere it is printed.
import { appendFileSync } from "node:fs";
import { mkdtemp, rm, symlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { ICON_GROUP_PREFIX, ICON_ITEM_PREFIX } from "../app/_lib/icon-items";

export type RegistryItem = {
  name: string;
  dependencies?: string[];
  devDependencies?: string[];
  registryDependencies?: string[];
  files?: { path: string; target?: string; content?: string }[];
  css?: unknown;
  cssVars?: unknown;
};

export type Budgets = { itemKb: number; iconBytes: number; newDependencies: number };

export type IconRow = { family: string; style: string; icons: number; bytes: number };

export type Measures = {
  /** Gzip bytes of each item with its registry dependencies; single icons and icon groups are not rows. */
  items: Record<string, number>;
  icons: IconRow[];
  /** npm package names, from package.json and from what the items install. */
  dependencies: string[];
};

const gzip = (text: string) => Bun.gzipSync(Buffer.from(text)).length;

const localName = (dependency: string) => dependency.replace(/^@okui\//, "");

/** A package name without its version: `@ui-sdk/core@0.1.0` is `@ui-sdk/core`. */
export const packageName = (dependency: string) => dependency.replace(/(?<=.)@[^@]*$/, "");

/** The item and everything `shadcn add` installs with it, each once. */
export function closure(name: string, items: ReadonlyMap<string, RegistryItem>): RegistryItem[] {
  const seen = new Set<string>();
  const out: RegistryItem[] = [];
  const queue = [name];
  while (queue.length > 0) {
    const next = queue.pop()!;
    if (seen.has(next)) continue;
    seen.add(next);
    const item = items.get(next);
    if (!item) throw new Error(`${name} depends on an item the registry does not hold: ${next}`);
    out.push(item);
    queue.push(...(item.registryDependencies ?? []).map(localName));
  }
  return out;
}

/**
 * What an install writes, gzipped file by file: each target once, plus the CSS an item merges into the
 * project's stylesheet. Summed per file, so the number does not depend on the order of the items.
 */
export function installBytes(
  installed: readonly RegistryItem[],
  cache = new Map<string, number>(),
) {
  const sized = (key: string, text: string) => {
    let size = cache.get(key);
    if (size === undefined) cache.set(key, (size = gzip(text)));
    return size;
  };
  const files = new Map<string, number>();
  let css = 0;
  for (const item of installed) {
    for (const file of item.files ?? []) {
      const target = file.target ?? file.path;
      files.set(target, sized(`file:${target}`, file.content ?? ""));
    }
    if (item.css || item.cssVars) {
      css += sized(`css:${item.name}`, JSON.stringify([item.css, item.cssVars]));
    }
  }
  return [...files.values()].reduce((sum, size) => sum + size, css);
}

export function itemSizes(items: ReadonlyMap<string, RegistryItem>): Record<string, number> {
  const cache = new Map<string, number>();
  return Object.fromEntries(
    [...items.keys()]
      .filter((n) => !n.startsWith(ICON_ITEM_PREFIX) && !n.startsWith(ICON_GROUP_PREFIX))
      .sort()
      .map((name) => [name, installBytes(closure(name, items), cache)]),
  );
}

/** The names in `head` that `base` does not have. */
export const added = (head: readonly string[], base: readonly string[]) => {
  const before = new Set(base);
  return head.filter((name) => !before.has(name));
};

/** Reads the budget table of PERF.md: rows of the form "| `key` | number | ...". */
export function parseBudgets(markdown: string): Budgets {
  const value = (key: string) => {
    const match = markdown.match(new RegExp(`^\\|\\s*\`${key}\`\\s*\\|\\s*([\\d.]+)\\s*\\|`, "m"));
    if (!match) throw new Error(`PERF.md has no budget row for \`${key}\``);
    return Number(match[1]);
  };
  return {
    itemKb: value("item-kb"),
    iconBytes: value("icon-bytes"),
    newDependencies: value("new-dependencies"),
  };
}

const kb = (bytes: number) => `${(bytes / 1024).toFixed(1)} KB`;

function change(head: number, base: number | undefined, hasBase: boolean): string {
  if (!hasBase) return "n/a";
  if (base === undefined) return "new";
  const delta = head - base;
  if (delta === 0) return "0";
  const sign = delta > 0 ? "+" : "−";
  const size = Math.abs(delta);
  return `${sign}${size < 1024 ? `${size} B` : kb(size)}`;
}

const status = (value: number, budget: number) => (value > budget ? "⚠️ over" : "under");

/** The Markdown of the report. `base` is null when there is nothing to compare with. */
export function report(head: Measures, base: Measures | null, budgets: Budgets, label: string) {
  const names = Object.keys(head.items);
  const itemRow = (name: string) => {
    const size = head.items[name]!;
    return `| ${name} | ${kb(size)} | ${change(size, base?.items[name], !!base)} | ${budgets.itemKb} KB | ${status(size, budgets.itemKb * 1024)} |`;
  };
  const table = (rows: string[]) => [
    "| Item (with registry dependencies) | Gzip | Change | Budget | |",
    "| --- | ---: | ---: | ---: | --- |",
    ...rows.map(itemRow),
  ];
  const bySize = [...names].sort((a, b) => head.items[b]! - head.items[a]!);
  const over = bySize.filter((name) => head.items[name]! > budgets.itemKb * 1024);
  const changed = base ? names.filter((name) => head.items[name] !== base.items[name]) : [];
  const removed = base ? added(Object.keys(base.items), names) : [];
  const fresh = base ? added(head.dependencies, base.dependencies) : [];

  const lines = [
    "## Size report (report only)",
    "",
    `Gzip bytes of the built registry, compared with ${base ? label : "nothing (no base)"}. Budgets: PERF.md.`,
    "",
    `- Items over budget: ${over.length === 0 ? "none" : `⚠️ ${over.length}`}`,
    `- New npm dependencies (budget ${budgets.newDependencies}): ${
      !base
        ? "n/a"
        : fresh.length === 0
          ? "none"
          : `${fresh.length > budgets.newDependencies ? "⚠️ " : ""}${fresh.map((d) => `\`${d}\``).join(", ")}`
    }`,
  ];
  if (removed.length > 0) lines.push(`- Items removed: ${removed.join(", ")}`);
  if (changed.length > 0) {
    lines.push("", `### Changed items (${changed.length})`, "", ...table(changed));
  } else if (base) {
    lines.push("- Changed items: none");
  }
  if (over.length > 0) lines.push("", "### Over budget", "", ...table(over));
  lines.push("", "### Largest items", "", ...table(bySize.slice(0, 10)));

  lines.push(
    "",
    "### Icon payload (every icon of the set as SVG, gzipped one by one)",
    "",
    "| Family / style | Icons | Total | Change | Per icon | Budget per icon | |",
    "| --- | ---: | ---: | ---: | ---: | ---: | --- |",
  );
  for (const row of head.icons) {
    const before = base?.icons.find((b) => b.family === row.family && b.style === row.style);
    const mean = Math.round(row.bytes / Math.max(row.icons, 1));
    lines.push(
      `| ${row.family} / ${row.style} | ${row.icons} | ${kb(row.bytes)} | ${change(row.bytes, before?.bytes, !!base)} | ${mean} B | ${budgets.iconBytes} B | ${status(mean, budgets.iconBytes)} |`,
    );
  }
  lines.push(
    "",
    `<details><summary>All ${names.length} items</summary>`,
    "",
    ...table(names),
    "",
    "</details>",
  );
  return `${lines.join("\n")}\n`;
}

/** The icon payload of the tree at `root`, drawn by that tree's own renderer. */
async function iconRows(root: string): Promise<IconRow[]> {
  const { ICON_FAMILIES, ICON_VARIANTS, toSvg }: typeof import("../registry/okui/lib/icon-render") =
    await import(join(root, "registry/okui/lib/icon-render.ts"));
  const { readSourceIcons }: typeof import("../icons/reference/source") = await import(
    join(root, "icons/reference/source.ts")
  );
  const icons = await readSourceIcons();
  return ICON_FAMILIES.flatMap((family) =>
    ICON_VARIANTS.map((style) => ({
      family,
      style,
      icons: icons.length,
      bytes: icons.reduce((sum, icon) => sum + gzip(toSvg(icon, family, style)), 0),
    })),
  );
}

/** Every measure of the tree at `root`, whose `public/r` is built. */
export async function measure(root: string): Promise<Measures> {
  const dir = join(root, "public", "r");
  const index: { items: { name: string }[] } = await Bun.file(join(dir, "registry.json")).json();
  const items = new Map<string, RegistryItem>(
    await Promise.all(
      index.items.map(
        async ({ name }) => [name, await Bun.file(join(dir, `${name}.json`)).json()] as const,
      ),
    ),
  );
  const pkg = await Bun.file(join(root, "package.json")).json();
  const dependencies = new Set<string>(
    Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }),
  );
  for (const item of items.values()) {
    for (const d of [...(item.dependencies ?? []), ...(item.devDependencies ?? [])]) {
      dependencies.add(packageName(d));
    }
  }
  return {
    items: itemSizes(items),
    icons: await iconRows(root),
    dependencies: [...dependencies].sort(),
  };
}

/**
 * Measures a ref: its own registry build, in a temporary worktree that borrows this tree's node_modules,
 * so nothing is installed twice. `null`, with the reason on stderr, when that cannot be done.
 */
async function measureRef(root: string, ref: string): Promise<Measures | null> {
  const temp = await mkdtemp(join(tmpdir(), "okui-base-"));
  const tree = join(temp, "tree");
  try {
    await Bun.$`git worktree add --detach ${tree} ${ref}`.cwd(root).quiet();
    await symlink(join(root, "node_modules"), join(tree, "node_modules"), "dir");
    await Bun.$`bun run registry:build`.cwd(tree).quiet();
    return await measure(tree);
  } catch (error) {
    const stderr = (error as { stderr?: Buffer }).stderr?.toString() ?? "";
    console.error(`Could not measure ${ref}: ${String(error)}\n${stderr}`);
    return null;
  } finally {
    await Bun.$`git worktree remove --force ${tree}`.cwd(root).quiet().nothrow();
    await rm(temp, { recursive: true, force: true });
  }
}

if (import.meta.main) {
  const root = join(import.meta.dir, "..");
  const at = process.argv.indexOf("--base");
  const ref = at === -1 ? null : (process.argv[at + 1] ?? "origin/main");
  const budgets = parseBudgets(await Bun.file(join(root, "PERF.md")).text());
  const head = await measure(root);
  const base = ref ? await measureRef(root, ref) : null;
  const text = report(head, base, budgets, `\`${ref}\``);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, text);
  else console.log(text);
}
