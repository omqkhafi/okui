"use client";

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/okui/context-menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

const AREA =
  "flex min-h-40 w-full max-w-sm items-center justify-center rounded-(--ok-radius-surface) bg-(--ok-fill-1) px-4 text-center text-sm text-muted-foreground";

// `shortcut` draws the keys for the platform, `⌘S` on a Mac and `Ctrl+S` elsewhere, and sets
// `aria-keyshortcuts`. In markup it is a hint: the app owns the key handler.
export default function ContextMenuShortcutsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <ContextMenu
      onAction={outcome} // @outcome
    >
      <ContextMenuTrigger className={AREA}>Right-click the draft</ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem value="save" shortcut="mod+s">
          Save
        </ContextMenuItem>
        <ContextMenuItem value="save-as" shortcut="mod+shift+s">
          Save as…
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem value="print" shortcut="mod+p">
          Print…
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
