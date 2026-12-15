// SPDX-License-Identifier: Apache-2.0
// The one place that reads content/<locale>/**/*.mdx. Pages, navigation, search, the Markdown
// export and the tests all start from `getPages`.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

import type { Root } from "mdast";
import { parse as parseYaml } from "yaml";

import { getFaq, type FaqItem } from "./faq";
import type { Locale } from "./locale";
import { parseBody, type OutlineHeading, type TemplateOptions } from "./mdx";

// `patterns` are pages that put several components together into one working thing, such as a chat.
export const GROUPS = ["introduction", "components", "patterns"] as const;
export type Group = (typeof GROUPS)[number];
// The sub-groups of the Components section in the sidebar, in the order they appear.
export const CATEGORIES = [
  "actions",
  "forms",
  "date",
  "navigation",
  "layout",
  "display",
  "ai",
  "data",
  "charts",
  "feedback",
  "overlays",
  "effects",
] as const;
export type Category = (typeof CATEGORIES)[number];
export const STATUSES = ["new", "beta", "stable"] as const;
export type Status = (typeof STATUSES)[number];
// `app` is a page the site draws itself (the Create page), listed by everything that lists pages
// but not in the sidebar; its Markdown is the description the twin and llms.txt carry.
export const KINDS = ["home", "doc", "component", "index", "app"] as const;
export type PageKind = (typeof KINDS)[number];

export type Page = {
  locale: Locale;
  /** Path segments below the locale; empty for the home page. */
  slug: string[];
  /** Locale-free site path, for example "/docs/components/icon". */
  path: string;
  /** The source file, relative to the repository root. */
  file: string;
  title: string;
  /** A shorter name for the sidebar, for a page that sits below another and needs no repeated word. */
  nav?: string;
  description: string;
  kind: PageKind;
  group: Group;
  order: number;
  /** The sub-group of a component page in the sidebar. */
  category?: Category;
  status?: Status;
  /** Locale-free path of the page this one belongs under. The sidebar lists it below that page. */
  parent?: string;
  /** Registry item the page installs. Component pages need one. */
  item?: string;
  /** Example shown on the preview stage, for example "icon/basic". */
  example?: string;
  /** Locale-free paths of related pages. */
  related: string[];
  /** What the page template was built from; render and export use the same options. */
  template: TemplateOptions;
  body: string;
  tree: Root;
  headings: OutlineHeading[];
  /** The questions of the page's `## FAQ` section; empty when it has none. */
  faq: FaqItem[];
};

const CONTENT_ROOT = join(/* turbopackIgnore: true */ process.cwd(), "content");

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : entry.name.endsWith(".mdx") ? [path] : [];
  });
}

function oneOf<T extends string>(value: unknown, options: readonly T[], file: string, key: string) {
  if (!options.includes(value as T)) {
    throw new Error(`${file}: "${key}" must be one of ${options.join(", ")}`);
  }
  return value as T;
}

function loadPage(locale: Locale, file: string): Page {
  const source = readFileSync(file, "utf8");
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(source);
  if (!match) throw new Error(`${file}: missing frontmatter`);
  const meta = (parseYaml(match[1] ?? "") ?? {}) as Record<string, unknown>;
  const body = match[2] ?? "";
  if (typeof meta.title !== "string" || typeof meta.description !== "string") {
    throw new Error(`${file}: frontmatter needs title and description`);
  }
  const kind = oneOf(meta.kind, KINDS, file, "kind");
  const rel = file.slice(join(CONTENT_ROOT, locale).length + 1).replace(/\.mdx$/, "");
  const slug = rel
    .split(/[\\/]/)
    .filter((part, i, all) => !(part === "index" && i === all.length - 1));
  const group = oneOf(meta.group, GROUPS, file, "group");
  const item = typeof meta.item === "string" ? meta.item : undefined;
  const example = typeof meta.example === "string" ? meta.example : undefined;
  const related = Array.isArray(meta.related) ? meta.related.map(String) : [];
  if (kind === "component" && !item) throw new Error(`${file}: a component page needs "item"`);
  const template: TemplateOptions = { locale, kind, group, item, example, related };
  const { tree, headings } = parseBody(body, file, template);
  return {
    locale,
    slug,
    path: slug.length ? `/${slug.join("/")}` : "/",
    file: `content/${locale}/${rel}.mdx`,
    title: meta.title,
    nav: typeof meta.nav === "string" ? meta.nav : undefined,
    description: meta.description,
    kind,
    group,
    order: typeof meta.order === "number" ? meta.order : 100,
    category:
      meta.category === undefined ? undefined : oneOf(meta.category, CATEGORIES, file, "category"),
    status: meta.status === undefined ? undefined : oneOf(meta.status, STATUSES, file, "status"),
    parent: typeof meta.parent === "string" ? meta.parent : undefined,
    item,
    example,
    related,
    template,
    body,
    tree,
    headings,
    faq: getFaq(tree, file),
  };
}

const cache = new Map<Locale, Page[]>();

// In development the files change under the server, so each locale's list is checked against the
// files' modification times, and only a file that changed is read and parsed again. Without this
// every call re-parsed every page (about half a second for the English set), and a page asks for
// the list many times: the sidebar, the header, the footer and the Markdown export each do. The
// check itself runs at most once in `DEV_RECHECK_MS`, so one request pays for it once.
type Loaded = { mtimeMs: number; page: Page };
const files = new Map<string, Loaded>();
const checked = new Map<Locale, { at: number; pages: Page[] }>();
const DEV_RECHECK_MS = 300;

function sortPages(pages: Page[]): Page[] {
  return pages.sort((a, b) => a.order - b.order || a.path.localeCompare(b.path));
}

function readPages(locale: Locale): Page[] {
  return sortPages(
    walk(join(CONTENT_ROOT, locale)).map((file) => {
      const mtimeMs = statSync(file).mtimeMs;
      const known = files.get(file);
      if (known && known.mtimeMs === mtimeMs) return known.page;
      const page = loadPage(locale, file);
      files.set(file, { mtimeMs, page });
      return page;
    }),
  );
}

export function getPages(locale: Locale): Page[] {
  if (process.env.NODE_ENV === "development") {
    const last = checked.get(locale);
    if (last && Date.now() - last.at < DEV_RECHECK_MS) return last.pages;
    let pages = readPages(locale);
    // The same array while nothing changed, so what is derived from it can be compared by identity.
    if (last && last.pages.length === pages.length && last.pages.every((p, i) => p === pages[i])) {
      pages = last.pages;
    }
    checked.set(locale, { at: Date.now(), pages });
    return pages;
  }
  // A build and a test run read each file once.
  let pages = cache.get(locale);
  if (!pages) {
    pages = sortPages(walk(join(CONTENT_ROOT, locale)).map((file) => loadPage(locale, file)));
    cache.set(locale, pages);
  }
  return pages;
}

export function getPage(locale: Locale, slug: string[]): Page | undefined {
  const path = slug.length ? `/${slug.join("/")}` : "/";
  return getPages(locale).find((page) => page.path === path);
}

export function getPageByPath(locale: Locale, path: string): Page | undefined {
  return getPages(locale).find((page) => page.path === path);
}
