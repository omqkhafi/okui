// SPDX-License-Identifier: Apache-2.0
// The one place that reads content/<locale>/**/*.md. Pages, tests and (later) generated outputs
// all start from `getPages`.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { Lexer, type Token, type TokensList } from "marked";

import type { Locale } from "./locale";

export type PageKind = "home" | "doc" | "component" | "index";

export type Page = {
  locale: Locale;
  /** Path segments below the locale; empty for the home page. */
  slug: string[];
  /** Locale-free site path, for example "/components/icon". */
  path: string;
  title: string;
  description: string;
  kind: PageKind;
  order: number;
  /** Registry item to install, for the install block of a component page. */
  item?: string;
  /** Name of the live preview in app/_components/previews.tsx. */
  preview?: string;
  /** Names listed as coming soon on an index page. */
  soon: string[];
  tokens: TokensList;
};

const KINDS: readonly PageKind[] = ["home", "doc", "component", "index"];
const CONTENT_ROOT = join(/* turbopackIgnore: true */ process.cwd(), "content");

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : entry.name.endsWith(".md") ? [path] : [];
  });
}

function splitFrontmatter(source: string, file: string) {
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(source);
  if (!match) throw new Error(`${file}: missing frontmatter`);
  const meta: Record<string, string> = {};
  for (const line of (match[1] ?? "").split("\n")) {
    const colon = line.indexOf(":");
    if (colon > 0) meta[line.slice(0, colon).trim()] = line.slice(colon + 1).trim();
  }
  return { meta, body: match[2] ?? "" };
}

function loadPage(locale: Locale, file: string): Page {
  const { meta, body } = splitFrontmatter(readFileSync(file, "utf8"), file);
  const kind = meta.kind as PageKind;
  if (!meta.title || !meta.description || !KINDS.includes(kind)) {
    throw new Error(`${file}: frontmatter needs title, description and a valid kind`);
  }
  const rel = file.slice(join(CONTENT_ROOT, locale).length + 1).replace(/\.md$/, "");
  const slug = rel
    .split(/[\\/]/)
    .filter((part, i, all) => !(part === "index" && i === all.length - 1));
  return {
    locale,
    slug,
    path: slug.length ? `/${slug.join("/")}` : "/",
    title: meta.title,
    description: meta.description,
    kind,
    order: Number(meta.order ?? 100),
    item: meta.item,
    preview: meta.preview,
    soon: (meta.soon ?? "")
      .split(",")
      .map((name) => name.trim())
      .filter(Boolean),
    tokens: new Lexer().lex(body),
  };
}

const cache = new Map<Locale, Page[]>();

export function getPages(locale: Locale): Page[] {
  let pages = cache.get(locale);
  if (!pages) {
    pages = walk(join(CONTENT_ROOT, locale))
      .map((file) => loadPage(locale, file))
      .sort((a, b) => a.order - b.order || a.path.localeCompare(b.path));
    cache.set(locale, pages);
  }
  return pages;
}

export function getPage(locale: Locale, slug: string[]): Page | undefined {
  const path = slug.length ? `/${slug.join("/")}` : "/";
  return getPages(locale).find((page) => page.path === path);
}

// The pages directly below a section, for example "components", without the section's own index.
export function getSectionPages(locale: Locale, section: string): Page[] {
  return getPages(locale).filter((page) => page.slug.length === 2 && page.slug[0] === section);
}

// A heading may end with `{#id}`; the id keeps anchors identical across locales.
export function splitHeading(text: string): { text: string; id?: string } {
  const match = /^(.*?)\s*\{#([\w-]+)\}\s*$/.exec(text);
  return match ? { text: match[1] ?? text, id: match[2] } : { text };
}

// A fence's info string is "<lang> [title]", for example "json components.json".
export function splitFence(info: string | undefined): { lang: string; title?: string } {
  const [lang = "", ...title] = (info ?? "").trim().split(/\s+/);
  return { lang, title: title.join(" ") || undefined };
}

export function isToken<T extends Token["type"]>(
  token: Token,
  type: T,
): token is Extract<Token, { type: T }> {
  return token.type === type;
}
