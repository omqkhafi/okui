"use client";

import { Button } from "@/components/okui/button";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/okui/menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

// `shortcut` shows the keys for the platform, `⌘N` on a Mac and `Ctrl+N` elsewhere, and sets
// `aria-keyshortcuts`. In markup it is a hint: your app owns the key handler.
export default function MenuShortcutsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Menu
      onAction={outcome} // @outcome
    >
      <MenuTrigger render={<Button variant="secondary" />}>ملف</MenuTrigger>
      <MenuContent>
        <MenuItem value="new-tab" shortcut="mod+t">
          تبويب جديد
        </MenuItem>
        <MenuItem value="new-window" shortcut="mod+n">
          نافذة جديدة
        </MenuItem>
        <MenuItem value="open" shortcut="mod+o">
          فتح…
        </MenuItem>
        <MenuSeparator />
        <MenuItem value="save" shortcut="mod+s">
          حفظ
        </MenuItem>
        <MenuItem value="save-as" shortcut="mod+shift+s">
          حفظ باسم…
        </MenuItem>
        <MenuSeparator />
        <MenuItem value="print" shortcut="mod+p">
          طباعة…
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
