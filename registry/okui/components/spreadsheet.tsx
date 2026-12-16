// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import {
  DataGridView,
  type DataGridActiveCell,
  type DataGridHandle,
  type DataGridViewProps,
} from "@/components/okui/data-grid";
import { Icon } from "@/components/okui/icon";
import { Input } from "@/components/okui/input";
import { useMessages } from "@/hooks/okui/use-messages";
import { useTable } from "@/hooks/okui/use-table";
import { toWesternDigits } from "@/lib/okui/digits";
import { AddIcon } from "@/lib/okui/icons/add";
import type { TableCellChange, TableColumn } from "@/lib/okui/table-core";
import { cn } from "@/lib/utils";

type SheetRow = { id: string; at: number; cells: readonly string[] };

type SpreadsheetProps = Pick<
  DataGridViewProps<SheetRow>,
  | "maxHeight"
  | "height"
  | "density"
  | "defaultDensity"
  | "densityMenu"
  | "exportable"
  | "toolbar"
  | "fillHandle"
  | "statusBar"
  | "readOnly"
> & {
  /** The text of every cell, row by row. Rows and cells left out are empty. */
  value?: string[][];
  defaultValue?: string[][];
  onValueChange?: (value: string[][]) => void;
  /** The least number of rows. */
  rows?: number;
  /** The least number of columns. */
  columns?: number;
  /** The field over the grid that shows and edits the active cell. On by default. */
  formulaBar?: boolean;
  /** A button that adds a row at the end. */
  addRows?: boolean;
  "aria-label": string;
  className?: string;
};

/** `A`, `B` … `Z`, `AA`, `AB`, as spreadsheets name their columns. */
function columnName(index: number): string {
  let name = "";
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) {
    name = String.fromCharCode(65 + ((n - 1) % 26)) + name;
  }
  return name;
}

/** A number for text that is exactly one, so totals and fills can use it; else the text. */
function cellValue(text: string): string | number {
  const western = toWesternDigits(text);
  const number = Number(western);
  return western !== "" && String(number) === western ? number : text;
}

const sheetColumns = (count: number): TableColumn<SheetRow>[] =>
  Array.from({ length: count }, (_, at) => ({
    id: columnName(at),
    accessor: (row) => cellValue(row.cells[at] ?? ""),
    setValue: (row, value) => {
      const cells = Array.from(
        { length: Math.max(row.cells.length, at + 1) },
        (_, index) => row.cells[index] ?? "",
      );
      cells[at] = value === null || value === undefined ? "" : String(value);
      return { ...row, cells };
    },
    cell: ({ value, text }) =>
      typeof value === "number" ? (
        <span className="block text-end tabular-nums">{text}</span>
      ) : (
        text
      ),
    editable: true,
    sortable: false,
    hideable: false,
    width: 112,
  }));

const rowId = (row: SheetRow) => row.id;

/**
 * A sheet of cells named by column letter and row number: type to write, choose rectangles, copy
 * and paste with other spreadsheets, fill down, undo, and see totals of what is chosen. It holds
 * text; it has no formulas.
 */
function Spreadsheet(props: SpreadsheetProps) {
  const {
    onValueChange,
    rows = 20,
    columns = 8,
    formulaBar = true,
    addRows,
    readOnly,
    fillHandle = true,
    statusBar = true,
    className,
  } = props;
  const messages = useMessages();
  const [own, setOwn] = React.useState<string[][]>(() => props.defaultValue ?? []);
  const value = props.value ?? own;
  const [extra, setExtra] = React.useState(0);
  const handle = React.useRef<DataGridHandle>(null);

  const rowCount = Math.max(rows + extra, value.length);
  const columnCount = value.reduce((most, row) => Math.max(most, row.length), columns);
  const sheet = React.useMemo<SheetRow[]>(
    () =>
      Array.from({ length: rowCount }, (_, at) => ({
        id: String(at + 1),
        at,
        cells: value[at] ?? [],
      })),
    [rowCount, value],
  );
  const shape = React.useMemo(() => sheetColumns(columnCount), [columnCount]);
  const table = useTable<SheetRow>({ data: sheet, columns: shape, getRowId: rowId });

  const change = (changes: TableCellChange<SheetRow>[]) => {
    const next = value.slice();
    for (const each of changes) {
      const column = shape.find((one) => one.id === each.columnId);
      const row = sheet[Number(each.rowId) - 1];
      if (!column?.setValue || !row) continue;
      while (next.length <= row.at) next.push([]);
      next[row.at] = column.setValue({ ...row, cells: next[row.at]! }, each.value).cells.slice();
    }
    setOwn(next);
    onValueChange?.(next);
  };

  // ---- Formula bar ------------------------------------------------------------------------------

  const [active, setActive] = React.useState<DataGridActiveCell<SheetRow> | null>(null);
  const [draft, setDraft] = React.useState<string | null>(null);
  const at = active ? shape.findIndex((column) => column.id === active.columnId) : -1;
  const stored = active ? (sheet[Number(active.rowId) - 1]?.cells[at] ?? "") : "";
  const name = active ? `${active.columnId}${active.rowId}` : "";

  const commit = () => {
    if (draft === null || !active) return;
    handle.current?.setText(active.rowId, active.columnId, draft);
    setDraft(null);
  };

  return (
    <div data-slot="spreadsheet" className={cn("flex w-full min-w-0 flex-col gap-2", className)}>
      {formulaBar ? (
        <div className="flex items-center gap-2">
          <span
            dir="ltr"
            aria-hidden="true"
            className="ok-step-sm flex h-(--ok-control-sm) min-w-14 items-center justify-center rounded-(--ok-radius-control) bg-(--ok-fill-2) px-2 font-medium tabular-nums"
          >
            {name || "—"}
          </span>
          <Input
            size="sm"
            fullWidth
            dir="auto"
            aria-label={messages.table.cellValue(name)}
            disabled={!active || readOnly}
            value={draft ?? stored}
            onValueChange={setDraft}
            onBlur={commit}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing || !active) return;
              if (event.key === "Enter") {
                event.preventDefault();
                commit();
                handle.current?.focusCell(active.rowId, active.columnId);
              } else if (event.key === "Escape") {
                event.preventDefault();
                setDraft(null);
                handle.current?.focusCell(active.rowId, active.columnId);
              }
            }}
          />
        </div>
      ) : null}
      <DataGridView
        {...props}
        className={undefined}
        table={table}
        handleRef={handle}
        rowNumbers
        striped
        columnMenu={false}
        columnReorder={false}
        fillHandle={fillHandle && !readOnly}
        statusBar={statusBar}
        onCellsChange={change}
        onActiveCellChange={(cell) => {
          setDraft(null);
          setActive(cell);
        }}
        toolbar={
          addRows || props.toolbar ? (
            <>
              {typeof props.toolbar === "function" ? props.toolbar(table) : props.toolbar}
              {addRows ? (
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={readOnly}
                  onClick={() => setExtra(rowCount - rows + 1)}
                >
                  <Icon icon={AddIcon} data-icon="inline-start" />
                  {messages.table.addRow}
                </Button>
              ) : null}
            </>
          ) : undefined
        }
      />
    </div>
  );
}

export { columnName, Spreadsheet };
export type { SheetRow, SpreadsheetProps };
