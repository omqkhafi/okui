// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { DataTableView, type DataTableViewProps } from "@/components/okui/data-table";
import { useMessages } from "@/hooks/okui/use-messages";
import { useTableQuery, type UseTableQueryOptions } from "@/hooks/okui/use-table-query";
import { useTable, type UseTableOptions } from "@/hooks/okui/use-table";

type AsyncTableProps<T> = UseTableQueryOptions<T> &
  Omit<
    UseTableOptions<T>,
    "data" | "manual" | "rowCount" | "paginate" | "getChildren" | "groupBy"
  > &
  Omit<DataTableViewProps<T>, "table" | "loading" | "refreshing" | "error" | "onRetry">;

/**
 * A data table whose rows come from a server. Give it `load`: sorting, filters, search and pages
 * go to it, a query that is replaced is aborted, and a failure offers to try again.
 */
function AsyncTable<T>(props: AsyncTableProps<T>) {
  const messages = useMessages();
  const query = useTableQuery<T>(props);
  const table = useTable<T>({ ...props, ...query.tableProps });
  const more = props.mode === "more";
  return (
    <div data-slot="async-table" className="flex w-full min-w-0 flex-col gap-3">
      <DataTableView
        {...props}
        table={table}
        loading={query.loading}
        refreshing={query.refreshing}
        error={query.error !== null && query.data.length === 0 ? true : undefined}
        onRetry={query.retry}
      />
      {query.error !== null && query.data.length > 0 ? (
        <p role="alert" className="flex items-center justify-center gap-2 text-sm">
          <span className="text-destructive-text">{messages.table.loadFailed}</span>
          <Button variant="link" size="sm" onClick={query.retry}>
            {messages.table.retry}
          </Button>
        </p>
      ) : null}
      {more && query.data.length > 0 ? (
        <div className="flex flex-wrap items-center justify-center gap-3 text-sm">
          <span className="text-muted-foreground">
            {messages.table.loaded(query.data.length, query.rowCount)}
          </span>
          {query.hasMore && query.error === null ? (
            <Button
              variant="secondary"
              size="sm"
              disabled={query.refreshing}
              onClick={query.loadMore}
            >
              {messages.table.loadMore}
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export { AsyncTable };
export type { AsyncTableProps };
