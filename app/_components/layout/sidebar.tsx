// SPDX-License-Identifier: Apache-2.0
import { Icon } from "@/components/okui/icon";

import { localePath, type Locale } from "../../_lib/locale";
import { siteMessages, type SiteMessages } from "../../_lib/messages";
import { getNav, type NavEntry } from "../../_lib/nav";
import { NAV_ICONS } from "../../_lib/nav-icons";
import { SidebarList, type SidebarEntry, type SidebarPage } from "./sidebar-list";

function pageOf(
  entry: Extract<NavEntry, { type: "page" }>,
  locale: Locale,
  m: SiteMessages,
): SidebarPage {
  const { page } = entry;
  const { status } = page;
  const icon = NAV_ICONS[page.path];
  return {
    type: "page",
    path: page.path,
    href: localePath(locale, page.path),
    label: entry.label,
    // The names a reader may type: the page's title, the shorter name the sidebar shows, and the
    // name in the address ("message scroller"), so a component is found by its code name in Arabic too.
    terms: [
      ...new Set([page.title, entry.label, page.slug[page.slug.length - 1]?.replaceAll("-", " ")]),
    ].filter((term): term is string => Boolean(term)),
    // Drawn here, as an element, so the icon is the one the server knows (a directional icon flips).
    icon: icon ? <Icon icon={icon} size={16} className="sidebar-icon" /> : undefined,
    // Only `new` is worth a mark here: every page is `beta` for now, so a badge on each row said
    // nothing. The page header still shows the status it has.
    status: status === "new" ? { id: status, label: m.status[status] } : undefined,
    category: entry.category
      ? { id: entry.category, label: m.categories[entry.category] }
      : undefined,
    children: entry.children.flatMap((child) =>
      child.type === "page" ? [pageOf(child, locale, m)] : [],
    ),
  };
}

// The grouped navigation, for the sidebar and the mobile drawer. The navigation tree is turned into
// plain data here, on the server; the list and its filter are a client component, and the markup
// it draws first is the whole list, so nothing changes when it hydrates.
export function SidebarNav({
  locale,
  current,
  label,
}: {
  locale: Locale;
  current?: string;
  label: string;
}) {
  const m = siteMessages[locale];
  const groups = getNav(locale).map((group) => ({
    id: group.id,
    label: group.label,
    entries: group.entries.map((entry): SidebarEntry =>
      entry.type === "page"
        ? pageOf(entry, locale, m)
        : { type: "soon", id: entry.id, label: entry.label, terms: [entry.label] },
    ),
  }));
  return (
    <SidebarList
      groups={groups}
      current={current}
      label={label}
      strings={{
        filterLabel: m.filterLabel,
        filterPlaceholder: m.filterPlaceholder,
        filterEmpty: m.filterEmpty,
        soon: m.soon,
      }}
    />
  );
}
