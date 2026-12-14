"use client";

import { Button } from "@/components/okui/button";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/okui/menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

// `arrow` adds a pointer toward the trigger. It follows the side the menu landed on, even after a
// flip, and points at the middle of the trigger when `align` moves the menu. The panel then does
// not clip, so its rows scroll in an element inside it.
export default function MenuArrowExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Menu
        onAction={outcome} // @outcome
      >
        <MenuTrigger render={<Button variant="secondary" />}>سهم أسفل</MenuTrigger>
        <MenuContent arrow align="start">
          <MenuItem value="profile">الملف الشخصي</MenuItem>
          <MenuItem value="settings">الإعدادات</MenuItem>
          <MenuSeparator />
          <MenuItem value="sign-out">تسجيل الخروج</MenuItem>
        </MenuContent>
      </Menu>
      <Menu
        onAction={outcome} // @outcome
      >
        <MenuTrigger render={<Button variant="secondary" />}>سهم أعلى</MenuTrigger>
        <MenuContent arrow side="top" align="end">
          <MenuItem value="profile">الملف الشخصي</MenuItem>
          <MenuItem value="settings">الإعدادات</MenuItem>
          <MenuSeparator />
          <MenuItem value="sign-out">تسجيل الخروج</MenuItem>
        </MenuContent>
      </Menu>
    </div>
  );
}
