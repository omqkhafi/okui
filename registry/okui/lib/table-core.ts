// SPDX-License-Identifier: Apache-2.0

// What every table of the family computes, with no React and no DOM: a row's value, sorting,
// filtering, search, grouping, trees, pagination, selection ranges and the text a cell is copied
// or exported as.

import type * as React from "react";

import { toWesternDigits } from "@/lib/okui/digits";
import { foldText } from "@/lib/okui/search";

export type TableValueType = "text" | "number" | "date" | "boolean" | "enum";
export type TableAlign = "start" | "center" | "end";
export type TablePin = "start" | "end";
export type TableOption = { value: string; label: string };
export type TableAggregate =
  | "sum"
  | "average"
  | "min"
  | "max"
  | "count"
  | ((values: unknown[]) => unknown);

/** What a cell renderer is given. */
export type TableCellContext<T> = {
  row: T;
  rowId: string;
  value: unknown;
  /** The value as text, formatted for the page language. */
  text: string;
};

export type TableColumn<T> = {
  /** A stable name: sorting, filters and saved layouts are keyed by it. */
  id: string;
  /** The name as plain text, for menus, screen readers, export and cards. */
  label?: string;
  /** What the header shows. The label when left out. */
  header?: React.ReactNode;
  /** The field the column reads, or a function of the row. The `id` when left out. */
  accessor?: keyof T | ((row: T) => unknown);
  /** Drives sorting, filtering, alignment, the editor and formatting. `text` by default. */
  type?: TableValueType;
  /** The choices of an `enum` column. */
  options?: readonly TableOption[];
  /** Your own cell content. */
  cell?: (context: TableCellContext<T>) => React.ReactNode;
  /** The foot of the column, or a function of the rows that match. */
  footer?: React.ReactNode | ((rows: readonly T[]) => React.ReactNode);
  /** `end` for numbers, `start` for the rest. */
  align?: TableAlign;
  /** `Intl` options of a number or date column, or your own formatter. */
  format?:
    | Intl.NumberFormatOptions
    | Intl.DateTimeFormatOptions
    | ((value: unknown, row: T) => string);
  /** Width in pixels, where the table has fixed columns. */
  width?: number;
  minWidth?: number;
  maxWidth?: number;
  sortable?: boolean;
  /** Your own order of two values, before the direction is applied. */
  compare?: (a: unknown, b: unknown) => number;
  filterable?: boolean;
  searchable?: boolean;
  /** Whether the column can be hidden. */
  hideable?: boolean;
  /** A column of controls, such as a row's buttons: it has no menu and stays out of exports. */
  control?: boolean;
  /** The side the column starts pinned to. */
  pinned?: TablePin;
  /** Shown on a group row and in the footer. */
  aggregate?: TableAggregate;
  /** Marks the column that names its row, for actions and selection labels. */
  rowHeader?: boolean;
  editable?: boolean | ((row: T) => boolean);
  /** Reads typed or pasted text. `undefined` refuses it. */
  parse?: (text: string, row: T) => unknown;
  /** A message refuses the value. */
  validate?: (value: unknown, row: T) => string | null | undefined;
  /** Writes an edited value, for a column whose accessor is a function. */
  setValue?: (row: T, value: unknown) => T;
};

export type TableSort = { id: string; desc: boolean };

/** One column's filter. A column uses the part its type needs. */
export type TableFilter = {
  text?: string;
  values?: string[];
  min?: number | string;
  max?: number | string;
};
export type TableFilters = Record<string, TableFilter>;

export type TablePagination = { pageIndex: number; pageSize: number };
export type TablePinning = { start: string[]; end: string[] };

/** What a server is asked for. */
export type TableQuery = {
  sorting: TableSort[];
  filters: TableFilters;
  search: string;
  pagination: TablePagination;
};

export type TableRowNode<T> = {
  kind: "row";
  id: string;
  row: T;
  depth: number;
  /** Set for the rows of a tree. */
  parentId?: string;
  expandable?: boolean;
  expanded?: boolean;
  posInSet?: number;
  setSize?: number;
};

export type TableGroupNode<T> = {
  kind: "group";
  id: string;
  columnId: string;
  value: unknown;
  depth: number;
  rows: T[];
  expanded: boolean;
  posInSet?: number;
  setSize?: number;
};

export type TableNode<T> = TableRowNode<T> | TableGroupNode<T>;

export type TableFormat = {
  /** A BCP 47 tag, with its numbering system. */
  locale: string;
  yes: string;
  no: string;
};

const DEFAULT_FORMAT: TableFormat = { locale: "en", yes: "Yes", no: "No" };

export const columnLabel = <T>(column: TableColumn<T>): string =>
  column.label ?? (typeof column.header === "string" ? column.header : column.id);

export function getValue<T>(row: T, column: TableColumn<T>): unknown {
  const { accessor } = column;
  if (typeof accessor === "function") return accessor(row);
  return (row as Record<string, unknown>)[(accessor ?? column.id) as string];
}

/** A copy of the row with the column's value replaced. */
export function setValue<T>(row: T, column: TableColumn<T>, value: unknown): T {
  if (column.setValue) return column.setValue(row, value);
  const key = typeof column.accessor === "function" ? column.id : (column.accessor ?? column.id);
  return { ...row, [key as string]: value };
}

export const columnAlign = <T>(column: TableColumn<T>): TableAlign =>
  column.align ?? (column.type === "number" ? "end" : "start");

export const isBlank = (value: unknown): boolean =>
  value === null || value === undefined || value === "" || Number.isNaN(value);

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

/** A time stamp of a date value. A date with no time is read at UTC, so it never shifts a day. */
export function toTime(value: unknown): number {
  if (value instanceof Date) return value.getTime();
  if (typeof value === "number") return value;
  if (typeof value !== "string") return Number.NaN;
  const day = DATE_ONLY.exec(value);
  return day ? Date.UTC(Number(day[1]), Number(day[2]) - 1, Number(day[3])) : Date.parse(value);
}

const numberFormats = new Map<string, Intl.NumberFormat>();
const dateFormats = new Map<string, Intl.DateTimeFormat>();

function cached<F>(cache: Map<string, F>, key: string, make: () => F): F {
  let found = cache.get(key);
  if (!found) {
    if (cache.size > 200) cache.clear();
    found = make();
    cache.set(key, found);
  }
  return found;
}

/** The text of a value, as a cell shows it and a search reads it. */
export function formatValue<T>(
  value: unknown,
  column: TableColumn<T>,
  row: T,
  format: TableFormat = DEFAULT_FORMAT,
): string {
  if (typeof column.format === "function") return column.format(value, row);
  if (isBlank(value)) return "";
  if (Array.isArray(value)) {
    return value.map((item) => formatValue(item, column, row, format)).join(", ");
  }
  if (column.options) {
    const option = column.options.find((each) => each.value === String(value));
    if (option) return option.label;
  }
  if (typeof value === "boolean") return value ? format.yes : format.no;
  const key = `${format.locale} ${column.format ? JSON.stringify(column.format) : ""}`;
  if (column.type === "date" || value instanceof Date) {
    const time = toTime(value);
    if (Number.isNaN(time)) return String(value);
    const dateOnly = typeof value === "string" && DATE_ONLY.test(value);
    return cached(
      dateFormats,
      `${key} ${dateOnly}`,
      () =>
        new Intl.DateTimeFormat(format.locale, {
          dateStyle: "medium",
          ...(dateOnly ? { timeZone: "UTC" } : null),
          ...(column.format as Intl.DateTimeFormatOptions | undefined),
        }),
    ).format(time);
  }
  if (typeof value === "number") {
    return cached(
      numberFormats,
      key,
      () => new Intl.NumberFormat(format.locale, column.format as Intl.NumberFormatOptions),
    ).format(value);
  }
  return String(value);
}

const TRUE = new Set(["true", "1", "yes", "y", "x", "✓", "نعم", "صح"]);
const FALSE = new Set(["false", "0", "no", "n", "", "لا", "خطا", "خطأ"]);

/**
 * Typed or pasted text as the column's value. Arabic and Persian digits and separators are read
 * as their Western ones. `undefined` means the text is not a value of the column.
 */
export function parseValue<T>(text: string, column: TableColumn<T>, row: T): unknown {
  if (column.parse) return column.parse(text, row);
  const trimmed = text.trim();
  if (column.options) {
    if (!trimmed) return null;
    const folded = foldText(trimmed);
    const option = column.options.find(
      (each) => each.value === trimmed || foldText(each.label) === folded,
    );
    return option?.value;
  }
  switch (column.type) {
    case "number": {
      if (!trimmed) return null;
      const clean = toWesternDigits(trimmed)
        .replace(/٫/g, ".")
        .replace(/[٬,\s‎‏؜]/g, "")
        .replace(/−/g, "-");
      const number = Number(clean);
      return Number.isFinite(number) ? number : undefined;
    }
    case "boolean": {
      const word = trimmed.toLowerCase();
      return TRUE.has(word) ? true : FALSE.has(word) ? false : undefined;
    }
    case "date": {
      if (!trimmed) return null;
      const iso = toWesternDigits(trimmed);
      return DATE_ONLY.test(iso) && !Number.isNaN(toTime(iso)) ? iso : undefined;
    }
    default:
      return text;
  }
}

const collators = new Map<string, Intl.Collator>();
const collatorOf = (locale: string) =>
  cached(
    collators,
    locale,
    () => new Intl.Collator(locale, { numeric: true, sensitivity: "base" }),
  );

/** Two values in ascending order. Blank values are handled by the caller. */
export function compareValues(
  a: unknown,
  b: unknown,
  type: TableValueType = "text",
  locale = "en",
): number {
  if (type === "date") return toTime(a) - toTime(b);
  if (typeof a === "number" && typeof b === "number") return a - b;
  if (typeof a === "boolean" || typeof b === "boolean") return Number(a) - Number(b);
  return collatorOf(locale).compare(String(a), String(b));
}

function sortKey<T>(row: T, column: TableColumn<T>): unknown {
  const value = getValue(row, column);
  // An enum sorts by the order of its options, which is the order its author meant.
  if (column.options && !column.compare) {
    const index = column.options.findIndex((each) => each.value === String(value));
    return index === -1 ? value : index;
  }
  return value;
}

/** A sorted copy. Blank values stay at the end in both directions, and ties keep their order. */
export function sortRows<T>(
  rows: readonly T[],
  sorting: readonly TableSort[],
  columns: readonly TableColumn<T>[],
  locale = "en",
): T[] {
  const rules = sorting
    .map((sort) => ({ column: columns.find((each) => each.id === sort.id), desc: sort.desc }))
    .filter((rule): rule is { column: TableColumn<T>; desc: boolean } => Boolean(rule.column));
  if (rules.length === 0) return rows.slice();
  const keys = rows.map((row) => rules.map(({ column }) => sortKey(row, column)));
  return rows
    .map((_, index) => index)
    .sort((left, right) => {
      for (let at = 0; at < rules.length; at++) {
        const { column, desc } = rules[at]!;
        const a = keys[left]![at];
        const b = keys[right]![at];
        const blankA = isBlank(a);
        const blankB = isBlank(b);
        if (blankA || blankB) {
          if (blankA && blankB) continue;
          return blankA ? 1 : -1;
        }
        const order = column.compare
          ? column.compare(a, b)
          : compareValues(a, b, column.type, locale);
        if (order !== 0) return desc ? -order : order;
      }
      return left - right;
    })
    .map((index) => rows[index]!);
}

export function isEmptyFilter(filter: TableFilter | undefined): boolean {
  return (
    !filter ||
    (!filter.text?.trim() && !filter.values?.length && isBlank(filter.min) && isBlank(filter.max))
  );
}

export function matchesFilter<T>(
  row: T,
  column: TableColumn<T>,
  filter: TableFilter,
  format: TableFormat = DEFAULT_FORMAT,
): boolean {
  const value = getValue(row, column);
  if (filter.values?.length) {
    const own = Array.isArray(value) ? value.map(String) : [String(value)];
    if (!filter.values.some((each) => own.includes(each))) return false;
  }
  const needle = filter.text?.trim();
  if (needle) {
    const hay = foldText(formatValue(value, column, row, format));
    if (!hay.includes(foldText(needle))) return false;
  }
  const hasMin = !isBlank(filter.min);
  const hasMax = !isBlank(filter.max);
  if (hasMin || hasMax) {
    if (isBlank(value)) return false;
    const read = column.type === "date" ? toTime : Number;
    const own = read(value);
    if (hasMin && own < read(filter.min)) return false;
    if (hasMax && own > read(filter.max)) return false;
  }
  return true;
}

/**
 * A test of one row against the search and the filters, or `null` when nothing filters. Every
 * word of the search has to be found, each in any searchable column.
 */
export function rowMatcher<T>(
  columns: readonly TableColumn<T>[],
  { search = "", filters = {} }: { search?: string; filters?: TableFilters },
  format: TableFormat = DEFAULT_FORMAT,
): ((row: T) => boolean) | null {
  const words = foldText(search.trim()).split(/\s+/).filter(Boolean);
  const active = Object.entries(filters).flatMap(([id, filter]) => {
    const column = columns.find((each) => each.id === id);
    return column && !isEmptyFilter(filter) ? [{ column, filter }] : [];
  });
  if (words.length === 0 && active.length === 0) return null;
  const searched = columns.filter((column) => column.searchable !== false);
  return (row) => {
    for (const { column, filter } of active) {
      if (!matchesFilter(row, column, filter, format)) return false;
    }
    if (words.length === 0) return true;
    const hay = searched
      .map((column) => foldText(formatValue(getValue(row, column), column, row, format)))
      .join("\n");
    return words.every((word) => hay.includes(word));
  };
}

/** How many rows carry each value of a column, for a faceted filter. */
export function facetCounts<T>(rows: readonly T[], column: TableColumn<T>): Map<string, number> {
  const counts = new Map<string, number>();
  for (const row of rows) {
    const value = getValue(row, column);
    for (const each of Array.isArray(value) ? value : [value]) {
      if (isBlank(each)) continue;
      const key = String(each);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  return counts;
}

export function aggregateValues(values: unknown[], kind: TableAggregate): unknown {
  if (typeof kind === "function") return kind(values);
  if (kind === "count") return values.filter((value) => !isBlank(value)).length;
  const numbers = values.filter((value) => !isBlank(value)).map(Number);
  if (numbers.length === 0) return null;
  if (kind === "min") return numbers.reduce((a, b) => Math.min(a, b));
  if (kind === "max") return numbers.reduce((a, b) => Math.max(a, b));
  // Summed through integers of the longest fraction, so 0.1 + 0.2 reads as 0.3.
  const scale = 10 ** Math.min(8, Math.max(0, ...numbers.map(decimals)));
  const sum = numbers.reduce((total, value) => total + Math.round(value * scale), 0) / scale;
  return kind === "sum" ? sum : sum / numbers.length;
}

function decimals(value: number): number {
  const text = String(value);
  const point = text.indexOf(".");
  return point === -1 || text.includes("e") ? 0 : text.length - point - 1;
}

export function paginate<T>(
  rows: readonly T[],
  { pageIndex, pageSize }: TablePagination,
  rowCount = rows.length,
): { rows: T[]; pageIndex: number; pageCount: number } {
  const size = Math.max(1, pageSize);
  const pageCount = Math.max(1, Math.ceil(rowCount / size));
  const index = Math.min(Math.max(0, pageIndex), pageCount - 1);
  return { rows: rows.slice(index * size, (index + 1) * size), pageIndex: index, pageCount };
}

/** Rows under a header for each value of the columns in `groupBy`, in the rows' own order. */
export function groupNodes<T>(
  rows: readonly T[],
  columns: readonly TableColumn<T>[],
  groupBy: readonly string[],
  getRowId: (row: T) => string,
  isExpanded: (id: string) => boolean,
): TableNode<T>[] {
  const levels = groupBy.flatMap((id) => columns.find((column) => column.id === id) ?? []);
  const out: TableNode<T>[] = [];
  const walk = (slice: readonly T[], depth: number, prefix: string) => {
    const column = levels[depth];
    if (!column) {
      slice.forEach((row, index) =>
        out.push({
          kind: "row",
          id: getRowId(row),
          row,
          depth,
          posInSet: index + 1,
          setSize: slice.length,
        }),
      );
      return;
    }
    const groups = new Map<string, { value: unknown; rows: T[] }>();
    for (const row of slice) {
      const value = getValue(row, column);
      const key = String(value);
      const group = groups.get(key);
      if (group) group.rows.push(row);
      else groups.set(key, { value, rows: [row] });
    }
    let position = 0;
    for (const [key, group] of groups) {
      const id = `${prefix}${column.id}:${key}`;
      const expanded = isExpanded(id);
      out.push({
        kind: "group",
        id,
        columnId: column.id,
        value: group.value,
        depth,
        rows: group.rows,
        expanded,
        posInSet: ++position,
        setSize: groups.size,
      });
      if (expanded) walk(group.rows, depth + 1, `${id}/`);
    }
  };
  walk(rows, 0, "");
  return out;
}

export type TreeOptions<T> = {
  getRowId: (row: T) => string;
  getChildren: (row: T) => readonly T[] | undefined;
  isExpanded: (id: string) => boolean;
  /** Whether a row with no loaded children can still be opened. */
  hasChildren?: (row: T) => boolean;
  /** Keeps a row, and every ancestor of a row it keeps. Ancestors open so a match can be seen. */
  match?: ((row: T) => boolean) | null;
  sort?: (rows: readonly T[]) => readonly T[];
};

/** The visible rows of a tree, top to bottom, with what a `treegrid` needs of each. */
export function treeNodes<T>(roots: readonly T[], options: TreeOptions<T>): TableRowNode<T>[] {
  const { getRowId, getChildren, isExpanded, hasChildren, match, sort } = options;
  const out: TableRowNode<T>[] = [];
  const kept = match ? new Map<T, boolean>() : null;
  // Whether a row or anything under it matches, worked out once.
  const keep = (row: T): boolean => {
    let answer = kept!.get(row);
    if (answer === undefined) {
      let below = false;
      for (const child of getChildren(row) ?? []) below = keep(child) || below;
      answer = below || match!(row);
      kept!.set(row, answer);
    }
    return answer;
  };
  const walk = (rows: readonly T[], depth: number, parentId: string | undefined) => {
    let shown: readonly T[] = match ? rows.filter(keep) : rows;
    if (sort) shown = sort(shown);
    shown.forEach((row, index) => {
      const id = getRowId(row);
      const children = getChildren(row);
      const matchBelow = match ? (children ?? []).some(keep) : false;
      const expandable = match
        ? matchBelow || (!children && Boolean(hasChildren?.(row)))
        : children
          ? children.length > 0
          : Boolean(hasChildren?.(row));
      const expanded = expandable && (matchBelow || isExpanded(id));
      out.push({
        kind: "row",
        id,
        row,
        depth,
        parentId,
        expandable,
        expanded,
        posInSet: index + 1,
        setSize: shown.length,
      });
      if (expanded && children) walk(children, depth + 1, id);
    });
  };
  walk(roots, 0, undefined);
  return out;
}

/** Every row of a tree, depth first. */
export function flattenTree<T>(
  roots: readonly T[],
  getChildren: (row: T) => readonly T[] | undefined,
): T[] {
  const out: T[] = [];
  const walk = (rows: readonly T[]) => {
    for (const row of rows) {
      out.push(row);
      const children = getChildren(row);
      if (children) walk(children);
    }
  };
  walk(roots);
  return out;
}

/** The ids from the anchor to the target in the order shown, both included. */
export function rangeOfIds(
  ids: readonly string[],
  anchor: string | null,
  target: string,
): string[] {
  const to = ids.indexOf(target);
  const from = anchor === null ? -1 : ids.indexOf(anchor);
  if (to === -1) return [];
  if (from === -1) return [target];
  return ids.slice(Math.min(from, to), Math.max(from, to) + 1);
}

export type CheckState = boolean | "mixed";

/** Whether all, some or none of the ids are selected. */
export function checkState(ids: readonly string[], selected: ReadonlySet<string>): CheckState {
  let found = 0;
  for (const id of ids) if (selected.has(id)) found++;
  return found === 0 ? false : found === ids.length ? true : "mixed";
}

export function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
  const next = items.slice();
  const [item] = next.splice(from, 1);
  if (item === undefined) return next;
  next.splice(Math.max(0, Math.min(to, next.length)), 0, item);
  return next;
}

/**
 * The columns in the order they show: hidden ones left out, then the start-pinned ones, the free
 * ones and the end-pinned ones, each group keeping the given order.
 */
export function arrangeColumns<T>(
  columns: readonly TableColumn<T>[],
  {
    order = [],
    hidden = [],
    pinning = { start: [], end: [] },
  }: { order?: readonly string[]; hidden?: readonly string[]; pinning?: TablePinning },
): { column: TableColumn<T>; pin: TablePin | null }[] {
  const rank = new Map(order.map((id, index) => [id, index]));
  const ordered = columns
    .filter((column) => !hidden.includes(column.id))
    .map((column, index) => ({ column, at: rank.get(column.id) ?? order.length + index }))
    .sort((a, b) => a.at - b.at)
    .map(({ column }) => column);
  const pinOf = (id: string): TablePin | null =>
    pinning.start.includes(id) ? "start" : pinning.end.includes(id) ? "end" : null;
  const all = ordered.map((column) => ({ column, pin: pinOf(column.id) }));
  return [
    ...all.filter((each) => each.pin === "start"),
    ...all.filter((each) => each.pin === null),
    ...all.filter((each) => each.pin === "end"),
  ];
}

// A spreadsheet runs a cell that begins with one of these as a formula, so text from a person
// could run there. A leading apostrophe makes it text again.
// The full-width signs are read the same way.
const FORMULA = /^[=+\-@\t\r\n＝＋－＠]/;
const NUMBER = /^-?\d+(\.\d+)?$/;

export const guardFormula = (text: string): string =>
  FORMULA.test(text) && !NUMBER.test(text) ? `'${text}` : text;

const quote = (text: string) => (/[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text);

/**
 * The rows as CSV, with a byte order mark so a spreadsheet reads Arabic as UTF-8. Numbers go out
 * as plain Western digits, so they stay numbers.
 */
export function toCsv<T>(
  columns: readonly TableColumn<T>[],
  rows: readonly T[],
  format: TableFormat = DEFAULT_FORMAT,
): string {
  columns = columns.filter((column) => !column.control);
  const lines = [columns.map((column) => quote(guardFormula(columnLabel(column)))).join(",")];
  for (const row of rows) {
    lines.push(
      columns
        .map((column) => {
          const value = getValue(row, column);
          const plain = typeof value === "number" && Number.isFinite(value) && !column.options;
          const text = plain ? String(value) : formatValue(value, column, row, format);
          return quote(guardFormula(text));
        })
        .join(","),
    );
  }
  return `﻿${lines.join("\r\n")}`;
}

// ---- Editing --------------------------------------------------------------------------------

export type TableCellChange<T> = {
  rowId: string;
  columnId: string;
  row: T;
  value: unknown;
  previous: unknown;
};

/** Whether a cell takes an edit: its column says so, for every row or for this one. */
export function isEditable<T>(column: TableColumn<T>, row: T): boolean {
  return typeof column.editable === "function" ? column.editable(row) : Boolean(column.editable);
}

/** The text an editor opens with, which `parseValue` reads back to the same value. */
export function editText<T>(value: unknown, column: TableColumn<T>): string {
  if (isBlank(value)) return "";
  if (column.type === "date") {
    const time = toTime(value);
    return Number.isNaN(time) ? "" : new Date(time).toISOString().slice(0, 10);
  }
  if (column.type === "enum") {
    return column.options?.find((each) => each.value === value)?.label ?? String(value);
  }
  return String(value);
}

export type ReadCell = { value: unknown } | { error: string | null };

/** Reads typed or pasted text into a cell. `error` is the column's own message, or `null`. */
export function readCell<T>(text: string, column: TableColumn<T>, row: T): ReadCell {
  const value = parseValue(text, column, row);
  if (value === undefined) return { error: null };
  const message = column.validate?.(value, row);
  return message ? { error: message } : { value };
}

/**
 * The rows with the changes written in, for a flat list of rows. Rows that did not change keep
 * their object, so what is memoized on them stays.
 */
export function applyCellChanges<T>(
  data: readonly T[],
  columns: readonly TableColumn<T>[],
  changes: readonly TableCellChange<T>[],
  getRowId: (row: T) => string,
): T[] {
  const byRow = new Map<string, TableCellChange<T>[]>();
  for (const change of changes) {
    const list = byRow.get(change.rowId);
    if (list) list.push(change);
    else byRow.set(change.rowId, [change]);
  }
  return data.map((row) => {
    const own = byRow.get(getRowId(row));
    if (!own) return row;
    return own.reduce((next, change) => {
      const column = columns.find((each) => each.id === change.columnId);
      return column ? setValue(next, column, change.value) : next;
    }, row);
  });
}

/**
 * `count` values that continue `source`, for a fill: numbers a fixed step apart carry on that
 * step, anything else repeats.
 */
export function fillValues(source: readonly unknown[], count: number): unknown[] {
  if (source.length === 0) return [];
  const numbers = source.every((value) => typeof value === "number" && Number.isFinite(value))
    ? (source as readonly number[])
    : null;
  if (numbers && numbers.length > 1) {
    const step = numbers[1]! - numbers[0]!;
    const even = numbers.every(
      (value, index) => index === 0 || Math.abs(value - numbers[index - 1]! - step) < 1e-9,
    );
    if (even) {
      const last = numbers[numbers.length - 1]!;
      return Array.from({ length: count }, (_, index) =>
        Number((last + step * (index + 1)).toFixed(10)),
      );
    }
  }
  return Array.from({ length: count }, (_, index) => source[index % source.length]);
}
