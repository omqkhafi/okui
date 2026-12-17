"use client";

import type { MouseEvent } from "react";

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/okui/menu";

// The links of an example stay on the page.
function stay(event: MouseEvent) {
  event.preventDefault();
}

const parts = [
  {
    title: "Dialog",
    href: "#dialog",
    description: "Asks for a decision before anything else can be used.",
  },
  { title: "Popover", href: "#popover", description: "A panel that opens next to its button." },
  {
    title: "Tooltip",
    href: "#tooltip",
    description: "A short label for a control, on hover or focus.",
  },
  { title: "Tabs", href: "#tabs", description: "One panel at a time, chosen from a list." },
  {
    title: "Scroll Area",
    href: "#scroll-area",
    description: "Scrolls its content with scrollbars you can style.",
  },
  { title: "Progress", href: "#progress", description: "Shows how far a task has come." },
];

// Pressing a link closes the menu by default, like after a route change. `closeOnSelect={false}` on
// the menu keeps it open, and a link's own `closeOnSelect` wins over the menu's. A press with a
// modifier key, which opens a new tab, never closes it.
export default function NavigationMenuCloseOnSelectExample() {
  return (
    <NavigationMenu aria-label="Stays open on select" closeOnSelect={false}>
      <NavigationMenuList>
        <NavigationMenuItem value="components">
          <NavigationMenuTrigger>Components</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid w-[34rem] max-w-full grid-cols-2 gap-1">
              {parts.map((page) => (
                <li key={page.title}>
                  <NavigationMenuLink href={page.href} onClick={stay}>
                    <span>{page.title}</span>
                    <span data-slot="hint">{page.description}</span>
                  </NavigationMenuLink>
                </li>
              ))}
              <li className="col-span-2">
                <NavigationMenuLink
                  href="#all"
                  onClick={stay}
                  closeOnSelect
                  className="justify-center"
                >
                  Browse all
                </NavigationMenuLink>
              </li>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}
