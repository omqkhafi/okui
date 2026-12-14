// SPDX-License-Identifier: Apache-2.0
"use client";

import { useEffect, useState } from "react";

import { AsyncTable } from "@/components/okui/async-table";
import { DataGrid } from "@/components/okui/data-grid";
import { DataTable } from "@/components/okui/data-table";
import { EditableTable } from "@/components/okui/editable-table";
import { MenuItem } from "@/components/okui/menu";
import { Spreadsheet } from "@/components/okui/spreadsheet";
import { TreeTable } from "@/components/okui/tree-table";
import { MessagesProvider } from "@/hooks/okui/use-messages";
import { applyCellChanges, type TableColumn } from "@/lib/okui/table-core";

type Person = {
  id: string;
  name: string;
  role: string;
  salary: number;
  start: string;
  active: boolean;
};

const NAMES = {
  en: ["Amal Haddad", "Omar Nassar", "Lina Saleh", "Yusuf Karim", "Noor Aziz", "Sami Farah"],
  ar: ["أمل حداد", "عمر نصار", "لينا صالح", "يوسف كريم", "نور عزيز", "سامي فرح"],
};

const make = (count: number, lang: "en" | "ar"): Person[] =>
  Array.from({ length: count }, (_, index) => ({
    id: String(index + 1),
    name: `${NAMES[lang][index % 6]} ${index + 1}`,
    role: ["design", "build", "lead"][index % 3]!,
    salary: 3000 + ((index * 137) % 4000),
    start: new Date(Date.UTC(2020, index % 12, (index % 27) + 1)).toISOString().slice(0, 10),
    active: index % 4 !== 0,
  }));

const columnsOf = (lang: "en" | "ar"): TableColumn<Person>[] => {
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);
  return [
    { id: "name", label: t("Name", "الاسم"), rowHeader: true, editable: true, width: 200 },
    {
      id: "role",
      label: t("Role", "الدور"),
      type: "enum",
      editable: true,
      options: [
        { value: "design", label: t("Design", "تصميم") },
        { value: "build", label: t("Build", "تطوير") },
        { value: "lead", label: t("Lead", "قيادة") },
      ],
    },
    {
      id: "salary",
      label: t("Salary", "الراتب"),
      type: "number",
      editable: true,
      aggregate: "sum",
      validate: (value) =>
        (value as number) < 0 ? t("Cannot be negative", "لا يمكن أن يكون سالباً") : null,
    },
    { id: "start", label: t("Start date", "تاريخ البدء"), type: "date", editable: true },
    { id: "active", label: t("Active", "نشط"), type: "boolean", editable: true },
  ];
};

function Grid({ lang, rows }: { lang: "en" | "ar"; rows: number }) {
  const [data, setData] = useState(() => make(rows, lang));
  const [columns] = useState(() => columnsOf(lang));
  return (
    <DataGrid
      aria-label={lang === "ar" ? "شبكة الموظفين" : "People grid"}
      data={data}
      columns={columns}
      getRowId={(row) => row.id}
      selectionMode="multiple"
      rowNumbers
      fillHandle
      statusBar
      searchable
      filterable
      columnsMenu
      densityMenu
      exportable
      maxHeight={360}
      onCellsChange={(changes) =>
        setData((previous) => applyCellChanges(previous, columns, changes, (row) => row.id))
      }
      rowActions={() => <MenuItem value="open">{lang === "ar" ? "فتح" : "Open"}</MenuItem>}
    />
  );
}

type Node = { id: string; name: string; size: number; more?: boolean; children?: Node[] };

const tree: Node[] = [
  {
    id: "src",
    name: "src",
    size: 30,
    children: [
      { id: "app", name: "app.tsx", size: 10 },
      { id: "lib", name: "lib", size: 20, children: [{ id: "a", name: "a.ts", size: 20 }] },
    ],
  },
  { id: "lazy", name: "lazy", size: 5, more: true },
  { id: "broken", name: "broken", size: 1, more: true },
];

const treeColumns: TableColumn<Node>[] = [
  { id: "name", label: "Name", rowHeader: true, width: 260 },
  { id: "size", label: "Size", type: "number", width: 120 },
];

const loadNodes = (row: Node) =>
  new Promise<Node[]>((resolve, reject) =>
    setTimeout(() => {
      if (row.id === "broken") reject(new Error("no"));
      else resolve([{ id: `${row.id}-1`, name: "loaded.ts", size: 3 }]);
    }, 500),
  );

function Editable({ lang }: { lang: "en" | "ar" }) {
  const [data, setData] = useState(() => make(5, lang));
  const [columns] = useState(() => columnsOf(lang));
  return (
    <EditableTable
      aria-label="Editable people"
      data={data}
      columns={columns}
      getRowId={(row) => row.id}
      onDataChange={setData}
      createRow={() => ({
        id: crypto.randomUUID(),
        name: "",
        role: "design",
        salary: 0,
        start: "2026-01-01",
        active: true,
      })}
      validateRow={(row): Record<string, string> | null =>
        row.name.trim() ? null : { name: "A name is needed" }
      }
    />
  );
}

export function Fixtures({ lang, rows }: { lang: "en" | "ar"; rows: number }) {
  const dir = lang === "ar" ? "rtl" : "ltr";
  useEffect(() => {
    document.documentElement.dir = dir;
    document.documentElement.lang = lang;
  }, [dir, lang]);
  const [data] = useState(() => make(30, lang));
  const [columns] = useState(() => columnsOf(lang));
  return (
    <MessagesProvider lang={lang}>
      <main dir={dir} lang={lang} className="mx-auto flex max-w-4xl flex-col gap-10 p-4">
        <section data-testid="data-grid" className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold">DataGrid</h2>
          <Grid lang={lang} rows={rows} />
        </section>
        <section data-testid="data-table" className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold">DataTable</h2>
          <DataTable
            aria-label={lang === "ar" ? "جدول الموظفين" : "People table"}
            data={data}
            columns={columns}
            getRowId={(row) => row.id}
            selectionMode="multiple"
            searchable
            filterable
            columnsMenu
            densityMenu
            exportable
            layout="responsive"
            rowActions={() => <MenuItem value="open">{lang === "ar" ? "فتح" : "Open"}</MenuItem>}
          />
        </section>
        <section data-testid="tree-table" className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold">TreeTable</h2>
          <TreeTable
            aria-label="Files"
            data={tree}
            columns={treeColumns}
            getRowId={(row) => row.id}
            selectionMode="multiple"
            hasChildren={(row) => Boolean(row.more)}
            loadChildren={loadNodes}
          />
        </section>
        <section data-testid="async-table" className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold">AsyncTable</h2>
          <AsyncTable
            aria-label="Server people"
            columns={columns}
            getRowId={(row) => row.id}
            searchable
            load={async (query) => {
              await new Promise((resolve) => setTimeout(resolve, 600));
              if (query.search === "fail") throw new Error("no");
              const all = data.filter((row) =>
                row.name.toLowerCase().includes(query.search.toLowerCase()),
              );
              const start = query.pagination.pageIndex * query.pagination.pageSize;
              return {
                rows: all.slice(start, start + query.pagination.pageSize),
                rowCount: all.length,
              };
            }}
          />
        </section>
        <section data-testid="editable-table" className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold">EditableTable</h2>
          <Editable lang={lang} />
        </section>
        <section data-testid="spreadsheet" className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold">Spreadsheet</h2>
          <Spreadsheet
            aria-label="Budget"
            defaultValue={[
              ["Item", "Cost", "Qty"],
              ["Paper", "12", "3"],
              ["Ink", "40", "1"],
            ]}
            addRows
            maxHeight={320}
          />
        </section>
      </main>
    </MessagesProvider>
  );
}
