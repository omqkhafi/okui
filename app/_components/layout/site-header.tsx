// SPDX-License-Identifier: Apache-2.0
import type { ReactNode } from "react";

import { AppsIcon } from "@/lib/okui/icons/apps";
import { BookIcon } from "@/lib/okui/icons/book";
import { ComponentIcon } from "@/lib/okui/icons/component";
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
import { NavLinks, type NavItem, type NavLink, type NavSection } from "./nav-links";
import { SidebarNav } from "./sidebar";

// The main links of the site. Docs is a link to the docs; Components opens a panel as wide as the
// header, with every component under the category it belongs to. A category with one page that has
// pages of its own below it (Button and its family) lists those, so it is not a heading over one
// link. The rest of each page's tree is in the sidebar.
function componentSections(locale: Locale, current?: string): NavSection[] {
  const m = siteMessages[locale];
  const group = getNav(locale).find((item) => item.id === "components");
  const pages = (group?.entries ?? []).flatMap((entry) => (entry.type === "page" ? [entry] : []));
  const link = (entry: (typeof pages)[number]): NavLink => ({
    href: localePath(locale, entry.page.path),
    label: entry.label,
    // A page below another (Button's family) wears its parent's icon.
    icon:
      NAV_ICONS[entry.page.path] ?? (entry.page.parent ? NAV_ICONS[entry.page.parent] : undefined),
    current: entry.page.path === current,
  });
  return (Object.keys(m.categories) as (keyof typeof m.categories)[]).flatMap((id) => {
    const inCategory = pages.filter((entry) => entry.category === id);
    if (inCategory.length === 0) return [];
    const only = inCategory.length === 1 ? inCategory[0]! : undefined;
    const entries = only && only.children.length > 0 ? [only, ...only.children] : inCategory;
    return [
      {
        id,
        label: m.categories[id],
        links: entries.flatMap((entry) => (entry.type === "page" ? [link(entry)] : [])),
      },
    ];
  });
}

function mainNav(locale: Locale, current?: string): NavItem[] {
  const m = siteMessages[locale];
  const inComponents =
    current === "/docs/components" || Boolean(current?.startsWith("/docs/components/"));
  return [
    {
      id: "docs",
      label: m.nav.docs,
      icon: BookIcon,
      within: !inComponents && (current === "/docs" || Boolean(current?.startsWith("/docs/"))),
      href: localePath(locale, "/docs"),
    },
    {
      id: "components",
      label: m.nav.components,
      icon: ComponentIcon,
      within: inComponents,
      sections: componentSections(locale, current),
      all: {
        href: localePath(locale, "/docs/components"),
        label: m.nav.allComponents,
        icon: AppsIcon,
        current: current === "/docs/components",
      },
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
    // Create is a page of its own, outside the docs: a link and not a panel.
    {
      id: "create",
      label: m.nav.create,
      icon: MagicWandIcon,
      within: current === "/create",
      href: localePath(locale, "/create"),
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
