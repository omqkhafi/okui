"use client";

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/okui/context-menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

const AREA =
  "flex min-h-40 w-full max-w-sm items-center justify-center rounded-(--ok-radius-surface) bg-(--ok-fill-1) px-4 text-center text-sm text-muted-foreground";

// A submenu opens toward the end of the line. The arrow toward it enters it; the one back, or
// Escape, leaves it. Hovering opens it after a short rest.
export default function ContextMenuSubmenuExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <ContextMenu
      onAction={outcome} // @outcome
    >
      <ContextMenuTrigger className={AREA}>Right-click the canvas</ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem value="copy" shortcut="mod+c">
          Copy
        </ContextMenuItem>
        <ContextMenuItem value="cut" shortcut="mod+x">
          Cut
        </ContextMenuItem>
        <ContextMenuSub>
          <ContextMenuSubTrigger>Share</ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuItem value="copy-link">Copy link</ContextMenuItem>
            <ContextMenuItem value="email">Email</ContextMenuItem>
            <ContextMenuSeparator />
            <ContextMenuItem value="export">Export…</ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>
      </ContextMenuContent>
    </ContextMenu>
  );
}
