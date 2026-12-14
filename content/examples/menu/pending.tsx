"use client";

import { Button } from "@/components/okui/button";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/okui/menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Return a promise from `onAction` or an item's `onSelect` and the item is pending until it
// settles: it dims, the menu stays open, choosing it again does nothing, and after a second a screen
// reader hears that it is still working. The menu closes when the promise resolves. A rejection
// keeps it open and puts the reason in the item's `error` state until the next try.
export default function MenuPendingExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Menu
      onAction={async (value) => {
        await wait(value === "save" ? 1500 : 800);
        outcome(`${value} done`); // @outcome
      }}
    >
      <MenuTrigger render={<Button variant="secondary" />}>Save and publish</MenuTrigger>
      <MenuContent>
        <MenuItem value="save">Save (1.5 s)</MenuItem>
        <MenuItem value="publish">Publish (0.8 s)</MenuItem>
      </MenuContent>
    </Menu>
  );
}
