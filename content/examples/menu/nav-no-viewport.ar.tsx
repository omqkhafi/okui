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

// `viewport={false}` gives every panel its own popup against its trigger, with the same placement
// props as a Menu: `side`, `align`, `sideOffset`, `alignOffset`, `collisionPadding` and `anchor`.
// Panels then switch without resizing, and each has the look of the menu's `variant`.
export default function NavigationMenuNoViewportExample() {
  return (
    <NavigationMenu aria-label="الرئيسية" viewport={false}>
      <NavigationMenuList>
        <NavigationMenuItem value="guides">
          <NavigationMenuTrigger>البدء</NavigationMenuTrigger>
          <NavigationMenuContent align="start">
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
          <NavigationMenuContent align="center">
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
