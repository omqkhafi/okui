"use client";

import * as React from "react";
import type { MouseEvent } from "react";

import { Button } from "@/components/okui/button";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/okui/menu";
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

// `value` with `onValueChange` controls which item is open: its `value`, or `null` while every panel is
// closed. Every change says why in `details.reason`, such as `trigger-hover`, `trigger-press`,
// `link-press` or `outside-press`, and `details.cancel()` refuses it. `defaultValue` starts one open.
export default function NavigationMenuControlledExample() {
  const outcome = useOutcome(); // @outcome
  const [value, setValue] = React.useState<string | null>(null);
  return (
    <div className="flex flex-col items-center gap-4">
      <NavigationMenu
        aria-label="Controlled"
        value={value}
        onValueChange={(next, details) => {
          setValue(next);
          outcome({ value: next, reason: details.reason }); // @outcome
        }}
      >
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
      <div className="flex flex-wrap justify-center gap-2">
        <Button variant="secondary" onClick={() => setValue("components")}>
          Show Components
        </Button>
        <Button variant="ghost" onClick={() => setValue(null)}>
          Close
        </Button>
      </div>
    </div>
  );
}
