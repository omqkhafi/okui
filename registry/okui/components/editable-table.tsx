// SPDX-License-Identifier: Apache-2.0
"use client";

import { announce } from "@ui-sdk/core";
import * as React from "react";

import { Button } from "@/components/okui/button";
import { Checkbox } from "@/components/okui/checkbox";
import { DataTableView, type DataTableViewProps } from "@/components/okui/data-table";
import { Icon } from "@/components/okui/icon";
import { Input } from "@/components/okui/input";
import { Loader } from "@/components/okui/loader";
import { Select, SelectContent, SelectTrigger } from "@/components/okui/select";
import { tableRowName } from "@/components/okui/table-tools";
import { useMessages } from "@/hooks/okui/use-messages";
import { useTable, type UseTableOptions } from "@/hooks/okui/use-table";
import { AddIcon } from "@/lib/okui/icons/add";
import {
  columnLabel,
  editText,
  getValue,
  isEditable,
  readCell,
  setValue,
  type TableColumn,
} from "@/lib/okui/table-core";
import { cn } from "@/lib/utils";

type EditableTableProps<T> = Omit<UseTableOptions<T>, "getRowId" | "getChildren" | "groupBy"> &
  Omit<DataTableViewProps<T>, "table" | "rowActions" | "onRowOpen"> & {
    /** A stable id of a row. */
    getRowId: (row: T) => string;
    /** The rows after a save, an add or a delete. */
    onDataChange: (next: T[]) => void;
    /** A blank row, with an id of its own. Without it there is no button that adds one. */
    createRow?: () => T;
    /** Saves a row, such as to a server. A rejection keeps the row open with the failure. */
    onRowSave?: (row: T, details: { isNew: boolean; previous?: T }) => unknown;
    /** Removes a row. A rejection keeps it. */
    onRowDelete?: (row: T) => unknown;
    /** Rows can be deleted, with a way to take it back. On by default. */
    deletable?: boolean;
    /** Checks a whole row: messages by column id refuse it. */
    validateRow?: (row: T) => Record<string, string> | null | undefined;
  };

type Value = string | boolean;

type Draft<T> = {
  id: string;
  row: T;
  isNew: boolean;
  values: Record<string, Value>;
  errors: Record<string, string>;
  saving: boolean;
  failed: boolean;
};

type Editing<T> = {
  draft: Draft<T> | null;
  set: (columnId: string, value: Value) => void;
  start: (row: T, id: string) => void;
  save: () => void;
  cancel: () => void;
  remove: (row: T, id: string) => void;
  deletable: boolean;
};

const EditingContext = React.createContext<Editing<unknown> | null>(null);
const useEditing = <T,>() => React.useContext(EditingContext) as unknown as Editing<T>;

const ACTIONS = "__actions";

const draftOf = <T,>(
  row: T,
  id: string,
  isNew: boolean,
  columns: readonly TableColumn<T>[],
): Draft<T> => ({
  id,
  row,
  isNew,
  values: Object.fromEntries(
    columns
      .filter((column) => isEditable(column, row))
      .map((column) => {
        const value = getValue(row, column);
        if (column.type === "boolean") return [column.id, Boolean(value)];
        if (column.type === "enum") return [column.id, String(value ?? "")];
        return [column.id, editText(value, column)];
      }),
  ),
  errors: {},
  saving: false,
  failed: false,
});

/** The field of one column in the row being edited. */
function Field<T>({ column, name }: { column: TableColumn<T>; name: string }) {
  const editing = useEditing<T>();
  const messages = useMessages();
  const id = React.useId();
  const draft = editing.draft!;
  const value = draft.values[column.id];
  const error = draft.errors[column.id];
  const label = messages.table.editCell(columnLabel(column), name);
  const shared = {
    "data-edit-field": "",
    "aria-label": label,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? id : undefined,
    disabled: draft.saving,
  };
  return (
    <span className="flex min-w-24 flex-col gap-1">
      {column.type === "boolean" ? (
        <Checkbox
          {...shared}
          checked={Boolean(value)}
          onCheckedChange={(checked) => editing.set(column.id, checked === true)}
        />
      ) : column.type === "enum" ? (
        <Select
          items={[...(column.options ?? [])]}
          value={String(value ?? "")}
          onValueChange={(next) => editing.set(column.id, String(next))}
          size="sm"
          fullWidth
          disabled={draft.saving}
          invalid={Boolean(error)}
        >
          <SelectTrigger {...shared} />
          <SelectContent />
        </Select>
      ) : (
        <Input
          {...shared}
          size="sm"
          fullWidth
          type={column.type === "date" ? "date" : "text"}
          inputMode={column.type === "number" ? "decimal" : undefined}
          dir={column.type === "number" || column.type === "date" ? "ltr" : "auto"}
          className={column.type === "number" ? "text-end tabular-nums" : undefined}
          value={String(value ?? "")}
          onValueChange={(next) => editing.set(column.id, next)}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === "Enter") {
              event.preventDefault();
              editing.save();
            } else if (event.key === "Escape") {
              event.preventDefault();
              editing.cancel();
            }
          }}
        />
      )}
      {error ? (
        <span id={id} className="text-xs text-destructive-text">
          {error}
        </span>
      ) : null}
    </span>
  );
}

function CellValue<T>({
  column,
  rowId,
  name,
  children,
}: {
  column: TableColumn<T>;
  rowId: string;
  name: string;
  children: React.ReactNode;
}) {
  const { draft } = useEditing<T>();
  if (draft?.id === rowId && column.id in draft.values) {
    return <Field column={column} name={name} />;
  }
  return <>{children}</>;
}

function RowButtons<T>({ row, rowId, name }: { row: T; rowId: string; name: string }) {
  const editing = useEditing<T>();
  const messages = useMessages();
  const { draft } = editing;
  if (draft?.id === rowId) {
    return (
      <span className="flex flex-wrap items-center justify-end gap-1">
        <Button
          size="xs"
          aria-label={messages.table.saveRow(name)}
          disabled={draft.saving}
          onClick={editing.save}
        >
          {draft.saving ? <Loader size="sm" aria-hidden /> : null}
          {messages.table.save}
        </Button>
        <Button
          variant="ghost"
          size="xs"
          aria-label={messages.table.cancelRow(name)}
          disabled={draft.saving}
          onClick={editing.cancel}
        >
          {messages.table.cancel}
        </Button>
        {draft.failed ? (
          <span role="alert" className="w-full text-end text-xs text-destructive-text">
            {messages.table.saveFailed}
          </span>
        ) : null}
      </span>
    );
  }
  return (
    <span className="flex items-center justify-end gap-1">
      <Button
        variant="ghost"
        size="xs"
        data-edit-row={rowId}
        aria-label={messages.table.editRow(name)}
        disabled={draft !== null}
        onClick={() => editing.start(row, rowId)}
      >
        {messages.table.edit}
      </Button>
      {editing.deletable ? (
        <Button
          variant="ghost"
          size="xs"
          className="text-destructive-text"
          aria-label={messages.table.deleteRow(name)}
          data-agent-confirm={messages.confirmByPerson}
          disabled={draft !== null}
          onClick={() => editing.remove(row, rowId)}
        >
          {messages.table.delete}
        </Button>
      ) : null}
    </span>
  );
}

/**
 * A data table whose rows are edited one at a time: fields in place, checks before saving, Enter
 * to save and Escape to give up, a new row, and deleting that can be taken back.
 */
function EditableTable<T>(props: EditableTableProps<T>) {
  const {
    data,
    columns,
    getRowId,
    onDataChange,
    createRow,
    onRowSave,
    onRowDelete,
    deletable = true,
    validateRow,
  } = props;
  const messages = useMessages();
  const root = React.useRef<HTMLDivElement>(null);
  const [draft, setDraft] = React.useState<Draft<T> | null>(null);
  const [removed, setRemoved] = React.useState<{ row: T; at: number; name: string } | null>(null);
  const [refused, setRefused] = React.useState(false);
  const focusNext = React.useRef<string | null>(null);

  const added = draft?.isNew ? draft.row : null;
  const all = React.useMemo(() => (added ? [added, ...data] : data), [added, data]);
  const shown = React.useMemo<TableColumn<T>[]>(
    () => [
      ...columns.map((column) => ({
        ...column,
        cell: (context: Parameters<NonNullable<TableColumn<T>["cell"]>>[0]) => (
          <CellValue
            column={column}
            rowId={context.rowId}
            name={rowName(columns, context.row, messages.table.newRow)}
          >
            {column.cell ? column.cell(context) : context.text}
          </CellValue>
        ),
      })),
      {
        id: ACTIONS,
        label: messages.table.actionsColumn,
        control: true,
        sortable: false,
        searchable: false,
        filterable: false,
        hideable: false,
        align: "end" as const,
        pinned: "end" as const,
        width: 150,
        cell: (context) => (
          <RowButtons
            row={context.row}
            rowId={context.rowId}
            name={rowName(columns, context.row, messages.table.newRow)}
          />
        ),
      },
    ],
    [columns, messages],
  );

  const table = useTable<T>({
    paginate: true,
    keepOrder: true,
    ...props,
    data: all,
    columns: shown,
    getRowId,
  });
  const nameOf = (row: T) => tableRowName(table, row, messages.table.newRow);

  React.useEffect(() => {
    if (!draft) return;
    root.current?.querySelector<HTMLElement>("[data-edit-field]")?.focus();
    // Only when another row opens, not on each keystroke.
  }, [draft?.id]); // oxlint-disable-line react/exhaustive-deps

  React.useEffect(() => {
    const id = focusNext.current;
    if (!id || draft) return;
    focusNext.current = null;
    root.current?.querySelector<HTMLElement>(`[data-edit-row="${CSS.escape(id)}"]`)?.focus();
  });

  const close = (id: string) => {
    focusNext.current = id;
    setDraft(null);
  };

  const save = async () => {
    if (!draft || draft.saving) return;
    const errors: Record<string, string> = {};
    let next = draft.row;
    for (const column of columns) {
      if (!(column.id in draft.values)) continue;
      const value = draft.values[column.id]!;
      const before = getValue(draft.row, column);
      if (typeof value === "boolean" || column.type === "enum") {
        const chosen =
          typeof value === "boolean"
            ? value
            : column.options?.find((each) => each.value === value)?.value;
        const message = column.validate?.(chosen, draft.row);
        if (message) errors[column.id] = message;
        else if (chosen !== undefined) next = setValue(next, column, chosen);
        else if (draft.isNew) errors[column.id] = messages.table.required;
        continue;
      }
      // Text left as it was is kept as it is.
      if (!draft.isNew && value === editText(before, column)) continue;
      const read = readCell(value, column, draft.row);
      if ("error" in read) errors[column.id] = read.error ?? messages.table.invalidValue;
      else next = setValue(next, column, read.value);
    }
    if (Object.keys(errors).length === 0) Object.assign(errors, validateRow?.(next));
    if (Object.keys(errors).length > 0) {
      setDraft({ ...draft, errors, failed: false });
      announce(Object.values(errors).join(". "), { priority: "assertive" });
      return;
    }
    setDraft({ ...draft, errors, saving: true, failed: false });
    try {
      await onRowSave?.(next, {
        isNew: draft.isNew,
        previous: draft.isNew ? undefined : draft.row,
      });
    } catch {
      setDraft((current) => current && { ...current, saving: false, failed: true });
      return;
    }
    onDataChange(
      draft.isNew ? [next, ...data] : data.map((row) => (getRowId(row) === draft.id ? next : row)),
    );
    announce(draft.isNew ? messages.table.rowAdded : messages.table.rowSaved(nameOf(next)));
    close(getRowId(next));
  };

  const editing: Editing<T> = {
    draft,
    deletable,
    set: (columnId, value) =>
      setDraft(
        (current) =>
          current && {
            ...current,
            values: { ...current.values, [columnId]: value },
            errors: Object.fromEntries(
              Object.entries(current.errors).filter(([key]) => key !== columnId),
            ),
          },
      ),
    start: (row, id) => {
      setRemoved(null);
      setDraft(draftOf(row, id, false, columns));
    },
    save: () => void save(),
    cancel: () => draft && close(draft.id),
    remove: async (row, id) => {
      setRefused(false);
      const at = data.findIndex((each) => getRowId(each) === id);
      const name = nameOf(row);
      try {
        await onRowDelete?.(row);
      } catch {
        setRefused(true);
        return;
      }
      onDataChange(data.filter((each) => getRowId(each) !== id));
      setRemoved({ row, at, name });
      announce(messages.table.rowDeleted(name));
    },
  };

  const restore = async () => {
    if (!removed) return;
    try {
      await onRowSave?.(removed.row, { isNew: true });
    } catch {
      setRefused(true);
      return;
    }
    const next = data.slice();
    next.splice(removed.at, 0, removed.row);
    onDataChange(next);
    setRemoved(null);
    announce(messages.table.undone);
  };

  const add = () => {
    const row = createRow!();
    setRemoved(null);
    table.resetFilters();
    table.setSorting([]);
    table.setPageIndex(0);
    setDraft(draftOf(row, getRowId(row), true, columns));
  };

  const extra = props.toolbar;
  return (
    <EditingContext.Provider value={editing as unknown as Editing<unknown>}>
      <div ref={root} data-slot="editable-table" className="flex w-full min-w-0 flex-col gap-2">
        <DataTableView
          // Fields are cramped beside a column of buttons, so a narrow box lists cards.
          layout="responsive"
          {...props}
          table={table}
          toolbar={
            createRow || extra ? (
              <>
                {typeof extra === "function" ? extra(table) : extra}
                {createRow ? (
                  <Button size="sm" disabled={draft !== null} onClick={add}>
                    <Icon icon={AddIcon} data-icon="inline-start" />
                    {messages.table.addRow}
                  </Button>
                ) : null}
              </>
            ) : undefined
          }
        />
        <div
          role="status"
          className={cn(
            "ok-text ok-step-sm flex items-center gap-2",
            !removed && !refused && "sr-only",
          )}
        >
          {removed ? (
            <>
              <span>{messages.table.rowDeleted(removed.name)}</span>
              <Button variant="link" size="sm" onClick={() => void restore()}>
                {messages.table.undo}
              </Button>
            </>
          ) : null}
          {refused ? (
            <span className="text-destructive-text">{messages.table.saveFailed}</span>
          ) : null}
        </div>
      </div>
    </EditingContext.Provider>
  );
}

/** The name of a row, for its buttons and fields: its naming column, or its first one. */
function rowName<T>(columns: readonly TableColumn<T>[], row: T, fallback: string): string {
  const column = columns.find((each) => each.rowHeader) ?? columns[0];
  const value = column ? getValue(row, column) : null;
  return value === null || value === undefined || value === "" ? fallback : String(value);
}

export { EditableTable };
export type { EditableTableProps };
