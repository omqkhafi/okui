// SPDX-License-Identifier: Apache-2.0
// What a change to package.json and bun.lock changes: compared by content, not by file name.
import type { Tree } from "./repo";

type Package = Record<string, unknown> & {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  scripts?: Record<string, string>;
};

/** Keys of package.json that change nothing a browser or a host sees. */
const METADATA = [
  "name",
  "version",
  "description",
  "license",
  "private",
  "author",
  "homepage",
  "repository",
  "keywords",
  "engines",
  "scripts",
];

/** A change to one of these runs everything: they shape every page and every test. */
export const FRAMEWORK =
  /^(next|react|react-dom|playwright|playwright-core|@playwright\/test|tailwindcss|@tailwindcss\/.+|motion|@ui-sdk\/.+)$/;

export type DependencyChange = {
  framework: readonly string[];
  /** Other direct dependencies that changed: what imports them is planned. */
  direct: readonly string[];
  /** The lock changed packages no direct dependency moved: the smoke set. */
  lockOnly: boolean;
  /** A field of package.json that is neither metadata nor a dependency changed. */
  otherFields: boolean;
  /** `registry:build`, which makes what gets installed, changed. */
  registryBuild: boolean;
};

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const changedKeys = (a: Record<string, unknown>, b: Record<string, unknown>) =>
  [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((key) => !same(a[key], b[key]));

/** `name` to the versions bun.lock resolves it to. The lock is JSON with trailing commas. */
function locked(text: string): Record<string, string[]> {
  const lock = JSON.parse(text.replace(/,(\s*[}\]])/g, "$1")) as {
    packages?: Record<string, [string, ...unknown[]]>;
  };
  const versions: Record<string, string[]> = {};
  for (const [id] of Object.values(lock.packages ?? {})) {
    const at = id.lastIndexOf("@");
    (versions[id.slice(0, at)] ??= []).push(id.slice(at + 1));
  }
  for (const list of Object.values(versions)) list.sort();
  return versions;
}

/** `null` when the base of either file cannot be read: the caller treats that as a change of anything. */
export function dependencyChange(tree: Tree): DependencyChange | null {
  const files = ["package.json", "bun.lock"].flatMap((path) => [
    tree.read(path),
    tree.readBase(path),
  ]);
  if (files.some((text) => text === null)) return null;
  const [headText, baseText, headLock, baseLock] = files as string[];
  const head = JSON.parse(headText!) as Package;
  const base = JSON.parse(baseText!) as Package;
  const all = (p: Package) => ({ ...p.devDependencies, ...p.dependencies });
  const declared = changedKeys(all(base), all(head));
  const known = new Set([...Object.keys(all(base)), ...Object.keys(all(head))]);
  const moved = changedKeys(locked(baseLock!), locked(headLock!));
  const direct = [...new Set([...declared, ...moved.filter((name) => known.has(name))])];
  const fields = changedKeys(base, head).filter(
    (key) => !METADATA.includes(key) && key !== "dependencies" && key !== "devDependencies",
  );
  const lockOnly = direct.length === 0 && moved.length > 0;
  return {
    framework: [...new Set([...direct, ...(lockOnly ? moved : [])])].filter((name) =>
      FRAMEWORK.test(name),
    ),
    direct: direct.filter((name) => !FRAMEWORK.test(name)),
    lockOnly,
    otherFields: fields.length > 0,
    registryBuild: !same(base.scripts?.["registry:build"], head.scripts?.["registry:build"]),
  };
}
