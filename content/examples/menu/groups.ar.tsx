"use client";

import { Button } from "@/components/okui/button";
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/okui/menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A `MenuGroup` is named by its `MenuGroupLabel`, which the arrow keys skip like a `MenuSeparator`.
// `inset` lines a label or an item up with rows that have an icon or a check.
export default function MenuGroupsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Menu
      onAction={outcome} // @outcome
    >
      <MenuTrigger render={<Button variant="secondary" />}>الحساب</MenuTrigger>
      <MenuContent>
        <MenuGroup>
          <MenuGroupLabel>حسابي</MenuGroupLabel>
          <MenuItem value="profile" shortcut="mod+p">
            الملف الشخصي
          </MenuItem>
          <MenuItem value="billing">الفوترة</MenuItem>
          <MenuItem value="settings" shortcut="mod+,">
            الإعدادات
          </MenuItem>
        </MenuGroup>
        <MenuSeparator />
        <MenuGroup>
          <MenuGroupLabel>الفريق</MenuGroupLabel>
          <MenuItem value="members">الأعضاء</MenuItem>
          <MenuItem value="invite">دعوة أشخاص</MenuItem>
        </MenuGroup>
        <MenuSeparator />
        <MenuItem value="sign-out">تسجيل الخروج</MenuItem>
      </MenuContent>
    </Menu>
  );
}
