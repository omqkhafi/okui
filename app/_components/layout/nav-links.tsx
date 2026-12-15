// SPDX-License-Identifier: Apache-2.0
"use client";

import Link from "next/link";
import { useState } from "react";

import { Icon } from "../site-icon";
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

import { usePreviewSettings } from "../../_lib/preview-settings";

/** A place a panel links to. */
export type NavLink = {
  href: string;
  label: string;
  /** One line under the label. */
  hint?: string;
  icon?: IconData;
  /** The reader is on exactly this page. */
  current: boolean;
};

/** A heading and the links under it, in a wide panel. */
export type NavSection = { id: string; label: string; links: NavLink[] };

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
      /** A link to the page that lists them all, at the end of the panel. */
      all?: NavLink;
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
  "h-8 gap-1 px-2.5 [&_svg]:size-3.5 hover:bg-(--nav-hover) data-open:bg-(--nav-hover)";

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

// A wide panel with many links: the categories are a list at the start and the links of the one
// chosen are a grid beside it, so the reader sees one category at a time instead of all at once.
// A category is chosen by pointing, by focus or by a press, and the one with the current page is
// open first. The panel keeps one height, so it does not jump between a short category and a long one.
function SectionPanel({ id, sections }: { id: string; sections: NavSection[] }) {
  const home = sections.find((section) => section.links.some((link) => link.current));
  const [chosen, setChosen] = useState((home ?? sections[0])?.id);
  const open = sections.find((section) => section.id === chosen) ?? sections[0];
  if (!open) return null;
  return (
    <div className="flex h-[min(30.5rem,calc(100dvh-10rem))] gap-4 p-1">
      <ul className="m-0 flex w-48 shrink-0 list-none flex-col gap-0.5 overflow-y-auto p-0">
        {sections.map((section) => {
          const on = section.id === open.id;
          return (
            <li key={section.id}>
              <button
                type="button"
                id={`nav-${id}-${section.id}`}
                aria-pressed={on}
                aria-controls={`nav-${id}-panel`}
                onPointerEnter={() => setChosen(section.id)}
                onFocus={() => setChosen(section.id)}
                onClick={() => setChosen(section.id)}
                className="ok-text flex w-full items-center justify-between gap-2 rounded-(--ok-row-radius) px-2.5 py-2 text-start text-sm font-medium text-popover-foreground outline-transparent select-none hover:bg-(--nav-hover) focus-visible:outline-1 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-(--ok-ring-color,var(--foreground)) aria-pressed:bg-(--nav-hover) contrast-more:focus-visible:outline-2"
              >
                {section.label}
                <span className="text-xs font-normal text-muted-foreground tabular-nums">
                  {section.links.length}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <section
        id={`nav-${id}-panel`}
        aria-labelledby={`nav-${id}-${open.id}`}
        className="min-w-0 flex-1 overflow-y-auto ps-4 [border-inline-start:1px_solid_var(--border)]"
      >
        <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))] content-start gap-x-2 gap-y-0.5 p-0">
          {open.links.map((link) => (
            <li key={link.href}>
              <NavigationMenuLink render={<Link href={link.href} />} current={link.current}>
                {link.icon ? (
                  <NavigationMenuLinkIcon>
                    <Icon icon={link.icon} size={16} />
                  </NavigationMenuLinkIcon>
                ) : null}
                {link.label}
              </NavigationMenuLink>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

// The main links of the site, as the Navigation Menu of the library: each section is a trigger
// that opens a panel of its places, by pointing, a press or the keyboard. The links of a panel
// are the router's, so a choice is a client-side move and the menu closes after it.
export function NavLinks({ label, items }: { label: string; items: NavItem[] }) {
  // The header has no field look of its own to inherit, so the panels are told the variant of
  // the preview settings, as the header's search field is. Shape and radius reach them by CSS.
  const { variant } = usePreviewSettings();
  // A wide panel opens under the whole header, not under its own trigger: the menu is placed
  // against the header's inner box, which it is as wide as.
  const [header, setHeader] = useState<HTMLElement | null>(null);
  return (
    <div
      className="site-nav"
      ref={(node) => {
        const box = node?.closest<HTMLElement>(".site-header-inner") ?? null;
        setHeader((current) => (current === box ? current : box));
      }}
    >
      <NavigationMenu
        aria-label={label}
        variant={variant}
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
                  <SectionPanel id={item.id} sections={item.sections} />
                  {item.all ? (
                    <div className="mt-1 border-t border-border pt-1">
                      <NavigationMenuLink
                        render={<Link href={item.all.href} />}
                        current={item.all.current}
                      >
                        {item.all.icon ? (
                          <NavigationMenuLinkIcon>
                            <Icon icon={item.all.icon} size={16} />
                          </NavigationMenuLinkIcon>
                        ) : null}
                        {item.all.label}
                      </NavigationMenuLink>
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
