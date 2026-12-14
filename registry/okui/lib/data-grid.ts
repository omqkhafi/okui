// SPDX-License-Identifier: Apache-2.0

// The behavior of a grid of cells, on the UI SDK core: one tab stop moved by the arrows, a
// rectangle of chosen cells, and editing in place. It draws nothing: `DataGrid` draws it.

import {
  byCell,
  byCellRange,
  createCellRange,
  createGridFocus,
  createInlineEdit,
  definePrimitive,
  selects,
  type CellBounds,
  type CellRange,
  type GridCell,
  type InlineEditReason,
} from "@ui-sdk/core";

export type DataGridState = {
  active: GridCell | null;
  range: CellRange | null;
  /** The id of the cell being edited. */
  editing: string | null;
};

export type DataGridOptions = {
  /** Rows of cells, the header row included. */
  rows?: number;
  cols?: number;
  /** How many rows Page Up and Page Down move. */
  pageSize?: number;
  /** Scrolls a cell that may not be drawn into view. */
  reveal?: (cell: GridCell) => void;
  /** A key pressed on a cell, before the grid moves. Return `true` when it was used. */
  keyDown?: (event: KeyboardEvent, cell: GridCell) => boolean;
  /** The text an editor opens with. */
  editValue?: (id: string) => string;
  /** Saves the text of an editor. Return `false` to keep editing. */
  commit?: (id: string, text: string, details: { reason: InlineEditReason }) => boolean;
  /** Runs after Enter or Tab saved an editor, to move on. */
  afterEdit?: (key: "Enter" | "Tab", shift: boolean) => void;
  /** What a screen reader hears when the chosen rectangle changes. */
  message?: (bounds: CellBounds) => string;
  /** A second press on a cell. */
  activate?: (cell: GridCell, event: Event) => void;
};

/** `id` is each cell's own: the behavior tells the cells apart by it. */
type CellProps = { id: string; row: number; col: number };

const INTERACTIVE = "a,button,input,select,textarea,label,[role='checkbox'],[role='menuitem']";

/**
 * Whether a press is for a control of its own, not for the cell: one inside it, or one in a popup
 * the cell opened, whose events still travel through the cell.
 */
const onControl = (event: Event, cell: HTMLElement): boolean => {
  const target = event.target as Element | null;
  if (target && !cell.contains(target)) return true;
  const control = target?.closest?.(INTERACTIVE);
  return Boolean(control && control !== cell && cell.contains(control));
};

export const dataGrid = definePrimitive({
  name: "ok-data-grid",
  options: {
    rows: "number",
    cols: "number",
    pageSize: "number",
    reveal: "action",
    keyDown: "action",
    editValue: "action",
    commit: "action",
    afterEdit: "action",
    message: "action",
    activate: "action",
  },
  state: (_options: DataGridOptions): DataGridState => ({
    active: null,
    range: null,
    editing: null,
  }),
  api: (context) => {
    const rows = () => context.options().rows ?? 0;
    const cols = () => context.options().cols ?? 0;
    const reveal = (cell: GridCell) => context.options().reveal?.(cell);
    const grid = createGridFocus<DataGridState>(context, {
      key: "active",
      rows,
      cols,
      pageSize: () => context.options().pageSize ?? 10,
      reveal,
    });
    const range = createCellRange<DataGridState>(context, {
      key: "range",
      grid,
      rows,
      cols,
      reveal,
      message: (bounds) => context.options().message?.(bounds) ?? "",
      // A rectangle holds body cells only: the header row is not part of a selection.
      set: (next) => {
        if (next && next.anchor.row === 0) return false;
        context.store.set({
          range: next && {
            anchor: next.anchor,
            end: { row: Math.max(1, next.end.row), col: next.end.col },
          },
        });
        return true;
      },
    });
    const edit = createInlineEdit<DataGridState>(context, {
      key: "editing",
      value: (id) => context.options().editValue?.(id) ?? "",
      commit: (id, text, details) => context.options().commit?.(id, text, details) ?? true,
    });
    return {
      grid,
      range,
      edit,
      options: () => context.options(),
      /** Keeps the active cell inside a grid that lost rows or columns. */
      clamp() {
        const active = grid.active();
        if (!active || rows() === 0 || cols() === 0) return;
        if (active.row < rows() && active.col < cols()) return;
        context.store.set({
          active: {
            row: Math.min(active.row, rows() - 1),
            col: Math.min(active.col, cols() - 1),
          },
          range: null,
        });
      },
    };
  },
  slots: (slot) => ({
    root: slot<{}>({}),
    cell: slot<CellProps>({
      props: { id: "string", row: "number", col: "number" },
      selects: selects({ active: byCell, range: byCellRange }),
      attrs: (state, { props, api }) => ({
        tabindex: api.grid.tabIndex(state, props),
        ...(props.row > 0 ? api.range.cellAttrs(state, props) : null),
      }),
      on: {
        keydown: (event, { el, api, props }) => {
          if (event.target !== el) {
            // A control inside the cell has the keys, until Escape gives them back.
            if (event.key !== "Escape" || event.defaultPrevented) return;
            if ((event.target as Element).matches("[data-grid-editor]")) return;
            event.preventDefault();
            (el as HTMLElement).focus();
            return;
          }
          if (api.options().keyDown?.(event, props) || api.range.keydown(event)) {
            event.preventDefault();
          }
        },
        pointerdown: (event, { el, api, props }) => {
          // A finger scrolls; its tap arrives as a click.
          if (event.pointerType === "touch") return;
          if (onControl(event, el as HTMLElement)) return;
          if (props.row === 0) api.grid.focus(props, { reason: "item-press", event });
          else api.range.pointerdown(event, props);
        },
        click: (event, { el, api, props }) => {
          if ((event as PointerEvent).pointerType !== "touch") return;
          if (onControl(event, el as HTMLElement)) return;
          api.grid.focus(props, { reason: "item-press", event });
        },
        dblclick: (event, { el, api, props }) => {
          if (!onControl(event, el as HTMLElement)) api.options().activate?.(props, event);
        },
      },
      bind: (el, { api, props }) => api.range.bind(el as HTMLElement, props),
    }),
    editor: slot<{}>({
      on: {
        keydown: (event, { api }) => {
          const key = event.key;
          if (!api.edit.inputKeydown(event)) return;
          event.preventDefault();
          event.stopPropagation();
          if (key === "Enter" || key === "Tab") api.options().afterEdit?.(key, event.shiftKey);
        },
        focusout: (event, { api }) => {
          api.edit.end("focus-out", event);
        },
      },
      bind: (el, { api }) => api.edit.bindInput(el as HTMLInputElement),
    }),
  }),
});
