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
      <MenuTrigger render={<Button variant="secondary" />}>الحالة</MenuTrigger>
      <MenuContent>
        <MenuItem value="available" label="متاح">
          <span className="flex flex-col">
            <span>متاح</span>
            <span className="text-xs text-muted-foreground">أظهرني متصلًا</span>
          </span>
        </MenuItem>
        <MenuItem value="busy" label="عدم الإزعاج">
          <span className="flex flex-col">
            <span>عدم الإزعاج</span>
            <span className="text-xs text-muted-foreground">كتم الإشعارات</span>
          </span>
        </MenuItem>
        <MenuItem value="away" label="غائب">
          <span className="flex flex-col">
            <span>غائب</span>
            <span className="text-xs text-muted-foreground">أظهرني خاملًا</span>
          </span>
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
