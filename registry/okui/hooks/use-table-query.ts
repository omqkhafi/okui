// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import type { TableFilters, TablePagination, TableQuery, TableSort } from "@/lib/okui/table-core";

type TableResult<T> = {
  rows: readonly T[];
  /** How many rows match in all. */
  rowCount: number;
};

type UseTableQueryOptions<T> = {
  /** Fetches the rows of a query. Pass the signal on, so a query that is replaced stops. */
  load: (query: TableQuery, signal: AbortSignal) => Promise<TableResult<T>>;
  /**
   * `pages` shows one page at a time; `more` keeps the rows and adds the next page when
   * `loadMore` is called.
   */
  mode?: "pages" | "more";
  defaultPageSize?: number;
  defaultSorting?: TableSort[];
  defaultFilters?: TableFilters;
  defaultSearch?: string;
  /** How long typing rests before a search or a filter is sent. */
  debounce?: number;
};

type State<T> = {
  /** The query the rows answer, or `null` before the first answer. */
  key: string | null;
  rows: readonly T[];
  rowCount: number;
  error: unknown;
  failed: string | null;
};

/**
 * The rows of a table that a server sorts, filters and pages: it owns the query, sends it when it
 * changes, drops answers that arrive late, and keeps the last rows while the next are on the way.
 * Spread `tableProps` into `useTable` or `DataTable`.
 */
function useTableQuery<T>({
  load,
  mode = "pages",
  defaultPageSize = 10,
  defaultSorting = [],
  defaultFilters = {},
  defaultSearch = "",
  debounce = 300,
}: UseTableQueryOptions<T>) {
  const [sorting, setSorting] = React.useState<TableSort[]>(defaultSorting);
  const [filters, setFilters] = React.useState<TableFilters>(defaultFilters);
  const [search, setSearch] = React.useState(defaultSearch);
  const [pagination, setPagination] = React.useState<TablePagination>({
    pageIndex: 0,
    pageSize: defaultPageSize,
  });
  const [attempt, setAttempt] = React.useState(0);
  const [state, setState] = React.useState<State<T>>({
    key: null,
    rows: [],
    rowCount: 0,
    error: null,
    failed: null,
  });

  const key = JSON.stringify([sorting, filters, search, pagination, attempt]);
  const typed = JSON.stringify([filters, search]);
  const sent = React.useRef(typed);
  const fetch = React.useRef(load);
  React.useLayoutEffect(() => {
    fetch.current = load;
  });

  React.useEffect(() => {
    const controller = new AbortController();
    const wait = sent.current === typed ? 0 : debounce;
    const timer = setTimeout(() => {
      sent.current = typed;
      const query = { sorting, filters, search, pagination };
      fetch.current(query, controller.signal).then(
        (result) => {
          if (controller.signal.aborted) return;
          setState((previous) => ({
            key,
            rows:
              mode === "more" && pagination.pageIndex > 0
                ? [...previous.rows, ...result.rows]
                : result.rows,
            rowCount: result.rowCount,
            error: null,
            failed: null,
          }));
        },
        (error: unknown) => {
          if (!controller.signal.aborted) {
            setState((previous) => ({ ...previous, error, failed: key }));
          }
        },
      );
    }, wait);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
    // `key` stands for every part of the query.
  }, [key, mode, debounce]); // oxlint-disable-line react/exhaustive-deps

  const failed = state.failed === key;
  const pending = !failed && state.key !== key;

  return {
    data: state.rows as T[],
    rowCount: state.rowCount,
    /** The first rows are on the way. */
    loading: pending && state.key === null,
    /** Newer rows are on the way; the last ones still show. */
    refreshing: pending && state.key !== null,
    error: failed ? state.error : null,
    retry: () => setAttempt((previous) => previous + 1),
    /** With `more`, whether there are rows left to add. */
    hasMore: mode === "more" && state.rows.length < state.rowCount,
    loadMore: () => {
      if (pending || failed) return;
      setPagination((previous) => ({ ...previous, pageIndex: previous.pageIndex + 1 }));
    },
    tableProps: {
      manual: true,
      data: state.rows as T[],
      rowCount: state.rowCount,
      paginate: mode === "pages",
      sorting,
      onSortingChange: (next: TableSort[]) => {
        setSorting(next);
        setPagination((previous) => ({ ...previous, pageIndex: 0 }));
      },
      filters,
      onFiltersChange: (next: TableFilters) => {
        setFilters(next);
        setPagination((previous) => ({ ...previous, pageIndex: 0 }));
      },
      search,
      onSearchChange: (next: string) => {
        setSearch(next);
        setPagination((previous) => ({ ...previous, pageIndex: 0 }));
      },
      pagination,
      // With `more`, the table's own resets to the first page must not move the window back.
      onPaginationChange: mode === "pages" ? setPagination : (_next: TablePagination) => undefined,
    },
  };
}

export { useTableQuery };
export type { TableResult, UseTableQueryOptions };
