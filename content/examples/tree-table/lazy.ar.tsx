"use client";

import { TreeTable } from "@/components/okui/tree-table";
import type { TableColumn } from "@/lib/okui/table-core";

type File = {
  id: string;
  name: string;
  kind: string;
  size: number;
  more?: boolean;
  children?: File[];
};

const FOLDERS: File[] = [
  { id: "2024", name: "2024", kind: "مجلد", size: 800, more: true },
  { id: "2025", name: "2025", kind: "مجلد", size: 950, more: true },
  { id: "offline", name: "قرص غير متصل", kind: "مجلد", size: 0, more: true },
];

const COLUMNS: TableColumn<File>[] = [
  { id: "name", label: "الاسم", rowHeader: true, width: 260 },
  { id: "kind", label: "النوع" },
  { id: "size", label: "الحجم (ك.ب)", type: "number" },
];

// Stands for a request. The offline folder always fails, so the retry can be tried.
function loadFolder(folder: File, signal: AbortSignal) {
  return new Promise<File[]>((resolve, reject) => {
    const timer = setTimeout(() => {
      if (folder.id === "offline") reject(new Error("offline"));
      else {
        resolve([
          { id: `${folder.id}-a`, name: "التقرير", kind: "PDF", size: 310 },
          { id: `${folder.id}-b`, name: "الميزانية", kind: "CSV", size: 42 },
        ]);
      }
    }, 800);
    signal.addEventListener("abort", () => clearTimeout(timer));
  });
}

export default function TreeTableLazyExample() {
  return (
    <TreeTable
      aria-label="الأرشيف"
      data={FOLDERS}
      columns={COLUMNS}
      getRowId={(row) => row.id}
      hasChildren={(row) => Boolean(row.more)}
      loadChildren={loadFolder}
    />
  );
}
