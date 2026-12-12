// SPDX-License-Identifier: Apache-2.0
// The navigation tree: the sidebar, the mobile menu and the previous/next links all read it, so
// they always agree on order. Home is not part of it.
import { GROUPS, getPages, type Category, type Group, type Page } from "./content";
import type { Locale } from "./locale";
import { siteMessages } from "./messages";
import { plannedItems } from "./planned";

export type NavEntry =
  | { type: "page"; page: Page; label: string; category?: Category; children: NavEntry[] }
  | { type: "soon"; id: string; label: string };

export type NavGroup = { id: Group; label: string; entries: NavEntry[] };

export function getNav(locale: Locale): NavGroup[] {
  const m = siteMessages[locale];
  const pages = getPages(locale).filter((page) => page.kind !== "home" && page.kind !== "app");
  // A page with a `parent` is listed below it, in its own order, and has no entry of its own.
  const entryOf = (page: Page): NavEntry => ({
    type: "page",
    page,
    label: page.kind === "index" ? m.overview : (page.nav ?? page.title),
    category: page.category,
    children: pages.filter((child) => child.parent === page.path).map(entryOf),
  });
  return GROUPS.map((id) => {
    const entries: NavEntry[] = pages
      .filter((page) => page.group === id && !page.parent)
      .map(entryOf);
    if (id === "components") {
      for (const item of plannedItems(locale))
        entries.push({ type: "soon", ...{ id: item.id, label: item.title } });
    }
    return { id, label: m.groups[id], entries };
  });
}

function flatten(entry: NavEntry): Page[] {
  return entry.type === "page" ? [entry.page, ...entry.children.flatMap(flatten)] : [];
}

/** Pages in sidebar order, a page followed by the pages below it, without the coming-soon entries. */
export function getReadingOrder(locale: Locale): Page[] {
  return getNav(locale).flatMap((group) => group.entries.flatMap(flatten));
}

export function getNeighbours(locale: Locale, path: string): { previous?: Page; next?: Page } {
  const order = getReadingOrder(locale);
  const index = order.findIndex((page) => page.path === path);
  return index < 0 ? {} : { previous: order[index - 1], next: order[index + 1] };
}
