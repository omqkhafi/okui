"use client";

import { Button } from "@/components/okui/button";
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuSeparator,
  MenuTrigger,
} from "@/components/okui/menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Checkbox items toggle on their own and keep the menu open, so several can be changed in one
// visit. The Menu's `onCheckedChange` reports each one with its `value`; `defaultChecked` starts
// one on, and `checked` with `onCheckedChange` on the item controls it.
export default function MenuCheckboxesExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Menu
      onCheckedChange={(checked, { value }) => outcome({ [value]: checked })} // @outcome
    >
      <MenuTrigger render={<Button variant="secondary" />}>View</MenuTrigger>
      <MenuContent>
        <MenuGroup>
          <MenuGroupLabel>Appearance</MenuGroupLabel>
          <MenuCheckboxItem value="status-bar" defaultChecked>
            Status bar
          </MenuCheckboxItem>
          <MenuCheckboxItem value="minimap">Minimap</MenuCheckboxItem>
        </MenuGroup>
        <MenuSeparator />
        <MenuCheckboxItem value="line-numbers" defaultChecked>
          Line numbers
        </MenuCheckboxItem>
        <MenuCheckboxItem value="word-wrap">Word wrap</MenuCheckboxItem>
      </MenuContent>
    </Menu>
  );
}
