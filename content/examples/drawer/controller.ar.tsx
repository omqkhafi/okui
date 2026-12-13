"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import {
  createDrawerController,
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

type File = { name: string; size: string };

const files: File[] = [
  { name: "الخطة.pdf", size: "١٫٢ ميغابايت" },
  { name: "الميزانية.xlsx", size: "٣٤٠ كيلوبايت" },
  { name: "حزمة الهوية.zip", size: "٢٨ ميغابايت" },
];

// One sheet for a whole list. Each trigger passes its row as `payload` and connects through the same
// controller; the content reads the active row from its state. The controller also opens and closes it
// from code, and `setSnapPoint` moves it.
export default function DrawerControllerExample() {
  const [details] = React.useState(() => createDrawerController<File>());
  return (
    <>
      <ul className="m-0 flex w-full max-w-sm list-none flex-col divide-y divide-border rounded-(--ok-radius-surface) border border-border p-0">
        {files.map((file) => (
          <li key={file.name} className="flex items-center gap-3 px-3 py-2 text-sm">
            <span className="flex-1">{file.name}</span>
            <span className="text-muted-foreground">{file.size}</span>
            <DrawerTrigger
              controller={details}
              payload={file}
              aria-label={`تفاصيل ${file.name}`}
              render={<Button variant="ghost" size="sm" />}
            >
              التفاصيل
            </DrawerTrigger>
          </li>
        ))}
      </ul>
      <Drawer controller={details} side="end">
        <DrawerContent<File>>
          {(state) => (
            <>
              <DrawerHeader>
                <DrawerTitle>{state.payload?.name}</DrawerTitle>
                <DrawerDescription>{state.payload?.size}</DrawerDescription>
              </DrawerHeader>
              <DrawerBody>
                <p className="m-0 text-sm text-muted-foreground">
                  الدرج نفسه يخدم كل الصفوف. فتحه من صف آخر يغيّر ما يعرضه فقط.
                </p>
              </DrawerBody>
              <DrawerFooter>
                <DrawerClose render={<Button />}>إغلاق</DrawerClose>
              </DrawerFooter>
            </>
          )}
        </DrawerContent>
      </Drawer>
    </>
  );
}
