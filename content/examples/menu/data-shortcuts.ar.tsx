"use client";

import { Button } from "@/components/okui/button";
import { Menu, MenuContent, MenuTrigger, type MenuData } from "@/components/okui/menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A menu given as data registers its shortcuts while it is closed, so pressing one runs the action
// without opening anything: try Command or Control with N, O or S. An empty `MenuContent` draws the
// items. Letters and digits match the physical key, so they work on any keyboard layout.
const file: MenuData = [
  { value: "new", label: "ملف جديد", shortcut: "mod+alt+n" },
  { value: "open", label: "فتح…", shortcut: "mod+alt+o" },
  { type: "separator" },
  { value: "save", label: "حفظ", shortcut: "mod+alt+s" },
  { type: "checkbox", value: "autosave", label: "حفظ تلقائي", defaultChecked: true },
  { type: "separator" },
  {
    type: "submenu",
    label: "مشاركة",
    items: ["بريد إلكتروني", "نسخ الرابط"],
  },
];

export default function MenuDataShortcutsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Menu
      items={file}
      onAction={outcome} // @outcome
    >
      <MenuTrigger render={<Button variant="secondary" />}>ملف</MenuTrigger>
      <MenuContent />
    </Menu>
  );
}
