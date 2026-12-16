// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Checkbox } from "@/components/okui/checkbox";
import { Icon } from "@/components/okui/icon";
import { Menu, MenuContent, MenuTrigger } from "@/components/okui/menu";
import { Skeleton } from "@/components/okui/skeleton";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  type TableDensity,
} from "@/components/okui/table";
import {
  sortOf,
  tableCellContent,
  tableColumnFooter,
  tableRowName,
  TableAnnouncer,
  TableBulkBar,
  TableColumnHeader,
  TableColumnMenuItems,
  TableDisclosure,
  TablePagination,
  TableRowActions,
  TableRowCheckbox,
  TableState,
  TableToolbar,
} from "@/components/okui/table-tools";
import { useMessages } from "@/hooks/okui/use-messages";
import { useTable, type TableInstance, type UseTableOptions } from "@/hooks/okui/use-table";
import { ArrowUpDownIcon } from "@/lib/okui/icons/arrow-up-down";
import {
  aggregateValues,
  columnAlign,
  columnLabel,
  formatValue,
  getValue,
  type TableColumn,
  type TableGroupNode,
  type TablePin,
  type TableRowNode,
} from "@/lib/okui/table-core";
import { cn } from "@/lib/utils";

type DataTableLayout = "table" | "cards" | "responsive";

type DataTableViewProps<T> = {
  /** The table from `useTable`. */
  table: TableInstance<T>;
  /** Names the table for a screen reader. Give it, or a `caption`. */
  "aria-label"?: string;
  caption?: React.ReactNode;
  /** A search field over the rows. */
  searchable?: boolean;
  /** A filter for every column that has choices, numbers or dates, or says `filterable`. */
  filterable?: boolean;
  /** A menu that shows and hides columns. */
  columnsMenu?: boolean;
  /** A menu that changes how tall the rows are. */
  densityMenu?: boolean;
  /** A button that saves the rows as CSV. `true` names the file `table.csv`. */
  exportable?: boolean | string;
  /** Your own controls, at the end of the toolbar. */
  toolbar?: React.ReactNode | ((table: TableInstance<T>) => React.ReactNode);
  /** Each header offers to sort, pin, move and hide its column. On by default. */
  columnMenu?: boolean;
  /** The sizes a person can choose for a page. */
  pageSizes?: readonly number[];
  /** Actions on the chosen rows, shown above the table while any are chosen. */
  bulkActions?: (rows: T[], table: TableInstance<T>) => React.ReactNode;
  /** `MenuItem`s for one row, behind a button at its end. */
  rowActions?: (row: T, table: TableInstance<T>) => React.ReactNode;
  /** A panel under a row, behind a button at its start. */
  renderDetail?: (row: T) => React.ReactNode;
  /** Makes the name of each row a button that opens it. */
  onRowOpen?: (row: T) => void;
  density?: TableDensity;
  defaultDensity?: TableDensity;
  onDensityChange?: (density: TableDensity) => void;
  striped?: boolean;
  stickyHeader?: boolean;
  /** How tall the table grows before its rows scroll. Implies a sticky header. */
  maxHeight?: number | string;
  /** Rows of placeholders while the first load runs. */
  loading?: boolean;
  /** How many placeholder rows. */
  loadingRows?: number;
  /** A newer set of rows is on the way: the ones shown are dimmed. */
  refreshing?: boolean;
  /** A load that failed, in place of the rows. */
  error?: React.ReactNode;
  onRetry?: () => void;
  /** What shows when there are no rows at all. */
  empty?: React.ReactNode;
  /**
   * `table` scrolls sideways when it does not fit; `cards` lists each row as a card;
   * `responsive` is a table that turns into cards in a narrow box.
   */
  layout?: DataTableLayout;
  className?: string;
};

type DataTableProps<T> = UseTableOptions<T> & Omit<DataTableViewProps<T>, "table">;

const PIN_WIDTH = 160;
const LEADING_WIDTH = 44;
/** The width of a box under which `responsive` lists cards. */
const CARDS_BELOW = 560;

function useNarrow(ref: React.RefObject<HTMLElement | null>, watch: boolean): boolean {
  const [narrow, setNarrow] = React.useState(false);
  React.useEffect(() => {
    const box = ref.current;
    if (!watch || !box || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      const width = entry?.contentRect.width ?? 0;
      if (width > 0) setNarrow(width < CARDS_BELOW);
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, [ref, watch]);
  return watch && narrow;
}

/** Where each pinned column sits, counted from its side. */
function pinOffsets<T>(table: TableInstance<T>, leading: number, trailing: number) {
  const widths = new Map<string, number>();
  const offsets = new Map<string, number>();
  let start = leading;
  for (const { column, pin } of table.arranged) {
    const width = table.columnWidths[column.id] ?? column.width;
    if (pin) widths.set(column.id, width ?? PIN_WIDTH);
    else if (width) widths.set(column.id, width);
    if (pin === "start") {
      offsets.set(column.id, start);
      start += width ?? PIN_WIDTH;
    }
  }
  let end = trailing;
  for (let at = table.arranged.length - 1; at >= 0; at--) {
    const { column, pin } = table.arranged[at]!;
    if (pin !== "end") continue;
    offsets.set(column.id, end);
    end += widths.get(column.id) ?? PIN_WIDTH;
  }
  return { widths, offsets };
}

const sized = (width: number | undefined): React.CSSProperties | undefined =>
  width ? { width, minWidth: width, maxWidth: width } : undefined;

function TableLayout<T>(props: DataTableViewProps<T> & { density: TableDensity }) {
  const {
    table,
    caption,
    columnMenu = true,
    rowActions,
    renderDetail,
    onRowOpen,
    density,
    striped,
    maxHeight,
    loading,
    loadingRows,
    refreshing,
  } = props;
  const stickyHeader = props.stickyHeader ?? maxHeight !== undefined;
  const messages = useMessages();
  const selects = table.selectionMode !== "none";
  const details = Boolean(renderDetail);
  const actions = Boolean(rowActions);
  const columns = table.arranged;
  const span = columns.length + Number(selects) + Number(details) + Number(actions);
  const pinsStart = columns.some((each) => each.pin === "start");
  const pinsEnd = columns.some((each) => each.pin === "end");
  const leading = (Number(selects) + Number(details)) * LEADING_WIDTH;
  const { widths, offsets } = pinOffsets(table, leading, actions ? LEADING_WIDTH : 0);
  // The columns before the data travel with a pinned column, so it never slides under them.
  const lead = (at: number) =>
    pinsStart
      ? { pin: "start" as const, pinOffset: at * LEADING_WIDTH, style: sized(LEADING_WIDTH) }
      : { style: { width: LEADING_WIDTH } };
  const trail = pinsEnd ? { pin: "end" as const, pinOffset: 0 } : {};
  const pinned = (column: TableColumn<T>, pin: TablePin | null) => ({
    pin: pin ?? undefined,
    pinOffset: offsets.get(column.id),
    style: sized(widths.get(column.id)),
  });
  const failed = props.error !== undefined && props.error !== null && props.error !== false;
  const vacant = !loading && !failed && table.nodes.length === 0;
  const footed = columns.some(({ column }) => column.footer !== undefined || column.aggregate);
  // The column that carries the indent and the disclosure of a tree.
  const treeColumn = table.columns.find((each) => each.rowHeader)?.id ?? columns[0]?.column.id;

  const name = (row: T, index: number) =>
    tableRowName(table, row, messages.table.rowName(index + 1));

  const dataRow = (node: TableRowNode<T>, index: number) => {
    const label = name(node.row, index);
    const open = details && table.isExpanded(node.id);
    return (
      <React.Fragment key={node.id}>
        <TableRow selected={selects && table.isSelected(node.id)} data-row-id={node.id}>
          {selects ? (
            <TableCell {...lead(0)}>
              <TableRowCheckbox table={table} id={node.id} name={label} />
            </TableCell>
          ) : null}
          {details ? (
            <TableCell {...lead(Number(selects))}>
              <TableDisclosure
                expanded={open}
                label={messages.table.showDetails(label)}
                onPress={() => table.toggleExpanded(node.id)}
              />
            </TableCell>
          ) : null}
          {columns.map(({ column, pin }) => {
            const content = tableCellContent(table, column, node.row, node.id);
            const names = column.rowHeader;
            const body =
              names && onRowOpen ? (
                <Button
                  variant="link"
                  size="sm"
                  className="h-auto min-w-0 p-0 font-medium"
                  onClick={() => onRowOpen(node.row)}
                >
                  {content}
                </Button>
              ) : (
                content
              );
            const branch = table.isTree && column.id === treeColumn;
            const inner = branch ? (
              <span
                className="flex items-center gap-1"
                style={{ paddingInlineStart: `${node.depth * 1.25}rem` }}
              >
                {node.expandable ? (
                  <TableDisclosure
                    expanded={Boolean(node.expanded)}
                    label={
                      node.expanded
                        ? messages.table.collapseRow(label)
                        : messages.table.expandRow(label)
                    }
                    onPress={() => table.toggleExpanded(node.id)}
                  />
                ) : (
                  <span aria-hidden="true" className="size-(--ok-control-xs) shrink-0" />
                )}
                <span className="min-w-0">{body}</span>
              </span>
            ) : (
              body
            );
            const cell = {
              ...pinned(column, pin),
              align: columnAlign(column),
              numeric: column.type === "number",
            };
            return names ? (
              <TableHead key={column.id} scope="row" {...cell}>
                {inner}
              </TableHead>
            ) : (
              <TableCell key={column.id} {...cell}>
                {inner}
              </TableCell>
            );
          })}
          {actions ? (
            <TableCell {...trail} align="end" style={{ width: LEADING_WIDTH }}>
              <TableRowActions table={table} row={node.row} name={label} rowActions={rowActions!} />
            </TableCell>
          ) : null}
        </TableRow>
        {open ? (
          <TableRow data-slot="table-detail" className="[--ok-table-row:var(--ok-fill-1)]!">
            <TableCell colSpan={span}>{renderDetail!(node.row)}</TableCell>
          </TableRow>
        ) : null}
      </React.Fragment>
    );
  };

  const groupRow = (node: TableGroupNode<T>) => {
    const column = table.columns.find((each) => each.id === node.columnId)!;
    const sample = node.rows[0]!;
    const value = formatValue(node.value, column, sample, table.format) || "—";
    const title = `${columnLabel(column)}: ${value}`;
    const firstTotal = columns.findIndex((each) => each.column.aggregate);
    const head = firstTotal === -1 ? columns.length : Math.max(1, firstTotal);
    return (
      <TableRow key={node.id} data-slot="table-group" className="[--ok-table-row:var(--ok-fill-1)]">
        <TableHead
          scope="rowgroup"
          colSpan={head + Number(selects) + Number(details)}
          className="text-foreground"
        >
          <span
            className="flex items-center gap-2"
            style={{ paddingInlineStart: `${node.depth * 1.25}rem` }}
          >
            <TableDisclosure
              expanded={node.expanded}
              label={
                node.expanded ? messages.table.collapseRow(title) : messages.table.expandRow(title)
              }
              onPress={() => table.toggleExpanded(node.id)}
            />
            <span>{title}</span>
            <span className="font-normal text-muted-foreground tabular-nums">
              {node.rows.length}
            </span>
          </span>
        </TableHead>
        {columns.slice(head).map(({ column: each }) => (
          <TableCell key={each.id} numeric={each.type === "number"} className="font-medium">
            {each.aggregate
              ? formatValue(
                  aggregateValues(
                    node.rows.map((row) => getValue(row, each)),
                    each.aggregate,
                  ),
                  each,
                  sample,
                  table.format,
                )
              : null}
          </TableCell>
        ))}
        {actions ? <TableCell /> : null}
      </TableRow>
    );
  };

  return (
    <Table
      aria-label={props["aria-label"]}
      aria-busy={loading || refreshing || undefined}
      density={density}
      striped={striped}
      hover={!loading && !vacant && !failed}
      stickyHeader={stickyHeader}
      containerClassName={maxHeight !== undefined ? "max-h-(--ok-table-max)" : undefined}
      style={
        maxHeight === undefined
          ? undefined
          : ({
              "--ok-table-max": typeof maxHeight === "number" ? `${maxHeight}px` : maxHeight,
            } as React.CSSProperties)
      }
    >
      {caption ? <TableCaption>{caption}</TableCaption> : null}
      <TableHeader>
        <TableRow>
          {selects ? (
            <TableHead {...lead(0)}>
              {table.selectionMode === "multiple" ? (
                <Checkbox
                  aria-label={
                    table.paginated ? messages.table.selectPage : messages.table.selectAll
                  }
                  checked={table.pageState === "mixed" ? "indeterminate" : table.pageState}
                  disabled={table.pageIds.length === 0}
                  onCheckedChange={(checked) => table.toggleAll("page", checked === true)}
                />
              ) : (
                <span className="sr-only">{messages.table.selectionColumn}</span>
              )}
            </TableHead>
          ) : null}
          {details ? (
            <TableHead {...lead(Number(selects))}>
              <span className="sr-only">{messages.table.detailsColumn}</span>
            </TableHead>
          ) : null}
          {columns.map(({ column, pin }) => (
            <TableHead
              key={column.id}
              {...pinned(column, pin)}
              align={columnAlign(column)}
              aria-sort={column.sortable === false ? undefined : sortOf(table, column.id)}
              data-column-id={column.id}
            >
              <TableColumnHeader table={table} column={column} pin={pin} menu={columnMenu} />
            </TableHead>
          ))}
          {actions ? (
            <TableHead {...trail} style={{ width: LEADING_WIDTH }}>
              <span className="sr-only">{messages.table.actionsColumn}</span>
            </TableHead>
          ) : null}
        </TableRow>
      </TableHeader>
      <TableBody
        className={cn(
          "transition-opacity duration-(--ok-dur-hover)",
          refreshing && !loading && "opacity-(--ok-disabled-opacity)",
        )}
      >
        {loading ? (
          Array.from({ length: loadingRows ?? Math.min(table.pageSize, 8) }, (_, row) => (
            <TableRow key={row} aria-hidden="true">
              {Array.from({ length: span }, (_, cell) => (
                <TableCell key={cell}>
                  <Skeleton className={cn("h-4", (row + cell) % 3 === 0 ? "w-3/5" : "w-4/5")} />
                </TableCell>
              ))}
            </TableRow>
          ))
        ) : failed || vacant ? (
          <TableRow>
            <TableCell colSpan={span}>
              <TableState
                table={table}
                failed={failed}
                error={props.error}
                onRetry={props.onRetry}
                empty={props.empty}
              />
            </TableCell>
          </TableRow>
        ) : (
          table.nodes.map((node, index) =>
            node.kind === "group" ? groupRow(node) : dataRow(node, index),
          )
        )}
      </TableBody>
      {footed && !loading && !failed && !vacant ? (
        <TableFooter>
          <TableRow>
            {selects ? <TableCell {...lead(0)} /> : null}
            {details ? <TableCell {...lead(Number(selects))} /> : null}
            {columns.map(({ column, pin }) => (
              <TableCell
                key={column.id}
                {...pinned(column, pin)}
                align={columnAlign(column)}
                numeric={column.type === "number"}
              >
                {tableColumnFooter(table, column)}
              </TableCell>
            ))}
            {actions ? <TableCell /> : null}
          </TableRow>
        </TableFooter>
      ) : null}
    </Table>
  );
}

/** Sorting where there is no header to press. */
function CardSort<T>({ table }: { table: TableInstance<T> }) {
  return (
    <>
      {table.arranged
        .filter(({ column }) => column.sortable !== false)
        .map(({ column, pin }) => (
          <Menu key={column.id}>
            <MenuTrigger render={<Button variant="ghost" size="xs" />}>
              <Icon icon={ArrowUpDownIcon} data-icon="inline-start" />
              {columnLabel(column)}
            </MenuTrigger>
            <MenuContent>
              <TableColumnMenuItems table={table} column={column} pin={pin} />
            </MenuContent>
          </Menu>
        ))}
    </>
  );
}

function CardsLayout<T>(props: DataTableViewProps<T>) {
  const { table, rowActions, renderDetail, onRowOpen, loading, loadingRows, refreshing } = props;
  const messages = useMessages();
  const selects = table.selectionMode !== "none";
  const failed = props.error !== undefined && props.error !== null && props.error !== false;
  const vacant = !loading && !failed && table.nodes.length === 0;
  const naming =
    table.arranged.find(({ column }) => column.rowHeader)?.column ?? table.arranged[0]?.column;

  if (loading) {
    return (
      <div aria-busy="true" className="flex flex-col gap-2">
        {Array.from({ length: loadingRows ?? 4 }, (_, index) => (
          <Skeleton key={index} className="h-24 w-full" />
        ))}
      </div>
    );
  }
  if (failed || vacant)
    return (
      <TableState
        table={table}
        failed={failed}
        error={props.error}
        onRetry={props.onRetry}
        empty={props.empty}
      />
    );
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-1">
        {selects && table.selectionMode === "multiple" ? (
          <Button variant="ghost" size="xs" onClick={() => table.toggleAll("page")}>
            {table.paginated ? messages.table.selectPage : messages.table.selectAll}
          </Button>
        ) : null}
        <CardSort table={table} />
      </div>
      <ul
        aria-label={props["aria-label"]}
        aria-busy={refreshing || undefined}
        className={cn("flex flex-col gap-2", refreshing && "opacity-(--ok-disabled-opacity)")}
      >
        {table.nodes.map((node, index) => {
          if (node.kind === "group") {
            const column = table.columns.find((each) => each.id === node.columnId)!;
            const title = `${columnLabel(column)}: ${formatValue(node.value, column, node.rows[0]!, table.format) || "—"}`;
            return (
              <li key={node.id} className="flex items-center gap-2 pt-2 text-sm font-medium">
                <TableDisclosure
                  expanded={node.expanded}
                  label={
                    node.expanded
                      ? messages.table.collapseRow(title)
                      : messages.table.expandRow(title)
                  }
                  onPress={() => table.toggleExpanded(node.id)}
                />
                {title}
                <span className="font-normal text-muted-foreground">{node.rows.length}</span>
              </li>
            );
          }
          const label = tableRowName(table, node.row, messages.table.rowName(index + 1));
          const open = Boolean(renderDetail) && table.isExpanded(node.id);
          const title = naming ? tableCellContent(table, naming, node.row, node.id) : label;
          return (
            <li
              key={node.id}
              data-row-id={node.id}
              data-state={selects && table.isSelected(node.id) ? "selected" : undefined}
              style={{ marginInlineStart: `${node.depth * 1}rem` }}
              className="ok-text ok-step-sm flex flex-col gap-2 rounded-(--ok-radius-surface) bg-(--ok-fill-1) p-3 data-[state=selected]:bg-(--ok-fill-3)"
            >
              <div className="flex items-center gap-2">
                {selects ? <TableRowCheckbox table={table} id={node.id} name={label} /> : null}
                {table.isTree && node.expandable ? (
                  <TableDisclosure
                    expanded={Boolean(node.expanded)}
                    label={
                      node.expanded
                        ? messages.table.collapseRow(label)
                        : messages.table.expandRow(label)
                    }
                    onPress={() => table.toggleExpanded(node.id)}
                  />
                ) : null}
                <span className="min-w-0 flex-1 font-medium">
                  {onRowOpen ? (
                    <Button
                      variant="link"
                      size="sm"
                      className="h-auto min-w-0 p-0 font-medium"
                      onClick={() => onRowOpen(node.row)}
                    >
                      {title}
                    </Button>
                  ) : (
                    title
                  )}
                </span>
                {rowActions ? (
                  <TableRowActions
                    table={table}
                    row={node.row}
                    name={label}
                    rowActions={rowActions}
                  />
                ) : null}
              </div>
              <dl className="flex flex-col gap-1">
                {table.arranged
                  .filter(({ column }) => column.id !== naming?.id && !column.control)
                  .map(({ column }) => (
                    <div key={column.id} className="flex items-baseline justify-between gap-4">
                      <dt className="text-muted-foreground">{columnLabel(column)}</dt>
                      <dd
                        className={cn(
                          "min-w-0 text-end",
                          column.type === "number" && "tabular-nums",
                        )}
                      >
                        {tableCellContent(table, column, node.row, node.id)}
                      </dd>
                    </div>
                  ))}
              </dl>
              {table.arranged
                .filter(({ column }) => column.control)
                .map(({ column }) => (
                  <div key={column.id} className="flex justify-end">
                    {tableCellContent(table, column, node.row, node.id)}
                  </div>
                ))}
              {renderDetail ? (
                <>
                  <Button
                    variant="ghost"
                    size="xs"
                    className="self-start"
                    aria-expanded={open}
                    onClick={() => table.toggleExpanded(node.id)}
                  >
                    {messages.table.showDetails(label)}
                  </Button>
                  {open ? renderDetail(node.row) : null}
                </>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** A table drawn from a `useTable` of your own, with its toolbar, states and pages. */
function DataTableView<T>(props: DataTableViewProps<T>) {
  const { table, pageSizes, bulkActions, layout = "table", className, loading } = props;
  const root = React.useRef<HTMLDivElement>(null);
  const narrow = useNarrow(root, layout === "responsive");
  const cards = layout === "cards" || narrow;
  const [own, setOwn] = React.useState<TableDensity>(props.defaultDensity ?? "default");
  const density = props.density ?? own;
  const setDensity = (next: TableDensity) => {
    setOwn(next);
    props.onDensityChange?.(next);
  };

  return (
    <div
      ref={root}
      data-slot="data-table"
      data-layout={cards ? "cards" : "table"}
      className={cn("flex w-full min-w-0 flex-col gap-3", className)}
    >
      <TableToolbar {...props} density={cards ? undefined : density} onDensityChange={setDensity} />
      {table.selectionMode !== "none" ? (
        <TableBulkBar table={table}>{bulkActions}</TableBulkBar>
      ) : null}
      {cards ? <CardsLayout {...props} /> : <TableLayout {...props} density={density} />}
      {table.paginated && !loading && table.totalCount > 0 ? (
        <TablePagination table={table} pageSizes={pageSizes} name={props["aria-label"]} />
      ) : null}
      <TableAnnouncer table={table} />
    </div>
  );
}

/**
 * A table from columns and data: sorting on the headers, search and filters, pages, choosing
 * rows, row actions and detail panels, columns that pin, move and hide, grouping, and the states
 * of a load. Every state can be left to it or owned by you.
 */
function DataTable<T>(props: DataTableProps<T>) {
  const table = useTable<T>({ paginate: true, ...props });
  return <DataTableView {...props} table={table} />;
}

export { DataTable, DataTableView };
export type { DataTableLayout, DataTableProps, DataTableViewProps };
