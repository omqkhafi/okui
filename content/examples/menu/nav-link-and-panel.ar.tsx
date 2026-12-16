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

// A top-level item can go to its page and open a panel too: put the link and a small trigger next to
// each other in the item. The link goes to the page, and the trigger opens the panel by pointing,
// the keyboard or a tap. Give the trigger a name of its own, since it shows only an arrow.
export default function NavigationMenuLinkAndPanelExample() {
  return (
    <NavigationMenu aria-label="رابط ولوحة">
      <NavigationMenuList>
        <NavigationMenuItem value="components">
          <NavigationMenuLink href="#components" onClick={stay} className="pe-1.5">
            المكوّنات
          </NavigationMenuLink>
          <NavigationMenuTrigger aria-label="المزيد في المكوّنات" className="px-1.5" />
          <NavigationMenuContent>
            <ul className="grid w-56 gap-1">
              <li>
                <NavigationMenuLink href="#dialog" onClick={stay}>
                  الحوار
                </NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink href="#popover" onClick={stay}>
                  النافذة المنبثقة
                </NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink href="#tooltip" onClick={stay}>
                  التلميح
                </NavigationMenuLink>
              </li>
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
