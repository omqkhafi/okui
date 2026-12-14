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
        انتقال إلى…
      </MenuTrigger>
      <MenuContent>
        <MenuItem value="inbox">الوارد</MenuItem>
        <MenuItem value="drafts">المسودات</MenuItem>
        <MenuItem value="sent">المرسلة</MenuItem>
      </MenuContent>
    </Menu>
  );
}
