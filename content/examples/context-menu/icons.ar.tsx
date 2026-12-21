"use client";

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuItemIcon,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/okui/context-menu";
import { Icon } from "@/components/okui/icon";
import { CopyIcon } from "@/lib/okui/icons/copy";
import { CutIcon } from "@/lib/okui/icons/cut";
import { EditIcon } from "@/lib/okui/icons/edit";
import { TrashIcon } from "@/lib/okui/icons/trash";
import { useOutcome } from "@/docs/outcome"; // @outcome

const AREA =
  "flex min-h-40 w-full max-w-sm items-center justify-center rounded-(--ok-radius-surface) bg-(--ok-fill-1) px-4 text-center text-sm text-muted-foreground";

// An icon goes in a `ContextMenuItemIcon`. Screen readers and typeahead skip it. When some items
// have an icon, the ones without line up with the text of the others.
export default function ContextMenuIconsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <ContextMenu
      onAction={outcome} // @outcome
    >
      <ContextMenuTrigger className={AREA}>انقر بزر الفأرة الأيمن على التحديد</ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem value="cut">
          <ContextMenuItemIcon>
            <Icon icon={CutIcon} />
          </ContextMenuItemIcon>
          قص
        </ContextMenuItem>
        <ContextMenuItem value="copy">
          <ContextMenuItemIcon>
            <Icon icon={CopyIcon} />
          </ContextMenuItemIcon>
          نسخ
        </ContextMenuItem>
        <ContextMenuItem value="rename">
          <ContextMenuItemIcon>
            <Icon icon={EditIcon} />
          </ContextMenuItemIcon>
          إعادة التسمية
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
