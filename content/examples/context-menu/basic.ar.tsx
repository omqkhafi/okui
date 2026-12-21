"use client";

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/okui/context-menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

const AREA =
  "flex min-h-40 w-full max-w-sm items-center justify-center rounded-(--ok-radius-surface) bg-(--ok-fill-1) px-4 text-center text-sm text-muted-foreground";

// Right-click the note, or focus it and press Shift+F10. Choose an action and the line under the
// preview names it. A long press does the same on a touch screen.
export default function ContextMenuBasicExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <ContextMenu
      onAction={outcome} // @outcome
    >
      <ContextMenuTrigger className={AREA}>
        <span className="hidden pointer-fine:inline">انقر بزر الفأرة الأيمن على هذه الملاحظة</span>
        <span className="hidden pointer-coarse:inline">اضغط مطولًا على هذه الملاحظة</span>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem value="rename">إعادة التسمية</ContextMenuItem>
        <ContextMenuItem value="duplicate">تكرار</ContextMenuItem>
        <ContextMenuItem value="archive">أرشفة</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
