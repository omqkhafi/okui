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
        Right-click, long-press, or focus here and press Shift+F10
      </MenuContextTrigger>
      <MenuContent>
        <MenuItem value="back">Back</MenuItem>
        <MenuItem value="forward" disabled>
          Forward
        </MenuItem>
        <MenuItem value="reload" shortcut="mod+r">
          Reload
        </MenuItem>
        <MenuSeparator />
        <MenuCheckboxItem value="bookmarks" defaultChecked>
          Show bookmarks bar
        </MenuCheckboxItem>
        <MenuSub>
          <MenuSubTrigger>More tools</MenuSubTrigger>
          <MenuSubContent>
            <MenuItem value="save-page">Save page as…</MenuItem>
            <MenuItem value="dev-tools">Developer tools</MenuItem>
          </MenuSubContent>
        </MenuSub>
      </MenuContent>
    </Menu>
  );
}
