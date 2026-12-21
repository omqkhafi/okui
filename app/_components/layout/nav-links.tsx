// SPDX-License-Identifier: Apache-2.0
"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

import { Icon } from "../site-icon";
import { Kbd } from "@/components/okui/kbd";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuLinkIcon,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/okui/menu";
import type { IconData } from "@/lib/okui/icon-render";
import { ArrowRightIcon } from "@/lib/okui/icons/arrow-right";
import { CheckIcon } from "@/lib/okui/icons/check";
import { ChevronRightIcon } from "@/lib/okui/icons/chevron-right";
import { CopyIcon } from "@/lib/okui/icons/copy";
import { SearchIcon } from "@/lib/okui/icons/search";
import { cn } from "@/lib/utils";

import { openSearch, SEARCH_SHORTCUT } from "./search";

/** A direct chip destination inside the component inspector (sub-page or related page). */
export type NavChip = {
  href: string;
  label: string;
};

/** A place a panel links to. */
export type NavLink = {
  href: string;
  label: string;
  /** Concise description shown on the card and in full inside the inspector. */
  hint?: string;
  /** Registry item name used for the live install snippet. */
  item?: string;
  /** Direct child pages of this component, surfaced as quick-jump chips in the inspector. */
  subpages?: NavChip[];
  /** Curated related pages shown in the inspector when there are no sub-pages. */
  related?: NavChip[];
  icon?: IconData;
  /** The reader is on exactly this page. */
  current: boolean;
};

/** A labeled sub-group of component links inside a larger category. */
export type NavSubgroup = {
  id: string;
  label?: string;
  links: NavLink[];
};

/** A category heading and the component links under it, in a wide panel. */
export type NavSection = {
  id: string;
  label: string;
  /** One-line description of what the category covers. */
  description?: string;
  /** Icon shown in the category rail. */
  icon?: IconData;
  links: NavLink[];
  /** Sub-groups rendered inside the category grid; falls back to one unlabeled group when omitted. */
  groups?: NavSubgroup[];
};

/** Localized UI strings rendered inside the wide mega-menu panel. */
export type MegaMenuStrings = {
  includes: string;
  related: string;
  install: string;
  copyCommand: string;
  copied: string;
  more: string;
  search: string;
};

/** A top-level item in the site navigation bar. */
export type NavItem = {
  /** Names the item for the menu. */
  id: string;
  label: string;
  /** Drawn before the label, in two tones. */
  icon: IconData;
  /** The reader is on one of its pages. */
  within: boolean;
} & (
  | {
      /** The places its panel lists. */
      links: NavLink[];
      href?: undefined;
      sections?: undefined;
    }
  | {
      /** Its panel is as wide as the header, with these sections side by side. */
      sections: NavSection[];
      /** A link to the page that lists them all, at the start of the footer. */
      all?: NavLink;
      /** Quick destination links at the end of the footer. */
      shortcuts?: NavLink[];
      href?: undefined;
      links?: undefined;
    }
  | {
      /** A page of its own: the item is a link and opens no panel. */
      href: string;
      links?: undefined;
      sections?: undefined;
    }
);

// A trigger of the bar is smaller than the library's own, to sit with the header's controls.
const TRIGGER =
  "gap-1 px-2.5 [&_svg:not([class*='size-'])]:size-3.5! hover:bg-(--nav-hover) data-open:bg-(--nav-hover)";

// The item's own icon, a size above the trigger's arrow so its second tone still reads.
function ItemIcon({ icon }: { icon: IconData }) {
  return <Icon icon={icon} variant="twotone" className="me-0.5 size-4!" />;
}

// The section the reader is in. Its fill and shadow are variables of the header (globals.css): it
// stands on the page under a flat header and is a well in a floating one, in every field look. The
// fill stays the same at rest, pointed at, open and current, over the library's own states, so the
// item that opens a panel and the plain link look alike. Bare has no box, so its strength is the
// heavier text and an underline.
const WITHIN = [
  "bg-(--nav-fill) font-semibold text-foreground [box-shadow:var(--nav-shadow)]",
  "hover:bg-(--nav-fill) hover:text-foreground data-open:bg-(--nav-fill) data-open:text-foreground",
  "data-current:bg-(--nav-fill) data-current:text-foreground",
  "in-data-[look-variant=bare]:underline in-data-[look-variant=bare]:decoration-2 in-data-[look-variant=bare]:underline-offset-8",
].join(" ");

const MAX_CHIPS = 7;

// A fill hairline between groups. The panel itself stays without a border; these only part zones
// that sit on the same surface. Decorative, so assistive technology skips them.
function MenuRule({
  orientation = "horizontal",
  className,
}: {
  orientation?: "horizontal" | "vertical";
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "shrink-0 bg-(--ok-fill-2)",
        orientation === "vertical" ? "w-px self-stretch" : "h-px w-full",
        className,
      )}
    />
  );
}

// Copyable CLI snippet inside the inspector rail. Always LTR so commands read naturally in Arabic.
function InstallSnippet({
  item,
  strings,
}: {
  item: string;
  strings: Pick<MegaMenuStrings, "install" | "copyCommand" | "copied">;
}) {
  const [copiedItem, setCopiedItem] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copied = copiedItem === item;
  const fullCommand = `bunx --bun shadcn@latest add @okui/${item}`;

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const copy = () => {
    navigator.clipboard?.writeText(fullCommand).catch(() => {});
    setCopiedItem(item);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopiedItem(null), 1600);
  };

  return (
    <div className="mt-auto flex flex-col gap-3">
      <MenuRule />
      <div className="flex items-center justify-between gap-2">
        <span className="ok-text text-[11px] font-medium text-muted-foreground">
          {strings.install}
        </span>
        {copied ? (
          <span className="ok-text text-[11px] font-medium text-popover-foreground">
            {strings.copied}
          </span>
        ) : null}
      </div>
      <div
        dir="ltr"
        className="flex items-center gap-1.5 rounded-inner bg-(--ok-fill-1) ps-2.5 pe-1.5 py-1.5"
      >
        <code
          title={fullCommand}
          className="min-w-0 flex-1 truncate font-mono text-[11px] text-popover-foreground"
        >
          <span className="text-muted-foreground">$ add </span>@okui/{item}
        </code>
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? strings.copied : strings.copyCommand}
          className="inline-flex size-6 shrink-0 items-center justify-center rounded-inner text-muted-foreground transition-colors duration-(--ok-dur-hover) ease-(--ok-ease-out) outline-transparent hover:bg-(--ok-fill-2) hover:text-foreground focus-visible:outline-1 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-(--ok-ring-color,var(--foreground)) contrast-more:focus-visible:outline-2"
        >
          <Icon icon={copied ? CheckIcon : CopyIcon} size={13} />
        </button>
      </div>
    </div>
  );
}

// Adaptive density tiers keep every category balanced inside one fixed panel height: short
// categories breathe as spacious single- or two-column feature cards, while large categories fit
// cleanly in two or three scannable columns with zero dead space and minimal scrolling.
function densityOf(count: number): "spacious" | "balanced" | "standard" {
  if (count <= 4) return "spacious";
  if (count <= 8) return "balanced";
  return "standard";
}

// A wide mega-menu panel with three coordinated zones: a category rail with icons and counts at
// the start, an adaptive header + grouped card grid in the center, and a live component inspector
// at the end that previews the hovered or focused component's full summary, sub-pages/related links
// and install token.
function SectionPanel({
  id,
  sections,
  strings,
}: {
  id: string;
  sections: NavSection[];
  strings: MegaMenuStrings;
}) {
  const uid = useId();
  const home = sections.find((section) => section.links.some((link) => link.current));
  const [chosen, setChosen] = useState((home ?? sections[0])?.id);
  const open = sections.find((section) => section.id === chosen) ?? sections[0];
  const [previewHref, setPreviewHref] = useState<string | null>(null);
  const railRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const gridContainerRef = useRef<HTMLDivElement>(null);

  if (!open) return null;

  const groups: NavSubgroup[] = open.groups ?? [{ id: "all", links: open.links }];
  const activeLink =
    open.links.find((link) => link.href === previewHref) ??
    open.links.find((link) => link.current) ??
    open.links[0];
  const density = densityOf(open.links.length);

  const selectCategory = (sectionId: string) => {
    setChosen(sectionId);
    setPreviewHref(null);
  };

  const onRailKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const towardGrid = rtl ? "ArrowLeft" : "ArrowRight";
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const next =
        (index + (event.key === "ArrowDown" ? 1 : -1) + sections.length) % sections.length;
      const target = sections[next];
      if (!target) return;
      selectCategory(target.id);
      railRefs.current[next]?.focus();
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      const next = event.key === "Home" ? 0 : sections.length - 1;
      const target = sections[next];
      if (!target) return;
      selectCategory(target.id);
      railRefs.current[next]?.focus();
    } else if (event.key === towardGrid) {
      const firstLink = gridContainerRef.current?.querySelector<HTMLElement>("a");
      if (firstLink) {
        event.preventDefault();
        firstLink.focus();
      }
    }
  };

  const gridClass =
    density === "spacious"
      ? "grid-cols-1 gap-1.5"
      : density === "balanced"
        ? "grid-cols-1 md:grid-cols-2 gap-1.5"
        : "grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-1";

  const cardClass =
    density === "spacious"
      ? "items-start gap-3 p-2.5"
      : density === "balanced"
        ? "items-start gap-2.5 p-2.5"
        : "items-start gap-2 px-2 py-1.5";

  const iconTileClass =
    density === "spacious"
      ? "mt-0.5 size-9"
      : density === "balanced"
        ? "mt-0.5 size-8"
        : "mt-0.5 size-7";

  const iconSize = density === "spacious" ? 18 : density === "balanced" ? 16 : 15;

  const chips =
    activeLink?.subpages && activeLink.subpages.length > 0
      ? { heading: strings.includes, items: activeLink.subpages }
      : activeLink?.related && activeLink.related.length > 0
        ? { heading: strings.related, items: activeLink.related }
        : null;

  return (
    <div className="flex h-[min(30.5rem,calc(100dvh-10rem))] gap-3 p-1">
      {/* Zone 1: Category rail */}
      <ul className="m-0 flex w-44 shrink-0 list-none flex-col justify-between gap-0.5 overflow-y-auto p-0 lg:w-52">
        {sections.map((section, index) => {
          const on = section.id === open.id;
          return (
            <li key={section.id}>
              <button
                ref={(node) => {
                  railRefs.current[index] = node;
                }}
                type="button"
                id={`nav-${id}-${section.id}`}
                aria-pressed={on}
                aria-controls={`nav-${id}-panel`}
                onPointerEnter={() => selectCategory(section.id)}
                onFocus={() => selectCategory(section.id)}
                onClick={() => selectCategory(section.id)}
                onKeyDown={(event) => onRailKeyDown(event, index)}
                className="ok-text group/cat flex min-h-(--ok-row-md) w-full items-center gap-2 rounded-inner px-2.5 py-1.5 text-start text-sm font-medium text-muted-foreground transition-colors duration-(--ok-dur-hover) ease-(--ok-ease-out) outline-transparent select-none hover:bg-(--ok-fill-1) hover:text-popover-foreground focus-visible:outline-1 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-(--ok-ring-color,var(--foreground)) aria-pressed:bg-(--ok-fill-2) aria-pressed:font-semibold aria-pressed:text-popover-foreground contrast-more:focus-visible:outline-2"
              >
                {section.icon ? (
                  <span
                    aria-hidden="true"
                    className="inline-flex shrink-0 text-muted-foreground transition-colors duration-(--ok-dur-hover) group-hover/cat:text-popover-foreground group-aria-pressed/cat:text-popover-foreground"
                  >
                    <Icon icon={section.icon} size={15} />
                  </span>
                ) : null}
                <span className="min-w-0 flex-1 truncate">{section.label}</span>
                <span className="text-xs font-normal text-muted-foreground tabular-nums group-aria-pressed/cat:text-popover-foreground/80">
                  {section.links.length}
                </span>
                <Icon
                  icon={ChevronRightIcon}
                  size={13}
                  className="-me-1 shrink-0 text-muted-foreground opacity-0 transition-opacity duration-(--ok-dur-hover) group-aria-pressed/cat:opacity-70"
                />
              </button>
            </li>
          );
        })}
      </ul>

      <MenuRule orientation="vertical" />

      {/* Zone 2: Editorial category header + adaptive grouped component grid */}
      <section
        id={`nav-${id}-panel`}
        aria-labelledby={`nav-${id}-${open.id}`}
        className="flex min-w-0 flex-1 flex-col"
      >
        <div className="mb-2 flex items-baseline justify-between gap-3 px-2 pb-2">
          <div className="min-w-0">
            <div className="ok-text truncate text-sm font-semibold text-popover-foreground leading-snug">
              {open.label}
            </div>
            {open.description ? (
              <p className="ok-text m-0 truncate text-xs text-muted-foreground leading-snug">
                {open.description}
              </p>
            ) : null}
          </div>
        </div>
        <MenuRule className="mb-2" />

        <div ref={gridContainerRef} className="min-h-0 flex-1 overflow-y-auto">
          <div className="flex flex-col gap-3 pb-1">
            {groups.map((group) => (
              <div key={group.id} className="flex flex-col gap-1">
                {group.label ? (
                  <div className="ok-text px-2 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                    {group.label}
                  </div>
                ) : null}
                <ul className={cn("m-0 grid list-none content-start p-0", gridClass)}>
                  {group.links.map((link, index) => {
                    const titleId = `${uid}-${open.id}-${group.id}-${index}-t`;
                    const descId = `${uid}-${open.id}-${group.id}-${index}-d`;
                    const selected = activeLink?.href === link.href;
                    return (
                      <li key={link.href}>
                        <NavigationMenuLink
                          render={<Link href={link.href} />}
                          current={link.current}
                          aria-labelledby={titleId}
                          aria-describedby={link.hint ? descId : undefined}
                          onPointerEnter={() => setPreviewHref(link.href)}
                          onFocus={() => setPreviewHref(link.href)}
                          className={cn("group/card", cardClass)}
                        >
                          {link.icon ? (
                            <NavigationMenuLinkIcon
                              className={cn(
                                "items-center justify-center rounded-inner bg-(--ok-fill-1) transition-colors duration-(--ok-dur-hover) group-hover/card:bg-(--ok-fill-2) group-hover/card:text-popover-foreground group-focus-visible/card:bg-(--ok-fill-2) group-focus-visible/card:text-popover-foreground group-data-current/card:bg-(--ok-fill-2) group-data-current/card:text-popover-foreground",
                                iconTileClass,
                                selected && "text-popover-foreground",
                              )}
                            >
                              <Icon icon={link.icon} size={iconSize} />
                            </NavigationMenuLinkIcon>
                          ) : null}
                          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                            <span className="flex min-w-0 items-center gap-1.5">
                              <span
                                id={titleId}
                                className="ok-text truncate text-sm font-medium text-popover-foreground leading-snug"
                              >
                                {link.label}
                              </span>
                              {link.subpages && link.subpages.length > 0 ? (
                                <span
                                  aria-hidden="true"
                                  className="shrink-0 rounded-inner bg-(--ok-fill-1) px-1.5 py-px text-[11px] font-medium text-muted-foreground tabular-nums"
                                >
                                  +{link.subpages.length}
                                </span>
                              ) : null}
                              {link.current ? (
                                <span
                                  aria-hidden="true"
                                  className="ms-auto size-1.5 shrink-0 rounded-full bg-foreground"
                                />
                              ) : null}
                            </span>
                            {link.hint ? (
                              <span
                                id={descId}
                                className={cn(
                                  "ok-text text-xs font-normal text-muted-foreground leading-snug",
                                  density === "spacious" || density === "balanced"
                                    ? "line-clamp-2"
                                    : "line-clamp-1",
                                )}
                              >
                                {link.hint}
                              </span>
                            ) : null}
                          </span>
                        </NavigationMenuLink>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Zone 3: Live component inspector rail */}
      {activeLink ? (
        <aside
          aria-label={activeLink.label}
          className="hidden w-60 shrink-0 flex-col gap-3 rounded-inner bg-(--ok-fill-1) p-3.5 lg:flex xl:w-68"
        >
          <div className="flex items-center gap-2.5">
            {activeLink.icon ? (
              <span
                aria-hidden="true"
                className="inline-flex size-10 shrink-0 items-center justify-center rounded-inner bg-(--ok-fill-2) text-popover-foreground"
              >
                <Icon icon={activeLink.icon} size={20} />
              </span>
            ) : null}
            <div className="min-w-0">
              <div className="ok-text truncate text-sm font-semibold text-popover-foreground leading-snug">
                {activeLink.label}
              </div>
              {activeLink.item ? (
                <div className="truncate font-mono text-[11px] text-muted-foreground">
                  <span dir="ltr" className="inline-block">
                    @okui/{activeLink.item}
                  </span>
                </div>
              ) : null}
            </div>
          </div>

          {activeLink.hint ? (
            <p className="ok-text m-0 text-xs leading-relaxed text-muted-foreground">
              {activeLink.hint}
            </p>
          ) : null}

          {chips ? (
            <div className="flex flex-col gap-1.5">
              <span className="ok-text text-[11px] font-medium text-muted-foreground">
                {chips.heading}
              </span>
              <div className="flex flex-wrap gap-1">
                {chips.items.slice(0, MAX_CHIPS).map((chip) => (
                  <Link
                    key={chip.href}
                    href={chip.href}
                    className="ok-text inline-flex items-center rounded-inner bg-(--ok-fill-1) px-2 py-0.5 text-xs font-medium text-popover-foreground no-underline transition-colors duration-(--ok-dur-hover) ease-(--ok-ease-out) outline-transparent hover:bg-(--ok-fill-2) focus-visible:outline-1 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-(--ok-ring-color,var(--foreground)) contrast-more:focus-visible:outline-2"
                  >
                    {chip.label}
                  </Link>
                ))}
                {chips.items.length > MAX_CHIPS ? (
                  <Link
                    href={activeLink.href}
                    className="ok-text inline-flex items-center rounded-inner bg-(--ok-fill-1) px-2 py-0.5 text-xs font-normal text-muted-foreground no-underline transition-colors duration-(--ok-dur-hover) ease-(--ok-ease-out) hover:bg-(--ok-fill-2) hover:text-popover-foreground tabular-nums"
                  >
                    {strings.more.replace("{count}", String(chips.items.length - MAX_CHIPS))}
                  </Link>
                ) : null}
              </div>
            </div>
          ) : null}

          {activeLink.item ? <InstallSnippet item={activeLink.item} strings={strings} /> : null}
        </aside>
      ) : null}
    </div>
  );
}

/**
 * The main links of the site, as the Navigation Menu of the library: each section is a trigger
 * that opens a panel of its places, by pointing, a press or the keyboard. The links of a panel
 * are the router's, so a choice is a client-side move and the menu closes after it.
 */
export function NavLinks({
  label,
  items,
  strings,
}: {
  label: string;
  items: NavItem[];
  strings: MegaMenuStrings;
}) {
  // A wide panel opens under the whole header, not under its own trigger: the menu is placed
  // against the header's inner box, which it is as wide as.
  const [header, setHeader] = useState<HTMLElement | null>(null);
  const uid = useId();
  return (
    <div
      className="site-nav [&_[data-slot=navigation-menu-viewport]]:border-0"
      ref={(node) => {
        const box = node?.closest<HTMLElement>(".site-header-inner") ?? null;
        setHeader((current) => (current === box ? current : box));
      }}
    >
      <NavigationMenu
        aria-label={label}
        viewport={header ? { anchor: header, align: "start", sideOffset: 8 } : true}
      >
        <NavigationMenuList>
          {items.map((item) =>
            item.href !== undefined ? (
              <NavigationMenuItem key={item.id} value={item.id}>
                <NavigationMenuLink
                  render={<Link href={item.href} />}
                  current={item.within}
                  className={item.within ? `${TRIGGER} ${WITHIN}` : TRIGGER}
                >
                  <ItemIcon icon={item.icon} />
                  {item.label}
                </NavigationMenuLink>
              </NavigationMenuItem>
            ) : item.sections ? (
              <NavigationMenuItem key={item.id} value={item.id}>
                <NavigationMenuTrigger
                  data-active={item.within ? "" : undefined}
                  className={item.within ? `${TRIGGER} ${WITHIN}` : TRIGGER}
                >
                  <ItemIcon icon={item.icon} />
                  {item.label}
                </NavigationMenuTrigger>
                <NavigationMenuContent className="w-(--anchor-width,min(72rem,calc(100vw-2rem)))">
                  <SectionPanel id={item.id} sections={item.sections} strings={strings} />
                  {item.all ? (
                    // A band of fill-1, like a card footer: it reaches the panel edge and takes the
                    // bottom corners. The inspector beside it is the same fill step, so a strip of
                    // the menu surface stays between the two.
                    <div className="-mx-(--ok-menu-pad) mt-2 -mb-(--ok-menu-pad) flex items-center justify-between gap-3 rounded-b-(--ok-radius-surface) bg-(--ok-fill-1) px-3 py-1.5">
                      <NavigationMenuLink
                        render={<Link href={item.all.href} />}
                        current={item.all.current}
                        aria-labelledby={`${uid}-${item.id}-all`}
                        className="w-fit gap-2 px-2.5"
                      >
                        {item.all.icon ? (
                          <NavigationMenuLinkIcon>
                            <Icon icon={item.all.icon} size={16} />
                          </NavigationMenuLinkIcon>
                        ) : null}
                        <span id={`${uid}-${item.id}-all`}>{item.all.label}</span>
                        <span
                          aria-hidden="true"
                          className="rounded-inner bg-(--ok-fill-2) px-1.5 py-px text-xs font-normal text-muted-foreground tabular-nums"
                        >
                          {item.sections.reduce(
                            (total, section) => total + section.links.length,
                            0,
                          )}
                        </span>
                        <Icon
                          icon={ArrowRightIcon}
                          size={14}
                          className="ms-0.5 text-muted-foreground"
                        />
                      </NavigationMenuLink>

                      <div className="hidden items-center gap-1 sm:flex">
                        {item.shortcuts?.map((shortcut) => (
                          <NavigationMenuLink
                            key={shortcut.href}
                            render={<Link href={shortcut.href} />}
                            current={shortcut.current}
                            className="w-fit gap-1.5 px-2.5 text-xs font-medium text-muted-foreground hover:text-popover-foreground"
                          >
                            {shortcut.icon ? (
                              <NavigationMenuLinkIcon>
                                <Icon icon={shortcut.icon} size={14} />
                              </NavigationMenuLinkIcon>
                            ) : null}
                            {shortcut.label}
                          </NavigationMenuLink>
                        ))}
                        <MenuRule orientation="vertical" className="mx-1 h-4 self-center" />
                        <button
                          type="button"
                          onClick={openSearch}
                          className="ok-text inline-flex min-h-(--ok-menu-row) items-center gap-2 rounded-inner px-2.5 text-xs font-medium text-muted-foreground transition-colors duration-(--ok-dur-hover) ease-(--ok-ease-out) outline-transparent select-none hover:bg-(--ok-fill-2) hover:text-popover-foreground focus-visible:outline-1 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-(--ok-ring-color,var(--foreground)) contrast-more:focus-visible:outline-2"
                        >
                          <Icon icon={SearchIcon} size={14} />
                          <span>{strings.search}</span>
                          <Kbd keys={SEARCH_SHORTCUT} size="sm" variant="soft" decorative />
                        </button>
                      </div>
                    </div>
                  ) : null}
                </NavigationMenuContent>
              </NavigationMenuItem>
            ) : (
              <NavigationMenuItem key={item.id} value={item.id}>
                <NavigationMenuTrigger
                  data-active={item.within ? "" : undefined}
                  className={item.within ? `${TRIGGER} ${WITHIN}` : TRIGGER}
                >
                  <ItemIcon icon={item.icon} />
                  {item.label}
                </NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="grid w-[20rem] max-w-full gap-1">
                    {item.links.map((link) => (
                      <li key={link.href}>
                        <NavigationMenuLink
                          render={<Link href={link.href} />}
                          current={link.current}
                        >
                          {/* A link with a hint stacks its parts, so the icon and the title share a row. */}
                          <span className="flex items-center gap-2">
                            {link.icon ? (
                              <NavigationMenuLinkIcon>
                                <Icon icon={link.icon} size={16} />
                              </NavigationMenuLinkIcon>
                            ) : null}
                            {link.label}
                          </span>
                          {link.hint ? <span data-slot="hint">{link.hint}</span> : null}
                        </NavigationMenuLink>
                      </li>
                    ))}
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>
            ),
          )}
        </NavigationMenuList>
      </NavigationMenu>
    </div>
  );
}
