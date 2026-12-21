"use client";

import { useEffect, useState } from "react";

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuItemIcon,
  ContextMenuSeparator,
  ContextMenuTrigger,
  createContextMenuController,
} from "@/components/okui/context-menu";
import { Icon } from "@/components/okui/icon";
import { CopyIcon } from "@/lib/okui/icons/copy";
import { EditIcon } from "@/lib/okui/icons/edit";
import { FileIcon } from "@/lib/okui/icons/file";
import { PinIcon } from "@/lib/okui/icons/pin";
import { ShareIcon } from "@/lib/okui/icons/share";
import { TrashIcon } from "@/lib/okui/icons/trash";

type FileRow = { id: number; name: string; size: string; pinned?: boolean };
type Flash = { id: number; kind: "added" | "edited" | "removed"; word: string };

const START: FileRow[] = [
  { id: 1, name: "خطة العمل.pdf", size: "2.4 MB", pinned: true },
  { id: 2, name: "الميزانية.xlsx", size: "860 KB" },
  { id: 3, name: "صورة الفريق.jpg", size: "5.1 MB" },
];

const TINT = {
  added: "bg-success/15",
  edited: "bg-warning/15",
  removed: "bg-destructive/15",
} as const;

const WORD = {
  added: "text-success",
  edited: "text-warning",
  removed: "text-destructive",
} as const;

// Right-click a file, or focus its row and press Shift+F10. Each action changes the list: a
// duplicate arrives, a rename or a pin edits the row, a delete strikes it through, then the row
// settles. One menu serves the list; each row is a trigger with that file as its payload.
export default function ContextMenuOverviewExample() {
  const [files, setFiles] = useState(START);
  const [flash, setFlash] = useState<Flash>();
  const [status, setStatus] = useState("");
  const [nextId, setNextId] = useState(4);
  const [menu] = useState(() => createContextMenuController<FileRow>());

  useEffect(() => {
    if (!flash) return;
    const timer = setTimeout(() => {
      if (flash.kind === "removed") setFiles((rows) => rows.filter((row) => row.id !== flash.id));
      setFlash(undefined);
    }, 2000);
    return () => clearTimeout(timer);
  }, [flash]);

  const mark = (id: number, kind: Flash["kind"], word: string) => {
    setFlash({ id, kind, word });
    setStatus(word);
  };

  const run = (value: string, file: FileRow) => {
    if (value === "duplicate") {
      const copy = {
        ...file,
        id: nextId,
        name: file.name.replace(/(\.\w+)$/, " نسخة$1"),
        pinned: false,
      };
      setNextId((id) => id + 1);
      setFiles((rows) => {
        const at = rows.findIndex((row) => row.id === file.id);
        return [...rows.slice(0, at + 1), copy, ...rows.slice(at + 1)];
      });
      mark(copy.id, "added", "نُسخ");
      return;
    }
    if (value === "rename") {
      setFiles((rows) =>
        rows.map((row) =>
          row.id === file.id ? { ...row, name: row.name.replace(/(\.\w+)$/, " مسودة$1") } : row,
        ),
      );
      mark(file.id, "edited", "أُعيدت التسمية");
      return;
    }
    if (value === "pin") {
      setFiles((rows) =>
        rows.map((row) => (row.id === file.id ? { ...row, pinned: !row.pinned } : row)),
      );
      mark(file.id, "edited", file.pinned ? "أُلغي التثبيت" : "ثُبّت");
      return;
    }
    if (value === "delete") {
      mark(file.id, "removed", "حُذف");
    }
  };

  return (
    <div className="w-full max-w-sm rounded-(--ok-radius-surface) bg-card p-2 shadow-md [--ok-inset:var(--ok-space-inset-xs)] [--ok-radius-outer:var(--ok-radius-surface)]">
      <p className="px-3 py-2 text-sm font-medium">ملفات المشروع</p>
      <ContextMenu
        controller={menu}
        onAction={(value) => {
          const file = menu.getPayload();
          if (file) run(String(value), file);
        }}
      >
        <ul className="flex flex-col gap-1">
          {files.map((file) => {
            const lit = flash?.id === file.id ? flash : undefined;
            return (
              <li key={file.id}>
                <ContextMenuTrigger
                  controller={menu}
                  payload={file}
                  className={`flex w-full items-center gap-3 rounded-inner px-3 py-2 text-start text-sm ${lit ? TINT[lit.kind] : "bg-(--ok-fill-1)"}`}
                >
                  <Icon icon={FileIcon} className="size-4 shrink-0 text-muted-foreground" />
                  <span
                    className={`min-w-0 flex-1 truncate ${lit?.kind === "removed" ? "line-through" : ""}`}
                  >
                    {file.name}
                  </span>
                  {file.pinned ? (
                    <Icon icon={PinIcon} className="size-3.5 shrink-0 text-muted-foreground" />
                  ) : null}
                  <span className="ok-figures shrink-0 text-muted-foreground" dir="ltr">
                    {file.size}
                  </span>
                  {lit ? <span className={`font-medium ${WORD[lit.kind]}`}>{lit.word}</span> : null}
                </ContextMenuTrigger>
              </li>
            );
          })}
        </ul>
        <ContextMenuContent>
          {(state) => {
            const file = state.payload as FileRow | undefined;
            return (
              <>
                <ContextMenuItem value="open">
                  <ContextMenuItemIcon>
                    <Icon icon={FileIcon} />
                  </ContextMenuItemIcon>
                  فتح
                </ContextMenuItem>
                <ContextMenuItem value="rename">
                  <ContextMenuItemIcon>
                    <Icon icon={EditIcon} />
                  </ContextMenuItemIcon>
                  إعادة التسمية
                </ContextMenuItem>
                <ContextMenuItem value="duplicate">
                  <ContextMenuItemIcon>
                    <Icon icon={CopyIcon} />
                  </ContextMenuItemIcon>
                  تكرار
                </ContextMenuItem>
                <ContextMenuItem value="pin">
                  <ContextMenuItemIcon>
                    <Icon icon={PinIcon} />
                  </ContextMenuItemIcon>
                  {file?.pinned ? "إلغاء التثبيت" : "تثبيت"}
                </ContextMenuItem>
                <ContextMenuItem value="share">
                  <ContextMenuItemIcon>
                    <Icon icon={ShareIcon} />
                  </ContextMenuItemIcon>
                  مشاركة
                </ContextMenuItem>
                <ContextMenuSeparator />
                <ContextMenuItem value="delete" destructive>
                  <ContextMenuItemIcon>
                    <Icon icon={TrashIcon} />
                  </ContextMenuItemIcon>
                  حذف
                </ContextMenuItem>
              </>
            );
          }}
        </ContextMenuContent>
      </ContextMenu>
      <p className="sr-only" aria-live="polite">
        {status}
      </p>
    </div>
  );
}
