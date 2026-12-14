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

// The table draws no lines. The header and the footer are a band a step off the surface, and a
// row answers the pointer and a selection with a step of its own. Every fill is a solid color
// mixed from the surface, so a cell that stays in place while the rest scrolls covers what goes
// under it. `--table-surface` is what the table sits on: the page, or the card or popup around it.
const SURFACE = [
  "[--table-surface:var(--background)]",
  "in-data-[slot=card]:[--table-surface:var(--card)]",
  "in-data-[slot=dialog-content]:[--table-surface:var(--popover)]",
  "in-data-[slot=drawer-content]:[--table-surface:var(--popover)]",
  "in-data-[slot=popover-content]:[--table-surface:var(--popover)]",
  "[--table-band:color-mix(in_oklab,var(--table-surface),var(--foreground)_5%)]",
  "[--table-stripe:color-mix(in_oklab,var(--table-surface),var(--foreground)_2.5%)]",
  "[--table-hover:color-mix(in_oklab,var(--table-surface),var(--foreground)_4%)]",
  "[--table-selected:color-mix(in_oklab,var(--table-surface),var(--foreground)_8%)]",
].join(" ");

const DENSITY: Record<TableDensity, string> = {
  compact: "text-[0.8125rem] [--table-px:0.5rem] [--table-py:0.3125rem] [--table-head:2rem]",
  default: "text-sm [--table-px:0.75rem] [--table-py:0.625rem] [--table-head:2.25rem]",
  comfortable: "text-sm [--table-px:1rem] [--table-py:0.875rem] [--table-head:2.75rem]",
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
      data-hover={hover ? "" : undefined}
      data-sticky-header={stickyHeader ? "" : undefined}
      className={cn(
        "group/table ok-text w-full caption-bottom border-separate border-spacing-0",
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

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn(
        "[--table-row:var(--table-band)]",
        "group-data-sticky-header/table:sticky group-data-sticky-header/table:top-0 group-data-sticky-header/table:z-20",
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
        "font-medium [--table-row:var(--table-band)]",
        "group-data-sticky-header/table:sticky group-data-sticky-header/table:bottom-0 group-data-sticky-header/table:z-20",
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
        "[tbody>&]:even:group-data-striped/table:[--table-row:var(--table-stripe)]",
        "[tbody>&]:group-data-hover/table:hover:[--table-row:var(--table-hover)]",
        "data-[state=selected]:[--table-row:var(--table-selected)]!",
        "has-data-[state=selected]:[--table-row:var(--table-selected)]",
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

const CELL = [
  "bg-(--table-row,transparent) px-(--table-px) align-middle",
  // The ends of a row are rounded, so a filled row reads as one shape.
  "first:rounded-s-(--ok-radius-control) last:rounded-e-(--ok-radius-control)",
  "transition-[background-color] duration-(--ok-dur-hover) motion-reduce:transition-none",
].join(" ");

// A pinned cell is opaque, so what scrolls under it does not show through.
const PINNED = "sticky z-10 rounded-none! bg-(--table-row,var(--table-surface))";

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
        "h-(--table-head) font-medium",
        scope === "row"
          ? "py-(--table-py) text-foreground"
          : "py-1 whitespace-nowrap text-muted-foreground",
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
        "py-(--table-py)",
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
      className={cn("pt-3 text-start text-sm text-muted-foreground", className)}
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
