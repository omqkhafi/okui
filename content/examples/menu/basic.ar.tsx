"use client";

import { Button } from "@/components/okui/button";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/okui/menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A trigger and a few actions. `onAction` runs for every plain item with its `value`, and the menu
// closes after it. Arrow keys, Home and End move through the items, and typing a letter jumps to
// the item that starts with it.
export default function MenuBasicExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Menu
      onAction={outcome} // @outcome
    >
      <MenuTrigger render={<Button variant="secondary" />}>الإجراءات</MenuTrigger>
      <MenuContent>
        <MenuItem value="rename">إعادة التسمية</MenuItem>
        <MenuItem value="duplicate">تكرار</MenuItem>
        <MenuItem value="move">نقل إلى مجلد</MenuItem>
        <MenuItem value="archive">أرشفة</MenuItem>
      </MenuContent>
    </Menu>
  );
}
