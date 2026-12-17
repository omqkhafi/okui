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

const guides = [
  {
    title: "Introduction",
    href: "#introduction",
    description: "What the library is and how it is built.",
  },
  {
    title: "Installation",
    href: "#installation",
    description: "Add a component to your project with one command.",
  },
  {
    title: "Styling",
    href: "#styling",
    description: "Change the theme, the radius and the colors.",
  },
];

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

// Resting the pointer on a trigger opens its panel. With `openOnHover={false}` only a press opens
// and closes it, and moving the pointer does nothing. The keyboard and touch work the same either way.
export default function NavigationMenuClickOnlyExample() {
  return (
    <NavigationMenu aria-label="Click only" openOnHover={false}>
      <NavigationMenuList>
        <NavigationMenuItem value="guides">
          <NavigationMenuTrigger>Getting started</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid w-[22rem] max-w-full gap-1">
              {guides.map((page) => (
                <li key={page.title}>
                  <NavigationMenuLink href={page.href} onClick={stay}>
                    <span>{page.title}</span>
                    <span data-slot="hint">{page.description}</span>
                  </NavigationMenuLink>
                </li>
              ))}
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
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
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}
