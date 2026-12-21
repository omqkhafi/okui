"use client";

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/okui/context-menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

const sides = [
  { side: "top", label: "Top" },
  { side: "bottom", label: "Bottom" },
  { side: "inline-start", label: "Start" },
  { side: "inline-end", label: "End" },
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
          <ContextMenuTrigger className={AREA}>Right-click ({label})</ContextMenuTrigger>
          <ContextMenuContent side={side}>
            <ContextMenuItem value="back">Back</ContextMenuItem>
            <ContextMenuItem value="forward">Forward</ContextMenuItem>
            <ContextMenuItem value="reload">Reload</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      ))}
    </div>
  );
}
