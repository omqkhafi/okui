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
  { title: "التثبيت", href: "#installation", description: "أضف مكوّنًا إلى مشروعك بأمر واحد." },
  { title: "التنسيق", href: "#styling", description: "غيّر السمة والحواف والألوان." },
];

const groups = [
  { value: "overlays", label: "الطبقات", links: ["الحوار", "النافذة المنبثقة", "التلميح"] },
  { value: "layout", label: "التخطيط", links: ["التبويبات", "منطقة التمرير", "التقدم"] },
];

// A navigation menu inside a panel is a submenu. It has no second landmark and no viewport of its
// own: its panels open beside its triggers, Escape closes the inner panel first, and pressing a
// link closes every menu.
export default function NavigationMenuNestedExample() {
  return (
    <NavigationMenu aria-label="الرئيسية">
      <NavigationMenuList>
        <NavigationMenuItem value="guides">
          <NavigationMenuTrigger>البدء</NavigationMenuTrigger>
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
          <NavigationMenuTrigger>المكوّنات</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenu orientation="vertical" className="w-48">
              <NavigationMenuList>
                {groups.map((group) => (
                  <NavigationMenuItem key={group.value} value={group.value}>
                    <NavigationMenuTrigger>{group.label}</NavigationMenuTrigger>
                    <NavigationMenuContent sideOffset={10} alignOffset={-6}>
                      <ul className="grid w-44 gap-1">
                        {group.links.map((link) => (
                          <li key={link}>
                            <NavigationMenuLink href="#components" onClick={stay}>
                              {link}
                            </NavigationMenuLink>
                          </li>
                        ))}
                      </ul>
                    </NavigationMenuContent>
                  </NavigationMenuItem>
                ))}
              </NavigationMenuList>
            </NavigationMenu>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}
