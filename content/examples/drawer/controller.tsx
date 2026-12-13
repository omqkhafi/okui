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
  { name: "Roadmap.pdf", size: "1.2 MB" },
  { name: "Budget.xlsx", size: "340 KB" },
  { name: "Brand kit.zip", size: "28 MB" },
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
              aria-label={`Details of ${file.name}`}
              render={<Button variant="ghost" size="sm" />}
            >
              Details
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
                  The same drawer serves every row. Opening it from another row only changes what it
                  shows.
                </p>
              </DrawerBody>
              <DrawerFooter>
                <DrawerClose render={<Button />}>Close</DrawerClose>
              </DrawerFooter>
            </>
          )}
        </DrawerContent>
      </Drawer>
    </>
  );
}
