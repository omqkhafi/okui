"use client";

import { Button } from "@/components/okui/button";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "@/components/okui/menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A `MenuSub` holds a `MenuSubTrigger` and a `MenuSubContent`, to any depth. The submenu opens
// toward the end of the line, so the other way in RTL pages; the arrow key toward it
// enters it, the one back or Escape leaves it, and hovering opens it after `delay`. The pointer
// can cross the gap diagonally without choosing what it passes over.
export default function MenuSubmenusExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Menu
      onAction={outcome} // @outcome
    >
      <MenuTrigger render={<Button variant="secondary" />}>تحرير</MenuTrigger>
      <MenuContent>
        <MenuItem value="undo" shortcut="mod+z">
          تراجع
        </MenuItem>
        <MenuItem value="redo" shortcut="mod+shift+z">
          إعادة
        </MenuItem>
        <MenuSeparator />
        <MenuSub>
          <MenuSubTrigger>بحث</MenuSubTrigger>
          <MenuSubContent>
            <MenuItem value="find" shortcut="mod+f">
              بحث…
            </MenuItem>
            <MenuItem value="find-next" shortcut="mod+g">
              التالي
            </MenuItem>
            <MenuItem value="find-previous" shortcut="mod+shift+g">
              السابق
            </MenuItem>
          </MenuSubContent>
        </MenuSub>
        <MenuSub>
          <MenuSubTrigger>تحويل</MenuSubTrigger>
          <MenuSubContent>
            <MenuSub>
              <MenuSubTrigger>حالة الأحرف</MenuSubTrigger>
              <MenuSubContent>
                <MenuItem value="uppercase">أحرف كبيرة</MenuItem>
                <MenuItem value="lowercase">أحرف صغيرة</MenuItem>
                <MenuItem value="capitalize">أول كل كلمة</MenuItem>
              </MenuSubContent>
            </MenuSub>
            <MenuItem value="trim">إزالة المسافات</MenuItem>
          </MenuSubContent>
        </MenuSub>
      </MenuContent>
    </Menu>
  );
}
