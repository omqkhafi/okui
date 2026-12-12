// SPDX-License-Identifier: Apache-2.0
"use client";

import type { IconSvgElement } from "@hugeicons/react";
import Link from "next/link";

import { Icon } from "@/components/okui/icon";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuLinkIcon,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/okui/menu";

import { usePreviewSettings } from "../../_lib/preview-settings";

/** A place a panel links to. */
export type NavLink = {
  href: string;
  label: string;
  /** One line under the label. */
  hint?: string;
  icon?: IconSvgElement;
  /** The reader is on exactly this page. */
  current: boolean;
};

export type NavItem = {
  /** Names the item for the menu. */
  id: string;
  label: string;
  /** The reader is on one of its pages. */
  within: boolean;
} & (
  | {
      /** The places its panel lists. */
      links: NavLink[];
      href?: undefined;
    }
  | {
      /** A page of its own: the item is a link and opens no panel. */
      href: string;
      links?: undefined;
    }
);

// A trigger of the bar is smaller than the library's own, to sit with the header's controls.
const TRIGGER = "h-8 gap-1 px-2.5 [&_svg]:size-3.5";

// The section the reader is in is the strongest surface of the header, in the field variant of the
// preview settings, which the header carries as an attribute. Every look has the extreme fill of
// the mode (--nav-active-fill, set in globals.css) and the library's own shadow (shadow-sm, the
// layered scale). Outline adds a hairline, as a bordered control has. Soft has no edge at all: it
// asks for the lit top rim of the scale (`ok-lit`) instead, the line that lifts a surface with no
// border on a dark page. Bare has no box, so its strength is the heavier text and an underline. The
// fill is a variable, so it stays the same at rest, pointed at and open.
const WITHIN = [
  "[--nav-fill:var(--nav-active-fill)] in-data-[look-variant=bare]:[--nav-fill:transparent]",
  "bg-(--nav-fill) font-semibold text-foreground shadow-sm inset-ring inset-ring-(--nav-active-ring)",
  "hover:bg-(--nav-fill) hover:text-foreground data-open:bg-(--nav-fill) data-open:text-foreground",
  "in-data-[look-variant=soft]:inset-ring-transparent",
  "in-data-[look-variant=bare]:shadow-none in-data-[look-variant=bare]:inset-ring-transparent",
  "in-data-[look-variant=bare]:underline in-data-[look-variant=bare]:decoration-2 in-data-[look-variant=bare]:underline-offset-8",
].join(" ");

// The lit rim is a class of the scale, which works out the shadow again on the element that wears it,
// so it is chosen here from the look and not by a variant of the attribute.
const withinClass = (variant: string) => (variant === "soft" ? `${WITHIN} ok-lit` : WITHIN);

// The main links of the site, as the Navigation Menu of the library: each section is a trigger
// that opens a panel of its places, by pointing, a press or the keyboard. The links of a panel
// are the router's, so a choice is a client-side move and the menu closes after it.
export function NavLinks({ label, items }: { label: string; items: NavItem[] }) {
  // The header has no field look of its own to inherit, so the panels are told the variant of
  // the preview settings, as the header's search field is. Shape and radius reach them by CSS.
  const { variant } = usePreviewSettings();
  return (
    <div className="site-nav">
      <NavigationMenu aria-label={label} variant={variant}>
        <NavigationMenuList>
          {items.map((item) =>
            item.href !== undefined ? (
              <NavigationMenuItem key={item.id} value={item.id}>
                <NavigationMenuLink
                  render={<Link href={item.href} />}
                  current={item.within}
                  className={item.within ? `${TRIGGER} ${withinClass(variant)}` : TRIGGER}
                >
                  {item.label}
                </NavigationMenuLink>
              </NavigationMenuItem>
            ) : (
              <NavigationMenuItem key={item.id} value={item.id}>
                <NavigationMenuTrigger
                  data-active={item.within ? "" : undefined}
                  className={item.within ? `${TRIGGER} ${withinClass(variant)}` : TRIGGER}
                >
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
