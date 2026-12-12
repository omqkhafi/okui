"use client";

import { Menu, MenuContent, MenuItem, MenuTrigger, Menubar } from "@/components/okui/menu";

const variants = ["outline", "soft", "bare"] as const;

// The bar looks like a field does, and its menus follow it: `outline` has the edge, `soft` a fill
// and no edge, `bare` no box. A Menu inside can still choose its own `variant`.
export default function MenubarVariantsExample() {
  return (
    <div className="flex flex-col items-start gap-3">
      {variants.map((variant) => (
        <Menubar key={variant} variant={variant} aria-label={variant}>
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
              <MenuItem value="redo">إعادة</MenuItem>
            </MenuContent>
          </Menu>
        </Menubar>
      ))}
    </div>
  );
}
