"use client";

import { useState } from "react";

import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuLabel,
  ContextMenuTrigger,
} from "@/components/okui/context-menu";

const AREA =
  "flex min-h-40 w-full max-w-sm flex-col items-center justify-center gap-2 rounded-(--ok-radius-surface) bg-(--ok-fill-1) px-4 text-center text-sm";

// Checkbox items keep the menu open, so several view settings can change in one visit. The line
// under the canvas names what is showing.
export default function ContextMenuCheckboxesExample() {
  const [grid, setGrid] = useState(true);
  const [rulers, setRulers] = useState(false);
  const [guides, setGuides] = useState(true);
  const shown = [grid && "Grid", rulers && "Rulers", guides && "Guides"].filter(Boolean);

  return (
    <ContextMenu>
      <ContextMenuTrigger className={AREA}>
        <span className="text-muted-foreground">Right-click the canvas</span>
        <span className="font-medium text-foreground">
          {shown.length ? shown.join(" · ") : "Nothing showing"}
        </span>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuGroup>
          <ContextMenuLabel>View</ContextMenuLabel>
          <ContextMenuCheckboxItem
            value="grid"
            checked={grid}
            onCheckedChange={(checked) => setGrid(checked)}
          >
            Grid
          </ContextMenuCheckboxItem>
          <ContextMenuCheckboxItem
            value="rulers"
            checked={rulers}
            onCheckedChange={(checked) => setRulers(checked)}
          >
            Rulers
          </ContextMenuCheckboxItem>
          <ContextMenuCheckboxItem
            value="guides"
            checked={guides}
            onCheckedChange={(checked) => setGuides(checked)}
          >
            Guides
          </ContextMenuCheckboxItem>
        </ContextMenuGroup>
      </ContextMenuContent>
    </ContextMenu>
  );
}
