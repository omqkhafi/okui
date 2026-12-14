"use client";

import { AsyncTable } from "@/components/okui/async-table";
import type { TableResult } from "@/hooks/okui/use-table-query";
import type { TableColumn, TableQuery } from "@/lib/okui/table-core";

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

// Stands for a server that searches, sorts and pages.
function fetchPeople(query: TableQuery, signal: AbortSignal) {
  return new Promise<TableResult<Person>>((resolve, reject) => {
    const timer = setTimeout(() => {
      const term = query.search.trim().toLocaleLowerCase();
      const found = PEOPLE.filter((row) => row.name.toLocaleLowerCase().includes(term));
      const sort = query.sorting[0];
      if (sort) {
        const key = sort.id as keyof Person;
        found.sort((a, b) =>
          String(a[key]).localeCompare(String(b[key]), undefined, { numeric: true }),
        );
        if (sort.desc) found.reverse();
      }
      const start = query.pagination.pageIndex * query.pagination.pageSize;
      resolve({
        rows: found.slice(start, start + query.pagination.pageSize),
        rowCount: found.length,
      });
    }, 600);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
}

export default function AsyncTableMoreExample() {
  return (
    <AsyncTable
      aria-label="All people"
      columns={COLUMNS}
      getRowId={(row) => row.id}
      load={fetchPeople}
      mode="more"
      defaultPageSize={4}
      maxHeight={320}
    />
  );
}
