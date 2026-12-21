"use client";

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuGroupLabel,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/okui/context-menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

const AREA =
  "flex min-h-40 w-full max-w-sm items-center justify-center rounded-(--ok-radius-surface) bg-(--ok-fill-1) px-4 text-center text-sm text-muted-foreground";

// A label names a group, and a separator divides groups. The arrow keys skip both.
export default function ContextMenuGroupsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <ContextMenu
      onAction={outcome} // @outcome
    >
      <ContextMenuTrigger className={AREA}>انقر بزر الفأرة الأيمن على المستند</ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuGroup>
          <ContextMenuGroupLabel>ملف</ContextMenuGroupLabel>
          <ContextMenuItem value="new" shortcut="mod+n">
            ملف جديد
          </ContextMenuItem>
          <ContextMenuItem value="open" shortcut="mod+o">
            فتح ملف
          </ContextMenuItem>
          <ContextMenuItem value="save" shortcut="mod+s">
            حفظ
          </ContextMenuItem>
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <ContextMenuGroup>
          <ContextMenuGroupLabel>تحرير</ContextMenuGroupLabel>
          <ContextMenuItem value="undo" shortcut="mod+z">
            تراجع
          </ContextMenuItem>
          <ContextMenuItem value="redo" shortcut="mod+shift+z">
            إعادة
          </ContextMenuItem>
        </ContextMenuGroup>
      </ContextMenuContent>
    </ContextMenu>
  );
}
