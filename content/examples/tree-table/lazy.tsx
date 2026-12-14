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
  { id: "2024", name: "2024", kind: "Folder", size: 800, more: true },
  { id: "2025", name: "2025", kind: "Folder", size: 950, more: true },
  { id: "offline", name: "Offline drive", kind: "Folder", size: 0, more: true },
];

const COLUMNS: TableColumn<File>[] = [
  { id: "name", label: "Name", rowHeader: true, width: 260 },
  { id: "kind", label: "Kind" },
  { id: "size", label: "Size (KB)", type: "number" },
];

// Stands for a request. The offline folder always fails, so the retry can be tried.
function loadFolder(folder: File, signal: AbortSignal) {
  return new Promise<File[]>((resolve, reject) => {
    const timer = setTimeout(() => {
      if (folder.id === "offline") reject(new Error("offline"));
      else {
        resolve([
          { id: `${folder.id}-a`, name: "Report", kind: "PDF", size: 310 },
          { id: `${folder.id}-b`, name: "Budget", kind: "CSV", size: 42 },
        ]);
      }
    }, 800);
    signal.addEventListener("abort", () => clearTimeout(timer));
  });
}

export default function TreeTableLazyExample() {
  return (
    <TreeTable
      aria-label="Archive"
      data={FOLDERS}
      columns={COLUMNS}
      getRowId={(row) => row.id}
      hasChildren={(row) => Boolean(row.more)}
      loadChildren={loadFolder}
    />
  );
}
