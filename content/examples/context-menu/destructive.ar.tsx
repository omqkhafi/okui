"use client";

import { useState } from "react";

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuItemIcon,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/okui/context-menu";
import { Icon } from "@/components/okui/icon";
import { ArchiveIcon } from "@/lib/okui/icons/archive";
import { EditIcon } from "@/lib/okui/icons/edit";
import { ShareIcon } from "@/lib/okui/icons/share";
import { TrashIcon } from "@/lib/okui/icons/trash";

// `destructive` colors an item red and marks it `data-agent-confirm`. Put it last, after a
// separator. Delete strikes the note through, then takes it away.
export default function ContextMenuDestructiveExample() {
  const [gone, setGone] = useState(false);
  const [leaving, setLeaving] = useState(false);

  if (gone) {
    return (
      <p className="text-sm text-muted-foreground">
        اختفت الملاحظة.{" "}
        <button
          type="button"
          className="font-medium text-foreground underline-offset-4 hover:underline"
          onClick={() => {
            setGone(false);
            setLeaving(false);
          }}
        >
          أعدها
        </button>
      </p>
    );
  }

  return (
    <ContextMenu
      onAction={(value) => {
        if (value !== "delete") return;
        setLeaving(true);
        setTimeout(() => setGone(true), 2000);
      }}
    >
      <ContextMenuTrigger
        className={`flex min-h-40 w-full max-w-sm items-center justify-center rounded-(--ok-radius-surface) px-4 text-center text-sm ${leaving ? "bg-destructive/15 text-destructive line-through" : "bg-(--ok-fill-1) text-muted-foreground"}`}
      >
        {leaving ? "حُذفت" : "انقر بزر الفأرة الأيمن على هذه الملاحظة"}
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem value="edit">
          <ContextMenuItemIcon>
            <Icon icon={EditIcon} />
          </ContextMenuItemIcon>
          تحرير
        </ContextMenuItem>
        <ContextMenuItem value="share">
          <ContextMenuItemIcon>
            <Icon icon={ShareIcon} />
          </ContextMenuItemIcon>
          مشاركة
        </ContextMenuItem>
        <ContextMenuItem value="archive">
          <ContextMenuItemIcon>
            <Icon icon={ArchiveIcon} />
          </ContextMenuItemIcon>
          أرشفة
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem value="delete" destructive>
          <ContextMenuItemIcon>
            <Icon icon={TrashIcon} />
          </ContextMenuItemIcon>
          حذف
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
