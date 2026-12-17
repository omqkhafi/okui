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

// The triggers and the top-level links are on the control ladder: each is as tall as a Button of the
// same `size` (`xs` to `2xl`). The panels are the overlay surface, with rows of 32px.
export default function NavigationMenuSizesExample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      {(["sm", "default", "lg"] as const).map((size) => (
        <NavigationMenu key={size} aria-label={size} size={size}>
          <NavigationMenuList>
            <NavigationMenuItem value="guides">
              <NavigationMenuTrigger>{size}</NavigationMenuTrigger>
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
          </NavigationMenuList>
        </NavigationMenu>
      ))}
    </div>
  );
}
