"use client";

import { useState } from "react";

import { DataTable } from "@/components/okui/data-table";
import { Segmented, SegmentedItem } from "@/components/okui/segmented";
import type { TableColumn } from "@/lib/okui/table-core";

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
  { id: "name", label: "Name", rowHeader: true },
  { id: "role", label: "Team", type: "enum", options: ROLES },
  { id: "salary", label: "Salary", type: "number" },
  { id: "start", label: "Start date", type: "date" },
];

export default function DataTableStatesExample() {
  const [state, setState] = useState("loading");
  return (
    <div className="flex w-full flex-col gap-3">
      <Segmented
        aria-label="State"
        size="sm"
        value={state}
        onValueChange={(next) => setState(String(next))}
      >
        <SegmentedItem value="loading">Loading</SegmentedItem>
        <SegmentedItem value="refreshing">Refreshing</SegmentedItem>
        <SegmentedItem value="empty">Empty</SegmentedItem>
        <SegmentedItem value="error">Error</SegmentedItem>
      </Segmented>
      <DataTable
        aria-label="People in each state"
        data={state === "refreshing" ? PEOPLE.slice(0, 4) : []}
        columns={COLUMNS}
        loading={state === "loading"}
        loadingRows={4}
        refreshing={state === "refreshing"}
        error={state === "error" ? true : undefined}
        onRetry={() => setState("loading")}
      />
    </div>
  );
}
