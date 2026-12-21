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
  const shown = [grid && "الشبكة", rulers && "المساطر", guides && "الأدلة"].filter(Boolean);

  return (
    <ContextMenu>
      <ContextMenuTrigger className={AREA}>
        <span className="text-muted-foreground">انقر بزر الفأرة الأيمن على اللوحة</span>
        <span className="font-medium text-foreground">
          {shown.length ? shown.join(" · ") : "لا شيء ظاهر"}
        </span>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuGroup>
          <ContextMenuLabel>العرض</ContextMenuLabel>
          <ContextMenuCheckboxItem
            value="grid"
            checked={grid}
            onCheckedChange={(checked) => setGrid(checked)}
          >
            الشبكة
          </ContextMenuCheckboxItem>
          <ContextMenuCheckboxItem
            value="rulers"
            checked={rulers}
            onCheckedChange={(checked) => setRulers(checked)}
          >
            المساطر
          </ContextMenuCheckboxItem>
          <ContextMenuCheckboxItem
            value="guides"
            checked={guides}
            onCheckedChange={(checked) => setGuides(checked)}
          >
            الأدلة
          </ContextMenuCheckboxItem>
        </ContextMenuGroup>
      </ContextMenuContent>
    </ContextMenu>
  );
}
