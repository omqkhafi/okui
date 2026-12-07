// SPDX-License-Identifier: Apache-2.0
import Link from "next/link";

import { localePath, type Locale } from "../../_lib/locale";
import { getNav } from "../../_lib/nav";
import { siteMessages } from "../../_lib/messages";
import { StatusBadge } from "../status-badge";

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
            {group.entries.map((entry) =>
              entry.type === "page" ? (
                <li key={entry.page.path}>
                  <Link
                    href={localePath(locale, entry.page.path)}
                    aria-current={entry.page.path === current ? "page" : undefined}
                    className="ok-focus-ring"
                  >
                    {entry.label}
                    {entry.page.status && entry.page.status !== "stable" ? (
                      <StatusBadge locale={locale} status={entry.page.status} />
                    ) : null}
                  </Link>
                </li>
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
