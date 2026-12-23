// SPDX-License-Identifier: Apache-2.0
// What the planner reads from the repository: the files, the docs pages and the imports of the shipped source.
// Plain text reading with no dependencies, because the `changes` job runs before `bun install`.
import { readFileSync } from "node:fs";
import { join, posix } from "node:path";

/** The repository as the planner sees it: the changed tree, and the files of its base. */
export type Tree = {
  /** Tracked files, as paths from the repository root. */
  files: () => readonly string[];
  /** A file's text, or `null` when the tree does not hold it. */
  read: (path: string) => string | null;
  /** The same file in the base of the change, or `null` when it did not exist or the base is unknown. */
  readBase: (path: string) => string | null;
};

/** The output of a git command, or `null` when git cannot run or fails. */
export function git(cwd: string, ...args: string[]): string | null {
  try {
    const run = Bun.spawnSync(["git", ...args], { cwd, stdout: "pipe", stderr: "pipe" });
    return run.exitCode === 0 ? run.stdout.toString() : null;
  } catch {
    return null;
  }
}

/** The working tree at `cwd`, with `base` (a revision) as what it is compared with. */
export function diskTree(cwd: string, base: string | null): Tree {
  let files: string[] | undefined;
  return {
    files: () => (files ??= git(cwd, "ls-files", "-z")?.split("\0").filter(Boolean) ?? []),
    read: (path) => {
      try {
        return readFileSync(join(cwd, path), "utf8");
      } catch {
        return null;
      }
    },
    readBase: (path) => (base === null ? null : git(cwd, "show", `${base}:${path}`)),
  };
}

export type DocPage = {
  /** Locale-free site path, as `app/_lib/content.ts` gives it. */
  path: string;
  kind: string;
  item: string | null;
  /** The examples the page shows, as `folder/name`. */
  examples: readonly string[];
};

const CONTENT_PAGE = /^content\/[a-z]{2}\/(.+)\.mdx$/;

export function pagePath(file: string): string | null {
  const slug = file.match(CONTENT_PAGE)?.[1];
  if (slug === undefined) return null;
  const parts = slug.split("/");
  if (parts.at(-1) === "index") parts.pop();
  return `/${parts.join("/")}`;
}

export function parsePage(path: string, text: string): DocPage {
  const front = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "";
  const key = (name: string) =>
    front.match(new RegExp(`^${name}:\\s*["']?([^"'\\r\\n]+?)["']?\\s*$`, "m"))?.[1] ?? null;
  const shown = [...text.matchAll(/\bname=["']([a-z0-9-]+\/[a-z0-9-]+)["']/g)].map((m) => m[1]!);
  const example = key("example");
  return {
    path,
    kind: key("kind") ?? "doc",
    item: key("item"),
    examples: [...new Set(example ? [example, ...shown] : shown)],
  };
}

/** The docs pages, read from the English files; the Arabic tree has the same ones. */
export function docPages(tree: Tree): DocPage[] {
  return tree
    .files()
    .filter((file) => file.startsWith("content/en/") && file.endsWith(".mdx"))
    .flatMap((file) => {
      const text = tree.read(file);
      return text === null ? [] : [parsePage(pagePath(file)!, text)];
    });
}

const IMPORT =
  /(?:\bfrom\s*|\bimport\s*\(\s*|^\s*import\s+|@import\s+|@plugin\s+)["']([^"']+)["']/gm;

/** Every module specifier a source or CSS file imports. */
export const importsOf = (text: string): string[] => [...text.matchAll(IMPORT)].map((m) => m[1]!);

/** The package a specifier names, or `null` for a relative path or one of the repository's aliases. */
export function packageOf(specifier: string): string | null {
  if (specifier.startsWith(".") || specifier.startsWith("@/")) return null;
  const parts = specifier.split("/");
  return parts.slice(0, specifier.startsWith("@") ? 2 : 1).join("/");
}

const ALIAS = /^@\/(?:registry\/okui\/)?(lib|hooks|components)\/(?:okui\/)?(.+)$/;

/** The registry file an import in `from` names, if it is one of ours. */
function resolve(files: ReadonlySet<string>, specifier: string, from: string): string | undefined {
  const alias = specifier.match(ALIAS);
  const base = alias
    ? `registry/okui/${alias[1]}/${alias[2]}`
    : specifier.startsWith(".")
      ? posix.join(posix.dirname(from), specifier)
      : null;
  if (base === null) return undefined;
  return [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`].find((path) => files.has(path));
}

const COMPONENT = /^registry\/okui\/components\/([a-z0-9-]+)\.tsx$/;

/**
 * For each lib and hook file of the registry, the components that import it, directly or through other lib
 * and hook files. A component that imports another component does not pass the use on: users of a changed
 * component are not planned.
 */
export function componentUsers(tree: Tree): (file: string) => readonly string[] {
  const files = new Set(tree.files().filter((file) => /^registry\/okui\/.*\.tsx?$/.test(file)));
  const importers = new Map<string, string[]>();
  for (const file of files) {
    for (const specifier of importsOf(tree.read(file) ?? "")) {
      const target = resolve(files, specifier, file);
      if (target) importers.set(target, [...(importers.get(target) ?? []), file]);
    }
  }
  return (start) => {
    const seen = new Set([start]);
    const queue = [start];
    const components = new Set<string>();
    while (queue.length > 0) {
      for (const user of importers.get(queue.pop()!) ?? []) {
        if (seen.has(user)) continue;
        seen.add(user);
        const component = user.match(COMPONENT)?.[1];
        if (component) components.add(component);
        else queue.push(user);
      }
    }
    return [...components].sort();
  };
}
