"use client";

import { Button } from "@/components/okui/button";
import { Menu, MenuContent, MenuTrigger, type MenuData } from "@/components/okui/menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A menu given as data registers its shortcuts while it is closed, so pressing one runs the action
// without opening anything: try Command or Control with N, O or S. An empty `MenuContent` draws the
// items. Letters and digits match the physical key, so they work on any keyboard layout.
const file: MenuData = [
  { value: "new", label: "New file", shortcut: "mod+alt+n" },
  { value: "open", label: "Open…", shortcut: "mod+alt+o" },
  { type: "separator" },
  { value: "save", label: "Save", shortcut: "mod+alt+s" },
  { type: "checkbox", value: "autosave", label: "Autosave", defaultChecked: true },
  { type: "separator" },
  {
    type: "submenu",
    label: "Share",
    items: ["Email", "Copy link"],
  },
];

export default function MenuDataShortcutsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Menu
      items={file}
      onAction={outcome} // @outcome
    >
      <MenuTrigger render={<Button variant="secondary" />}>File</MenuTrigger>
      <MenuContent />
    </Menu>
  );
}
