// SPDX-License-Identifier: Apache-2.0
import type { ReactNode } from "react";

import { AppsIcon } from "@/lib/okui/icons/apps";
import { BookIcon } from "@/lib/okui/icons/book";
import { MagicWandIcon } from "@/lib/okui/icons/magic-wand";
import { PaintBucketIcon } from "@/lib/okui/icons/paint-bucket";

import { IntentLink as Link } from "./intent-link";

import { localePath, otherLocale, type Locale } from "../../_lib/locale";
import { siteMessages } from "../../_lib/messages";
import { getNav } from "../../_lib/nav";
import { NAV_ICONS } from "../../_lib/nav-icons";
import { Logo } from "../logo";
import { HEADER_ICON } from "../control";
import { HeaderLook } from "./header-look";
import { HeaderTools } from "./header-tools";
import { MobileNav } from "./mobile-nav";
import { NavLinks, type NavItem } from "./nav-links";
import { SidebarNav } from "./sidebar";

// The docs are the one section of the site. Its panel lists the pages a reader starts from: the
// introduction pages, then the overview of each other group under the group's name. The rest is
// in the sidebar.
function mainNav(locale: Locale, current?: string): NavItem[] {
  const m = siteMessages[locale];
  const links = getNav(locale).flatMap((group) => {
    const pages = group.entries.filter((entry) => entry.type === "page");
    const start = group.id === "introduction" ? pages : pages.slice(0, 1);
    return start.map((entry) => ({
      href: localePath(locale, entry.page.path),
      label: group.id === "introduction" ? entry.label : group.label,
      hint: entry.page.description,
      icon: NAV_ICONS[entry.page.path],
      current: entry.page.path === current,
    }));
  });
  return [
    {
      id: "docs",
      label: m.nav.docs,
      icon: BookIcon,
      within: current === "/docs" || Boolean(current?.startsWith("/docs/")),
      links,
    },
    // Create is a page of its own, outside the docs: a link and not a panel.
    {
      id: "create",
      label: m.nav.create,
      icon: MagicWandIcon,
      within: current === "/create",
      href: localePath(locale, "/create"),
    },
    {
      id: "colors",
      label: m.nav.colors,
      icon: PaintBucketIcon,
      within: current === "/colors",
      href: localePath(locale, "/colors"),
    },
    {
      id: "icons",
      label: m.nav.icons,
      icon: AppsIcon,
      within: current === "/icons",
      href: localePath(locale, "/icons"),
    },
  ];
}

/**
 * The header is the same on every page: the logo and the main links at the start, search and the
 * tools at the end, all inside the width of the page. At the top it is a flat bar edge to edge; once
 * the page has moved it shrinks to that width and floats (see HeaderLook). It wears the look of the
 * preview settings.
 * `current` is the locale-free path of the page, so the header knows where the reader is.
 */
export function SiteHeader({
  locale,
  current,
  nav,
}: {
  locale: Locale;
  current?: string;
  /**
   * The navigation the drawer holds. A page that draws the same navigation in its own column
   * passes the one element to both places: the server sends an element used twice once.
   */
  nav?: ReactNode;
}) {
  const m = siteMessages[locale];
  const other = otherLocale(locale);
  return (
    <HeaderLook>
      <a href="#main" className="skip-link ok-focus-ring">
        {m.skipToContent}
      </a>
      <div className="site-header-bar">
        <div className="site-header-inner">
          <MobileNav label={m.menu} closeLabel={m.closeMenu} className={HEADER_ICON}>
            {nav ?? <SidebarNav locale={locale} current={current} label={m.docsNav} />}
          </MobileNav>
          <Link
            href={localePath(locale, "/")}
            aria-label={m.siteName}
            className="site-logo ok-focus-ring"
          >
            <Logo className="site-logo-mark" />
          </Link>
          <NavLinks label={m.mainNav} items={mainNav(locale, current)} />
          <div className="site-actions">
            <HeaderTools locale={locale} languageHref={localePath(other, current ?? "/")} />
          </div>
        </div>
      </div>
    </HeaderLook>
  );
}
