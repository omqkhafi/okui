"use client";

import { DataGrid } from "@/components/okui/data-grid";
import type { TableColumn } from "@/lib/okui/table-core";

type Reading = { id: string; station: string; taken: string; value: number; checked: boolean };

const STATIONS = ["الشمال", "الجنوب", "الشرق", "الغرب"];

// Ten thousand rows: only those in view are drawn.
const READINGS: Reading[] = Array.from({ length: 10_000 }, (_, at) => ({
  id: String(at + 1),
  station: STATIONS[at % STATIONS.length]!,
  taken: new Date(Date.UTC(2025, 0, 1 + (at % 365))).toISOString().slice(0, 10),
  value: ((at * 7919) % 1000) / 10,
  checked: at % 3 === 0,
}));

const COLUMNS: TableColumn<Reading>[] = [
  { id: "station", label: "المحطة", rowHeader: true },
  { id: "taken", label: "التاريخ", type: "date" },
  { id: "value", label: "القراءة", type: "number", aggregate: "average" },
  { id: "checked", label: "دُققت", type: "boolean" },
];

export default function DataGridLargeExample() {
  return (
    <DataGrid
      aria-label="القراءات"
      data={READINGS}
      columns={COLUMNS}
      getRowId={(row) => row.id}
      rowNumbers
      striped
      searchable
      maxHeight={360}
    />
  );
}
