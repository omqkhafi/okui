"use client";

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/okui/context-menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

const sides = [
  { side: "top", label: "أعلى" },
  { side: "bottom", label: "أسفل" },
  { side: "inline-start", label: "البداية" },
  { side: "inline-end", label: "النهاية" },
] as const;

const AREA =
  "flex min-h-24 w-full items-center justify-center rounded-(--ok-radius-surface) bg-(--ok-fill-1) px-3 text-center text-sm text-muted-foreground";

// `side` is where the menu starts from the pointer. It flips when there is no room.
// `inline-start` and `inline-end` follow the page direction.
export default function ContextMenuSidesExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="grid w-full max-w-sm grid-cols-2 gap-3">
      {sides.map(({ side, label }) => (
        <ContextMenu
          key={side}
          onAction={outcome} // @outcome
        >
          <ContextMenuTrigger className={AREA}>انقر ({label})</ContextMenuTrigger>
          <ContextMenuContent side={side}>
            <ContextMenuItem value="back">رجوع</ContextMenuItem>
            <ContextMenuItem value="forward">تقدّم</ContextMenuItem>
            <ContextMenuItem value="reload">إعادة تحميل</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      ))}
    </div>
  );
}
