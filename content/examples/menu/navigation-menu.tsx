"use client";

import type { MouseEvent } from "react";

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
import { CheckCircleIcon } from "@/lib/okui/icons/check-circle";
import { ChevronRightIcon } from "@/lib/okui/icons/chevron-right";
import { HelpCircleIcon } from "@/lib/okui/icons/help-circle";
import { useOutcome } from "@/docs/outcome"; // @outcome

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

const statuses = [
  { title: "Backlog", icon: HelpCircleIcon },
  { title: "Done", icon: CheckCircleIcon },
  { title: "All issues", icon: ChevronRightIcon },
];

// A bar of triggers, each opening a panel of links, and a plain link at the end. Pointing at a trigger
// opens its panel, and moving to the next one switches at once. Tab, Enter and the arrow keys
// work too: Left and Right along the bar (reversed in RTL pages), Down into a panel. The panels share
// one viewport that resizes and moves to the open trigger, and the arrow `chevron` is drawn for you.
export default function NavigationMenuExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <NavigationMenu
      aria-label="Sections"
      onValueChange={(value, details) => outcome({ value, reason: details.reason })} // @outcome
    >
      <NavigationMenuList>
        <NavigationMenuItem value="getting-started">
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
        <NavigationMenuItem value="statuses">
          <NavigationMenuTrigger>Statuses</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid gap-1">
              {statuses.map((status) => (
                <li key={status.title}>
                  <NavigationMenuLink href="#statuses" onClick={stay}>
                    <NavigationMenuLinkIcon>
                      <Icon icon={status.icon} />
                    </NavigationMenuLinkIcon>
                    {status.title}
                  </NavigationMenuLink>
                </li>
              ))}
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="#docs" onClick={stay}>
            Docs
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}
