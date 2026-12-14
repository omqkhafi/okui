"use client";

import { Button } from "@/components/okui/button";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/okui/menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

// `sideOffset` is the gap to the trigger, `alignOffset` shifts the menu along it, and
// `collisionPadding` is the room kept from the edges of the window. All three are pixels.
export default function MenuOffsetsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Menu
      onAction={outcome} // @outcome
    >
      <MenuTrigger render={<Button variant="secondary" />}>Wide gap</MenuTrigger>
      <MenuContent sideOffset={16} alignOffset={12} collisionPadding={24}>
        <MenuItem value="one">First</MenuItem>
        <MenuItem value="two">Second</MenuItem>
        <MenuItem value="three">Third</MenuItem>
      </MenuContent>
    </Menu>
  );
}
