"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Menu, MenuContent, MenuItem, MenuTrigger, Menubar } from "@/components/okui/menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

// `loop={false}` stops the arrow keys at the first and last menu. A disabled trigger stays focusable
// with `aria-disabled`, so people can find it, and pointing at it closes the open menu and opens
// nothing. `disabled` on the bar does that for every trigger and keeps the tab stop.
export default function MenubarOptionsExample() {
  const outcome = useOutcome(); // @outcome
  const [disabled, setDisabled] = React.useState(false);
  return (
    <div className="flex flex-col items-start gap-3">
      <Menubar loop={false} disabled={disabled} aria-label="التطبيق">
        <Menu
          onAction={outcome} // @outcome
        >
          <MenuTrigger>ملف</MenuTrigger>
          <MenuContent>
            <MenuItem value="new">جديد</MenuItem>
            <MenuItem value="open">فتح…</MenuItem>
          </MenuContent>
        </Menu>
        <Menu>
          <MenuTrigger disabled>مشاركة (معطّلة)</MenuTrigger>
          <MenuContent>
            <MenuItem value="link">نسخ الرابط</MenuItem>
          </MenuContent>
        </Menu>
        <Menu
          onAction={outcome} // @outcome
        >
          <MenuTrigger>مساعدة</MenuTrigger>
          <MenuContent>
            <MenuItem value="docs">التوثيق</MenuItem>
            <MenuItem value="about">حول</MenuItem>
          </MenuContent>
        </Menu>
      </Menubar>
      <Button variant="secondary" size="sm" onClick={() => setDisabled((value) => !value)}>
        {disabled ? "تفعيل الشريط" : "تعطيل الشريط"}
      </Button>
    </div>
  );
}
