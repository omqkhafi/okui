"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/okui/drawer";

const WIDE = "(min-width: 768px)";
const subscribe = (notify: () => void) => {
  const query = window.matchMedia(WIDE);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};

// A side panel on a wide screen and a sheet from the bottom on a narrow one. The side is read while
// the drawer is closed, so it never changes under an open sheet. The server renders `bottom`.
export default function DrawerResponsiveExample() {
  const wide = React.useSyncExternalStore(
    subscribe,
    () => window.matchMedia(WIDE).matches,
    () => false,
  );
  return (
    <Drawer side={wide ? "end" : "bottom"}>
      <DrawerTrigger render={<Button variant="secondary" />}>التصفية</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>التصفية</DrawerTitle>
          <DrawerDescription>ضيّق النتائج.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <p className="m-0 text-sm text-muted-foreground">
            غيّر حجم النافذة عبر 768px وافتحه من جديد: يأتي من النهاية على الشاشة العريضة ومن الأسفل
            على الضيقة.
          </p>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose render={<Button />}>عرض النتائج</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
