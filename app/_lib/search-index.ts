// SPDX-License-Identifier: Apache-2.0
// The search index of one locale: every page title and every heading, built from the same content
// the pages are. app/[locale]/search-index.json serves it, generated at build time.
import { getPages } from "./content";
import { localePath, type Locale } from "./locale";
import { siteMessages } from "./messages";
import type { SearchEntry } from "./search-match";

export function buildSearchIndex(locale: Locale): SearchEntry[] {
  const m = siteMessages[locale];
  return getPages(locale).flatMap((page) => {
    const url = localePath(locale, page.path);
    const group = page.kind === "home" ? m.siteName : m.groups[page.group];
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
