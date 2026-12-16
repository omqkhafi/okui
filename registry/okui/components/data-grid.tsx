// SPDX-License-Identifier: Apache-2.0
"use client";

import { announce, cellsToText, createVirtualizer, textToCells } from "@ui-sdk/core";
import type { CellBounds, GridCell, VirtualItem } from "@ui-sdk/core";
import { createParts, usePart, usePrimitive } from "@ui-sdk/react/primitive";
import * as React from "react";

import { Checkbox } from "@/components/okui/checkbox";
import { Input } from "@/components/okui/input";
import { Loader } from "@/components/okui/loader";
import { Select, SelectContent, SelectTrigger } from "@/components/okui/select";
import { Skeleton } from "@/components/okui/skeleton";
import {
  Table,
  TableBody,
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
  TableDisclosure,
  TablePagination,
  TableRowActions,
  TableRowCheckbox,
  TableState,
  TableToolbar,
  type TableToolbarProps,
} from "@/components/okui/table-tools";
import { useLocale, useMessages } from "@/hooks/okui/use-messages";
import { useTable, type TableInstance, type UseTableOptions } from "@/hooks/okui/use-table";
import { dataGrid, type DataGridState } from "@/lib/okui/data-grid";
import { CONTROL_FOCUS_INSET } from "@/lib/okui/look-maps";
import {
  aggregateValues,
  columnAlign,
  columnLabel,
  editText,
  fillValues,
  formatValue,
  getValue,
  guardFormula,
  isEditable,
  readCell,
  type TableCellChange,
  type TableColumn,
  type TableOption,
  type TablePin,
} from "@/lib/okui/table-core";
import { cn } from "@/lib/utils";

const { Cell, Editor } = createParts(dataGrid, { root: "table", cell: "td", editor: "input" });

// The rows of the row ladder (`--ok-row-sm`, `-md`, `-lg`) in pixels. A grid draws only the rows in view
// and has to know where each one is, so it fixes the height of a row (`--ok-table-h`) in pixels at
// these values instead of leaving it to the root font size.
const ROW_HEIGHT: Record<TableDensity, number> = { compact: 28, default: 32, comfortable: 36 };
const TYPE_WIDTH = { text: 200, number: 128, date: 144, boolean: 104, enum: 152 } as const;
const NUMBERS_WIDTH = 56;
const SELECT_WIDTH = 44;
const ACTIONS_WIDTH = 52;
/** Under this width, pinned data columns scroll with the rest, so they don't take the screen. */
const PIN_ABOVE = 560;
/** Past these counts only what is in view is drawn. */
const VIRTUAL_ROWS = 60;
const VIRTUAL_COLUMNS = 30;
const NONE: VirtualItem[] = [];

type GridColumn<T> = {
  key: string;
  kind: "number" | "select" | "data" | "actions";
  width: number;
  pin: TablePin | null;
  offset: number;
  column?: TableColumn<T>;
};

/** A column drawn, or the room of the columns not drawn. */
type Slot = { at: number } | { gap: string; width: number };

type DataGridActiveCell<T> = { rowId: string; columnId: string; row: T };

type DataGridHandle = {
  focusCell: (rowId: string, columnId: string) => boolean;
  editCell: (rowId: string, columnId: string) => void;
  /** Writes text into a cell as an edit would, into the history. */
  setText: (rowId: string, columnId: string, text: string) => boolean;
  undo: () => void;
  redo: () => void;
};

type DataGridViewProps<T> = Omit<TableToolbarProps<T>, "table" | "className"> & {
  /** The table from `useTable`. */
  table: TableInstance<T>;
  /** Names the grid for a screen reader. */
  "aria-label"?: string;
  /** How tall the grid grows before its rows scroll. */
  maxHeight?: number | string;
  height?: number | string;
  defaultDensity?: TableDensity;
  striped?: boolean;
  /** A column that counts the rows. */
  rowNumbers?: boolean;
  /** Each header offers to sort, pin, move and hide its column. On by default. */
  columnMenu?: boolean;
  /** Headers can be resized by their end edge, or with Shift and the arrows. On by default. */
  columnResize?: boolean;
  /** Headers can be dragged, or moved with Control, Shift and the arrows. On by default. */
  columnReorder?: boolean;
  /**
   * Writes edited cells into your data. Cells of `editable` columns take edits only with it.
   * A returned promise that rejects takes the change back.
   */
  onCellsChange?: (changes: TableCellChange<T>[]) => unknown;
  readOnly?: boolean;
  /** A handle on the chosen cells that fills the rows under them when dragged. */
  fillHandle?: boolean;
  /** Count, sum, average, lowest and highest of the chosen numbers, under the grid. */
  statusBar?: boolean;
  /** Where Enter goes after saving a cell: to the cell below, or nowhere. */
  enterMoves?: "down" | "stay";
  /** Draw only what is in view. On by itself for long and wide grids. */
  virtualized?: boolean;
  onActiveCellChange?: (cell: DataGridActiveCell<T> | null) => void;
  /** A row whose branch is on its way. */
  rowBusy?: (row: T) => boolean;
  /** A note after the name of a row of a tree, such as a load that failed. */
  rowNote?: (row: T) => React.ReactNode;
  /** Actions on the chosen rows, shown above the grid while any are chosen. */
  bulkActions?: (rows: T[], table: TableInstance<T>) => React.ReactNode;
  /** `MenuItem`s for one row, behind a button at its end. */
  rowActions?: (row: T, table: TableInstance<T>) => React.ReactNode;
  pageSizes?: readonly number[];
  loading?: boolean;
  loadingRows?: number;
  /** A newer set of rows is on the way: the ones shown are dimmed. */
  refreshing?: boolean;
  error?: React.ReactNode;
  onRetry?: () => void;
  empty?: React.ReactNode;
  handleRef?: React.Ref<DataGridHandle>;
  className?: string;
};

type DataGridProps<T> = UseTableOptions<T> & Omit<DataGridViewProps<T>, "table">;

/** Where a drag of a header or of its edge began. It outlives the renders the drag causes. */
class Press<Source> {
  private at: { x: number; source: Source } | null = null;

  start(x: number, source: Source) {
    this.at = { x, source };
  }
  end() {
    this.at = null;
  }
  read() {
    return this.at;
  }
}

/** The edits of a grid, to take back and put back. */
class CellHistory<T> {
  private past: TableCellChange<T>[][] = [];
  private future: TableCellChange<T>[][] = [];

  record(batch: TableCellChange<T>[]) {
    this.past = [...this.past.slice(-99), batch];
    this.future = [];
  }
  forget(batch: TableCellChange<T>[]) {
    this.past = this.past.filter((each) => each !== batch);
  }
  undo(): TableCellChange<T>[] | undefined {
    const batch = this.past.pop();
    if (batch) this.future.push(batch);
    return batch;
  }
  redo(): TableCellChange<T>[] | undefined {
    const batch = this.future.pop();
    if (batch) this.past.push(batch);
    return batch;
  }
}

const cellId = (rowId: string, columnId: string): string => JSON.stringify([rowId, columnId]);
const readCellId = (id: string): [string, string] => JSON.parse(id) as [string, string];

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

function useWidth(ref: React.RefObject<HTMLElement | null>): number {
  const [width, setWidth] = React.useState(0);
  React.useEffect(() => {
    const box = ref.current;
    if (!box || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry?.contentRect.width ?? 0));
    observer.observe(box);
    return () => observer.disconnect();
  }, [ref]);
  return width;
}

/** What a virtualizer reads, kept current after each render. */
class WindowModel {
  private sizes: WindowOptions["sizes"] = { count: 0, of: () => 0, signature: "" };
  private keep: number[] = [];

  update(sizes: WindowOptions["sizes"], keep: number[]) {
    this.sizes = sizes;
    this.keep = keep;
  }
  readonly count = () => this.sizes.count;
  readonly estimate = (index: number) => this.sizes.of(index);
  readonly kept = () => this.keep.filter((at) => at >= 0 && at < this.sizes.count);
}

/** The rows or columns in view of one axis. */
function useWindow(
  scroller: React.RefObject<HTMLElement | null>,
  { on, horizontal, sizes, margin, keep }: WindowOptions,
) {
  const [model] = React.useState(() => new WindowModel());
  const virtualizer = React.useMemo(
    () =>
      createVirtualizer({
        count: model.count,
        estimate: model.estimate,
        keep: model.kept,
        overscan: horizontal ? 2 : 6,
        horizontal,
        scrollMargin: margin,
      }),
    [model, horizontal, margin],
  );
  React.useLayoutEffect(() => {
    model.update(sizes, keep);
    if (on) virtualizer.refresh();
  });
  React.useLayoutEffect(() => {
    if (on) virtualizer.reset();
  }, [on, virtualizer, sizes.signature]);
  React.useLayoutEffect(() => {
    const box = scroller.current;
    if (!on || !box) return;
    return virtualizer.connect(box);
  }, [on, virtualizer, scroller]);
  const items = React.useSyncExternalStore(
    (listener) => virtualizer.subscribe(listener),
    virtualizer.items,
    () => NONE,
  );
  return { virtualizer, items };
}

type WindowOptions = {
  on: boolean;
  horizontal: boolean;
  sizes: { count: number; of: (index: number) => number; signature: string };
  margin: number;
  keep: number[];
};

/**
 * The indexes to draw, with the size of each run that is skipped. Before the scroller is read,
 * on a server too, the first few are drawn.
 */
function windowOf(
  items: VirtualItem[],
  count: number,
  size: (index: number) => number,
  first: number,
): (number | { from: number; size: number })[] {
  const drawn =
    items.length > 0
      ? items.map((item) => item.index).filter((index) => index < count)
      : Array.from({ length: Math.min(first, count) }, (_, index) => index);
  const out: (number | { from: number; size: number })[] = [];
  const skip = (from: number, to: number) => {
    if (to <= from) return;
    let total = 0;
    for (let index = from; index < to; index++) total += size(index);
    out.push({ from, size: total });
  };
  let next = 0;
  for (const index of drawn) {
    skip(next, index);
    out.push(index);
    next = index + 1;
  }
  skip(next, count);
  return out;
}

/**
 * The editor of a cell with choices. The list opens as if its field had been pressed, so the
 * focus goes into it and comes back the way it does anywhere else.
 */
function ChoiceEditor({
  label,
  options,
  value,
  onValueChange,
  onClose,
}: {
  label: string;
  options: readonly TableOption[];
  value: string;
  onValueChange: (value: string) => void;
  onClose: () => void;
}) {
  const trigger = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    // A frame later, so the key that started the edit is over, and only once.
    const frame = requestAnimationFrame(() => {
      trigger.current?.focus();
      trigger.current?.click();
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <Select
      items={[...options]}
      defaultValue={value}
      onValueChange={(next) => onValueChange(String(next))}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      variant="bare"
      size="sm"
      fullWidth
    >
      <SelectTrigger ref={trigger} aria-label={label} data-grid-editor="" />
      <SelectContent />
    </Select>
  );
}

/** A grid drawn from a `useTable` of your own. */
function DataGridView<T>(props: DataGridViewProps<T>) {
  const {
    table,
    maxHeight = 480,
    height,
    striped,
    rowNumbers,
    columnMenu = true,
    columnResize = true,
    columnReorder = true,
    onCellsChange,
    readOnly,
    fillHandle,
    statusBar,
    enterMoves = "down",
    virtualized,
    onActiveCellChange,
    rowBusy,
    rowNote,
    bulkActions,
    rowActions,
    pageSizes,
    loading,
    loadingRows,
    refreshing,
    handleRef,
    className,
  } = props;
  const messages = useMessages();
  const language = useLocale();
  const instructions = React.useId();
  // Each cell needs an id of its own: the behavior tells the cells apart by it.
  const uid = React.useId();
  const problemId = React.useId();
  const scroller = React.useRef<HTMLDivElement>(null);
  const width = useWidth(scroller);
  const [ownDensity, setOwnDensity] = React.useState<TableDensity>(
    props.defaultDensity ?? "default",
  );
  const density = props.density ?? ownDensity;
  const rowHeight = ROW_HEIGHT[density];
  const count = React.useMemo(
    () => new Intl.NumberFormat(`${language}-u-nu-latn`, { maximumFractionDigits: 4 }),
    [language],
  );

  const nodes = table.nodes;
  const selects = table.selectionMode !== "none";
  const editing_ = Boolean(onCellsChange) && !readOnly;
  const failed = props.error !== undefined && props.error !== null && props.error !== false;
  const vacant = !loading && !failed && nodes.length === 0;
  const stated = Boolean(loading) || failed || vacant;

  // ---- Columns ----------------------------------------------------------------------------------

  const columns: GridColumn<T>[] = [];
  const pins = width === 0 || width >= PIN_ABOVE;
  if (rowNumbers) {
    // Wide enough for the last number, with its separators.
    const last = (table.manual || table.paginated ? table.totalCount : nodes.length) || 1;
    const numbers = Math.max(NUMBERS_WIDTH, count.format(last).length * 8 + 28);
    columns.push({ key: "#", kind: "number", width: numbers, pin: "start", offset: 0 });
  }
  if (selects) {
    columns.push({ key: "select", kind: "select", width: SELECT_WIDTH, pin: "start", offset: 0 });
  }
  const sized = table.arranged.map(({ column, pin }) => ({
    key: column.id,
    kind: "data" as const,
    width: table.columnWidths[column.id] ?? column.width ?? TYPE_WIDTH[column.type ?? "text"],
    pin: pins ? pin : null,
    offset: 0,
    column,
  }));
  columns.push(...sized.filter((each) => each.pin === "start"));
  columns.push(...sized.filter((each) => each.pin === null));
  columns.push(...sized.filter((each) => each.pin === "end"));
  if (rowActions) {
    columns.push({ key: "actions", kind: "actions", width: ACTIONS_WIDTH, pin: "end", offset: 0 });
  }
  let pinnedStart = 0;
  for (const each of columns) {
    if (each.pin !== "start") continue;
    each.offset = pinnedStart;
    pinnedStart += each.width;
  }
  let pinnedEnd = 0;
  for (let at = columns.length - 1; at >= 0; at--) {
    const each = columns[at]!;
    if (each.pin !== "end") continue;
    each.offset = pinnedEnd;
    pinnedEnd += each.width;
  }
  const total = columns.reduce((sum, each) => sum + each.width, 0);
  const firstFree = columns.findIndex((each) => each.pin !== "start");
  const free = columns.filter((each) => each.pin === null);
  const treeColumn =
    table.isTree || table.isGrouped
      ? (table.arranged.find(({ column }) => column.rowHeader)?.column.id ??
        table.arranged[0]?.column.id)
      : undefined;
  const nameAt = columns.findIndex((each) => each.column?.rowHeader);

  const rows = stated ? 1 : nodes.length + 1;
  const cols = columns.length;
  const virtualRows = !stated && (virtualized ?? nodes.length > VIRTUAL_ROWS);
  const virtualColumns = virtualized ?? free.length > VIRTUAL_COLUMNS;

  // ---- Behavior ---------------------------------------------------------------------------------

  const [problem, setProblem] = React.useState<{ id: string; message: string } | null>(null);
  const [history] = React.useState(() => new CellHistory<T>());
  const [menus] = React.useState(() => new Map<string, HTMLButtonElement>());

  const rowAt = (row: number) => nodes[row - 1];
  const rowOfId = (id: string) => nodes.findIndex((node) => node.id === id) + 1;
  const colOfId = (id: string) => columns.findIndex((each) => each.key === id);
  const canEdit = (row: T, column: TableColumn<T>) => editing_ && isEditable(column, row);
  const cellElement = () => document.activeElement as HTMLElement | null;
  const direction = () =>
    scroller.current && getComputedStyle(scroller.current).direction === "rtl" ? -1 : 1;

  const invert = (changes: TableCellChange<T>[]): TableCellChange<T>[] =>
    changes.map((change) => ({
      ...change,
      row: table.getRow(change.rowId) ?? change.row,
      value: change.previous,
      previous: change.value,
    }));

  const emit = (changes: TableCellChange<T>[], record = true) => {
    if (changes.length === 0 || !onCellsChange) return;
    if (record) history.record(changes);
    const result = onCellsChange(changes);
    if (result && typeof (result as PromiseLike<unknown>).then === "function") {
      void (result as PromiseLike<unknown>).then(undefined, () => {
        history.forget(changes);
        announce(messages.table.saveFailed);
        onCellsChange(invert(changes));
      });
    }
  };

  const undo = () => {
    const batch = onCellsChange && history.undo();
    if (!batch) return;
    onCellsChange(invert(batch));
    announce(messages.table.undone);
  };
  const redo = () => {
    const batch = onCellsChange && history.redo();
    if (!batch) return;
    onCellsChange(batch.map((each) => ({ ...each, row: table.getRow(each.rowId) ?? each.row })));
    announce(messages.table.redone);
  };

  const change = (rowId: string, column: TableColumn<T>, row: T, value: unknown) => {
    const previous = getValue(row, column);
    return Object.is(previous, value) || editText(previous, column) === editText(value, column)
      ? null
      : { rowId, columnId: column.id, row, value, previous };
  };

  const save = (rowId: string, column: TableColumn<T>, row: T, value: unknown) => {
    const one = change(rowId, column, row, value);
    if (one) emit([one]);
  };

  /** The body cells inside some bounds, row by row, data columns only. */
  const cellsIn = (bounds: CellBounds) => {
    const out: { rowId: string; row: T; column: TableColumn<T>; r: number; c: number }[] = [];
    for (let r = Math.max(1, bounds.top); r <= bounds.bottom; r++) {
      const node = rowAt(r);
      if (node?.kind !== "row") continue;
      for (let c = bounds.left; c <= bounds.right; c++) {
        const column = columns[c]?.column;
        if (column) out.push({ rowId: node.id, row: node.row, column, r, c });
      }
    }
    return out;
  };

  const write = (entries: { rowId: string; row: T; column: TableColumn<T>; value: unknown }[]) => {
    const changes = entries.flatMap(
      (each) => change(each.rowId, each.column, each.row, each.value) ?? [],
    );
    emit(changes);
    return changes.length;
  };

  const clearCells = (bounds: CellBounds) => {
    const entries = cellsIn(bounds).flatMap((each) => {
      if (!canEdit(each.row, each.column)) return [];
      const read = readCell("", each.column, each.row);
      return "value" in read ? [{ ...each, value: read.value }] : [];
    });
    const done = write(entries);
    if (done) announce(messages.table.cleared(done));
  };

  const fill = (source: CellBounds, to: number) => {
    const entries: { rowId: string; row: T; column: TableColumn<T>; value: unknown }[] = [];
    for (let c = source.left; c <= source.right; c++) {
      const column = columns[c]?.column;
      if (!column) continue;
      const from = cellsIn({ ...source, left: c, right: c }).map((each) =>
        getValue(each.row, column),
      );
      const targets = cellsIn({ top: source.bottom + 1, bottom: to, left: c, right: c });
      const values = fillValues(from, targets.length);
      targets.forEach((each, index) => {
        if (canEdit(each.row, column)) entries.push({ ...each, value: values[index] });
      });
    }
    const done = write(entries);
    if (done) announce(messages.table.filled(done));
  };

  const move = (row: number, col: number) => {
    grid.api.grid.focus(
      { row: clamp(row, 0, rows - 1), col: clamp(col, 0, cols - 1) },
      { reason: "imperative" },
    );
  };

  const resizeColumn = (column: TableColumn<T>, next: number) => {
    table.setColumnWidth(column.id, next);
  };

  const headerKey = (event: KeyboardEvent, at: GridColumn<T>): boolean => {
    const mod = event.ctrlKey || event.metaKey;
    const activate = event.key === "Enter" || event.key === " ";
    if (at.kind === "select" && activate) {
      if (table.selectionMode === "multiple") table.toggleAll("page");
      return true;
    }
    const column = at.column;
    if (!column) return false;
    if (activate) {
      if (column.sortable !== false) table.toggleSort(column.id, { multi: event.shiftKey });
      return true;
    }
    if (event.altKey && event.key === "ArrowDown") {
      menus.get(column.id)?.click();
      return true;
    }
    if (!event.shiftKey || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return false;
    const forward = (event.key === "ArrowRight" ? 1 : -1) * direction();
    if (mod) {
      if (!columnReorder) return true;
      const same = table.arranged.filter(
        (each) => each.pin === table.arranged.find((e) => e.column.id === column.id)?.pin,
      );
      const index = same.findIndex((each) => each.column.id === column.id);
      const other = same[index + forward]?.column.id;
      if (other) {
        table.moveColumn(column.id, other);
        announce(messages.table.columnMoved(columnLabel(column), index + forward + 1, same.length));
        move(0, colOfId(column.id) + forward);
      }
      return true;
    }
    if (!columnResize) return true;
    const next = clamp(at.width + forward * 16, column.minWidth ?? 64, column.maxWidth ?? 1200);
    resizeColumn(column, next);
    announce(messages.table.columnWidth(columnLabel(column), next));
    return true;
  };

  const startEdit = (rowId: string, columnId: string, event?: Event) => {
    setProblem(null);
    grid.api.edit.start(cellId(rowId, columnId), {
      reason: event ? "double-click" : "imperative",
      event,
    });
  };

  const bodyKey = (event: KeyboardEvent, cell: GridCell): boolean => {
    const node = rowAt(cell.row);
    const at = columns[cell.col];
    if (!node || !at) return false;
    const mod = event.ctrlKey || event.metaKey;
    const plain = !mod && !event.shiftKey && !event.altKey;
    const column = at.column;
    const activate = event.key === "Enter" || event.key === " ";

    if (column && column.id === treeColumn && plain) {
      const forward = direction() === 1 ? "ArrowRight" : "ArrowLeft";
      const back = forward === "ArrowRight" ? "ArrowLeft" : "ArrowRight";
      const open = node.kind === "group" || node.expandable;
      if (event.key === forward && open && !node.expanded) {
        table.toggleExpanded(node.id, true);
        return true;
      }
      if (event.key === back && open && node.expanded) {
        table.toggleExpanded(node.id, false);
        return true;
      }
      if (event.key === back && node.kind === "row" && node.parentId) {
        move(rowOfId(node.parentId), cell.col);
        return true;
      }
    }
    if (node.kind === "group") {
      if (!activate || column?.id !== treeColumn) return false;
      table.toggleExpanded(node.id);
      return true;
    }
    const row = node.row;
    const editable = column ? canEdit(row, column) : false;

    // Space chooses the row; on a cell that takes text, with Shift.
    if (
      selects &&
      event.key === " " &&
      !mod &&
      (at.kind === "select" || !editable || event.shiftKey)
    ) {
      table.toggleSelected(node.id, { range: event.shiftKey && at.kind === "select" });
      return true;
    }
    if (at.kind === "select" && event.key === "Enter") {
      table.toggleSelected(node.id);
      return true;
    }
    if (column && editable) {
      if (column.type === "boolean") {
        if (activate && !mod) {
          save(node.id, column, row, !getValue(row, column));
          return true;
        }
      } else if (column.type === "enum") {
        const typed = event.key.length === 1 && !mod && event.key !== " ";
        if (event.key === "Enter" || event.key === "F2" || typed) {
          startEdit(node.id, column.id);
          return true;
        }
      } else if (grid.api.edit.keydown(event, cellId(node.id, column.id))) {
        setProblem(null);
        return true;
      }
    }
    if ((event.key === "Delete" || event.key === "Backspace") && editing_) {
      const bounds = grid.api.range.bounds(state());
      if (bounds) clearCells(bounds);
      return true;
    }
    // The physical key, so these work with an Arabic keyboard layout too.
    if (mod && event.code === "KeyZ" && editing_) {
      if (event.shiftKey) redo();
      else undo();
      return true;
    }
    if (mod && event.code === "KeyY" && editing_) {
      redo();
      return true;
    }
    if (mod && event.code === "KeyD" && editing_) {
      const bounds = grid.api.range.bounds(state());
      if (!bounds) return true;
      if (bounds.bottom > bounds.top) fill({ ...bounds, bottom: bounds.top }, bounds.bottom);
      else if (bounds.top > 1) {
        fill({ ...bounds, top: bounds.top - 1, bottom: bounds.top - 1 }, bounds.top);
      }
      return true;
    }
    if (plain && (event.key === "Enter" || event.key === "F2")) {
      const control = cellElement()?.querySelector<HTMLElement>(
        "a[href],button,input,select,[role='checkbox']",
      );
      if (!control) return false;
      if (at.kind === "actions") control.click();
      else control.focus();
      return true;
    }
    return false;
  };

  const message = (bounds: CellBounds) =>
    messages.table.rangeSelected(bounds.bottom - bounds.top + 1, bounds.right - bounds.left + 1);

  const viewport = typeof maxHeight === "number" ? maxHeight : 480;
  const grid = usePrimitive(dataGrid, {
    rows,
    cols,
    pageSize: Math.max(1, Math.floor(viewport / rowHeight) - 2),
    reveal: (cell) => {
      if (virtualRows && cell.row > 0) {
        rowWindow.virtualizer.scrollToIndex(cell.row - 1, { align: "auto" });
      }
      const at = columns[cell.col];
      if (virtualColumns && at && at.pin === null) {
        columnWindow.virtualizer.scrollToIndex(cell.col - firstFree, { align: "auto" });
      }
    },
    keyDown: (event, cell) => {
      const at = columns[cell.col];
      if (!at) return false;
      // The header stays in view, so a jump to it from far down also shows the first rows.
      const top = event.key === "Home" && (event.ctrlKey || event.metaKey);
      if (top && scroller.current) scroller.current.scrollTop = 0;
      return cell.row === 0 ? headerKey(event, at) : bodyKey(event, cell);
    },
    editValue: (id) => {
      const [rowId, columnId] = readCellId(id);
      const column = table.columns.find((each) => each.id === columnId);
      const row = table.getRow(rowId);
      return column && row ? editText(getValue(row, column), column) : "";
    },
    commit: (id, text, { reason }) => {
      const [rowId, columnId] = readCellId(id);
      const column = table.columns.find((each) => each.id === columnId);
      const row = table.getRow(rowId);
      if (!column || !row) return true;
      // Unchanged text is not read again, so a value the column would refuse can be left alone.
      if (text === editText(getValue(row, column), column)) {
        setProblem(null);
        return true;
      }
      const read = readCell(text, column, row);
      if ("error" in read) {
        const why = read.error ?? messages.table.invalidValue;
        announce(why, { priority: "assertive" });
        // Leaving the cell drops text that cannot be saved.
        setProblem(reason === "focus-out" ? null : { id, message: why });
        return reason === "focus-out";
      }
      setProblem(null);
      save(rowId, column, row, read.value);
      return true;
    },
    afterEdit: (key, shift) => {
      const active = grid.api.grid.active();
      if (!active) return;
      if (key === "Tab") move(active.row, active.col + (shift ? -1 : 1));
      else if (enterMoves === "down") move(active.row + (shift ? -1 : 1), active.col);
    },
    message,
    activate: (cell, event) => {
      const node = rowAt(cell.row);
      const column = columns[cell.col]?.column;
      if (node?.kind !== "row" || !column || !canEdit(node.row, column)) return;
      if (column.type === "boolean") return;
      startEdit(node.id, column.id, event);
    },
  });

  const state = () => grid.instance.get() as DataGridState;
  const subscribe = (listener: () => void) => grid.instance.subscribe(listener);
  const editing = React.useSyncExternalStore(
    subscribe,
    () => (grid.instance.get() as DataGridState).editing,
    () => null,
  );
  // The whole grid re-renders on a move only when something drawn here follows it.
  const follows = Boolean(statusBar || fillHandle || onActiveCellChange);
  React.useSyncExternalStore(
    subscribe,
    () => (follows ? (grid.instance.get() as DataGridState).range : null),
    () => null,
  );
  const active = React.useSyncExternalStore(
    subscribe,
    () => (follows ? (grid.instance.get() as DataGridState).active : null),
    () => null,
  );

  React.useEffect(() => {
    grid.api.clamp();
  }, [grid.api, rows, cols]);

  const activeNode = active && active.row > 0 ? rowAt(active.row) : undefined;
  const activeColumn = active ? columns[active.col]?.column : undefined;
  const activeRowId = activeNode?.kind === "row" ? activeNode.id : undefined;
  const reported = React.useRef<string>("");
  React.useEffect(() => {
    if (!onActiveCellChange) return;
    const key = activeRowId && activeColumn ? cellId(activeRowId, activeColumn.id) : "";
    const row = activeRowId ? table.getRow(activeRowId) : undefined;
    const value = row && activeColumn ? editText(getValue(row, activeColumn), activeColumn) : "";
    const signature = `${key}${value}`;
    if (signature === reported.current) return;
    reported.current = signature;
    onActiveCellChange(
      row && activeColumn && activeRowId
        ? { rowId: activeRowId, columnId: activeColumn.id, row }
        : null,
    );
  });

  React.useImperativeHandle(handleRef, () => ({
    focusCell(rowId, columnId) {
      const row = rowOfId(rowId);
      const col = colOfId(columnId);
      if (row < 1 || col < 0) return false;
      return grid.api.grid.focus({ row, col }, { reason: "imperative" });
    },
    editCell(rowId, columnId) {
      const row = rowOfId(rowId);
      const col = colOfId(columnId);
      if (row < 1 || col < 0) return;
      grid.api.grid.focus({ row, col }, { reason: "imperative" });
      startEdit(rowId, columnId);
    },
    setText(rowId, columnId, text) {
      const column = table.columns.find((each) => each.id === columnId);
      const row = table.getRow(rowId);
      if (!column || !row || !canEdit(row, column)) return false;
      if (text === editText(getValue(row, column), column)) return true;
      const read = readCell(text, column, row);
      if ("error" in read) {
        announce(read.error ?? messages.table.invalidValue, { priority: "assertive" });
        return false;
      }
      save(rowId, column, row, read.value);
      return true;
    },
    undo,
    redo,
  }));

  // ---- Windows ----------------------------------------------------------------------------------

  const activeAt = () => (grid.instance.get() as DataGridState).active;
  const editingAt = editing ? readCellId(editing) : null;
  const kept = [(activeAt()?.row ?? 0) - 1, editingAt ? rowOfId(editingAt[0]) - 1 : -1].filter(
    (at) => at >= 0,
  );
  const rowWindow = useWindow(scroller, {
    on: virtualRows,
    horizontal: false,
    margin: rowHeight,
    sizes: { count: nodes.length, of: () => rowHeight, signature: String(rowHeight) },
    keep: kept,
  });
  const columnWindow = useWindow(scroller, {
    on: virtualColumns,
    horizontal: true,
    margin: pinnedStart,
    sizes: {
      count: free.length,
      of: (index) => free[index]?.width ?? TYPE_WIDTH.text,
      signature: free.map((each) => each.width).join(),
    },
    keep: [(activeAt()?.col ?? -1) - firstFree],
  });

  const slots: (Slot | "fill")[] = [];
  columns.forEach((each, at) => {
    if (each.pin === "start") slots.push({ at });
  });
  if (virtualColumns) {
    for (const each of windowOf(
      columnWindow.items,
      free.length,
      (index) => free[index]!.width,
      12,
    )) {
      slots.push(
        typeof each === "number"
          ? { at: firstFree + each }
          : { gap: `gap-${each.from}`, width: each.size },
      );
    }
  } else {
    columns.forEach((each, at) => {
      if (each.pin === null) slots.push({ at });
    });
  }
  // The room left over when the columns are narrower than the grid.
  slots.push("fill");
  columns.forEach((each, at) => {
    if (each.pin === "end") slots.push({ at });
  });

  const bodyEntries = virtualRows
    ? windowOf(rowWindow.items, nodes.length, () => rowHeight, 30)
    : nodes.map((_, index) => index);

  // ---- Clipboard --------------------------------------------------------------------------------

  const fromControl = (event: React.ClipboardEvent) =>
    Boolean((event.target as HTMLElement).closest("input,textarea,[contenteditable='true']"));

  const copyText = (bounds: CellBounds): string => {
    const lines: string[][] = [];
    for (let r = bounds.top; r <= bounds.bottom; r++) {
      const node = rowAt(r);
      const line: string[] = [];
      for (let c = bounds.left; c <= bounds.right; c++) {
        const column = columns[c]?.column;
        if (!column) continue;
        if (r === 0) line.push(guardFormula(columnLabel(column)));
        else if (node?.kind === "row") {
          const value = getValue(node.row, column);
          // Numbers and dates go as they are stored, so a spreadsheet reads them.
          const raw = column.type === "number" || column.type === "date";
          line.push(
            guardFormula(
              raw ? editText(value, column) : formatValue(value, column, node.row, table.format),
            ),
          );
        }
      }
      if (line.length > 0) lines.push(line);
    }
    return cellsToText(lines);
  };

  const copy = (event: React.ClipboardEvent): CellBounds | null => {
    if (fromControl(event)) return null;
    const bounds = grid.api.range.bounds(state());
    if (!bounds) return null;
    const text = copyText(bounds);
    event.clipboardData.setData("text/plain", text);
    event.preventDefault();
    announce(
      messages.table.copied((bounds.bottom - bounds.top + 1) * (bounds.right - bounds.left + 1)),
    );
    return bounds;
  };

  const paste = (event: React.ClipboardEvent) => {
    if (!editing_ || fromControl(event)) return;
    const bounds = grid.api.range.bounds(state());
    const text = event.clipboardData.getData("text/plain").replace(/\r?\n$/, "");
    if (!bounds || bounds.top < 1 || text === "") return;
    event.preventDefault();
    const block = textToCells(text).map((line) =>
      line.map((each) => (/^'[=+\-@＝＋－＠]/.test(each) ? each.slice(1) : each)),
    );
    const single = block.length === 1 && block[0]!.length === 1;
    const targets = columns.flatMap((each, at) => (each.column && at >= bounds.left ? [at] : []));
    const entries: { rowId: string; row: T; column: TableColumn<T>; value: unknown }[] = [];
    let skipped = 0;
    const put = (r: number, c: number, raw: string) => {
      const node = rowAt(r);
      const column = columns[c]?.column;
      if (node?.kind !== "row" || !column || !canEdit(node.row, column)) {
        skipped += 1;
        return;
      }
      const read = readCell(raw, column, node.row);
      if ("error" in read) skipped += 1;
      else entries.push({ rowId: node.id, row: node.row, column, value: read.value });
    };
    if (single) {
      for (const each of cellsIn(bounds)) put(each.r, each.c, block[0]![0]!);
    } else {
      block.forEach((line, down) => {
        line.forEach((raw, across) => {
          const c = targets[across];
          if (c === undefined || bounds.top + down >= rows) skipped += 1;
          else put(bounds.top + down, c, raw);
        });
      });
      const last = targets[Math.min(targets.length, block[0]!.length) - 1];
      if (last !== undefined) {
        grid.api.range.select({
          anchor: { row: bounds.top, col: bounds.left },
          end: { row: Math.min(rows - 1, bounds.top + block.length - 1), col: last },
        });
      }
    }
    write(entries);
    announce(
      skipped
        ? `${messages.table.pasted(entries.length)}. ${messages.table.skipped(skipped)}`
        : messages.table.pasted(entries.length),
    );
  };

  // ---- Fill handle and header dragging ----------------------------------------------------------

  const [fillTo, setFillTo] = React.useState<number | null>(null);
  const [drag, setDrag] = React.useState<{ id: string; over: string } | null>(null);
  const [pressed] = React.useState(() => new Press<{ id: string; header: HTMLElement }>());
  const [resized] = React.useState(() => new Press<number>());
  const bounds = follows ? grid.api.range.bounds(state()) : null;

  const under = (event: React.PointerEvent, selector: string) =>
    document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>(selector);

  const fillPointer = bounds && {
    onPointerDown: (event: React.PointerEvent<HTMLElement>) => {
      event.preventDefault();
      event.stopPropagation();
      event.currentTarget.setPointerCapture(event.pointerId);
      setFillTo(bounds.bottom);
    },
    onPointerMove: (event: React.PointerEvent<HTMLElement>) => {
      if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
      const row = Number(under(event, "[data-grid-row]")?.dataset.gridRow);
      if (row) setFillTo(Math.max(bounds.bottom, row));
    },
    onPointerUp: () => {
      if (fillTo !== null && fillTo > bounds.bottom) {
        fill(bounds, fillTo);
        grid.api.range.select({
          anchor: { row: bounds.top, col: bounds.left },
          end: { row: fillTo, col: bounds.right },
        });
      }
      setFillTo(null);
    },
    onPointerCancel: () => setFillTo(null),
  };

  const headerDrag = (column: TableColumn<T>) => ({
    onPointerDown: (event: React.PointerEvent<HTMLElement>) => {
      if (!columnReorder || event.button !== 0 || event.pointerType === "touch") return;
      if ((event.target as Element).closest("[data-grid-resize],[aria-haspopup]")) return;
      pressed.start(event.clientX, { id: column.id, header: event.currentTarget });
      // Let go anywhere, and the press is over.
      window.addEventListener("pointerup", () => pressed.end(), { once: true });
    },
    onPointerMove: (event: React.PointerEvent<HTMLElement>) => {
      // A quick move can reach another header first, so the column is the one that was pressed.
      const press = pressed.read();
      if (!press) return;
      const { id, header } = press.source;
      if (!header.hasPointerCapture(event.pointerId)) {
        if (event.buttons !== 1 || Math.abs(event.clientX - press.x) < 6) return;
        header.setPointerCapture(event.pointerId);
      }
      const over = under(event, "th[data-column-id]")?.dataset.columnId ?? id;
      setDrag({ id, over });
    },
    onPointerUp: () => {
      if (drag && drag.id !== drag.over) table.moveColumn(drag.id, drag.over);
      setDrag(null);
    },
    onPointerCancel: () => {
      pressed.end();
      setDrag(null);
    },
  });

  const resizeHandle = (column: TableColumn<T>, width: number) => {
    return (
      <span
        aria-hidden="true"
        data-grid-resize=""
        className="absolute inset-y-0 end-0 z-(--ok-z-raised) w-2 cursor-col-resize touch-none rounded-full select-none hover:bg-(--ok-fill-3) active:bg-(--ok-fill-4)"
        onPointerDown={(event) => {
          event.preventDefault();
          event.stopPropagation();
          event.currentTarget.setPointerCapture(event.pointerId);
          resized.start(event.clientX, width);
        }}
        onPointerMove={(event) => {
          const start = resized.read();
          if (!start) return;
          resizeColumn(column, start.source + (event.clientX - start.x) * direction());
        }}
        onPointerUp={() => resized.end()}
        onPointerCancel={() => resized.end()}
      />
    );
  };

  // ---- Controls inside cells keep out of the tab order ------------------------------------------

  React.useLayoutEffect(() => {
    const controls = scroller.current?.querySelectorAll<HTMLElement>(
      "[data-grid-cell] :is(a[href],button,input,select,textarea,[tabindex]):not([data-grid-editor])",
    );
    for (const control of controls ?? []) control.tabIndex = -1;
  });

  // ---- Drawing ----------------------------------------------------------------------------------

  const offset = table.paginated ? table.pageIndex * table.pageSize : 0;
  const rowCount = (table.paginated || table.manual ? table.totalCount : nodes.length) + 1;
  const footed =
    !stated &&
    columns.some(({ column }) => column && (column.footer !== undefined || column.aggregate));

  const pinProps = (each: GridColumn<T>) => ({
    pin: each.pin ?? undefined,
    pinOffset: each.offset,
  });

  const cellClass = cn(
    "group/gridcell overflow-hidden text-ellipsis whitespace-nowrap",
    "focus:[--ok-table-row:var(--ok-fill-3)] data-selected:[--ok-table-row:var(--ok-fill-3)]",
    CONTROL_FOCUS_INSET.soft,
  );

  const spacer = (slot: Exclude<Slot | "fill", { at: number }>, header = false) => {
    const Tag = header ? TableHead : TableCell;
    return (
      <Tag
        key={slot === "fill" ? "fill" : slot.gap}
        aria-hidden="true"
        role="presentation"
        className="p-0"
      />
    );
  };

  // Rows and cells are keyed by their place, as their ids are: the behavior knows a cell by
  // where it is. What is drawn inside is keyed by the row and column it shows.
  const headerRow = (
    <TableRow aria-rowindex={1} data-grid-row={0}>
      {slots.map((slot) => {
        if (slot === "fill" || "gap" in slot) return spacer(slot, true);
        const each = columns[slot.at]!;
        const column = each.column;
        return (
          <Cell
            key={slot.at}
            row={0}
            col={slot.at}
            id={`${uid}0:${slot.at}`}
            data-grid-cell=""
            aria-colindex={slot.at + 1}
            aria-sort={column && column.sortable !== false ? sortOf(table, column.id) : undefined}
            data-column-id={column?.id}
            {...(column ? headerDrag(column) : null)}
            render={
              <TableHead
                {...pinProps(each)}
                align={column ? columnAlign(column) : undefined}
                className={cn(
                  "group/gridcell select-none",
                  !each.pin && "relative",
                  CONTROL_FOCUS_INSET.soft,
                  drag &&
                    drag.over === column?.id &&
                    drag.id !== drag.over &&
                    "[--ok-table-row:var(--ok-fill-3)]",
                  drag && drag.id === column?.id && "opacity-(--ok-disabled-opacity)",
                )}
              />
            }
          >
            {each.kind === "number" ? (
              <span className="sr-only">{messages.table.rowNumbers}</span>
            ) : each.kind === "actions" ? (
              <span className="sr-only">{messages.table.actionsColumn}</span>
            ) : each.kind === "select" ? (
              table.selectionMode === "multiple" ? (
                <Checkbox
                  tabIndex={-1}
                  aria-label={
                    table.paginated ? messages.table.selectPage : messages.table.selectAll
                  }
                  checked={table.pageState === "mixed" ? "indeterminate" : table.pageState}
                  disabled={table.pageIds.length === 0}
                  onCheckedChange={(checked) => table.toggleAll("page", checked === true)}
                />
              ) : (
                <span className="sr-only">{messages.table.selectionColumn}</span>
              )
            ) : column ? (
              <>
                <TableColumnHeader
                  table={table}
                  column={column}
                  pin={each.pin}
                  menu={columnMenu}
                  inGrid
                  menuRef={(element) => {
                    if (element) menus.set(column.id, element);
                    else menus.delete(column.id);
                  }}
                />
                {columnResize ? resizeHandle(column, each.width) : null}
              </>
            ) : null}
          </Cell>
        );
      })}
    </TableRow>
  );

  const editor = (rowId: string, column: TableColumn<T>, row: T, name: string) => {
    const id = cellId(rowId, column.id);
    const label = messages.table.editCell(columnLabel(column), name);
    if (column.type === "enum") {
      return (
        <ChoiceEditor
          label={label}
          options={column.options ?? []}
          value={String(getValue(row, column) ?? "")}
          onValueChange={(value) => save(rowId, column, row, value)}
          onClose={() => {
            if (state().editing !== id) return;
            grid.api.edit.cancel();
            move(rowOfId(rowId), colOfId(column.id));
          }}
        />
      );
    }
    const wrong = problem?.id === id ? problem.message : null;
    return (
      <>
        <Editor
          render={
            <Input
              variant="bare"
              size="sm"
              fullWidth
              type={column.type === "date" ? "date" : "text"}
              inputMode={column.type === "number" ? "decimal" : undefined}
              dir={column.type === "number" || column.type === "date" ? "ltr" : "auto"}
              className={column.type === "number" ? "text-end tabular-nums" : undefined}
            />
          }
          data-grid-editor=""
          aria-label={label}
          aria-invalid={wrong ? true : undefined}
          aria-describedby={wrong ? problemId : undefined}
          onInput={() => setProblem(null)}
        />
        {wrong ? (
          <span
            id={problemId}
            className="ok-step-xs absolute start-1 top-full z-(--ok-z-float) rounded-(--ok-radius-control) border border-(--ok-edge-overlay) bg-(--ok-surface-float) px-2 py-1 text-destructive-text shadow-lg ok-edge-contrast"
          >
            {wrong}
          </span>
        ) : null}
      </>
    );
  };

  const bodyRow = (index: number) => {
    const node = nodes[index]!;
    const row = index + 1;
    const group = node.kind === "group" ? node : null;
    const item = node.kind === "row" ? node : null;
    const open = group ? true : Boolean(item!.expandable);
    const name = group
      ? formatValue(
          group.value,
          table.columns.find((each) => each.id === group.columnId)!,
          group.rows[0]!,
          table.format,
        ) || "—"
      : tableRowName(table, item!.row, messages.table.rowName(offset + row));
    const selected = !group && selects && table.isSelected(node.id);
    const branch = table.isTree && item;
    return (
      <TableRow
        key={row}
        selected={selected}
        data-grid-row={row}
        data-row-id={node.id}
        aria-rowindex={offset + row + 1}
        aria-selected={selects && !group ? selected : undefined}
        aria-level={branch ? branch.depth + 1 : undefined}
        aria-posinset={branch ? branch.posInSet : undefined}
        aria-setsize={branch ? branch.setSize : undefined}
        aria-expanded={group || (branch && open) ? Boolean(node.expanded) : undefined}
        className={striped && index % 2 === 1 ? "[--ok-table-row:var(--ok-fill-1)]" : undefined}
      >
        {slots.map((slot) => {
          if (slot === "fill" || "gap" in slot) return spacer(slot);
          const each = columns[slot.at]!;
          const column = each.column;
          const isName = nameAt === slot.at;
          const editable = item && column ? canEdit(item.row, column) : false;
          const isEditing = Boolean(column) && editing === cellId(node.id, column!.id);
          const corner =
            fillHandle &&
            editing_ &&
            bounds &&
            row === bounds.bottom &&
            slot.at === bounds.right &&
            column;
          const filling =
            fillTo !== null &&
            bounds &&
            row > bounds.bottom &&
            row <= fillTo &&
            slot.at >= bounds.left &&
            slot.at <= bounds.right;
          let content: React.ReactNode = null;
          if (each.kind === "number") {
            content = <span className="text-muted-foreground">{count.format(offset + row)}</span>;
          } else if (each.kind === "select") {
            content = !item ? null : (
              <TableRowCheckbox table={table} id={node.id} name={name} tabIndex={-1} />
            );
          } else if (each.kind === "actions") {
            content =
              !item || !rowActions ? null : (
                <TableRowActions
                  table={table}
                  row={item.row}
                  name={name}
                  rowActions={rowActions}
                  tabIndex={-1}
                />
              );
          } else if (column) {
            if (isEditing && item) content = editor(node.id, column, item.row, name);
            else if (group) {
              if (column.id !== treeColumn && column.aggregate) {
                const sum = aggregateValues(
                  group.rows.map((item) => getValue(item, column)),
                  column.aggregate,
                );
                content = formatValue(sum, column, group.rows[0]!, table.format);
              }
            } else if (column.type === "boolean" && editable && !column.cell) {
              content = (
                <Checkbox
                  tabIndex={-1}
                  aria-label={messages.table.editCell(columnLabel(column), name)}
                  checked={Boolean(getValue(item!.row, column))}
                  onCheckedChange={(checked) => save(node.id, column, item!.row, checked === true)}
                />
              );
            } else content = tableCellContent(table, column, item!.row, node.id);
            if (column.id === treeColumn) {
              const busy = item && rowBusy?.(item.row);
              content = (
                <span
                  className="flex min-w-0 items-center gap-1"
                  style={{ paddingInlineStart: `${node.depth * 1.25}rem` }}
                >
                  {busy ? (
                    <span className="inline-flex size-6 shrink-0 items-center justify-center">
                      <Loader size="sm" label={messages.table.loading} />
                    </span>
                  ) : open ? (
                    <TableDisclosure
                      tabIndex={-1}
                      expanded={Boolean(node.expanded)}
                      label={
                        node.expanded
                          ? messages.table.collapseRow(name)
                          : messages.table.expandRow(name)
                      }
                      onPress={() => table.toggleExpanded(node.id)}
                    />
                  ) : (
                    <span aria-hidden="true" className="size-6 shrink-0" />
                  )}
                  <span className={cn("min-w-0 truncate", group && "font-medium")}>
                    {group ? `${name} (${count.format(group.rows.length)})` : content}
                  </span>
                  {item ? rowNote?.(item.row) : null}
                </span>
              );
            }
          }
          const align = column ? columnAlign(column) : each.kind === "number" ? "end" : "start";
          return (
            <Cell
              key={slot.at}
              row={row}
              col={slot.at}
              id={`${uid}${row}:${slot.at}`}
              data-grid-cell=""
              aria-colindex={slot.at + 1}
              aria-readonly={editing_ && column && !editable ? true : undefined}
              data-editable={editable ? "" : undefined}
              data-editing={isEditing ? "" : undefined}
              render={
                isName ? (
                  <TableHead
                    scope="row"
                    {...pinProps(each)}
                    align={align}
                    className={cn(
                      cellClass,
                      !each.pin && "relative",
                      isEditing && "overflow-visible px-1",
                    )}
                  />
                ) : (
                  <TableCell
                    {...pinProps(each)}
                    align={align}
                    numeric={column?.type === "number" || each.kind === "number"}
                    className={cn(
                      cellClass,
                      !each.pin && "relative",
                      isEditing && "overflow-visible px-1",
                      filling && "[--ok-table-row:var(--ok-fill-2)]",
                    )}
                  />
                )
              }
            >
              <React.Fragment key={`${node.id} ${each.key}`}>{content}</React.Fragment>
              {corner && fillPointer ? (
                <span
                  aria-hidden="true"
                  title={messages.table.fillHandle}
                  className="absolute end-0 bottom-0 z-(--ok-z-raised) size-2.5 cursor-crosshair touch-none rounded-ss-(--ok-radius-check) bg-foreground"
                  {...fillPointer}
                />
              ) : null}
            </Cell>
          );
        })}
      </TableRow>
    );
  };

  const body = stated ? (
    loading ? (
      Array.from({ length: loadingRows ?? 8 }, (_, row) => (
        <TableRow key={row} aria-hidden="true">
          {slots.map((slot) =>
            slot === "fill" || "gap" in slot ? (
              spacer(slot)
            ) : (
              <TableCell key={slot.at}>
                <Skeleton className={cn("h-4", (row + slot.at) % 3 === 0 ? "w-3/5" : "w-4/5")} />
              </TableCell>
            ),
          )}
        </TableRow>
      ))
    ) : (
      <TableRow>
        <TableCell colSpan={slots.length}>
          <div className="sticky start-0 max-w-[100cqi]">
            <TableState
              table={table}
              failed={failed}
              error={props.error}
              onRetry={props.onRetry}
              empty={props.empty}
            />
          </div>
        </TableCell>
      </TableRow>
    )
  ) : (
    bodyEntries.map((entry) =>
      typeof entry === "number" ? (
        bodyRow(entry)
      ) : (
        <tr key={`gap-${entry.from}`} aria-hidden="true" role="presentation">
          <td colSpan={slots.length} className="p-0" style={{ height: entry.size }} />
        </tr>
      ),
    )
  );

  const element = usePart(
    grid,
    "root",
    {},
    {
      role: table.isTree || table.isGrouped ? "treegrid" : "grid",
      "aria-label": props["aria-label"],
      "aria-describedby": instructions,
      "aria-rowcount": rowCount,
      "aria-colcount": cols,
      "aria-multiselectable": true,
      "aria-busy": loading || refreshing || undefined,
      onCopy: copy,
      onCut: (event: React.ClipboardEvent<HTMLTableElement>) => {
        const cut = copy(event);
        if (cut && editing_) clearCells(cut);
      },
      onPaste: paste,
      render: <Table bare density={density} stickyHeader className="table-fixed" />,
      style: { minWidth: total, "--ok-table-h": `${rowHeight}px` } as React.CSSProperties,
      children: (
        <>
          <colgroup>
            {slots.map((slot) =>
              slot === "fill" ? (
                <col key="fill" />
              ) : "gap" in slot ? (
                <col key={slot.gap} style={{ width: slot.width }} />
              ) : (
                <col key={columns[slot.at]!.key} style={{ width: columns[slot.at]!.width }} />
              ),
            )}
          </colgroup>
          <TableHeader>{headerRow}</TableHeader>
          <TableBody
            className={cn(
              "select-none transition-opacity duration-(--ok-dur-hover)",
              refreshing && !loading && "opacity-(--ok-disabled-opacity)",
            )}
          >
            {body}
          </TableBody>
          {footed ? (
            <TableFooter>
              <TableRow aria-rowindex={rowCount + 1}>
                {slots.map((slot) => {
                  if (slot === "fill" || "gap" in slot) return spacer(slot);
                  const each = columns[slot.at]!;
                  return (
                    <TableCell
                      key={each.key}
                      {...pinProps(each)}
                      aria-colindex={slot.at + 1}
                      align={each.column ? columnAlign(each.column) : undefined}
                      numeric={each.column?.type === "number"}
                      className="truncate"
                    >
                      {each.column ? tableColumnFooter(table, each.column) : null}
                    </TableCell>
                  );
                })}
              </TableRow>
            </TableFooter>
          ) : null}
        </>
      ),
    },
    "table",
  );

  // Totals of the numbers inside the chosen rectangle.
  const numbers =
    statusBar && bounds
      ? cellsIn(bounds).flatMap((each) => {
          const value = getValue(each.row, each.column);
          return typeof value === "number" && Number.isFinite(value) ? [value] : [];
        })
      : [];
  const chosen = statusBar && bounds ? cellsIn(bounds).length : 0;

  return (
    <div data-slot="data-grid" className={cn("flex w-full min-w-0 flex-col gap-3", className)}>
      <TableToolbar
        {...props}
        className={undefined}
        density={density}
        onDensityChange={(next: TableDensity) => {
          setOwnDensity(next);
          props.onDensityChange?.(next);
        }}
      />
      {selects ? <TableBulkBar table={table}>{bulkActions}</TableBulkBar> : null}
      <p id={instructions} className="sr-only">
        {messages.table.gridInstructions}
      </p>
      <div
        ref={scroller}
        data-slot="data-grid-scroller"
        className="@container relative w-full overflow-auto rounded-(--ok-radius-control)"
        style={{
          maxHeight,
          height,
          scrollPaddingBlockStart: rowHeight,
          scrollPaddingInlineStart: pinnedStart,
          scrollPaddingInlineEnd: pinnedEnd,
        }}
      >
        {element}
      </div>
      {statusBar ? (
        <div
          data-slot="data-grid-status"
          className="ok-text ok-step-xs flex min-h-5 flex-wrap items-center justify-end gap-x-4 gap-y-1 text-muted-foreground tabular-nums"
        >
          {chosen > 1 ? (
            <span>
              {messages.table.count}: {count.format(chosen)}
            </span>
          ) : null}
          {numbers.length > 1
            ? (["sum", "average", "min", "max"] as const).map((kind) => (
                <span key={kind}>
                  {kind === "min"
                    ? messages.table.lowest
                    : kind === "max"
                      ? messages.table.highest
                      : messages.table[kind]}
                  : {count.format(aggregateValues(numbers, kind) as number)}
                </span>
              ))
            : null}
        </div>
      ) : null}
      {table.paginated && !loading && table.totalCount > 0 ? (
        <TablePagination table={table} pageSizes={pageSizes} name={props["aria-label"]} />
      ) : null}
      <TableAnnouncer table={table} />
    </div>
  );
}

/**
 * A table you move around cell by cell, as in a spreadsheet: one tab stop, the arrows, a
 * rectangle of chosen cells with copy and paste, editing in place with undo, columns that
 * resize, move and pin, and only what is in view drawn.
 */
function DataGrid<T>(props: DataGridProps<T>) {
  const table = useTable<T>({ keepOrder: true, ...props });
  return <DataGridView {...props} table={table} />;
}

export { DataGrid, DataGridView };
export type { DataGridActiveCell, DataGridHandle, DataGridProps, DataGridViewProps };
