"use client";

import { Button } from "@/components/okui/button";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/okui/menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A trigger's `shortcut` opens its menu from anywhere on the page, focus included, and sets
// `aria-keyshortcuts`. Press Command or Control with J.
export default function MenuTriggerShortcutExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Menu
      onAction={outcome} // @outcome
    >
      <MenuTrigger shortcut="mod+j" render={<Button variant="secondary" />}>
        Jump to…
      </MenuTrigger>
      <MenuContent>
        <MenuItem value="inbox">Inbox</MenuItem>
        <MenuItem value="drafts">Drafts</MenuItem>
        <MenuItem value="sent">Sent</MenuItem>
      </MenuContent>
    </Menu>
  );
}
