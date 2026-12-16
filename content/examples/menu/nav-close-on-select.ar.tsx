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
  { title: "الحوار", href: "#dialog", description: "يطلب قرارًا قبل أن يُستخدم أي شيء آخر." },
  { title: "النافذة المنبثقة", href: "#popover", description: "لوحة تفتح بجانب زرها." },
  { title: "التلميح", href: "#tooltip", description: "وصف قصير لعنصر تحكم عند المرور أو التركيز." },
  { title: "التبويبات", href: "#tabs", description: "لوحة واحدة في كل مرة، تُختار من قائمة." },
  {
    title: "منطقة التمرير",
    href: "#scroll-area",
    description: "تمرّر محتواها بأشرطة يمكن تنسيقها.",
  },
  { title: "التقدم", href: "#progress", description: "يعرض مقدار ما أُنجز من مهمة." },
];

// Pressing a link closes the menu by default, like after a route change. `closeOnSelect={false}` on
// the menu keeps it open, and a link's own `closeOnSelect` wins over the menu's. A press with a
// modifier key, which opens a new tab, never closes it.
export default function NavigationMenuCloseOnSelectExample() {
  return (
    <NavigationMenu aria-label="تبقى مفتوحة عند الاختيار" closeOnSelect={false}>
      <NavigationMenuList>
        <NavigationMenuItem value="components">
          <NavigationMenuTrigger>المكوّنات</NavigationMenuTrigger>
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
                  تصفّح الكل
                </NavigationMenuLink>
              </li>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}
