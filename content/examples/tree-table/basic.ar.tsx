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
    name: "المستندات",
    kind: "مجلد",
    size: 640,
    children: [
      { id: "brief", name: "الموجز", kind: "PDF", size: 220 },
      {
        id: "contracts",
        name: "العقود",
        kind: "مجلد",
        size: 420,
        children: [
          { id: "c1", name: "استوديو الأرز", kind: "PDF", size: 180 },
          { id: "c2", name: "أغذية النخيل", kind: "PDF", size: 240 },
        ],
      },
    ],
  },
  {
    id: "media",
    name: "الوسائط",
    kind: "مجلد",
    size: 5300,
    children: [
      { id: "cover", name: "الغلاف", kind: "PNG", size: 1300 },
      { id: "intro", name: "المقدمة", kind: "MP4", size: 4000 },
    ],
  },
  { id: "notes", name: "ملاحظات", kind: "TXT", size: 4 },
];

const COLUMNS: TableColumn<File>[] = [
  { id: "name", label: "الاسم", rowHeader: true, width: 260 },
  { id: "kind", label: "النوع" },
  { id: "size", label: "الحجم (ك.ب)", type: "number" },
];

export default function TreeTableBasicExample() {
  return (
    <TreeTable
      aria-label="الملفات"
      data={FILES}
      columns={COLUMNS}
      getRowId={(row) => row.id}
      selectionMode="multiple"
      defaultExpanded={["docs"]}
    />
  );
}
