// SPDX-License-Identifier: Apache-2.0
import { IntentLink as Link } from "../layout/intent-link";

import { getPageByPath, type Group, type Page } from "../../_lib/content";
import { localePath, type Locale } from "../../_lib/locale";
import { siteMessages } from "../../_lib/messages";
import { getReadingOrder } from "../../_lib/nav";
import { plannedItems } from "../../_lib/planned";
import { StatusBadge } from "../status-badge";

function PageCards({
  pages,
  locale,
  related = false,
}: {
  pages: Page[];
  locale: Locale;
  related?: boolean;
}) {
  if (related) {
    return (
      <ul className="related-cards" data-count={pages.length}>
        {pages.map((page) => (
          <li key={page.path}>
            <Link href={localePath(locale, page.path)} className="related-card ok-focus-ring">
              <span className="related-card-title">
                {page.title}
                {page.status ? <StatusBadge locale={locale} status={page.status} /> : null}
              </span>
              <span className="related-card-text">
                <span>{page.description}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul className="cards">
      {pages.map((page) => (
        <li key={page.path}>
          <Link href={localePath(locale, page.path)} className="card ok-focus-ring ok-hover">
            <span className="card-title">
              {page.title}
              {page.status ? <StatusBadge locale={locale} status={page.status} /> : null}
            </span>
            <span className="card-text">{page.description}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Cards for the pages of one sidebar group, without its overview page. */
export function SectionPages({ group, locale }: { group: Group; locale: Locale }) {
  const pages = getReadingOrder(locale).filter(
    (page) => page.group === group && page.kind !== "index" && !page.parent,
  );
  return <PageCards pages={pages} locale={locale} />;
}

/** Cards for the pages named in the page's `related` list. */
export function Related({ to, locale }: { to: string; locale: Locale }) {
  const pages = to
    .split(",")
    .map((path) => getPageByPath(locale, path))
    .filter((page): page is Page => page !== undefined);
  return <PageCards pages={pages} locale={locale} related />;
}

/** The planned components, each marked as planned. */
export function PlannedList({ locale }: { locale: Locale }) {
  const m = siteMessages[locale];
  const items = plannedItems(locale);
  if (items.length === 0) return null;
  return (
    <ul className="planned">
      {items.map((item) => (
        <li key={item.id}>
          <span>{item.title}</span>
          <span className="badge">{m.planned}</span>
        </li>
      ))}
    </ul>
  );
}
