"use client";

import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuContextTrigger,
  MenuItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
} from "@/components/okui/menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A `MenuContextTrigger` opens the menu at the pointer on a secondary click or a long press. Give the
// area a `tabIndex` and Shift+F10 or the context-menu key opens it from the keyboard. Right-clicking
// elsewhere in the area moves the open menu. With `disabled` the browser's own menu shows instead.
export default function MenuContextMenuExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Menu
      onAction={outcome} // @outcome
    >
      <MenuContextTrigger
        tabIndex={0}
        className="flex h-40 w-full max-w-sm items-center justify-center rounded-(--ok-radius-surface) border border-border border-dashed px-4 text-center text-sm text-muted-foreground ok-focus-ring"
      >
        انقر بزر الفأرة الأيمن أو اضغط مطولًا، أو ركّز هنا واضغط Shift+F10
      </MenuContextTrigger>
      <MenuContent>
        <MenuItem value="back">رجوع</MenuItem>
        <MenuItem value="forward" disabled>
          تقدّم
        </MenuItem>
        <MenuItem value="reload" shortcut="mod+r">
          إعادة تحميل
        </MenuItem>
        <MenuSeparator />
        <MenuCheckboxItem value="bookmarks" defaultChecked>
          إظهار شريط الإشارات
        </MenuCheckboxItem>
        <MenuSub>
          <MenuSubTrigger>أدوات إضافية</MenuSubTrigger>
          <MenuSubContent>
            <MenuItem value="save-page">حفظ الصفحة باسم…</MenuItem>
            <MenuItem value="dev-tools">أدوات المطوّر</MenuItem>
          </MenuSubContent>
        </MenuSub>
      </MenuContent>
    </Menu>
  );
}
