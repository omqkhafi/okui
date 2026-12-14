"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { useOutcome } from "@/docs/outcome"; // @outcome
import {
  createDrawerController,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/okui/drawer";

type PhotoAction = "share" | "duplicate" | "delete" | "cancel";

// A sheet of choices. Each Close part has a `value`, and `controller.open()` returns a Promise of
// how it closed and which part did. Escape, a press outside or a swipe return no value, which is
// treated here as Cancel. Put the least risky choice first: a keyboard or code open starts there.
export default function DrawerActionSheetExample() {
  const outcome = useOutcome(); // @outcome
  const [photo] = React.useState(() => createDrawerController<undefined, PhotoAction>());
  async function choose() {
    const { returnValue = "cancel" } = await photo.open();
    outcome(returnValue); // @outcome
  }
  return (
    <>
      <Button variant="secondary" onClick={choose}>
        Photo options
      </Button>
      <Drawer controller={photo}>
        <DrawerContent aria-label="Photo options">
          <DrawerHeader>
            <DrawerTitle>Beach.jpg</DrawerTitle>
            <DrawerDescription>Taken today at 9:41.</DrawerDescription>
          </DrawerHeader>
          <DrawerFooter className="sm:flex-col sm:items-stretch">
            <DrawerClose render={<Button variant="secondary" />} value="share">
              Share
            </DrawerClose>
            <DrawerClose render={<Button variant="secondary" />} value="duplicate">
              Duplicate
            </DrawerClose>
            <DrawerClose render={<Button variant="destructive" />} value="delete">
              Delete
            </DrawerClose>
            <DrawerClose render={<Button variant="ghost" />} value="cancel">
              Cancel
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  );
}
