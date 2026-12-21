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

const SORT = { name: "الاسم", date: "التاريخ", size: "الحجم" } as const;
const VIEW = { list: "قائمة", grid: "شبكة" } as const;

// Radio items choose one value in their group and keep the menu open. The canvas names the sort
// and the view that are on.
export default function ContextMenuRadioExample() {
  const [sort, setSort] = useState<keyof typeof SORT>("name");
  const [view, setView] = useState<keyof typeof VIEW>("list");

  return (
    <ContextMenu>
      <ContextMenuTrigger className={AREA}>
        <span className="text-muted-foreground">انقر بزر الفأرة الأيمن على المجلد</span>
        <span className="font-medium text-foreground">
          {SORT[sort]} · {VIEW[view]}
        </span>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuGroup>
          <ContextMenuLabel>الترتيب حسب</ContextMenuLabel>
          <ContextMenuRadioGroup
            name="sort"
            value={sort}
            onValueChange={(value) => setSort(value as keyof typeof SORT)}
          >
            <ContextMenuRadioItem value="name">الاسم</ContextMenuRadioItem>
            <ContextMenuRadioItem value="date">التاريخ</ContextMenuRadioItem>
            <ContextMenuRadioItem value="size">الحجم</ContextMenuRadioItem>
          </ContextMenuRadioGroup>
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <ContextMenuGroup>
          <ContextMenuLabel>العرض</ContextMenuLabel>
          <ContextMenuRadioGroup
            name="view"
            value={view}
            onValueChange={(value) => setView(value as keyof typeof VIEW)}
          >
            <ContextMenuRadioItem value="list">قائمة</ContextMenuRadioItem>
            <ContextMenuRadioItem value="grid">شبكة</ContextMenuRadioItem>
          </ContextMenuRadioGroup>
        </ContextMenuGroup>
      </ContextMenuContent>
    </ContextMenu>
  );
}
