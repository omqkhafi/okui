// SPDX-License-Identifier: Apache-2.0
import Link from "next/link";
import { Fragment } from "react";

import { Icon } from "@/components/okui/icon";

import { localePath, type Locale } from "../../_lib/locale";
import { getNav, type NavEntry } from "../../_lib/nav";
import { NAV_ICONS } from "../../_lib/nav-icons";
import { siteMessages } from "../../_lib/messages";
import { StatusBadge } from "../status-badge";

// The category of the page entry before this one, so a sub-heading shows where it changes.
function previousCategory(entries: NavEntry[], index: number) {
  const before = entries[index - 1];
  return before?.type === "page" ? before.category : undefined;
}

// A page and the pages listed below it. The pages below are always shown, so the sub-pages of a
// component are one click away from the sidebar.
function PageItem({
  entry,
  locale,
  current,
}: {
  entry: Extract<NavEntry, { type: "page" }>;
  locale: Locale;
  current?: string;
}) {
  return (
    <li>
      <Link
        href={localePath(locale, entry.page.path)}
        aria-current={entry.page.path === current ? "page" : undefined}
        className="ok-focus-ring"
      >
        <span className="sidebar-label">
          {NAV_ICONS[entry.page.path] ? (
            <Icon icon={NAV_ICONS[entry.page.path]!} size={16} className="sidebar-icon" />
          ) : null}
          {entry.label}
        </span>
        {entry.page.status && entry.page.status !== "stable" ? (
          <StatusBadge locale={locale} status={entry.page.status} />
        ) : null}
      </Link>
      {entry.children.length > 0 ? (
        <ul className="sidebar-children">
          {entry.children.map((child) =>
            child.type === "page" ? (
              <PageItem key={child.page.path} entry={child} locale={locale} current={current} />
            ) : null,
          )}
        </ul>
      ) : null}
    </li>
  );
}

// The grouped navigation. Groups are native <details>, so they collapse without any script. The
// current page is marked on the server, so nothing changes after hydration.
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
  return (
    <nav aria-label={label} className="sidebar-nav">
      {getNav(locale).map((group) => (
        <details key={group.id} open className="sidebar-group">
          <summary>{group.label}</summary>
          <ul>
            {group.entries.map((entry, index) =>
              entry.type === "page" ? (
                <Fragment key={entry.page.path}>
                  {entry.category && entry.category !== previousCategory(group.entries, index) ? (
                    <li className="sidebar-subhead">{m.categories[entry.category]}</li>
                  ) : null}
                  <PageItem entry={entry} locale={locale} current={current} />
                </Fragment>
              ) : (
                <li key={entry.id}>
                  <span aria-disabled="true" className="sidebar-soon">
                    {entry.label}
                    <span className="badge">{m.soon}</span>
                  </span>
                </li>
              ),
            )}
          </ul>
        </details>
      ))}
    </nav>
  );
}
