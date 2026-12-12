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
    description:
      "Add a component to your project with one command, and the pieces it needs with it.",
  },
  { title: "Styling", href: "#styling" },
];

function Panel() {
  return (
    <NavigationMenuContent>
      <ul className="grid w-[22rem] max-w-full gap-1">
        {guides.map((page) => (
          <li key={page.title}>
            <NavigationMenuLink href={page.href} onClick={stay} current={page.title === "Styling"}>
              <span>{page.title}</span>
              {page.description ? <span data-slot="hint">{page.description}</span> : null}
            </NavigationMenuLink>
          </li>
        ))}
      </ul>
    </NavigationMenuContent>
  );
}

// One highlight glides between the links of a panel as the pointer or the keyboard moves, taking the
// height of each link, and fades out when it leaves. It is on by default; `glide={false}` gives every
// link a plain background of its own, which is also what a person who asks for less motion sees.
export default function NavigationMenuGlideExample() {
  return (
    <div className="flex flex-wrap items-start gap-6">
      <NavigationMenu aria-label="With the glide">
        <NavigationMenuList>
          <NavigationMenuItem value="guides">
            <NavigationMenuTrigger>Glide</NavigationMenuTrigger>
            <Panel />
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
      <NavigationMenu aria-label="Plain rows" glide={false}>
        <NavigationMenuList>
          <NavigationMenuItem value="guides">
            <NavigationMenuTrigger>Plain</NavigationMenuTrigger>
            <Panel />
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </div>
  );
}
