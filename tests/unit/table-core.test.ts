// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";

import {
  aggregateValues,
  applyCellChanges,
  arrangeColumns,
  checkState,
  editText,
  facetCounts,
  flattenTree,
  formatValue,
  groupNodes,
  isEditable,
  moveItem,
  paginate,
  parseValue,
  rangeOfIds,
  readCell,
  rowMatcher,
  setValue,
  sortRows,
  type TableColumn,
  toCsv,
  treeNodes,
} from "../../registry/okui/lib/table-core";

type Person = { id: string; name: string; age: number | null; team: string; joined: string };

const people: Person[] = [
  { id: "1", name: "أحمد", age: 41, team: "design", joined: "2026-03-02" },
  { id: "2", name: "Sara", age: 29, team: "web", joined: "2025-11-20" },
  { id: "3", name: "منى", age: null, team: "design", joined: "2026-01-15" },
  { id: "4", name: "omar", age: 29, team: "web", joined: "2024-06-01" },
];

const columns: TableColumn<Person>[] = [
  { id: "name", label: "Name" },
  { id: "age", type: "number" },
  {
    id: "team",
    type: "enum",
    options: [
      { value: "web", label: "الويب" },
      { value: "design", label: "التصميم" },
    ],
  },
  { id: "joined", type: "date" },
];

const ids = (rows: readonly Person[]) => rows.map((row) => row.id).join("");

describe("sorting", () => {
  test("keeps blank values last in both directions and ties in their order", () => {
    expect(ids(sortRows(people, [{ id: "age", desc: false }], columns))).toBe("2413");
    expect(ids(sortRows(people, [{ id: "age", desc: true }], columns))).toBe("1243");
  });

  test("sorts by a second column, and an enum by the order of its options", () => {
    const sorting = [
      { id: "team", desc: false },
      { id: "name", desc: false },
    ];
    expect(ids(sortRows(people, sorting, columns, "en"))).toBe("4213");
  });

  test("reads dates as dates and leaves the input alone", () => {
    expect(ids(sortRows(people, [{ id: "joined", desc: false }], columns))).toBe("4231");
    expect(ids(people)).toBe("1234");
  });
});

describe("search and filters", () => {
  const keep = (state: Parameters<typeof rowMatcher<Person>>[1]) => {
    const match = rowMatcher(columns, state);
    return ids(match ? people.filter(match) : people);
  };

  test("folds the forms of Arabic letters and case", () => {
    expect(keep({ search: "احمد" })).toBe("1");
    expect(keep({ search: "مني" })).toBe("3");
    expect(keep({ search: "OMAR" })).toBe("4");
  });

  test("searches the text a cell shows, and needs every word", () => {
    expect(keep({ search: "التصميم" })).toBe("13");
    expect(keep({ search: "التصميم 41" })).toBe("1");
  });

  test("filters by value, range and date, and joins them", () => {
    expect(keep({ filters: { team: { values: ["web"] } } })).toBe("24");
    expect(keep({ filters: { age: { min: 30 } } })).toBe("1");
    expect(keep({ filters: { joined: { min: "2026-01-01", max: "2026-12-31" } } })).toBe("13");
    expect(keep({ filters: { team: { values: ["web"] }, name: { text: "sa" } } })).toBe("2");
    expect(rowMatcher(columns, { filters: { team: { values: [] } } })).toBeNull();
  });

  test("counts the rows of each value", () => {
    expect([...facetCounts(people, columns[2]!)]).toEqual([
      ["design", 2],
      ["web", 2],
    ]);
  });
});

describe("values", () => {
  test("formats in the language of the page", () => {
    const format = { locale: "en", yes: "Yes", no: "No" };
    expect(formatValue(1234.5, columns[1]!, people[0]!, format)).toBe("1,234.5");
    expect(formatValue("2026-03-02", columns[3]!, people[0]!, format)).toBe("Mar 2, 2026");
    expect(formatValue("web", columns[2]!, people[0]!, format)).toBe("الويب");
    expect(formatValue(null, columns[1]!, people[0]!, format)).toBe("");
  });

  test("reads Arabic digits and separators, option labels and words for yes and no", () => {
    const row = people[0]!;
    expect(parseValue("١٬٢٣٤٫٥", columns[1]!, row)).toBe(1234.5);
    expect(parseValue("abc", columns[1]!, row)).toBeUndefined();
    expect(parseValue("", columns[1]!, row)).toBeNull();
    expect(parseValue("التصميم", columns[2]!, row)).toBe("design");
    expect(parseValue("نعم", { id: "on", type: "boolean" }, row)).toBe(true);
    expect(parseValue("31/12/2026", columns[3]!, row)).toBeUndefined();
  });

  test("writes an edit on a copy", () => {
    const next = setValue(people[0]!, columns[1]!, 42);
    expect(next.age).toBe(42);
    expect(people[0]!.age).toBe(41);
  });

  test("aggregates without float noise", () => {
    expect(aggregateValues([0.1, 0.2, null], "sum")).toBe(0.3);
    expect(aggregateValues([2, 4], "average")).toBe(3);
    expect(aggregateValues([], "sum")).toBeNull();
    expect(aggregateValues([1, null], "count")).toBe(1);
  });
});

describe("shapes", () => {
  test("pages and clamps the page", () => {
    const page = paginate(people, { pageIndex: 9, pageSize: 3 });
    expect([ids(page.rows), page.pageIndex, page.pageCount]).toEqual(["4", 1, 2]);
  });

  test("groups with the rows under each open group", () => {
    const nodes = groupNodes(
      people,
      columns,
      ["team"],
      (row) => row.id,
      (id) => id === "team:web",
    );
    expect(nodes.map((node) => node.id)).toEqual(["team:design", "team:web", "2", "4"]);
  });

  type Node = { id: string; children?: Node[] };
  const tree: Node[] = [
    { id: "a", children: [{ id: "a1" }, { id: "a2", children: [{ id: "a21" }] }] },
    { id: "b" },
  ];
  const base = { getRowId: (row: Node) => row.id, getChildren: (row: Node) => row.children };

  test("shows the open branches of a tree with their place in it", () => {
    const nodes = treeNodes(tree, { ...base, isExpanded: (id) => id === "a" });
    expect(nodes.map((node) => [node.id, node.depth, node.posInSet, node.setSize])).toEqual([
      ["a", 0, 1, 2],
      ["a1", 1, 1, 2],
      ["a2", 1, 2, 2],
      ["b", 0, 2, 2],
    ]);
    expect(flattenTree(tree, base.getChildren).map((row) => row.id)).toEqual([
      "a",
      "a1",
      "a2",
      "a21",
      "b",
    ]);
  });

  test("keeps the ancestors of a match and opens them", () => {
    const nodes = treeNodes(tree, {
      ...base,
      isExpanded: () => false,
      match: (row) => row.id === "a21",
    });
    expect(nodes.map((node) => node.id)).toEqual(["a", "a2", "a21"]);
  });

  test("selects ranges and says how much of a set is selected", () => {
    expect(rangeOfIds(["1", "2", "3", "4"], "4", "2")).toEqual(["2", "3", "4"]);
    expect(rangeOfIds(["1", "2"], null, "2")).toEqual(["2"]);
    expect(checkState(["1", "2"], new Set(["1"]))).toBe("mixed");
    expect(checkState(["1"], new Set(["1"]))).toBe(true);
    expect(checkState([], new Set())).toBe(false);
  });

  test("arranges columns by order, visibility and pinned side", () => {
    const shown = arrangeColumns(columns, {
      order: ["joined", "name"],
      hidden: ["age"],
      pinning: { start: ["team"], end: ["joined"] },
    });
    expect(shown.map((each) => `${each.column.id}:${each.pin}`)).toEqual([
      "team:start",
      "name:null",
      "joined:end",
    ]);
    expect(moveItem([1, 2, 3], 0, 2)).toEqual([2, 3, 1]);
  });
});

describe("CSV", () => {
  test("neutralizes formulas, quotes commas and marks itself as UTF-8", () => {
    const csv = toCsv<{ id: string; note: string; total: number }>(
      [
        { id: "note", label: "Note, long" },
        { id: "total", type: "number" },
      ],
      [{ id: "1", note: '=HYPERLINK("x")', total: -12.5 }],
    );
    expect(csv.startsWith("﻿")).toBe(true);
    expect(csv.slice(1).split("\r\n")).toEqual([
      '"Note, long",total',
      '"\'=HYPERLINK(""x"")",-12.5',
    ]);
  });
});

describe("editing", () => {
  type Row = { id: string; name: string; qty: number; due: string };
  const columns: TableColumn<Row>[] = [
    { id: "name", editable: true },
    {
      id: "qty",
      type: "number",
      editable: (row) => row.id !== "2",
      validate: (value) => ((value as number) < 0 ? "No negatives" : null),
    },
    { id: "due", type: "date", editable: true },
  ];
  const data: Row[] = [
    { id: "1", name: "a", qty: 1, due: "2026-01-02" },
    { id: "2", name: "b", qty: 2, due: "2026-03-04" },
  ];

  test("says which cells take an edit", () => {
    expect(isEditable(columns[0]!, data[1]!)).toBe(true);
    expect(isEditable(columns[1]!, data[1]!)).toBe(false);
  });

  test("an editor opens with text that reads back to the same value", () => {
    for (const column of columns) {
      const value = data[0]![column.id as keyof Row];
      expect(readCell(editText(value, column), column, data[0]!)).toEqual({ value });
    }
  });

  test("refuses text the column cannot read, or that fails its check", () => {
    expect(readCell("abc", columns[1]!, data[0]!)).toEqual({ error: null });
    expect(readCell("-1", columns[1]!, data[0]!)).toEqual({ error: "No negatives" });
    expect(readCell("١٢", columns[1]!, data[0]!)).toEqual({ value: 12 });
  });

  test("writes changes into new row objects and leaves the others", () => {
    const next = applyCellChanges(
      data,
      columns,
      [{ rowId: "1", columnId: "qty", row: data[0]!, value: 9, previous: 1 }],
      (row) => row.id,
    );
    expect(next[0]).toEqual({ ...data[0]!, qty: 9 });
    expect(next[1]).toBe(data[1]!);
    expect(data[0]!.qty).toBe(1);
  });
});
