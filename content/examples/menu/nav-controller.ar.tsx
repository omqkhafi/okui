"use client";

import * as React from "react";
import type { MouseEvent } from "react";

import { Button } from "@/components/okui/button";
import {
  createNavigationMenuController,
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

// A controller from `createNavigationMenuController()` opens, closes and focuses the menu from
// anywhere, without controlling it: `setValue` opens an item's panel, `close` closes it, `focus`
// moves focus to a trigger, and `getValue` and `isOpen` read it.
export default function NavigationMenuControllerExample() {
  const [menu] = React.useState(() => createNavigationMenuController());
  return (
    <div className="flex flex-col items-center gap-4">
      <NavigationMenu aria-label="مع متحكِّم" controller={menu}>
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
        <Button variant="secondary" onClick={() => menu.setValue("components")}>
          تصفّح المكوّنات
        </Button>
        <Button variant="secondary" onClick={() => menu.focus()}>
          تركيز الشريط
        </Button>
        <Button variant="ghost" onClick={() => menu.close()}>
          إغلاق
        </Button>
      </div>
    </div>
  );
}
