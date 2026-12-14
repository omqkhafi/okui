// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { useLocale, useMessages } from "@/hooks/okui/use-messages";
import {
  arrangeColumns,
  checkState,
  flattenTree,
  groupNodes,
  moveItem,
  paginate,
  rangeOfIds,
  rowMatcher,
  sortRows,
  treeNodes,
  type CheckState,
  type TableColumn,
  type TableFilter,
  type TableFilters,
  type TableFormat,
  type TableNode,
  type TablePagination,
  type TablePin,
  type TablePinning,
  type TableQuery,
  type TableSort,
} from "@/lib/okui/table-core";

type SelectionMode = "none" | "single" | "multiple";

type UseTableOptions<T> = {
  data: readonly T[];
  columns: readonly TableColumn<T>[];
  /** A stable id of a row. The row's own `id` when left out, else its place in `data`. */
  getRowId?: (row: T) => string;

  /** The rows under a row: the table is a tree. */
  getChildren?: (row: T) => readonly T[] | undefined;
  /** Whether a row with no loaded children can still be opened. */
  hasChildren?: (row: T) => boolean;
  /** Choosing a row of a tree also chooses every row under it. */
  cascadeSelection?: boolean;
  /** Columns whose values group the rows. */
  groupBy?: readonly string[];

  sorting?: TableSort[];
  defaultSorting?: TableSort[];
  onSortingChange?: (sorting: TableSort[]) => void;
  /** More than one column can be sorted, with Shift on a header. On by default. */
  multiSort?: boolean;

  filters?: TableFilters;
  defaultFilters?: TableFilters;
  onFiltersChange?: (filters: TableFilters) => void;

  search?: string;
  defaultSearch?: string;
  onSearchChange?: (search: string) => void;

  /** Splits the rows into pages. */
  paginate?: boolean;
  pagination?: TablePagination;
  defaultPageSize?: number;
  onPaginationChange?: (pagination: TablePagination) => void;

  selectionMode?: SelectionMode;
  selection?: string[];
  defaultSelection?: string[];
  onSelectionChange?: (selection: string[]) => void;
  /** Which rows can be chosen. */
  isRowSelectable?: (row: T) => boolean;

  /** The open rows: of a tree, of groups, or with a detail panel. */
  expanded?: string[];
  /** `true` opens everything to start with. */
  defaultExpanded?: string[] | true;
  onExpandedChange?: (expanded: string[]) => void;

  hiddenColumns?: string[];
  defaultHiddenColumns?: string[];
  onHiddenColumnsChange?: (hidden: string[]) => void;

  columnOrder?: string[];
  defaultColumnOrder?: string[];
  onColumnOrderChange?: (order: string[]) => void;

  columnPinning?: TablePinning;
  defaultColumnPinning?: TablePinning;
  onColumnPinningChange?: (pinning: TablePinning) => void;

  columnWidths?: Record<string, number>;
  defaultColumnWidths?: Record<string, number>;
  onColumnWidthsChange?: (widths: Record<string, number>) => void;

  /**
   * An edited row stays where it is: the order and the choice of rows are kept until the sort,
   * the search or the filters change, or rows are added or removed. For flat rows.
   */
  keepOrder?: boolean;

  /** The data is already searched, filtered, sorted and paged, by a server. */
  manual?: boolean;
  /** How many rows match on the server, with `manual`. */
  rowCount?: number;
};

/** A state that the caller may own, kept in a ref too so two changes in one event both land. */
function useControllable<V>(
  controlled: V | undefined,
  initial: V | (() => V),
  onChange: ((value: V) => void) | undefined,
): [V, (next: V | ((previous: V) => V)) => void] {
  const [own, setOwn] = React.useState<V>(initial);
  const value = controlled ?? own;
  const latest = React.useRef(value);
  const report = React.useRef(onChange);
  React.useLayoutEffect(() => {
    latest.current = value;
    report.current = onChange;
  });
  const isControlled = controlled !== undefined;
  const set = React.useCallback(
    (next: V | ((previous: V) => V)) => {
      const resolved =
        typeof next === "function" ? (next as (previous: V) => V)(latest.current) : next;
      if (Object.is(resolved, latest.current)) return;
      latest.current = resolved;
      if (!isControlled) setOwn(resolved);
      report.current?.(resolved);
    },
    [isControlled],
  );
  return [value, set];
}

const defaultRowId = (row: unknown, index: number): string => {
  const id = (row as { id?: unknown } | null)?.id;
  return typeof id === "string" || typeof id === "number" ? String(id) : String(index);
};

const sameList = (a: readonly string[], b: readonly string[]): boolean =>
  a.length === b.length && a.every((each, index) => each === b[index]);

/** The held order without the rows that left, with each new one after the row it follows. */
function mergeOrder(
  order: readonly string[],
  before: readonly string[],
  now: readonly string[],
): string[] {
  const present = new Set(now);
  const known = new Set(before);
  const added = new Map<string | null, string[]>();
  let last: string | null = null;
  for (const id of now) {
    if (known.has(id)) last = id;
    else added.set(last, [...(added.get(last) ?? []), id]);
  }
  const next = [...(added.get(null) ?? [])];
  for (const id of order) {
    if (present.has(id)) next.push(id);
    next.push(...(added.get(id) ?? []));
  }
  return next;
}

/**
 * The state of a table and the rows it shows. It draws nothing: `DataTable` and `DataGrid` draw
 * what it returns, and a table of your own can too.
 */
function useTable<T>(options: UseTableOptions<T>) {
  const {
    data,
    columns,
    getRowId,
    getChildren,
    hasChildren,
    cascadeSelection = true,
    groupBy,
    multiSort = true,
    paginate: paged = false,
    selectionMode = "none",
    isRowSelectable,
    manual = false,
    keepOrder = false,
    rowCount,
  } = options;

  const messages = useMessages();
  const language = useLocale();
  const format = React.useMemo<TableFormat>(
    () => ({ locale: `${language}-u-nu-latn`, yes: messages.table.yes, no: messages.table.no }),
    [language, messages],
  );

  const [sorting, setSorting] = useControllable(
    options.sorting,
    options.defaultSorting ?? [],
    options.onSortingChange,
  );
  const [filters, setFilters] = useControllable(
    options.filters,
    options.defaultFilters ?? {},
    options.onFiltersChange,
  );
  const [search, setSearchState] = useControllable(
    options.search,
    options.defaultSearch ?? "",
    options.onSearchChange,
  );
  const [pagination, setPagination] = useControllable(
    options.pagination,
    { pageIndex: 0, pageSize: options.defaultPageSize ?? 10 },
    options.onPaginationChange,
  );
  const [selection, setSelection] = useControllable(
    options.selection,
    options.defaultSelection ?? [],
    options.onSelectionChange,
  );
  const [expanded, setExpanded] = useControllable<string[]>(
    options.expanded,
    Array.isArray(options.defaultExpanded) ? options.defaultExpanded : [],
    options.onExpandedChange,
  );
  const [hiddenColumns, setHiddenColumns] = useControllable(
    options.hiddenColumns,
    options.defaultHiddenColumns ?? [],
    options.onHiddenColumnsChange,
  );
  const [columnOrder, setColumnOrder] = useControllable(
    options.columnOrder,
    options.defaultColumnOrder ?? [],
    options.onColumnOrderChange,
  );
  const [columnPinning, setColumnPinning] = useControllable<TablePinning>(
    options.columnPinning,
    () =>
      options.defaultColumnPinning ?? {
        start: columns.filter((column) => column.pinned === "start").map((column) => column.id),
        end: columns.filter((column) => column.pinned === "end").map((column) => column.id),
      },
    options.onColumnPinningChange,
  );
  const [columnWidths, setColumnWidths] = useControllable(
    options.columnWidths,
    options.defaultColumnWidths ?? {},
    options.onColumnWidthsChange,
  );

  // Where the ids come from. Without one of its own, a row is known by its place in `data`.
  const places = React.useMemo(() => {
    if (getRowId) return null;
    const map = new Map<T, string>();
    const all = getChildren ? flattenTree(data, getChildren) : data;
    all.forEach((row, index) => map.set(row, defaultRowId(row, index)));
    return map;
  }, [data, getRowId, getChildren]);
  const rowId = React.useCallback(
    (row: T): string => getRowId?.(row) ?? places?.get(row) ?? defaultRowId(row, 0),
    [getRowId, places],
  );

  // `defaultExpanded={true}` turns every id into open until the person closes one.
  const openAll = options.defaultExpanded === true && options.expanded === undefined;
  const [closed, setClosed] = React.useState<ReadonlySet<string>>(() => new Set());
  const open = React.useMemo(() => new Set(expanded), [expanded]);
  const isExpanded = React.useCallback(
    (id: string) => (openAll ? !closed.has(id) : open.has(id)),
    [openAll, closed, open],
  );
  const toggleExpanded = React.useCallback(
    (id: string, next?: boolean) => {
      const value = next ?? !isExpanded(id);
      if (value === isExpanded(id)) return;
      if (openAll) {
        setClosed((previous) => {
          const set = new Set(previous);
          if (value) set.delete(id);
          else set.add(id);
          return set;
        });
      }
      setExpanded((previous) =>
        value ? [...previous, id] : previous.filter((each) => each !== id),
      );
    },
    [isExpanded, openAll, setExpanded],
  );

  const match = React.useMemo(
    () => (manual ? null : rowMatcher(columns, { search, filters }, format)),
    [manual, columns, search, filters, format],
  );
  const sort = React.useCallback(
    (rows: readonly T[]) =>
      manual || sorting.length === 0 ? rows : sortRows(rows, sorting, columns, format.locale),
    [manual, sorting, columns, format.locale],
  );

  const ordered = React.useMemo<readonly T[]>(() => {
    if (getChildren) {
      return flattenTree(data, getChildren).filter((row) => !match || match(row));
    }
    return sort(match ? data.filter(match) : data);
  }, [data, getChildren, match, sort]);

  const holds = keepOrder && !getChildren && !manual;
  const dataIds = React.useMemo(() => (holds ? data.map(rowId) : null), [holds, data, rowId]);
  const queryKey = holds ? JSON.stringify([sorting, filters, search]) : "";
  const [held, setHeld] = React.useState<{
    key: string;
    data: readonly string[];
    ids: readonly string[];
  } | null>(null);
  // Adjusted while rendering: the held order follows a new query at once, and added and removed
  // rows without reordering the others.
  if (dataIds && (held?.key !== queryKey || !sameList(held.data, dataIds))) {
    setHeld({
      key: queryKey,
      data: dataIds,
      ids:
        held?.key === queryKey
          ? mergeOrder(held.ids, held.data, dataIds)
          : ordered.map((row) => rowId(row)),
    });
  }

  /** Every row that matches, in the order shown, whatever page or branch it is on. */
  const matched = React.useMemo<readonly T[]>(() => {
    if (!holds || !held || held.key !== queryKey) return ordered;
    const rows = new Map(data.map((row) => [rowId(row), row]));
    return held.ids.flatMap((id) => rows.get(id) ?? []);
  }, [holds, held, queryKey, ordered, data, rowId]);

  const paging = paged && !getChildren && !groupBy?.length;
  const page = React.useMemo(() => {
    if (!paging) return null;
    if (!manual) return paginate(matched, pagination);
    const total = rowCount ?? data.length;
    const size = Math.max(1, pagination.pageSize);
    return {
      rows: data.slice(),
      pageIndex: pagination.pageIndex,
      pageCount: Math.max(1, Math.ceil(total / size)),
    };
  }, [paging, manual, matched, pagination, data, rowCount]);

  const nodes = React.useMemo<TableNode<T>[]>(() => {
    if (getChildren) {
      return treeNodes(data, {
        getRowId: rowId,
        getChildren,
        hasChildren,
        isExpanded,
        match,
        sort,
      });
    }
    if (groupBy?.length) {
      return groupNodes(matched, columns, groupBy, rowId, isExpanded);
    }
    const rows = page ? page.rows : matched;
    return rows.map((row) => {
      const id = rowId(row);
      return { kind: "row", id, row, depth: 0, expanded: isExpanded(id) };
    });
  }, [
    data,
    getChildren,
    hasChildren,
    groupBy,
    columns,
    matched,
    match,
    sort,
    page,
    rowId,
    isExpanded,
  ]);

  const arranged = React.useMemo(
    () =>
      arrangeColumns(columns, {
        order: columnOrder,
        hidden: hiddenColumns,
        pinning: columnPinning,
      }),
    [columns, columnOrder, hiddenColumns, columnPinning],
  );

  // ---- Selection ------------------------------------------------------------------------------

  const selected = React.useMemo(() => new Set(selection), [selection]);
  const anchor = React.useRef<string | null>(null);

  const byId = React.useMemo(() => {
    const map = new Map<string, T>();
    const all = getChildren ? flattenTree(data, getChildren) : data;
    for (const row of all) map.set(rowId(row), row);
    return map;
  }, [data, getChildren, rowId]);

  const canSelect = React.useCallback(
    (id: string) => {
      if (selectionMode === "none") return false;
      const row = byId.get(id);
      return !isRowSelectable || row === undefined || isRowSelectable(row);
    },
    [selectionMode, byId, isRowSelectable],
  );

  const under = React.useCallback(
    (id: string): string[] => {
      const row = byId.get(id);
      if (!getChildren || !row) return [];
      return flattenTree(getChildren(row) ?? [], getChildren).map(rowId);
    },
    [byId, getChildren, rowId],
  );

  const cascades = Boolean(getChildren) && cascadeSelection && selectionMode === "multiple";

  /** All of a row and what is under it, some, or none. */
  const rowState = React.useCallback(
    (id: string): CheckState => {
      if (!cascades) return selected.has(id);
      const below = under(id).filter(canSelect);
      if (below.length === 0) return selected.has(id);
      return checkState(below, selected);
    },
    [cascades, under, canSelect, selected],
  );

  // A parent is chosen exactly when all that can be chosen under it is.
  const settle = React.useCallback(
    (next: Set<string>) => {
      if (!cascades || !getChildren) return next;
      const walk = (row: T) => {
        const children = getChildren(row);
        if (!children?.length) return;
        children.forEach(walk);
        const ids = children.map(rowId).filter(canSelect);
        if (ids.length === 0) return;
        if (ids.every((id) => next.has(id))) next.add(rowId(row));
        else next.delete(rowId(row));
      };
      data.forEach(walk);
      return next;
    },
    [cascades, getChildren, data, rowId, canSelect],
  );

  const toggleSelected = React.useCallback(
    (id: string, { range = false, value }: { range?: boolean; value?: boolean } = {}) => {
      if (!canSelect(id)) return;
      const next = value ?? rowState(id) !== true;
      if (selectionMode === "single") {
        setSelection(next ? [id] : []);
        anchor.current = id;
        return;
      }
      const order = nodes.flatMap((node) => (node.kind === "row" ? [node.id] : []));
      const ids = range ? rangeOfIds(order, anchor.current, id) : [id];
      if (!range) anchor.current = id;
      setSelection((previous) => {
        const set = new Set(previous);
        for (const each of ids.flatMap((one) => (cascades ? [one, ...under(one)] : [one]))) {
          if (!canSelect(each)) continue;
          if (next) set.add(each);
          else set.delete(each);
        }
        return [...settle(set)];
      });
    },
    [canSelect, rowState, selectionMode, setSelection, nodes, cascades, under, settle],
  );

  /** The ids "select all" reaches: the rows of the page, or every row that matches. */
  const pageIds = React.useMemo(
    () => (page ? page.rows : matched).map(rowId).filter((id) => canSelect(id)),
    [page, matched, rowId, canSelect],
  );
  const matchedIds = React.useMemo(
    () => matched.map(rowId).filter((id) => canSelect(id)),
    [matched, rowId, canSelect],
  );

  const toggleAll = React.useCallback(
    (scope: "page" | "matched" = "page", value?: boolean) => {
      const ids = scope === "page" ? pageIds : matchedIds;
      const next = value ?? checkState(ids, selected) !== true;
      setSelection((previous) => {
        const set = new Set(previous);
        for (const id of ids) {
          if (next) set.add(id);
          else set.delete(id);
        }
        return [...settle(set)];
      });
    },
    [pageIds, matchedIds, selected, setSelection, settle],
  );

  const selectedRows = React.useMemo(
    () => selection.flatMap((id) => byId.get(id) ?? []),
    [selection, byId],
  );

  // ---- Query changes go back to the first page ------------------------------------------------

  const toFirstPage = React.useCallback(() => {
    setPagination((previous) =>
      previous.pageIndex === 0 ? previous : { ...previous, pageIndex: 0 },
    );
  }, [setPagination]);

  const setSearch = React.useCallback(
    (next: string) => {
      setSearchState(next);
      toFirstPage();
    },
    [setSearchState, toFirstPage],
  );

  const setFilter = React.useCallback(
    (id: string, filter: TableFilter | undefined) => {
      setFilters((previous) => {
        const next = { ...previous };
        if (filter) next[id] = filter;
        else delete next[id];
        return next;
      });
      toFirstPage();
    },
    [setFilters, toFirstPage],
  );

  const resetFilters = React.useCallback(() => {
    setFilters((previous) => (Object.keys(previous).length === 0 ? previous : {}));
    setSearchState("");
    toFirstPage();
  }, [setFilters, setSearchState, toFirstPage]);

  /** `desc` sets the direction, `null` removes the column from the sort. */
  const setSort = React.useCallback(
    (id: string, desc: boolean | null, { multi = false }: { multi?: boolean } = {}) => {
      setSorting((previous) => {
        if (!multi || !multiSort) return desc === null ? [] : [{ id, desc }];
        const at = previous.findIndex((sort) => sort.id === id);
        if (desc === null) return previous.filter((sort) => sort.id !== id);
        if (at === -1) return [...previous, { id, desc }];
        return previous.map((sort, index) => (index === at ? { id, desc } : sort));
      });
      toFirstPage();
    },
    [setSorting, multiSort, toFirstPage],
  );

  /** Ascending, then descending, then off. */
  const toggleSort = React.useCallback(
    (id: string, opts?: { multi?: boolean }) => {
      const current = sorting.find((sort) => sort.id === id);
      setSort(id, current ? (current.desc ? null : true) : false, opts);
    },
    [sorting, setSort],
  );

  // ---- Columns --------------------------------------------------------------------------------

  const toggleColumn = React.useCallback(
    (id: string, visible?: boolean) => {
      setHiddenColumns((previous) => {
        const show = visible ?? previous.includes(id);
        if (show) return previous.filter((each) => each !== id);
        return previous.includes(id) ? previous : [...previous, id];
      });
    },
    [setHiddenColumns],
  );

  const pinColumn = React.useCallback(
    (id: string, side: TablePin | null) => {
      setColumnPinning((previous) => {
        const start = previous.start.filter((each) => each !== id);
        const end = previous.end.filter((each) => each !== id);
        if (side === "start") start.push(id);
        if (side === "end") end.unshift(id);
        return { start, end };
      });
    },
    [setColumnPinning],
  );

  /** Moves a column to another column's place, among all the columns. */
  const moveColumn = React.useCallback(
    (id: string, toId: string) => {
      setColumnOrder((previous) => {
        const all = columns.map((column) => column.id);
        const order = [
          ...previous.filter((each) => all.includes(each)),
          ...all.filter((each) => !previous.includes(each)),
        ];
        const from = order.indexOf(id);
        const to = order.indexOf(toId);
        return from === -1 || to === -1 ? previous : moveItem(order, from, to);
      });
    },
    [columns, setColumnOrder],
  );

  const setColumnWidth = React.useCallback(
    (id: string, width: number) => {
      const column = columns.find((each) => each.id === id);
      const clamped = Math.round(
        Math.min(column?.maxWidth ?? 1200, Math.max(column?.minWidth ?? 64, width)),
      );
      setColumnWidths((previous) =>
        previous[id] === clamped ? previous : { ...previous, [id]: clamped },
      );
    },
    [columns, setColumnWidths],
  );

  const resetColumns = React.useCallback(() => {
    setHiddenColumns(options.defaultHiddenColumns ?? []);
    setColumnOrder(options.defaultColumnOrder ?? []);
    setColumnWidths(options.defaultColumnWidths ?? {});
    setColumnPinning(
      options.defaultColumnPinning ?? {
        start: columns.filter((column) => column.pinned === "start").map((column) => column.id),
        end: columns.filter((column) => column.pinned === "end").map((column) => column.id),
      },
    );
  }, [
    columns,
    options.defaultHiddenColumns,
    options.defaultColumnOrder,
    options.defaultColumnWidths,
    options.defaultColumnPinning,
    setHiddenColumns,
    setColumnOrder,
    setColumnWidths,
    setColumnPinning,
  ]);

  const query = React.useMemo<TableQuery>(
    () => ({ sorting, filters, search, pagination }),
    [sorting, filters, search, pagination],
  );

  return {
    data,
    columns,
    /** The visible columns in the order shown, each with the side it is pinned to. */
    arranged,
    /** The rows to draw, top to bottom. */
    nodes,
    /** Every row that matches, sorted. */
    rows: matched,
    rowId,
    getRow: (id: string) => byId.get(id),
    format,
    manual,
    getChildren,
    isTree: Boolean(getChildren),
    isGrouped: Boolean(groupBy?.length),
    totalCount: manual ? (rowCount ?? data.length) : matched.length,

    query,
    sorting,
    setSorting,
    setSort,
    toggleSort,
    multiSort,

    filters,
    setFilter,
    resetFilters,
    search,
    setSearch,
    isFiltered: search.trim() !== "" || Object.keys(filters).length > 0,

    paginated: paging,
    pageIndex: page?.pageIndex ?? 0,
    pageCount: page?.pageCount ?? 1,
    pageSize: pagination.pageSize,
    setPageIndex: (pageIndex: number) => setPagination((previous) => ({ ...previous, pageIndex })),
    setPageSize: (pageSize: number) => setPagination({ pageIndex: 0, pageSize }),

    selectionMode,
    selection,
    selectedRows,
    setSelection,
    isSelected: (id: string) => selected.has(id),
    canSelect,
    rowState,
    toggleSelected,
    pageState: checkState(pageIds, selected),
    pageIds,
    matchedIds,
    toggleAll,
    clearSelection: () => setSelection((previous) => (previous.length ? [] : previous)),

    isExpanded,
    toggleExpanded,

    hiddenColumns,
    toggleColumn,
    columnOrder,
    setColumnOrder,
    moveColumn,
    columnPinning,
    pinColumn,
    columnWidths,
    setColumnWidth,
    resetColumns,
  };
}

type TableInstance<T> = ReturnType<typeof useTable<T>>;

export { useTable };
export type { SelectionMode, TableInstance, UseTableOptions };
