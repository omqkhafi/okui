// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { DataGrid } from "../../registry/okui/components/data-grid";
import { DataTable } from "../../registry/okui/components/data-table";
import { EditableTable } from "../../registry/okui/components/editable-table";
import { columnName, Spreadsheet } from "../../registry/okui/components/spreadsheet";
import { Table, TableBody, TableHead, TableRow } from "../../registry/okui/components/table";
import { TreeTable } from "../../registry/okui/components/tree-table";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import type { TableColumn } from "../../registry/okui/lib/table-core";

type Person = { id: string; name: string; age: number; children?: Person[] };

const PEOPLE: Person[] = [
  { id: "a", name: "Amal", age: 31, children: [{ id: "c", name: "Child", age: 4 }] },
  { id: "b", name: "Omar", age: 42 },
];

const COLUMNS: TableColumn<Person>[] = [
  { id: "name", label: "Name", rowHeader: true, editable: true },
  { id: "age", label: "Age", type: "number", editable: true },
];

const render = (node: React.ReactNode) => renderToStaticMarkup(node);
const arabic = (node: React.ReactNode) =>
  renderToStaticMarkup(<MessagesProvider lang="ar">{node}</MessagesProvider>);
const count = (out: string, pattern: RegExp) => out.match(pattern)?.length ?? 0;

describe("Table", () => {
  test("is a native table with column and row headers", () => {
    const out = render(
      <Table aria-label="Invoices">
        <TableBody>
          <TableRow>
            <TableHead scope="row">INV</TableHead>
          </TableRow>
        </TableBody>
      </Table>,
    );
    expect(out).toContain("<table");
    expect(out).toContain('scope="row"');
    expect(out).toContain('aria-label="Invoices"');
  });
});

describe("DataTable", () => {
  test("names its sort buttons and row checkboxes, and writes a row per item", () => {
    const out = render(
      <DataTable
        aria-label="People"
        data={PEOPLE}
        columns={COLUMNS}
        selectionMode="multiple"
        defaultSorting={[{ id: "age", desc: true }]}
      />,
    );
    expect(out).toContain('aria-sort="descending"');
    expect(out).toContain("Select Amal");
    expect(out.indexOf("Omar")).toBeLessThan(out.indexOf("Amal"));
  });

  test("speaks the language of the page, and says when nothing is there", () => {
    const out = arabic(<DataTable aria-label="الأشخاص" data={[]} columns={COLUMNS} searchable />);
    expect(out).toMatch(/[؀-ۿ]/);
    expect(out).not.toContain("No results");
  });
});

describe("DataGrid", () => {
  test("is a grid that knows its size and has one tab stop", () => {
    const out = render(<DataGrid aria-label="People" data={PEOPLE} columns={COLUMNS} />);
    expect(out).toContain('role="grid"');
    expect(out).toContain('aria-rowcount="3"');
    expect(out).toContain('aria-colcount="2"');
    expect(count(out, /tabindex="0"/g)).toBe(1);
  });

  test("draws part of a long list and still says how long it is", () => {
    const many = Array.from({ length: 500 }, (_, at) => ({ id: `${at}`, name: "x", age: at }));
    const out = render(<DataGrid aria-label="Many" data={many} columns={COLUMNS} />);
    expect(out).toContain('aria-rowcount="501"');
    expect(count(out, /<tr/g)).toBeLessThan(80);
  });

  test("draws part of a wide grid and still says how wide it is", () => {
    const wide: TableColumn<Person>[] = Array.from({ length: 80 }, (_, at) => ({
      id: `c${at}`,
      label: `Column ${at}`,
      accessor: "name",
    }));
    const out = render(<DataGrid aria-label="Wide" data={PEOPLE} columns={wide} />);
    expect(out).toContain('aria-colcount="80"');
    expect(count(out, /<th[ >]/g)).toBeLessThan(40);
  });
});

describe("TreeTable", () => {
  test("is a treegrid with levels and closed branches", () => {
    const out = render(
      <TreeTable aria-label="Family" data={PEOPLE} columns={COLUMNS} getRowId={(row) => row.id} />,
    );
    expect(out).toContain('role="treegrid"');
    expect(out).toContain('aria-level="1"');
    expect(out).toContain('aria-expanded="false"');
    expect(out).not.toContain("Child");
  });
});

describe("EditableTable", () => {
  test("names the buttons of each row and marks deleting for a person to confirm", () => {
    const out = render(
      <EditableTable
        aria-label="People"
        data={PEOPLE}
        columns={COLUMNS}
        getRowId={(row) => row.id}
        onDataChange={() => undefined}
      />,
    );
    expect(out).toContain('aria-label="Edit Amal"');
    expect(out).toContain('aria-label="Delete Omar"');
    expect(out).toContain("data-agent-confirm");
  });
});

describe("Spreadsheet", () => {
  test("names its columns as spreadsheets do", () => {
    expect([0, 25, 26, 27, 701, 702].map(columnName)).toEqual(["A", "Z", "AA", "AB", "ZZ", "AAA"]);
  });

  test("is as large as its value or the least asked for", () => {
    const out = render(<Spreadsheet aria-label="Sheet" rows={3} columns={2} />);
    expect(out).toContain('aria-rowcount="4"');
    const grown = render(
      <Spreadsheet aria-label="Sheet" rows={1} columns={1} defaultValue={[["a", "b"], ["c"]]} />,
    );
    expect(grown).toContain('aria-rowcount="3"');
  });
});
