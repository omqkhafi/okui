"use client";

import { useState } from "react";

import { DataGrid } from "@/components/okui/data-grid";
import { applyCellChanges, type TableColumn } from "@/lib/okui/table-core";

type Person = {
  id: string;
  name: string;
  role: string;
  salary: number;
  start: string;
  active: boolean;
};

const PEOPLE: Person[] = [
  { id: "1", name: "Amal Haddad", role: "design", salary: 5200, start: "2021-03-14", active: true },
  { id: "2", name: "Omar Nassar", role: "build", salary: 6100, start: "2019-11-02", active: true },
  { id: "3", name: "Lina Saleh", role: "lead", salary: 7400, start: "2018-06-20", active: false },
  { id: "4", name: "Yusuf Karim", role: "design", salary: 4800, start: "2022-01-09", active: true },
  { id: "5", name: "Noor Aziz", role: "build", salary: 5900, start: "2020-08-30", active: true },
  { id: "6", name: "Sami Farah", role: "build", salary: 6500, start: "2017-04-11", active: false },
  { id: "7", name: "Hala Mansour", role: "lead", salary: 8100, start: "2016-09-05", active: true },
  { id: "8", name: "Karim Idris", role: "design", salary: 5100, start: "2023-05-17", active: true },
  { id: "9", name: "Dana Rashid", role: "build", salary: 5600, start: "2021-12-01", active: true },
  {
    id: "10",
    name: "Faris Hamdan",
    role: "design",
    salary: 4950,
    start: "2024-02-26",
    active: false,
  },
  { id: "11", name: "Maya Khoury", role: "build", salary: 6300, start: "2019-07-23", active: true },
  { id: "12", name: "Tariq Ali", role: "lead", salary: 7800, start: "2015-10-12", active: true },
];

const ROLES = [
  { value: "design", label: "Design" },
  { value: "build", label: "Engineering" },
  { value: "lead", label: "Lead" },
];

const COLUMNS: TableColumn<Person>[] = [
  { id: "name", label: "Name", rowHeader: true, editable: true, width: 180 },
  { id: "role", label: "Team", type: "enum", options: ROLES, editable: true },
  {
    id: "salary",
    label: "Salary",
    type: "number",
    editable: true,
    aggregate: "sum",
    validate: (value) => (Number(value) < 0 ? "Salary cannot be negative" : null),
  },
  { id: "start", label: "Start date", type: "date", editable: true },
  { id: "active", label: "Active", type: "boolean", editable: true, width: 96 },
];

export default function DataGridBasicExample() {
  const [people, setPeople] = useState(PEOPLE);
  return (
    <DataGrid
      aria-label="People"
      data={people}
      columns={COLUMNS}
      getRowId={(row) => row.id}
      selectionMode="multiple"
      rowNumbers
      fillHandle
      statusBar
      searchable
      maxHeight={360}
      onCellsChange={(changes) =>
        setPeople((rows) => applyCellChanges(rows, COLUMNS, changes, (row) => row.id))
      }
    />
  );
}
