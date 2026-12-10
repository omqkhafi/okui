"use client";

import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroupLabel,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
  Menubar,
} from "@/components/okui/menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A row of menus with one tab stop: Tab enters the bar once, and the arrow keys along it (reversed
// in RTL pages) move between the triggers and, while a menu is open, from menu to menu.
// Once one is open, pointing at another trigger opens that one instead. Each menu is a Menu, so
// shortcuts, checkboxes, radio groups and submenus work as they do there.
export default function MenubarExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Menubar aria-label="التطبيق">
      <Menu
        onAction={outcome} // @outcome
      >
        <MenuTrigger>ملف</MenuTrigger>
        <MenuContent>
          <MenuItem value="new-tab" shortcut="mod+t">
            تبويب جديد
          </MenuItem>
          <MenuItem value="new-window" shortcut="mod+n">
            نافذة جديدة
          </MenuItem>
          <MenuSeparator />
          <MenuSub>
            <MenuSubTrigger>مشاركة</MenuSubTrigger>
            <MenuSubContent>
              <MenuItem value="email-link">رابط بالبريد</MenuItem>
              <MenuItem value="messages">الرسائل</MenuItem>
            </MenuSubContent>
          </MenuSub>
          <MenuSeparator />
          <MenuItem value="print" shortcut="mod+p">
            طباعة…
          </MenuItem>
        </MenuContent>
      </Menu>
      <Menu>
        <MenuTrigger>تحرير</MenuTrigger>
        <MenuContent>
          <MenuItem value="undo" shortcut="mod+z">
            تراجع
          </MenuItem>
          <MenuItem value="redo" shortcut="mod+shift+z">
            إعادة
          </MenuItem>
          <MenuSeparator />
          <MenuItem value="cut" shortcut="mod+x">
            قص
          </MenuItem>
          <MenuItem value="copy" shortcut="mod+c">
            نسخ
          </MenuItem>
          <MenuItem value="paste" shortcut="mod+v" disabled>
            لصق
          </MenuItem>
        </MenuContent>
      </Menu>
      <Menu>
        <MenuTrigger>عرض</MenuTrigger>
        <MenuContent>
          <MenuCheckboxItem value="toolbar" defaultChecked>
            شريط الأدوات
          </MenuCheckboxItem>
          <MenuCheckboxItem value="sidebar">الشريط الجانبي</MenuCheckboxItem>
          <MenuSeparator />
          <MenuRadioGroup name="appearance" defaultValue="system">
            <MenuGroupLabel>المظهر</MenuGroupLabel>
            <MenuRadioItem value="light">فاتح</MenuRadioItem>
            <MenuRadioItem value="dark">داكن</MenuRadioItem>
            <MenuRadioItem value="system">النظام</MenuRadioItem>
          </MenuRadioGroup>
        </MenuContent>
      </Menu>
    </Menubar>
  );
}
