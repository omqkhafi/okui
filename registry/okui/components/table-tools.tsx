// SPDX-License-Identifier: Apache-2.0
"use client";

import { announce } from "@ui-sdk/core";
import * as React from "react";

import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import { Checkbox, CheckboxGroup } from "@/components/okui/checkbox";
import { EmptyState, EmptyStateAction } from "@/components/okui/empty-state";
import { Icon } from "@/components/okui/icon";
import { Input } from "@/components/okui/input";
import { Label } from "@/components/okui/label";
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuItem,
  MenuItemIcon,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/okui/menu";
import { Pagination } from "@/components/okui/pagination";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/okui/popover";
import type { TableDensity } from "@/components/okui/table";
import { useMessages } from "@/hooks/okui/use-messages";
import type { TableInstance } from "@/hooks/okui/use-table";
import { ArrowDownIcon } from "@/lib/okui/icons/arrow-down";
import { ArrowUpIcon } from "@/lib/okui/icons/arrow-up";
import { ChevronDownIcon } from "@/lib/okui/icons/chevron-down";
import { ChevronsUpDownIcon } from "@/lib/okui/icons/chevrons-up-down";
import { ColumnsIcon } from "@/lib/okui/icons/columns";
import { DownloadIcon } from "@/lib/okui/icons/download";
import { EyeOffIcon } from "@/lib/okui/icons/eye-off";
import { FilterIcon } from "@/lib/okui/icons/filter";
import { ListIcon } from "@/lib/okui/icons/list";
import { MoreHorizontalIcon } from "@/lib/okui/icons/more-horizontal";
import { PinIcon } from "@/lib/okui/icons/pin";
import { SearchIcon } from "@/lib/okui/icons/search";
import {
  aggregateValues,
  columnLabel,
  facetCounts,
  flattenTree,
  formatValue,
  getValue,
  isEmptyFilter,
  toCsv,
  type TableColumn,
  type TableFilter as TableFilterValue,
  type TablePin,
} from "@/lib/okui/table-core";
import { cn } from "@/lib/utils";

type ToolProps<T> = {
  /** The table from `useTable`. */
  table: TableInstance<T>;
};

/** A search over every searchable column. */
function TableSearch<T>({
  table,
  className,
  ...props
}: ToolProps<T> & Omit<React.ComponentProps<typeof Input>, "value" | "onValueChange">) {
  const messages = useMessages();
  return (
    <Input
      data-slot="table-search"
      type="search"
      size="sm"
      clearable
      icon={<Icon icon={SearchIcon} />}
      aria-label={messages.table.search}
      placeholder={messages.table.search}
      value={table.search}
      onValueChange={table.setSearch}
      className={cn("w-56 max-w-full", className)}
      {...props}
    />
  );
}

const hasOptions = <T,>(column: TableColumn<T>) =>
  Boolean(column.options) || column.type === "enum" || column.type === "boolean";

/** Whether a column offers a filter of its own. Columns with choices and ranges do by default. */
const filterable = <T,>(column: TableColumn<T>) =>
  column.filterable ?? (hasOptions(column) || column.type === "number" || column.type === "date");

function RangeFields({
  type,
  value,
  onChange,
}: {
  type: "number" | "date";
  value: TableFilterValue;
  onChange: (next: TableFilterValue) => void;
}) {
  const messages = useMessages();
  const id = React.useId();
  const names =
    type === "date"
      ? [messages.table.from, messages.table.to]
      : [messages.table.min, messages.table.max];
  return (
    <div className="flex gap-2">
      {(["min", "max"] as const).map((key, at) => (
        <div key={key} className="flex min-w-0 flex-1 flex-col gap-1">
          <Label htmlFor={`${id}-${key}`} className="text-xs text-muted-foreground">
            {names[at]}
          </Label>
          <Input
            id={`${id}-${key}`}
            size="sm"
            fullWidth
            type={type}
            value={String(value[key] ?? "")}
            onValueChange={(text) =>
              onChange({
                ...value,
                [key]: text === "" ? undefined : type === "number" ? Number(text) : text,
              })
            }
          />
        </div>
      ))}
    </div>
  );
}

function FilterBody<T>({ table, column }: ToolProps<T> & { column: TableColumn<T> }) {
  const messages = useMessages();
  const value = table.filters[column.id] ?? {};
  const counts = React.useMemo(() => {
    if (table.manual || !hasOptions(column)) return null;
    const all = table.isTree
      ? flattenTree(table.data, (row) => table.getChildren?.(row))
      : table.data;
    return facetCounts(all, column);
  }, [table, column]);
  const set = (next: TableFilterValue) =>
    table.setFilter(column.id, isEmptyFilter(next) ? undefined : next);

  if (hasOptions(column)) {
    const choices =
      column.options ??
      (column.type === "boolean"
        ? [
            { value: "true", label: messages.table.yes },
            { value: "false", label: messages.table.no },
          ]
        : [...(counts?.keys() ?? [])].map((each) => ({ value: each, label: each })));
    return (
      <CheckboxGroup
        aria-label={messages.table.filterColumn(columnLabel(column))}
        value={value.values ?? []}
        onValueChange={(next) => set({ values: [...next] })}
        className="max-h-60 gap-0.5 overflow-y-auto"
      >
        {choices.map((choice) => (
          <Label
            key={choice.value}
            className="flex min-h-(--ok-row-md) items-center gap-2 rounded-(--ok-radius-control) px-1.5 font-normal hover:bg-(--ok-fill-1)"
          >
            <Checkbox value={choice.value} />
            <span className="min-w-0 flex-1 truncate">{choice.label}</span>
            {counts ? (
              <span className="text-xs text-muted-foreground tabular-nums">
                {counts.get(choice.value) ?? 0}
              </span>
            ) : null}
          </Label>
        ))}
      </CheckboxGroup>
    );
  }
  if (column.type === "number" || column.type === "date") {
    return <RangeFields type={column.type} value={value} onChange={set} />;
  }
  return (
    <Input
      size="sm"
      fullWidth
      aria-label={messages.table.filterColumn(columnLabel(column))}
      placeholder={messages.table.contains}
      value={value.text ?? ""}
      onValueChange={(text) => set({ text })}
    />
  );
}

/** The filter of one column, in a popover behind a button that names the column. */
function TableFilter<T>({ table, column }: ToolProps<T> & { column: TableColumn<T> }) {
  const messages = useMessages();
  const filter = table.filters[column.id];
  const on = !isEmptyFilter(filter);
  const count = filter?.values?.length;
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="secondary"
            size="sm"
            aria-label={messages.table.filterColumn(columnLabel(column))}
          />
        }
      >
        <Icon icon={FilterIcon} data-icon="inline-start" />
        {columnLabel(column)}
        {on ? <Badge size="sm">{count || "1"}</Badge> : null}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-60 gap-2 p-2">
        <PopoverTitle className="px-1.5 text-xs text-muted-foreground">
          {messages.table.filterColumn(columnLabel(column))}
        </PopoverTitle>
        <FilterBody table={table} column={column} />
        {on ? (
          <Button variant="ghost" size="sm" onClick={() => table.setFilter(column.id, undefined)}>
            {messages.table.clearFilter}
          </Button>
        ) : null}
      </PopoverContent>
    </Popover>
  );
}

/** A filter for every column that has one, and a button that clears them all. */
function TableFilters<T>({ table }: ToolProps<T>) {
  const messages = useMessages();
  return (
    <>
      {table.columns.filter(filterable).map((column) => (
        <TableFilter key={column.id} table={table} column={column} />
      ))}
      {table.isFiltered ? (
        <Button variant="ghost" size="sm" onClick={table.resetFilters}>
          {messages.table.reset}
        </Button>
      ) : null}
    </>
  );
}

/** Which columns show. */
function TableColumnsMenu<T>({ table }: ToolProps<T>) {
  const messages = useMessages();
  return (
    <Menu>
      <MenuTrigger render={<Button variant="secondary" size="sm" />}>
        <Icon icon={ColumnsIcon} data-icon="inline-start" />
        {messages.table.columns}
      </MenuTrigger>
      <MenuContent align="end">
        {table.columns
          .filter((column) => column.hideable !== false)
          .map((column) => (
            <MenuCheckboxItem
              key={column.id}
              value={column.id}
              checked={!table.hiddenColumns.includes(column.id)}
              onCheckedChange={(checked) => table.toggleColumn(column.id, checked)}
            >
              {columnLabel(column)}
            </MenuCheckboxItem>
          ))}
        <MenuSeparator />
        <MenuItem value="reset-columns" onSelect={table.resetColumns}>
          {messages.table.resetColumns}
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}

const DENSITIES: readonly TableDensity[] = ["compact", "default", "comfortable"];

/** How tall the rows are. */
function TableDensityMenu({
  value,
  onValueChange,
}: {
  value: TableDensity;
  onValueChange: (density: TableDensity) => void;
}) {
  const messages = useMessages();
  return (
    <Menu>
      <MenuTrigger
        render={<Button variant="secondary" size="icon-sm" aria-label={messages.table.density} />}
      >
        <Icon icon={ListIcon} />
      </MenuTrigger>
      <MenuContent align="end">
        <MenuRadioGroup value={value} onValueChange={(next) => onValueChange(next as TableDensity)}>
          {DENSITIES.map((each) => (
            <MenuRadioItem key={each} value={each}>
              {messages.table.densities[each]}
            </MenuRadioItem>
          ))}
        </MenuRadioGroup>
      </MenuContent>
    </Menu>
  );
}

/** The CSV of the visible columns: the chosen rows, or every row that matches. */
function tableCsv<T>(table: TableInstance<T>): string {
  return toCsv(
    table.arranged.map((each) => each.column),
    table.selectedRows.length > 0 ? table.selectedRows : table.rows,
    table.format,
  );
}

function downloadText(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

/** Saves the chosen rows, or every row that matches, as a CSV file. */
function TableExport<T>({ table, fileName = "table.csv" }: ToolProps<T> & { fileName?: string }) {
  const messages = useMessages();
  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={() => downloadText(fileName, tableCsv(table), "text/csv;charset=utf-8")}
    >
      <Icon icon={DownloadIcon} data-icon="inline-start" />
      {messages.table.export}
    </Button>
  );
}

/** How many rows are chosen, and what can be done with them. It shows while any are. */
function TableBulkBar<T>({
  table,
  children,
  className,
}: ToolProps<T> & {
  /** Your actions, given the chosen rows. */
  children?: (rows: T[], table: TableInstance<T>) => React.ReactNode;
  className?: string;
}) {
  const messages = useMessages();
  const count = table.selection.length;
  if (count === 0) return null;
  const rest = table.matchedIds.length;
  return (
    <div
      data-slot="table-bulk-bar"
      className={cn(
        "ok-text ok-step-sm flex min-h-(--ok-control-lg) flex-wrap items-center gap-2 rounded-(--ok-radius-control) bg-(--ok-fill-2) px-3 py-1",
        className,
      )}
    >
      <span className="font-medium">{messages.table.selected(count)}</span>
      {table.selectionMode === "multiple" && count < rest ? (
        <Button variant="link" size="sm" onClick={() => table.toggleAll("matched", true)}>
          {messages.table.selectAllMatching(rest)}
        </Button>
      ) : null}
      <Button variant="ghost" size="sm" onClick={table.clearSelection}>
        {messages.table.clearSelection}
      </Button>
      <span className="ms-auto flex flex-wrap items-center gap-2">
        {children?.(table.selectedRows, table)}
      </span>
    </div>
  );
}

/** The sort of a column: `ascending`, `descending`, or `none`, as `aria-sort` names it. */
function sortOf<T>(table: TableInstance<T>, id: string): "ascending" | "descending" | "none" {
  const sort = table.sorting.find((each) => each.id === id);
  return sort ? (sort.desc ? "descending" : "ascending") : "none";
}

type ColumnMenuItemsProps<T> = ToolProps<T> & {
  column: TableColumn<T>;
  pin: TablePin | null;
};

/** The actions of one column, for its header's menu. */
function TableColumnMenuItems<T>({ table, column, pin }: ColumnMenuItemsProps<T>) {
  const messages = useMessages();
  const sorted = sortOf(table, column.id);
  const shown = table.arranged.filter((each) => each.pin === pin).map((each) => each.column.id);
  const at = shown.indexOf(column.id);
  return (
    <>
      {column.sortable !== false ? (
        <>
          <MenuItem value="sort-ascending" onSelect={() => table.setSort(column.id, false)}>
            <MenuItemIcon>
              <Icon icon={ArrowUpIcon} />
            </MenuItemIcon>
            {messages.table.sortAscending}
          </MenuItem>
          <MenuItem value="sort-descending" onSelect={() => table.setSort(column.id, true)}>
            <MenuItemIcon>
              <Icon icon={ArrowDownIcon} />
            </MenuItemIcon>
            {messages.table.sortDescending}
          </MenuItem>
          {sorted !== "none" ? (
            <MenuItem value="remove-sort" onSelect={() => table.setSort(column.id, null)}>
              <MenuItemIcon>
                <Icon icon={ChevronsUpDownIcon} />
              </MenuItemIcon>
              {messages.table.removeSort}
            </MenuItem>
          ) : null}
          <MenuSeparator />
        </>
      ) : null}
      {pin !== "start" ? (
        <MenuItem value="pin-start" onSelect={() => table.pinColumn(column.id, "start")}>
          <MenuItemIcon>
            <Icon icon={PinIcon} />
          </MenuItemIcon>
          {messages.table.pinStart}
        </MenuItem>
      ) : null}
      {pin !== "end" ? (
        <MenuItem value="pin-end" onSelect={() => table.pinColumn(column.id, "end")}>
          <MenuItemIcon>
            <Icon icon={PinIcon} />
          </MenuItemIcon>
          {messages.table.pinEnd}
        </MenuItem>
      ) : null}
      {pin ? (
        <MenuItem value="unpin" onSelect={() => table.pinColumn(column.id, null)}>
          {messages.table.unpin}
        </MenuItem>
      ) : null}
      <MenuItem
        value="move-start"
        disabled={at <= 0}
        onSelect={() => table.moveColumn(column.id, shown[at - 1]!)}
      >
        {messages.table.moveStart}
      </MenuItem>
      <MenuItem
        value="move-end"
        disabled={at === -1 || at >= shown.length - 1}
        onSelect={() => table.moveColumn(column.id, shown[at + 1]!)}
      >
        {messages.table.moveEnd}
      </MenuItem>
      {column.hideable !== false ? (
        <>
          <MenuSeparator />
          <MenuItem value="hide" onSelect={() => table.toggleColumn(column.id, false)}>
            <MenuItemIcon>
              <Icon icon={EyeOffIcon} />
            </MenuItemIcon>
            {messages.table.hideColumn}
          </MenuItem>
        </>
      ) : null}
    </>
  );
}

type TableColumnHeaderProps<T> = ColumnMenuItemsProps<T> & {
  /** Offers the column's menu: sort, pin, move and hide. */
  menu?: boolean;
  /** Takes the controls out of the Tab order, where the cell around them has the focus. */
  inGrid?: boolean;
  /** The menu button, so a grid can open it from the cell. */
  menuRef?: React.Ref<HTMLButtonElement>;
};

/**
 * What a column header holds: its name, which sorts when pressed (Shift adds the column to the
 * sort), and the column's menu. The header cell around it carries `aria-sort`.
 */
function TableColumnHeader<T>({
  table,
  column,
  pin,
  menu = true,
  inGrid = false,
  menuRef,
}: TableColumnHeaderProps<T>) {
  const messages = useMessages();
  const sorted = sortOf(table, column.id);
  const order = table.sorting.findIndex((each) => each.id === column.id);
  const label = column.header ?? columnLabel(column);
  const end = column.align === "end" || (!column.align && column.type === "number");
  const tab = inGrid ? -1 : undefined;
  if (column.control) return <span className="sr-only">{columnLabel(column)}</span>;
  return (
    <div
      data-slot="table-column-header"
      className={cn("group/head flex items-center gap-1", end && "flex-row-reverse")}
    >
      {column.sortable === false ? (
        <span className="truncate">{label}</span>
      ) : (
        <Button
          variant="ghost"
          size="xs"
          tabIndex={tab}
          className={cn(
            "-mx-2 min-w-0 px-2 font-medium",
            sorted !== "none" && "text-foreground",
            end && "flex-row-reverse",
          )}
          onClick={(event) => table.toggleSort(column.id, { multi: event.shiftKey })}
        >
          <span className="truncate">{label}</span>
          <Icon
            icon={
              sorted === "ascending"
                ? ArrowUpIcon
                : sorted === "descending"
                  ? ArrowDownIcon
                  : ChevronsUpDownIcon
            }
            data-icon="inline-end"
            className={sorted === "none" ? "opacity-50" : undefined}
          />
          {order !== -1 && table.sorting.length > 1 ? (
            <span className="ok-step-xs tabular-nums" aria-hidden="true">
              {order + 1}
            </span>
          ) : null}
        </Button>
      )}
      {menu ? (
        <Menu>
          <MenuTrigger
            render={
              <Button
                ref={menuRef}
                variant="ghost"
                size="icon-xs"
                tabIndex={tab}
                aria-label={messages.table.columnOptions(columnLabel(column))}
                className="shrink-0 opacity-0 group-hover/head:opacity-100 group-focus/gridcell:opacity-100 focus-visible:opacity-100 data-popup-open:opacity-100 pointer-coarse:opacity-100"
              />
            }
          >
            <Icon icon={MoreHorizontalIcon} />
          </MenuTrigger>
          <MenuContent align="start">
            <TableColumnMenuItems table={table} column={column} pin={pin} />
          </MenuContent>
        </Menu>
      ) : null}
    </div>
  );
}

/** Pages under a table, with how many rows match. */
function TablePagination<T>({
  table,
  pageSizes,
  name,
  ...props
}: ToolProps<T> & {
  pageSizes?: readonly number[];
  /** The table's name, so the pages of two tables are told apart. */
  name?: string;
} & Partial<Omit<React.ComponentProps<typeof Pagination>, "page" | "total" | "pageSize">>) {
  const messages = useMessages();
  return (
    <Pagination
      aria-label={name ? messages.table.pagesOf(name) : messages.paginationLabel}
      size="sm"
      summary
      compact="narrow"
      {...props}
      total={table.totalCount}
      page={table.pageIndex + 1}
      onPageChange={(page: number) => table.setPageIndex(page - 1)}
      pageSize={table.pageSize}
      pageSizes={pageSizes}
      onPageSizeChange={table.setPageSize}
    />
  );
}

/**
 * Says what a change of the sort, the search or a filter did, for a screen reader. It draws
 * nothing.
 */
function TableAnnouncer<T>({ table }: ToolProps<T>) {
  const messages = useMessages();
  const sort = JSON.stringify(table.sorting);
  const query = JSON.stringify([table.search, table.filters]);
  const last = React.useRef({ sort, query, sorting: table.sorting });

  React.useEffect(() => {
    if (last.current.sort === sort) return;
    const before = last.current.sorting;
    last.current = { ...last.current, sort, sorting: table.sorting };
    const changed =
      table.sorting.find(
        (each) => !before.some((old) => old.id === each.id && old.desc === each.desc),
      ) ?? before.find((old) => !table.sorting.some((each) => each.id === old.id));
    const column = table.columns.find((each) => each.id === changed?.id);
    if (column) announce(messages.table.sorted(columnLabel(column), sortOf(table, column.id)));
  }, [sort, table, messages]);

  // The count waits for the typing to pause, so a screen reader is not told of every letter.
  React.useEffect(() => {
    if (last.current.query === query) return;
    const timer = setTimeout(() => {
      last.current = { ...last.current, query };
      announce(messages.table.results(table.totalCount));
    }, 500);
    return () => clearTimeout(timer);
  }, [query, table.totalCount, messages]);

  return null;
}

type TableToolbarProps<T> = ToolProps<T> & {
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
  density?: TableDensity;
  onDensityChange?: (density: TableDensity) => void;
  className?: string;
};

/** The row of tools above a table. It draws nothing when no tool is asked for. */
function TableToolbar<T>({
  table,
  searchable,
  filterable: filters,
  columnsMenu,
  densityMenu,
  exportable,
  toolbar,
  density,
  onDensityChange,
  className,
}: TableToolbarProps<T>) {
  const extra = typeof toolbar === "function" ? toolbar(table) : toolbar;
  if (!(searchable || filters || columnsMenu || densityMenu || exportable || extra)) return null;
  return (
    <div data-slot="table-toolbar" className={cn("flex flex-wrap items-center gap-2", className)}>
      {searchable ? <TableSearch table={table} /> : null}
      {filters ? <TableFilters table={table} /> : null}
      <span className="ms-auto flex flex-wrap items-center gap-2">
        {columnsMenu ? <TableColumnsMenu table={table} /> : null}
        {densityMenu && density && onDensityChange ? (
          <TableDensityMenu value={density} onValueChange={onDensityChange} />
        ) : null}
        {exportable ? (
          <TableExport
            table={table}
            fileName={typeof exportable === "string" ? exportable : undefined}
          />
        ) : null}
        {extra}
      </span>
    </div>
  );
}

/** The name of a row: its naming column, or its first one. */
function tableRowName<T>(table: TableInstance<T>, row: T, fallback: string): string {
  const column =
    table.columns.find((each) => each.rowHeader) ?? table.arranged[0]?.column ?? table.columns[0];
  if (!column) return fallback;
  return formatValue(getValue(row, column), column, row, table.format) || fallback;
}

/** A cell as the column draws it. */
function tableCellContent<T>(
  table: TableInstance<T>,
  column: TableColumn<T>,
  row: T,
  rowId: string,
) {
  const value = getValue(row, column);
  const text = formatValue(value, column, row, table.format);
  return column.cell ? column.cell({ row, rowId, value, text }) : text;
}

/** The chevron that opens a row, a group or a branch. */
const TableDisclosure = ({
  expanded,
  label,
  onPress,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "onPress"> & {
  expanded: boolean;
  label: string;
  onPress: () => void;
}) => (
  <Button
    variant="ghost"
    size="icon-xs"
    aria-label={label}
    aria-expanded={expanded}
    onClick={onPress}
    className="shrink-0"
    {...props}
  >
    <Icon
      icon={ChevronDownIcon}
      className={cn(
        "transition-transform duration-(--ok-dur-hover) ease-(--ok-ease-out) motion-reduce:transition-none",
        !expanded && "-rotate-90 rtl:rotate-90",
      )}
    />
  </Button>
);

/** The checkbox that chooses one row. Shift takes the rows between. */
function TableRowCheckbox<T>({
  table,
  id,
  name,
  ...props
}: Omit<React.ComponentProps<typeof Checkbox>, "id" | "name"> & {
  table: TableInstance<T>;
  id: string;
  name: string;
}) {
  const messages = useMessages();
  const state = table.rowState(id);
  return (
    <Checkbox
      aria-label={messages.table.selectRow(name)}
      checked={state === "mixed" ? "indeterminate" : state}
      disabled={!table.canSelect(id)}
      onCheckedChange={(checked, details) =>
        table.toggleSelected(id, {
          value: checked === true,
          range: (details.event as MouseEvent | undefined)?.shiftKey === true,
        })
      }
      {...props}
    />
  );
}

/** The menu of one row's actions. */
function TableRowActions<T>({
  table,
  row,
  name,
  rowActions,
  tabIndex,
}: {
  tabIndex?: number;
  table: TableInstance<T>;
  row: T;
  name: string;
  rowActions: (row: T, table: TableInstance<T>) => React.ReactNode;
}) {
  const messages = useMessages();
  return (
    <Menu>
      <MenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-xs"
            tabIndex={tabIndex}
            aria-label={messages.table.rowActions(name)}
          />
        }
      >
        <Icon icon={MoreHorizontalIcon} />
      </MenuTrigger>
      <MenuContent align="end">{rowActions(row, table)}</MenuContent>
    </Menu>
  );
}

// A total reads every row, and a grid draws again on each move, so totals are kept by the rows
// and the column they were read from.
const totals = new WeakMap<object, WeakMap<object, { locale: string; text: string }>>();

/** The foot of a column: its own, or its total over every row that matches. */
function tableColumnFooter<T>(table: TableInstance<T>, column: TableColumn<T>): React.ReactNode {
  if (typeof column.footer === "function") return column.footer(table.rows);
  if (column.footer !== undefined) return column.footer;
  if (!column.aggregate || table.rows.length === 0) return null;
  let kept = totals.get(table.rows);
  if (!kept) totals.set(table.rows, (kept = new WeakMap()));
  const before = kept.get(column);
  if (before?.locale === table.format.locale) return before.text;
  const total = aggregateValues(
    table.rows.map((row) => getValue(row, column)),
    column.aggregate,
  );
  const text = formatValue(total, column, table.rows[0]!, table.format);
  kept.set(column, { locale: table.format.locale, text });
  return text;
}

/** What stands in for the rows: a failure, a search that found nothing, or no rows at all. */
function TableState<T>({
  table,
  failed,
  error,
  onRetry,
  empty,
}: ToolProps<T> & {
  /** The load failed. */
  failed: boolean;
  error?: React.ReactNode;
  onRetry?: () => void;
  empty?: React.ReactNode;
}) {
  const messages = useMessages();
  if (failed) {
    return (
      <EmptyState
        preset="error"
        variant="bare"
        size="sm"
        actions={
          onRetry ? (
            <EmptyStateAction onClick={onRetry}>{messages.table.retry}</EmptyStateAction>
          ) : null
        }
      >
        {typeof error === "boolean" ? undefined : error}
      </EmptyState>
    );
  }
  if (table.isFiltered) {
    return (
      <EmptyState
        preset="no-results"
        variant="bare"
        size="sm"
        actions={
          <EmptyStateAction onClick={table.resetFilters}>{messages.table.reset}</EmptyStateAction>
        }
      />
    );
  }
  return <>{empty ?? <EmptyState preset="no-data" variant="bare" size="sm" />}</>;
}

export {
  downloadText,
  sortOf,
  tableCellContent,
  tableColumnFooter,
  tableCsv,
  tableRowName,
  TableAnnouncer,
  TableBulkBar,
  TableColumnHeader,
  TableColumnMenuItems,
  TableColumnsMenu,
  TableDensityMenu,
  TableDisclosure,
  TableExport,
  TableFilter,
  TableFilters,
  TablePagination,
  TableRowActions,
  TableRowCheckbox,
  TableSearch,
  TableState,
  TableToolbar,
};
export type { TableToolbarProps, TableColumnHeaderProps };
