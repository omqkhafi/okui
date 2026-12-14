// SPDX-License-Identifier: Apache-2.0
"use client";

import { announce } from "@ui-sdk/core";
import * as React from "react";

import { Button } from "@/components/okui/button";
import { DataGridView, type DataGridViewProps } from "@/components/okui/data-grid";
import { tableRowName } from "@/components/okui/table-tools";
import { useMessages } from "@/hooks/okui/use-messages";
import { useTable, type UseTableOptions } from "@/hooks/okui/use-table";

type TreeTableProps<T> = Omit<UseTableOptions<T>, "getRowId" | "groupBy" | "paginate"> &
  Omit<DataGridViewProps<T>, "table" | "rowBusy" | "rowNote" | "pageSizes"> & {
    /** A stable id of a row. */
    getRowId: (row: T) => string;
    /**
     * Fetches the rows under a row the first time it opens. Return them from `getChildren` as
     * `undefined` until then, and say which rows have some with `hasChildren`.
     */
    loadChildren?: (row: T, signal: AbortSignal) => Promise<readonly T[]>;
  };

const childrenOf = <T,>(row: T): readonly T[] | undefined =>
  (row as { children?: readonly T[] }).children;

/**
 * Rows in a hierarchy, as a grid a keyboard can walk: the side arrows open and close a branch,
 * choosing a row chooses what is under it, and branches can be fetched as they open.
 */
function TreeTable<T>(props: TreeTableProps<T>) {
  const { getRowId, getChildren = childrenOf, hasChildren, loadChildren } = props;
  const messages = useMessages();
  const [loaded, setLoaded] = React.useState<ReadonlyMap<string, readonly T[]>>(() => new Map());
  const [busy, setBusy] = React.useState<ReadonlySet<string>>(() => new Set());
  const [failed, setFailed] = React.useState<ReadonlySet<string>>(() => new Set());
  const requests = React.useRef(new Map<string, AbortController>());

  React.useEffect(() => {
    const pending = requests.current;
    return () => {
      for (const controller of pending.values()) controller.abort();
      pending.clear();
    };
  }, []);

  const children = React.useCallback(
    (row: T) => loaded.get(getRowId(row)) ?? getChildren(row),
    [loaded, getRowId, getChildren],
  );
  const has = React.useCallback(
    (row: T) =>
      children(row) === undefined && Boolean(loadChildren) && (hasChildren?.(row) ?? false),
    [children, loadChildren, hasChildren],
  );

  const table = useTable<T>({
    keepOrder: true,
    ...props,
    getChildren: children,
    hasChildren: has,
  });

  const set = (
    update: React.Dispatch<React.SetStateAction<ReadonlySet<string>>>,
    id: string,
    on: boolean,
  ) =>
    update((previous) => {
      if (previous.has(id) === on) return previous;
      const next = new Set(previous);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });

  const load = async (id: string, row: T, name: string) => {
    const controller = new AbortController();
    requests.current.set(id, controller);
    set(setBusy, id, true);
    set(setFailed, id, false);
    try {
      const rows = await loadChildren!(row, controller.signal);
      if (controller.signal.aborted) return;
      setLoaded((previous) => new Map(previous).set(id, rows));
      // Rows that arrive under a chosen row are chosen with it.
      if (table.selectionMode === "multiple" && (props.cascadeSelection ?? true)) {
        if (table.isSelected(id)) {
          table.setSelection((previous) => [...new Set([...previous, ...rows.map(getRowId)])]);
        }
      }
    } catch {
      if (controller.signal.aborted) return;
      // Closed again, so opening it asks once more.
      table.toggleExpanded(id, false);
      set(setFailed, id, true);
      announce(messages.table.branchFailed(name));
    } finally {
      if (requests.current.get(id) === controller) {
        requests.current.delete(id);
        set(setBusy, id, false);
      }
    }
  };

  React.useEffect(() => {
    if (!loadChildren) return;
    for (const node of table.nodes) {
      if (node.kind !== "row" || !node.expanded || !has(node.row)) continue;
      if (requests.current.has(node.id)) continue;
      void load(node.id, node.row, tableRowName(table, node.row, node.id));
    }
  });

  return (
    <DataGridView
      {...props}
      table={table}
      rowBusy={(row) => busy.has(getRowId(row))}
      rowNote={(row) => {
        const id = getRowId(row);
        if (!failed.has(id)) return null;
        return (
          <span className="flex shrink-0 items-center gap-1 ps-1 text-xs text-destructive-text">
            {messages.table.loadFailed}
            <Button
              variant="link"
              size="xs"
              tabIndex={-1}
              onClick={() => table.toggleExpanded(id, true)}
            >
              {messages.table.retry}
            </Button>
          </span>
        );
      }}
    />
  );
}

export { TreeTable };
export type { TreeTableProps };
