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

// `value` with `onValueChange` controls which item is open: its `value`, or `null` while every panel is
// closed. Every change says why in `details.reason`, such as `trigger-hover`, `trigger-press`,
// `link-press` or `outside-press`, and `details.cancel()` refuses it. `defaultValue` starts one open.
export default function NavigationMenuControlledExample() {
  const outcome = useOutcome(); // @outcome
  const [value, setValue] = React.useState<string | null>(null);
  return (
    <div className="flex flex-col items-center gap-4">
      <NavigationMenu
        aria-label="متحكَّم بها"
        value={value}
        onValueChange={(next, details) => {
          setValue(next);
          outcome({ value: next, reason: details.reason }); // @outcome
        }}
      >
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
        <Button variant="secondary" onClick={() => setValue("components")}>
          إظهار المكوّنات
        </Button>
        <Button variant="ghost" onClick={() => setValue(null)}>
          إغلاق
        </Button>
      </div>
    </div>
  );
}
