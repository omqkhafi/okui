"use client";

import { Button } from "@/components/okui/button";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/okui/menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

// The default, `presentation="auto"`: a popup on a desktop and a bottom sheet on a small touch
// screen, decided each time it opens. The server renders the popup.
export default function MenuSheetAutoExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Menu
      onAction={outcome} // @outcome
    >
      <MenuTrigger render={<Button variant="secondary" />}>More</MenuTrigger>
      <MenuContent>
        <MenuItem value="pin">Pin conversation</MenuItem>
        <MenuItem value="mute">Mute notifications</MenuItem>
        <MenuSeparator />
        <MenuItem value="leave" destructive>
          Leave conversation
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
