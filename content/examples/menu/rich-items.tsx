"use client";

import { Button } from "@/components/okui/button";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/okui/menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

// An item with a second line of text sets `label` to the text that typeahead should match, since
// its content is not plain text; `aria-label` is what a screen reader hears. `loop={false}` stops
// the arrow keys at the first and last items.
export default function MenuRichItemsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Menu
      loop={false}
      onAction={outcome} // @outcome
    >
      <MenuTrigger render={<Button variant="secondary" />}>Status</MenuTrigger>
      <MenuContent>
        <MenuItem value="available" label="Available">
          <span className="flex flex-col">
            <span>Available</span>
            <span className="text-xs text-muted-foreground">Show me as online</span>
          </span>
        </MenuItem>
        <MenuItem value="busy" label="Do not disturb">
          <span className="flex flex-col">
            <span>Do not disturb</span>
            <span className="text-xs text-muted-foreground">Mute notifications</span>
          </span>
        </MenuItem>
        <MenuItem value="away" label="Away">
          <span className="flex flex-col">
            <span>Away</span>
            <span className="text-xs text-muted-foreground">Show me as idle</span>
          </span>
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
