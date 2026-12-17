"use client";

import * as React from "react";

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/okui/menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

const guides = [
  { title: "المقدمة", href: "#introduction", description: "ما هي المكتبة وكيف بُنيت." },
  { title: "التثبيت", href: "#installation", description: "أضف مكوّنًا إلى مشروعك بأمر واحد." },
  { title: "التنسيق", href: "#styling", description: "غيّر السمة والحواف والألوان." },
];

// Your router's link goes to `render`. `current` marks the page you are on with `aria-current="page"`.
// A router calls `preventDefault()` on the click to navigate without a load: the menu listens on the
// link itself, so it still closes after a client-side route change.
function Link({
  href,
  onNavigate,
  ...props
}: React.ComponentProps<"a"> & { href: string; onNavigate: (href: string) => void }) {
  return (
    <a
      {...props}
      href={href}
      onClick={(event) => {
        props.onClick?.(event);
        event.preventDefault();
        onNavigate(href);
      }}
    />
  );
}

export default function NavigationMenuLinkComponentExample() {
  const outcome = useOutcome(); // @outcome
  const [route, setRoute] = React.useState("#introduction");
  const navigate = (href: string) => {
    setRoute(href);
    outcome({ route: href }); // @outcome
  };
  return (
    <NavigationMenu aria-label="روابط المستندات">
      <NavigationMenuList>
        <NavigationMenuItem value="guides">
          <NavigationMenuTrigger>البدء</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid w-[22rem] max-w-full gap-1">
              {guides.map((page) => (
                <li key={page.title}>
                  <NavigationMenuLink
                    render={<Link href={page.href} onNavigate={navigate} />}
                    current={route === page.href}
                  >
                    <span>{page.title}</span>
                    <span data-slot="hint">{page.description}</span>
                  </NavigationMenuLink>
                </li>
              ))}
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink
            render={<Link href="#components" onNavigate={navigate} />}
            current={route === "#components"}
          >
            المكوّنات
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}
