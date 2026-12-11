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
  { title: "المقدمة", href: "#introduction", description: "ما هي المكتبة وكيف بُنيت." },
  {
    title: "التثبيت",
    href: "#installation",
    description: "أضف مكوّنًا إلى مشروعك بأمر واحد، ومعه كل ما يحتاجه من قطع.",
  },
  { title: "التنسيق", href: "#styling" },
];

function Panel() {
  return (
    <NavigationMenuContent>
      <ul className="grid w-[22rem] max-w-full gap-1">
        {guides.map((page) => (
          <li key={page.title}>
            <NavigationMenuLink href={page.href} onClick={stay} current={page.href === "#styling"}>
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
      <NavigationMenu aria-label="مع الانزلاق">
        <NavigationMenuList>
          <NavigationMenuItem value="guides">
            <NavigationMenuTrigger>الانزلاق</NavigationMenuTrigger>
            <Panel />
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
      <NavigationMenu aria-label="صفوف عادية" glide={false}>
        <NavigationMenuList>
          <NavigationMenuItem value="guides">
            <NavigationMenuTrigger>عادي</NavigationMenuTrigger>
            <Panel />
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </div>
  );
}
