// SPDX-License-Identifier: Apache-2.0
// The search index of one locale: every page title and every heading, built from the same content
// the pages are. app/[locale]/search-index.json serves it, generated at build time.
import { getPages } from "./content";
import { localePath, type Locale } from "./locale";
import { siteMessages, type SiteMessages } from "./messages";
import type { SearchEntry } from "./search-match";

// The part of the site a page belongs to, by its address: a sidebar group is too coarse (the
// Introduction group holds Foundation, Themes and Installation), and an app page such as Colors has
// no group at all.
const SECTIONS = ["installation", "foundation", "components", "themes", "patterns"] as const;
function sectionOf(path: string): keyof SiteMessages["sections"] {
  const [first, second] = path.split("/").filter(Boolean);
  if (!first) return "home";
  if (first === "docs") return SECTIONS.find((name) => name === second) ?? "docs";
  if (first === "create" || first === "colors" || first === "icons") return first;
  return "docs";
}

export function buildSearchIndex(locale: Locale): SearchEntry[] {
  const m = siteMessages[locale];
  return getPages(locale).flatMap((page) => {
    const url = localePath(locale, page.path);
    const group = m.sections[sectionOf(page.path)];
    return [
      { title: page.title, url, group, keywords: page.description },
      ...page.headings.map((heading) => ({
        title: page.title,
        heading: heading.text,
        url: `${url}#${heading.id}`,
        group,
      })),
    ];
  });
}
