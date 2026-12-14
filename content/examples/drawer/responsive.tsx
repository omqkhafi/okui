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
      <DrawerTrigger render={<Button variant="secondary" />}>Filters</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Filters</DrawerTitle>
          <DrawerDescription>Narrow down the results.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <p className="m-0 text-sm text-muted-foreground">
            Resize the window across 768px and open it again: it comes from the end on a wide screen
            and from the bottom on a narrow one.
          </p>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose render={<Button />}>Show results</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
