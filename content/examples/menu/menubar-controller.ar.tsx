"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import {
  createMenubarController,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  Menubar,
} from "@/components/okui/menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A controller moves focus into the bar and closes its open menu from anywhere. Here a button does
// it; an application would connect a shortcut such as Alt+M to `focus()`.
export default function MenubarControllerExample() {
  const outcome = useOutcome(); // @outcome
  const [menubar] = React.useState(() => createMenubarController());
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Menubar controller={menubar} aria-label="التطبيق">
        <Menu>
          <MenuTrigger>ملف</MenuTrigger>
          <MenuContent>
            <MenuItem value="new">جديد</MenuItem>
            <MenuItem value="open">فتح…</MenuItem>
          </MenuContent>
        </Menu>
        <Menu>
          <MenuTrigger>تحرير</MenuTrigger>
          <MenuContent>
            <MenuItem value="undo">تراجع</MenuItem>
          </MenuContent>
        </Menu>
      </Menubar>
      <Button
        variant="secondary"
        size="sm"
        onClick={() => {
          menubar.focus();
          outcome("focus"); // @outcome
        }}
      >
        ركّز على الشريط
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => {
          outcome(menubar.close()); // @outcome
        }}
      >
        أغلق القائمة المفتوحة
      </Button>
    </div>
  );
}
