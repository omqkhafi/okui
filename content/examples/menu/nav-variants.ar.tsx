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

// The panels follow the field `variant`, as the popup of a Menu does: `outline` is the default, `soft`
// has a light fill and no edge, and `bare` has no box.
export default function NavigationMenuVariantsExample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      {(["outline", "soft", "bare"] as const).map((variant) => (
        <NavigationMenu key={variant} aria-label={variant} variant={variant}>
          <NavigationMenuList>
            <NavigationMenuItem value="guides">
              <NavigationMenuTrigger>{variant}</NavigationMenuTrigger>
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
