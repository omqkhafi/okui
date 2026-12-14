"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { useOutcome } from "@/docs/outcome"; // @outcome
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/okui/drawer";

// `open` with `onOpenChange` controls it. Every change says why (`trigger-press`, `escape-key`,
// `outside-press`, `close-press`, `swipe`, `back`, `imperative`), and `details.cancel()` stops it.
export default function DrawerControlledExample() {
  const outcome = useOutcome(); // @outcome
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Open from a button
      </Button>
      <Drawer
        open={open}
        onOpenChange={(next, details) => {
          outcome(`${next ? "open" : "closed"} (${details.reason})`); // @outcome
          setOpen(next);
        }}
      >
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Controlled</DrawerTitle>
            <DrawerDescription>Its state is in your component.</DrawerDescription>
          </DrawerHeader>
          <DrawerBody>
            <p className="m-0 text-sm text-muted-foreground">
              Escape, a press outside, a swipe and the Close part all report through onOpenChange.
            </p>
          </DrawerBody>
          <DrawerFooter>
            <DrawerClose render={<Button />}>Done</DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  );
}
