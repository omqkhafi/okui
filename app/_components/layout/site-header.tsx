// SPDX-License-Identifier: Apache-2.0
import type { ReactNode } from "react";

import type { IconData } from "@/lib/okui/icon-render";
import { AppsIcon } from "@/lib/okui/icons/apps";
import { ArrowLeftRightIcon } from "@/lib/okui/icons/arrow-left-right";
import { BellRingIcon } from "@/lib/okui/icons/bell-ring";
import { BookIcon } from "@/lib/okui/icons/book";
import { BrainIcon } from "@/lib/okui/icons/brain";
import { CalendarAddIcon } from "@/lib/okui/icons/calendar-add";
import { ChartBarIcon } from "@/lib/okui/icons/chart-bar";
import { CheckCircleIcon } from "@/lib/okui/icons/check-circle";
import { ColumnsIcon } from "@/lib/okui/icons/columns";
import { ComponentIcon } from "@/lib/okui/icons/component";
import { CursorClickIcon } from "@/lib/okui/icons/cursor-click";
import { DownloadIcon } from "@/lib/okui/icons/download";
import { EyeIcon } from "@/lib/okui/icons/eye";
import { GripIcon } from "@/lib/okui/icons/grip";
import { HelpCircleIcon } from "@/lib/okui/icons/help-circle";
import { LayersIcon } from "@/lib/okui/icons/layers";
import { LayoutDashboardIcon } from "@/lib/okui/icons/layout-dashboard";
import { LoadingIcon } from "@/lib/okui/icons/loading";
import { MagicWandIcon } from "@/lib/okui/icons/magic-wand";
import { MessageDotsIcon } from "@/lib/okui/icons/message-dots";
import { MessagesIcon } from "@/lib/okui/icons/messages";
import { PaintBucketIcon } from "@/lib/okui/icons/paint-bucket";
import { PinIcon } from "@/lib/okui/icons/pin";
import { PowerSwitchIcon } from "@/lib/okui/icons/power-switch";
import { RouteIcon } from "@/lib/okui/icons/route";
import { SplitIcon } from "@/lib/okui/icons/split";
import { SquareIcon } from "@/lib/okui/icons/square";
import { TableIcon } from "@/lib/okui/icons/table";
import { TextFrameIcon } from "@/lib/okui/icons/text-frame";
import { TimerIcon } from "@/lib/okui/icons/timer";
import { TransferHorizontalIcon } from "@/lib/okui/icons/transfer-horizontal";
import { ZapIcon } from "@/lib/okui/icons/zap";

import { IntentLink as Link } from "./intent-link";

import { getPages, type Category } from "../../_lib/content";
import { localePath, otherLocale, type Locale } from "../../_lib/locale";
import { siteMessages, type SiteMessages } from "../../_lib/messages";
import { getNav } from "../../_lib/nav";
import { NAV_ICONS } from "../../_lib/nav-icons";
import { Logo } from "../logo";
import { HEADER_ICON } from "../control";
import { HeaderLook } from "./header-look";
import { HeaderTools } from "./header-tools";
import { MobileNav } from "./mobile-nav";
import {
  NavLinks,
  type NavItem,
  type NavLink,
  type NavSection,
  type NavSubgroup,
} from "./nav-links";
import { SidebarNav } from "./sidebar";

const CATEGORY_ICONS: Readonly<Record<Category, IconData>> = {
  actions: CursorClickIcon,
  forms: TextFrameIcon,
  pickers: CalendarAddIcon,
  navigation: RouteIcon,
  layout: LayoutDashboardIcon,
  overlays: LayersIcon,
  feedback: BellRingIcon,
  data: TableIcon,
  charts: ChartBarIcon,
  "ai-chat": MessageDotsIcon,
  "ai-agents": BrainIcon,
  effects: ZapIcon,
};

// Distinct icons for Button's sub-pages in the Actions mega-menu category so each variant reads
// apart at a glance instead of repeating Button's own icon across all fourteen cards.
const ACTION_ICONS: Readonly<Record<string, IconData>> = {
  "/docs/components/button/icon": SquareIcon,
  "/docs/components/button/stateful": LoadingIcon,
  "/docs/components/button/toggle": PowerSwitchIcon,
  "/docs/components/button/group": ColumnsIcon,
  "/docs/components/button/split": SplitIcon,
  "/docs/components/button/toolbar": GripIcon,
  "/docs/components/button/float": PinIcon,
  "/docs/components/button/swap": ArrowLeftRightIcon,
  "/docs/components/button/confirm": CheckCircleIcon,
  "/docs/components/button/hold": TimerIcon,
  "/docs/components/button/slide": TransferHorizontalIcon,
  "/docs/components/button/doubt": HelpCircleIcon,
  "/docs/components/button/reveal": EyeIcon,
};

type SubgroupKey = keyof SiteMessages["megaMenu"]["subgroups"];

// Splits the five larger categories into two scannable sub-groups inside the mega menu without
// altering their sidebar order. Each tuple is [firstGroupKey, firstGroupSize, secondGroupKey].
const SUBGROUP_SPLITS: Partial<Record<Category, [SubgroupKey, number, SubgroupKey]>> = {
  actions: ["core", 8, "guarded"],
  forms: ["fields", 8, "choices"],
  data: ["display", 5, "metrics"],
  charts: ["core", 8, "specialized"],
  "ai-agents": ["execution", 6, "interaction"],
};

// Keeps long single-sentence frontmatter descriptions concise for the mega-menu inspector and
// trims the serialized payload sent on every page.
function summarize(text: string, max = 165): string {
  if (text.length <= max) return text;
  const slice = text.slice(0, max);
  const clause = Math.max(
    slice.lastIndexOf(";"),
    slice.lastIndexOf("؛"),
    slice.lastIndexOf(","),
    slice.lastIndexOf("،"),
  );
  if (clause >= max * 0.45) return `${slice.slice(0, clause).trimEnd()}.`;
  const space = slice.lastIndexOf(" ");
  return `${(space > 0 ? slice.slice(0, space) : slice).trimEnd()}…`;
}

// The main links of the site. Docs is a link to the docs; Components opens a panel as wide as the
// header, with every component under the category it belongs to. A category with one page that has
// pages of its own below it (Button and its family) lists those, so it is not a heading over one
// link. The rest of each page's tree is in the sidebar and surfaced as sub-page chips on hover.
function componentSections(locale: Locale, current?: string): NavSection[] {
  const m = siteMessages[locale];
  const byPath = new Map(getPages(locale).map((page) => [page.path, page]));
  const group = getNav(locale).find((item) => item.id === "components");
  const pages = (group?.entries ?? []).flatMap((entry) => (entry.type === "page" ? [entry] : []));
  const link = (entry: (typeof pages)[number], includeChildren: boolean): NavLink => {
    const subpages = includeChildren
      ? entry.children.flatMap((child) =>
          child.type === "page"
            ? [{ href: localePath(locale, child.page.path), label: child.label }]
            : [],
        )
      : [];
    const related =
      subpages.length === 0
        ? entry.page.related.flatMap((path) => {
            const target = byPath.get(path);
            return target
              ? [{ href: localePath(locale, target.path), label: target.nav ?? target.title }]
              : [];
          })
        : [];
    return {
      href: localePath(locale, entry.page.path),
      label: entry.label,
      hint: summarize(entry.page.description),
      item: entry.page.item,
      subpages: subpages.length > 0 ? subpages : undefined,
      related: related.length > 0 ? related : undefined,
      icon:
        ACTION_ICONS[entry.page.path] ??
        NAV_ICONS[entry.page.path] ??
        (entry.page.parent ? NAV_ICONS[entry.page.parent] : undefined),
      current: entry.page.path === current,
    };
  };
  return (Object.keys(m.categories) as Category[]).flatMap((id) => {
    const inCategory = pages.filter((entry) => entry.category === id);
    if (inCategory.length === 0) return [];
    const only = inCategory.length === 1 ? inCategory[0]! : undefined;
    const expanded = Boolean(only && only.children.length > 0);
    const entries = expanded && only ? [only, ...only.children] : inCategory;
    const links = entries.flatMap((entry) =>
      entry.type === "page" ? [link(entry, !expanded)] : [],
    );
    const split = SUBGROUP_SPLITS[id];
    const groups: NavSubgroup[] =
      split && links.length > split[1]
        ? [
            {
              id: split[0],
              label: m.megaMenu.subgroups[split[0]],
              links: links.slice(0, split[1]),
            },
            { id: split[2], label: m.megaMenu.subgroups[split[2]], links: links.slice(split[1]) },
          ]
        : [{ id: "all", links }];
    return [
      {
        id,
        label: m.categories[id],
        description: m.categoryNotes[id],
        icon: CATEGORY_ICONS[id],
        links,
        groups,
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
      shortcuts: [
        {
          href: localePath(locale, "/docs/components/chat"),
          label:
            getPages(locale).find((page) => page.path === "/docs/components/chat")?.title ??
            m.nav.components,
          icon: MessagesIcon,
          current: current === "/docs/components/chat",
        },
        {
          href: localePath(locale, "/docs/foundation"),
          label: m.sections.foundation,
          icon: LayersIcon,
          current:
            current === "/docs/foundation" || Boolean(current?.startsWith("/docs/foundation/")),
        },
        {
          href: localePath(locale, "/docs/installation"),
          label: m.nav.installation,
          icon: DownloadIcon,
          current:
            current === "/docs/installation" || Boolean(current?.startsWith("/docs/installation/")),
        },
      ],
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
          <NavLinks
            label={m.mainNav}
            items={mainNav(locale, current)}
            strings={{
              includes: m.megaMenu.includes,
              related: m.megaMenu.related,
              install: m.megaMenu.install,
              copyCommand: m.megaMenu.copyCommand,
              copied: m.megaMenu.copied,
              more: m.megaMenu.more,
              search: m.search,
            }}
          />
          <div className="site-actions">
            <HeaderTools locale={locale} languageHref={localePath(other, current ?? "/")} />
          </div>
        </div>
      </div>
    </HeaderLook>
  );
}
