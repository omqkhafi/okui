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

// Fields, sliders and color areas keep their own drags. A surface of your own, such as a canvas or a
// map, takes `data-drawer-no-drag`, and a drag that starts there does not move the sheet.
export default function DrawerNoDragExample() {
  const [point, setPoint] = React.useState<{ x: number; y: number } | null>(null);
  return (
    <Drawer>
      <DrawerTrigger render={<Button variant="secondary" />}>اختيار موضع</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>اختيار موضع</DrawerTitle>
          <DrawerDescription>اسحب فوق السطح. يبقى الدرج مكانه.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <div
            data-drawer-no-drag
            role="application"
            aria-label="منتقي الموضع"
            className="relative h-32 touch-none rounded-(--ok-radius-surface) border border-border bg-muted"
            onPointerMove={(event) => {
              if (event.buttons === 0) return;
              const box = event.currentTarget.getBoundingClientRect();
              setPoint({ x: event.clientX - box.left, y: event.clientY - box.top });
            }}
          >
            {point ? (
              <span
                className="absolute size-3 -translate-1/2 rounded-(--ok-radius-full) bg-primary"
                style={{ left: point.x, top: point.y }}
              />
            ) : null}
          </div>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose render={<Button />}>تم</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
