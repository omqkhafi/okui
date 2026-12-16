// SPDX-License-Identifier: Apache-2.0
//
// Adapted from the shadcn/ui table component.
//
// MIT License
//
// Copyright (c) 2023 shadcn
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in all
// copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.
"use client";

import * as React from "react";

import { useComposedRefs } from "@/hooks/okui/use-composed-refs";
import { cn } from "@/lib/utils";

type TableDensity = "compact" | "default" | "comfortable";
type TableCellAlign = "start" | "center" | "end";
type TableCellPin = "start" | "end";

// Component tokens (rule 13), set on the table, read by its parts and by the grids built on it:
//
//   --ok-table-surface  what the table sits on: the page, or the card, popup or dialog around it.
//                       The base under a cell that stays in place, so nothing scrolls through it.
//   --ok-table-row      the wash under the row being drawn: none, the header band, a stripe, the
//                       pointer or the selection. A cell reads it, and a cell may set its own.
//   --ok-table-hover    the wash under the pointer: one step of fill, two on a striped table.
//   --ok-table-h        the height of a row, the header's included: a step of the row ladder.
//   --ok-table-px       the room at each side of a cell.
//
// The table has no box of its own, on the page or in a card (layer rule 5). The header and the footer
// are a band of `--ok-fill-1`, a row answers the pointer with `--ok-fill-1` and a selection with
// `--ok-fill-3` (a step deeper than the pointer, beside its checkbox, which is the mark), and the
// only lines are the hairlines of `divided`, in the border token. Each wash is a layer drawn under
// the cell's content, so a cell that stays in place (a pinned column, a sticky header) can sit on
// an opaque `--ok-table-surface` and still show the wash on top of it.
const SURFACE = [
  "[--ok-table-surface:var(--ok-surface-page)]",
  "in-data-[slot=card]:[--ok-table-surface:var(--ok-surface-raised)]",
  "in-data-[slot=dialog-content]:[--ok-table-surface:var(--ok-surface-modal)]",
  "in-data-[slot=drawer-content]:[--ok-table-surface:var(--ok-surface-modal)]",
  "in-data-[slot=popover-content]:[--ok-table-surface:var(--ok-surface-float)]",
  "[--ok-table-hover:var(--ok-fill-1)] data-striped:[--ok-table-hover:var(--ok-fill-2)]",
].join(" ");

// A row is a step of the row ladder: compact 28px, default 32px, comfortable 36px.
const DENSITY: Record<TableDensity, string> = {
  compact: "[--ok-table-h:var(--ok-row-sm)] [--ok-table-px:var(--ok-space-inset-xs)]",
  default: "[--ok-table-h:var(--ok-row-md)] [--ok-table-px:var(--ok-space-inset-sm)]",
  comfortable: "[--ok-table-h:var(--ok-row-lg)] [--ok-table-px:var(--ok-space-inset-md)]",
};

const ALIGN: Record<TableCellAlign, string> = {
  start: "text-start",
  center: "text-center",
  end: "text-end",
};

type TableContainerProps = React.ComponentProps<"div"> & {
  /** Names the scrolling area for a screen reader when the table is wider or taller than it. */
  label?: string;
};

/**
 * The box a table scrolls in. While there is something to scroll to, it takes the keyboard focus
 * so the arrow keys can scroll it, and it is a named region.
 */
function TableContainer({ className, label, ref, ...props }: TableContainerProps) {
  const [scrolls, setScrolls] = React.useState(false);
  const own = React.useRef<HTMLDivElement>(null);
  const composed = useComposedRefs(ref, own);

  React.useEffect(() => {
    const box = own.current;
    if (!box || typeof ResizeObserver === "undefined") return;
    const measure = () =>
      setScrolls(box.scrollWidth > box.clientWidth || box.scrollHeight > box.clientHeight);
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    for (const child of box.children) observer.observe(child);
    measure();
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={composed}
      data-slot="table-container"
      data-scrolls={scrolls ? "" : undefined}
      role={scrolls && label ? "region" : undefined}
      aria-label={scrolls ? label : undefined}
      tabIndex={scrolls ? 0 : undefined}
      className={cn(
        "ok-focus-ring relative w-full overflow-auto rounded-(--ok-radius-control)",
        className,
      )}
      {...props}
    />
  );
}

type TableProps = React.ComponentProps<"table"> & {
  /** How tall the rows are. */
  density?: TableDensity;
  /** A step of fill on every other row. */
  striped?: boolean;
  /** A hairline under each row of the body, in the border token. */
  divided?: boolean;
  /** A step of fill on the row under the pointer. On by default. */
  hover?: boolean;
  /** The header stays at the top while the rows scroll. Give the container a height. */
  stickyHeader?: boolean;
  /** Classes of the scrolling box around the table, such as a `max-h-96`. */
  containerClassName?: string;
  /** Leaves the scrolling box out, when something around the table already scrolls it. */
  bare?: boolean;
};

/**
 * A native table. It is named by its `TableCaption` or an `aria-label`, scrolls sideways when it
 * does not fit, and follows the direction of the page.
 */
function Table({
  className,
  containerClassName,
  density = "default",
  striped = false,
  divided = false,
  hover = true,
  stickyHeader = false,
  bare = false,
  ...props
}: TableProps) {
  const table = (
    <table
      data-slot="table"
      data-density={density}
      data-striped={striped ? "" : undefined}
      data-divided={divided ? "" : undefined}
      data-hover={hover ? "" : undefined}
      data-sticky-header={stickyHeader ? "" : undefined}
      className={cn(
        "group/table ok-text ok-step-sm w-full caption-bottom border-separate border-spacing-0",
        SURFACE,
        DENSITY[density],
        className,
      )}
      {...props}
    />
  );
  if (bare) return table;
  return (
    <TableContainer label={props["aria-label"]} className={containerClassName}>
      {table}
    </TableContainer>
  );
}

// A header or a footer that stays while the rows scroll sits one layer above the cells that stay at a
// side, and on the surface of the table, so a row going under it is not seen.
const STICKY_BAND = [
  "group-data-sticky-header/table:sticky group-data-sticky-header/table:z-[calc(var(--ok-z-sticky)+1)]",
  "group-data-sticky-header/table:[&>tr>*]:bg-(--ok-table-surface)",
].join(" ");

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn(
        "[--ok-table-row:var(--ok-fill-1)]",
        STICKY_BAND,
        "group-data-sticky-header/table:top-0",
        className,
      )}
      {...props}
    />
  );
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return <tbody data-slot="table-body" className={cn(className)} {...props} />;
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        "font-medium [--ok-table-row:var(--ok-fill-1)]",
        STICKY_BAND,
        "group-data-sticky-header/table:bottom-0",
        className,
      )}
      {...props}
    />
  );
}

type TableRowProps = React.ComponentProps<"tr"> & {
  /** Fills the row. It says nothing to a screen reader: the control that selects does. */
  selected?: boolean;
};

function TableRow({ className, selected, ...props }: TableRowProps) {
  return (
    <tr
      data-slot="table-row"
      data-state={selected ? "selected" : undefined}
      className={cn(
        "[tbody>&]:even:group-data-striped/table:[--ok-table-row:var(--ok-fill-1)]",
        "[tbody>&]:group-data-hover/table:hover:[--ok-table-row:var(--ok-table-hover)]",
        "data-[state=selected]:[--ok-table-row:var(--ok-fill-3)]!",
        "has-data-[state=selected]:[--ok-table-row:var(--ok-fill-3)]",
        "[tbody>&]:group-data-divided/table:[&>*]:border-b [tbody>&]:group-data-divided/table:[&>*]:border-border [tbody>&]:group-data-divided/table:[&:last-child>*]:border-b-0",
        className,
      )}
      {...props}
    />
  );
}

type CellExtras = {
  align?: TableCellAlign;
  /** Figures of one width, at the inline end. */
  numeric?: boolean;
  /** Keeps the cell at a side while the table scrolls sideways. */
  pin?: TableCellPin;
  /** How far from that side, for a second pinned column, in pixels. */
  pinOffset?: number;
};

// A cell is as high as the row, one line of text with no padding above or below, so a row is exactly
// a step of the ladder; a cell that wraps takes `py-*` of its own. The wash is the `before` layer.
const CELL = [
  "relative isolate h-(--ok-table-h) px-(--ok-table-px) py-0 align-middle",
  "before:pointer-events-none before:absolute before:inset-0 before:-z-(--ok-z-raised) before:bg-(--ok-table-row,transparent)",
  "before:transition-[background-color] before:duration-(--ok-dur-hover) motion-reduce:before:transition-none",
  // The ends of a row are rounded, so a filled row reads as one shape. A divided table is square.
  "first:rounded-s-(--ok-radius-control) last:rounded-e-(--ok-radius-control) first:before:rounded-s-(--ok-radius-control) last:before:rounded-e-(--ok-radius-control)",
  "group-data-divided/table:rounded-none! group-data-divided/table:before:rounded-none!",
].join(" ");

// A pinned cell sits on the surface of the table, so what scrolls under it does not show through.
const PINNED =
  "sticky z-(--ok-z-sticky) rounded-none! bg-(--ok-table-surface) before:rounded-none!";

const pinStyle = (
  pin: TableCellPin | undefined,
  offset: number,
  style: React.CSSProperties | undefined,
): React.CSSProperties | undefined =>
  pin === "start"
    ? { insetInlineStart: offset, ...style }
    : pin === "end"
      ? { insetInlineEnd: offset, ...style }
      : style;

type TableHeadProps = Omit<React.ComponentProps<"th">, "align"> & CellExtras;

/** A column header, or the header of its row with `scope="row"`. */
function TableHead({
  className,
  align,
  numeric,
  pin,
  pinOffset = 0,
  scope = "col",
  style,
  ...props
}: TableHeadProps) {
  return (
    <th
      data-slot="table-head"
      data-pin={pin}
      scope={scope}
      style={pinStyle(pin, pinOffset, style)}
      className={cn(
        CELL,
        "font-medium",
        scope === "row" ? "text-foreground" : "ok-step-xs whitespace-nowrap text-muted-foreground",
        ALIGN[align ?? (numeric ? "end" : "start")],
        numeric && "tabular-nums",
        pin && PINNED,
        className,
      )}
      {...props}
    />
  );
}

type TableCellProps = Omit<React.ComponentProps<"td">, "align"> & CellExtras;

function TableCell({
  className,
  align,
  numeric,
  pin,
  pinOffset = 0,
  style,
  ...props
}: TableCellProps) {
  return (
    <td
      data-slot="table-cell"
      data-pin={pin}
      style={pinStyle(pin, pinOffset, style)}
      className={cn(
        CELL,
        ALIGN[align ?? (numeric ? "end" : "start")],
        numeric && "tabular-nums",
        pin && PINNED,
        className,
      )}
      {...props}
    />
  );
}

/** The table's name. Screen readers read it first. */
function TableCaption({ className, ...props }: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("ok-text pt-3 text-start text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

export {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableContainer,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
};
export type {
  TableCellAlign,
  TableCellPin,
  TableCellProps,
  TableContainerProps,
  TableDensity,
  TableHeadProps,
  TableProps,
  TableRowProps,
};
