"use client";

import type { MouseEvent } from "react";

import { Icon } from "@/components/okui/icon";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuLinkIcon,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/okui/menu";
import { CheckCircleIcon } from "@/lib/okui/icons/check-circle";
import { ChevronRightIcon } from "@/lib/okui/icons/chevron-right";
import { HelpCircleIcon } from "@/lib/okui/icons/help-circle";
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

const statuses = [
  { title: "المتراكم", icon: HelpCircleIcon },
  { title: "تم", icon: CheckCircleIcon },
  { title: "كل المهام", icon: ChevronRightIcon },
];

// A bar of triggers, each opening a panel of links, and a plain link at the end. Pointing at a trigger
// opens its panel, and moving to the next one switches at once. Tab, Enter and the arrow keys
// work too: Left and Right along the bar (reversed in RTL pages), Down into a panel. The panels share
// one viewport that resizes and moves to the open trigger, and the arrow `chevron` is drawn for you.
export default function NavigationMenuExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <NavigationMenu
      aria-label="الرئيسية"
      onValueChange={(value, details) => outcome({ value, reason: details.reason })} // @outcome
    >
      <NavigationMenuList>
        <NavigationMenuItem value="getting-started">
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
        <NavigationMenuItem value="statuses">
          <NavigationMenuTrigger>الحالات</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid gap-1">
              {statuses.map((status) => (
                <li key={status.title}>
                  <NavigationMenuLink href="#statuses" onClick={stay}>
                    <NavigationMenuLinkIcon>
                      <Icon icon={status.icon} />
                    </NavigationMenuLinkIcon>
                    {status.title}
                  </NavigationMenuLink>
                </li>
              ))}
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="#docs" onClick={stay}>
            التوثيق
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}
