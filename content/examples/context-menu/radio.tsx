"use client";

import { useState } from "react";

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/okui/context-menu";

const AREA =
  "flex min-h-40 w-full max-w-sm flex-col items-center justify-center gap-2 rounded-(--ok-radius-surface) bg-(--ok-fill-1) px-4 text-center text-sm";

const SORT = { name: "Name", date: "Date", size: "Size" } as const;
const VIEW = { list: "List", grid: "Grid" } as const;

// Radio items choose one value in their group and keep the menu open. The canvas names the sort
// and the view that are on.
export default function ContextMenuRadioExample() {
  const [sort, setSort] = useState<keyof typeof SORT>("name");
  const [view, setView] = useState<keyof typeof VIEW>("list");

  return (
    <ContextMenu>
      <ContextMenuTrigger className={AREA}>
        <span className="text-muted-foreground">Right-click the folder</span>
        <span className="font-medium text-foreground">
          {SORT[sort]} · {VIEW[view]}
        </span>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuGroup>
          <ContextMenuLabel>Sort by</ContextMenuLabel>
          <ContextMenuRadioGroup
            name="sort"
            value={sort}
            onValueChange={(value) => setSort(value as keyof typeof SORT)}
          >
            <ContextMenuRadioItem value="name">Name</ContextMenuRadioItem>
            <ContextMenuRadioItem value="date">Date</ContextMenuRadioItem>
            <ContextMenuRadioItem value="size">Size</ContextMenuRadioItem>
          </ContextMenuRadioGroup>
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <ContextMenuGroup>
          <ContextMenuLabel>View</ContextMenuLabel>
          <ContextMenuRadioGroup
            name="view"
            value={view}
            onValueChange={(value) => setView(value as keyof typeof VIEW)}
          >
            <ContextMenuRadioItem value="list">List</ContextMenuRadioItem>
            <ContextMenuRadioItem value="grid">Grid</ContextMenuRadioItem>
          </ContextMenuRadioGroup>
        </ContextMenuGroup>
      </ContextMenuContent>
    </ContextMenu>
  );
}
