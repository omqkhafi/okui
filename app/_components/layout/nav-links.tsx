// SPDX-License-Identifier: Apache-2.0
"use client";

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
    }
  | {
      /** A page of its own: the item is a link and opens no panel. */
      href: string;
      links?: undefined;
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
                  className={item.within ? `${TRIGGER} ${WITHIN}` : TRIGGER}
                >
                  <ItemIcon icon={item.icon} />
                  {item.label}
                </NavigationMenuLink>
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
