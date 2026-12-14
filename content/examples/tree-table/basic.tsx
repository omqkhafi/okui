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

const FILES: File[] = [
  {
    id: "docs",
    name: "Documents",
    kind: "Folder",
    size: 640,
    children: [
      { id: "brief", name: "Brief", kind: "PDF", size: 220 },
      {
        id: "contracts",
        name: "Contracts",
        kind: "Folder",
        size: 420,
        children: [
          { id: "c1", name: "Cedar Studio", kind: "PDF", size: 180 },
          { id: "c2", name: "Palm Foods", kind: "PDF", size: 240 },
        ],
      },
    ],
  },
  {
    id: "media",
    name: "Media",
    kind: "Folder",
    size: 5300,
    children: [
      { id: "cover", name: "Cover", kind: "PNG", size: 1300 },
      { id: "intro", name: "Intro", kind: "MP4", size: 4000 },
    ],
  },
  { id: "notes", name: "Notes", kind: "TXT", size: 4 },
];

const COLUMNS: TableColumn<File>[] = [
  { id: "name", label: "Name", rowHeader: true, width: 260 },
  { id: "kind", label: "Kind" },
  { id: "size", label: "Size (KB)", type: "number" },
];

export default function TreeTableBasicExample() {
  return (
    <TreeTable
      aria-label="Files"
      data={FILES}
      columns={COLUMNS}
      getRowId={(row) => row.id}
      selectionMode="multiple"
      defaultExpanded={["docs"]}
    />
  );
}
