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
      <MenuTrigger render={<Button variant="secondary" />}>فجوة واسعة</MenuTrigger>
      <MenuContent sideOffset={16} alignOffset={12} collisionPadding={24}>
        <MenuItem value="one">الأول</MenuItem>
        <MenuItem value="two">الثاني</MenuItem>
        <MenuItem value="three">الثالث</MenuItem>
      </MenuContent>
    </Menu>
  );
}
