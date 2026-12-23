// SPDX-License-Identifier: Apache-2.0
"use client";

import { Toggle as TogglePrimitive } from "@ui-sdk/react/toggle";
import * as React from "react";

import { useLocale, useMessages } from "@/hooks/okui/use-messages";
import { feedbackSource, useFeedback } from "@/lib/okui/feedback";
import { CHART_CHOSEN, CHART_FLOAT } from "@/lib/okui/chart-core";
import { heatColor, heatLevel, type HeatTone } from "@/lib/okui/heat";
import { cn } from "@/lib/utils";

type MatrixChartRow = {
  /** Names the row in `value`. */
  id: string;
  /** What the row header shows: a year, a name. */
  label: string;
  /** One value per column. A missing or `null` value is an empty cell. */
  values: (number | null | undefined)[];
  /** The figure for the whole row, shown in the last column. */
  total?: number | null;
};

type MatrixChartCell = { row: string; column: number };

type MatrixChartProps = {
  rows: MatrixChartRow[];
  /** The headers of the columns. They are the twelve months, narrow, in the language of the page by default. */
  columns?: string[];
  /** What a screen reader says for each column, in full. The months, written out, by default. */
  columnNames?: string[];
  /** The header of the last column, the one that holds each row's `total`. It is drawn when any row has a total. */
  totalLabel?: string;
  /** `diverging` colors above zero with `tone` and below it with `negativeTone`; `sequential` shades by size alone. It is `diverging` by default. */
  scale?: "diverging" | "sequential";
  /** The color of the shades: above zero when `diverging`, all of them when `sequential`. `teal` when `diverging` and the accent of your theme otherwise. */
  tone?: HeatTone;
  /** With `diverging`, the color below zero. `rose` by default. */
  negativeTone?: HeatTone;
  shape?: "square" | "rounded" | "circle";
  /** The space between cells, in pixels. It is 4 by default. */
  gap?: number;
  /** How much the cell under the pointer grows, 1 for not at all. It is 1.1 by default. */
  activeScale?: number;
  /** How faint the cells outside the row and column under the pointer go, 1 for not at all. It is 0.35 by default. */
  inactiveOpacity?: number;
  /** Shows a pulsing placeholder in place of the data. */
  loading?: boolean;
  /** What the placeholder says over the grid. The language's "Loading" by default, and `false` for nothing. */
  loadingLabel?: React.ReactNode | false;
  /** The size that takes the full color. It is the largest value by default. */
  max?: number;
  /** Writes the value in its cell: every cell, or those at or above the size you give. */
  showValues?: boolean | number;
  /** How a value is written, in a cell's name and in the totals. A signed number by default. */
  format?: (value: number) => string;
  /** How a value is written inside a cell. It is `format` by default. */
  formatCell?: (value: number) => string;
  /** A label above the cell under the pointer or focus: its column, its row and its value. On by default. */
  tooltip?: boolean;
  /** Makes the cells buttons, one of which can be chosen. */
  selectable?: boolean;
  /** The chosen cell. */
  value?: MatrixChartCell | null;
  defaultValue?: MatrixChartCell | null;
  onValueChange?: (value: MatrixChartCell | null) => void;
  /** The language of the month names and the numbers. It is the language of the page by default. */
  locale?: string;
  className?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
};

const MATRIX_CELL = [
  "ok-focus-ring ok-hover relative flex h-(--ok-row-md) w-full items-center justify-center outline-transparent",
  "text-xs font-medium text-foreground tabular-nums",
  "transition-[opacity,background-color,scale] duration-(--ok-dur-hover) ease-(--ok-ease-out)",
  "data-dim:opacity-(--ok-matrix-chart-inactive) data-active:z-(--ok-z-sticky) data-active:scale-(--ok-matrix-chart-scale)",
  "motion-reduce:transition-none",
].join(" ");
const MATRIX_EMPTY = "bg-(--ok-fill-1)";
const MATRIX_CHOSEN = `data-pressed:z-(--ok-z-sticky) ${CHART_CHOSEN}`;

const MATRIX_SHAPE = {
  square: "rounded-none",
  rounded:
    "rounded-[calc(var(--ok-radius-check)*2)] [--ok-chart-mark-radius:calc(var(--ok-radius-check)*2)]",
  circle: "rounded-full [--ok-chart-mark-radius:var(--ok-radius-full)]",
} as const;

const matrixHeat = (
  value: number,
  max: number,
  scale: "diverging" | "sequential",
  tone: HeatTone,
  negativeTone: HeatTone,
) => {
  const level = heatLevel(value, max);
  const hue = scale === "diverging" && value < 0 ? negativeTone : tone;
  return { background: heatColor(level, hue) };
};

/**
 * A grid of colored cells: months across years, hours across weekdays, anything with a value for
 * each row and column. Each cell takes a color by the size of its value, the last column can hold
 * a total for the row, and the row and the column under the pointer stay clear while the rest dim.
 * Cells can be made buttons, one of which is chosen, moved between with the arrow keys.
 */
function MatrixChart({
  rows,
  columns: columnsProp,
  columnNames: namesProp,
  totalLabel,
  scale = "diverging",
  tone: toneProp,
  negativeTone = "rose",
  shape = "rounded",
  gap = 4,
  activeScale = 1.1,
  inactiveOpacity = 0.35,
  loading = false,
  loadingLabel,
  max: maxProp,
  showValues = false,
  format: formatProp,
  formatCell,
  tooltip = true,
  selectable = false,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  locale,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
}: MatrixChartProps) {
  const tone = toneProp ?? (scale === "diverging" ? "teal" : "accent");
  // The color of a figure written in the sign's own tone, for the totals and the label.
  const ink = (value: number) =>
    scale === "diverging" && value !== 0
      ? heatColor(1, value < 0 ? negativeTone : tone, 1.6)
      : undefined;
  const shapeClass = MATRIX_SHAPE[shape];
  const messages = useMessages();
  const language = useLocale();
  const tag = locale ?? language;
  const emit = useFeedback();

  const [ownValue, setOwnValue] = React.useState<MatrixChartCell | null>(defaultValue);
  const chosen = valueProp !== undefined ? valueProp : ownValue;
  const [hover, setHover] = React.useState<MatrixChartCell | null>(null);
  // Where the label sits: the middle of the cell, measured from the start edge of the heatmap.
  const [tip, setTip] = React.useState<{ x: number; y: number } | null>(null);
  const focus = hover ?? chosen;
  const root = React.useRef<HTMLDivElement | null>(null);

  const months = React.useMemo(() => {
    const make = (month: "narrow" | "short" | "long") =>
      Array.from({ length: 12 }, (_, index) =>
        new Intl.DateTimeFormat(tag, { month, timeZone: "UTC" }).format(
          new Date(Date.UTC(2026, index, 1)),
        ),
      );
    return { narrow: make("narrow"), short: make("short"), long: make("long") };
  }, [tag]);
  const columns = columnsProp ?? months.narrow;
  const names = namesProp ?? (columnsProp ? columnsProp : months.long);

  const numbers = React.useMemo(
    () => new Intl.NumberFormat(tag, { maximumFractionDigits: 1, signDisplay: "negative" }),
    [tag],
  );
  const format = formatProp ?? ((value: number) => numbers.format(value));
  const cellText = formatCell ?? format;

  const max =
    maxProp ??
    rows.reduce(
      (largest, row) =>
        row.values.reduce<number>((at, value) => Math.max(at, Math.abs(value ?? 0)), largest),
      0,
    );
  const hasTotal = rows.some((row) => row.total != null);
  // The column of the row labels is as wide as the longest label, so none of them breaks into lines.
  const labelWidth = Math.max(4, ...rows.map((row) => row.label.length));
  const showFrom = showValues === true ? 0 : showValues === false ? Infinity : showValues;

  const table = React.useRef<HTMLTableElement | null>(null);
  const reach = (row: MatrixChartRow, column: number) => {
    const value = row.values[column];
    return value !== null && value !== undefined;
  };
  // The one cell in the Tab order: the chosen one, or else the first with a value.
  const tabbable = (() => {
    if (chosen) return chosen;
    for (const row of rows) {
      const at = columns.findIndex((_, column) => reach(row, column));
      if (at >= 0) return { row: row.id, column: at };
    }
    return null;
  })();

  function choose(
    cell: MatrixChartCell,
    pressed: boolean,
    source?: ReturnType<typeof feedbackSource>,
  ) {
    const next = pressed ? cell : null;
    setOwnValue(next);
    onValueChange?.(next);
    if (source && pressed) emit("select", { source });
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLTableElement>) {
    const target = (event.target as HTMLElement).closest<HTMLElement>("[data-cell]");
    if (!target) return;
    const [rowIndex, column] = (target.dataset.cell ?? "").split(":").map(Number) as [
      number,
      number,
    ];
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const steps: Record<string, [number, number]> = {
      ArrowRight: [0, rtl ? -1 : 1],
      ArrowLeft: [0, rtl ? 1 : -1],
      ArrowDown: [1, 0],
      ArrowUp: [-1, 0],
    };
    let [stepRow, stepColumn] = steps[event.key] ?? [0, 0];
    if (event.key === "Home" || event.key === "End") {
      // The ends of the row, in reading order.
      stepRow = 0;
      stepColumn = event.key === "Home" ? (rtl ? 1 : -1) : rtl ? -1 : 1;
      let at = column;
      for (let next = column + stepColumn; next >= 0 && next < columns.length; next += stepColumn) {
        if (reach(rows[rowIndex]!, next)) at = next;
      }
      event.preventDefault();
      table.current?.querySelector<HTMLElement>(`[data-cell="${rowIndex}:${at}"]`)?.focus();
      return;
    }
    if (stepRow === 0 && stepColumn === 0) return;
    event.preventDefault();
    let nextRow = rowIndex + stepRow;
    let nextColumn = column + stepColumn;
    while (
      nextRow >= 0 &&
      nextRow < rows.length &&
      nextColumn >= 0 &&
      nextColumn < columns.length
    ) {
      if (reach(rows[nextRow]!, nextColumn)) {
        table.current
          ?.querySelector<HTMLElement>(`[data-cell="${nextRow}:${nextColumn}"]`)
          ?.focus();
        return;
      }
      nextRow += stepRow;
      nextColumn += stepColumn;
    }
  }

  // Only the pointer or the focus dims the rest, and only while it is there. A chosen cell keeps its
  // mark without fading the others: their values have to stay readable.
  const dimmed = (row: string, column: number) =>
    hover ? hover.row !== row && hover.column !== column : false;

  function enter(cell: MatrixChartCell, element: HTMLElement) {
    setHover(cell);
    const box = root.current;
    if (!tooltip || !box) return;
    const outer = box.getBoundingClientRect();
    const inner = element.getBoundingClientRect();
    const middle = inner.left + inner.width / 2;
    const rtl = getComputedStyle(box).direction === "rtl";
    setTip({ x: rtl ? outer.right - middle : middle - outer.left, y: inner.top - outer.top });
  }
  function leave() {
    setHover(null);
    setTip(null);
  }
  const named = hover ? rows.find((row) => row.id === hover.row) : undefined;
  const tipValue = named && hover ? named.values[hover.column] : undefined;

  const tipTitle =
    named && hover
      ? `${columnsProp ? columns[hover.column] : months.short[hover.column]} ${named.label}`
      : "";

  return (
    <div
      ref={root}
      data-slot="matrix-chart"
      aria-busy={loading || undefined}
      className={cn("ok-text relative w-full text-foreground", className)}
      style={
        {
          "--ok-matrix-chart-scale": activeScale,
          "--ok-matrix-chart-inactive": inactiveOpacity,
        } as React.CSSProperties
      }
      onPointerLeave={leave}
    >
      <table
        ref={table}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        className="w-full table-fixed border-separate"
        style={{ borderSpacing: gap }}
        onKeyDown={selectable ? onKeyDown : undefined}
      >
        <thead>
          <tr>
            <td style={{ width: `calc(${labelWidth}ch + 0.75rem)` }} />
            {columns.map((column, index) => (
              <th
                key={index}
                scope="col"
                abbr={names[index]}
                className={cn(
                  "pb-1.5 text-center text-xs font-normal transition-colors duration-(--ok-dur-hover)",
                  focus?.column === index ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {column}
              </th>
            ))}
            {hasTotal ? (
              <th
                scope="col"
                className="w-16 pb-1.5 text-center text-xs font-normal text-muted-foreground"
              >
                {totalLabel ?? <span className="sr-only">{messages.chartTotal}</span>}
              </th>
            ) : null}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={row.id}>
              <th
                scope="row"
                className={cn(
                  "pe-2 text-end text-xs font-normal whitespace-nowrap tabular-nums transition-colors duration-(--ok-dur-hover)",
                  focus?.row === row.id ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {row.label}
              </th>
              {columns.map((_, column) => {
                const value = row.values[column];
                const cell = { row: row.id, column };
                const name = `${row.label}, ${names[column] ?? ""}: ${
                  value === null || value === undefined ? messages.heatmapNoData : format(value)
                }`;
                const active = hover?.row === row.id && hover.column === column ? "" : undefined;
                const dim = dimmed(row.id, column) ? "" : undefined;
                if (loading) {
                  return (
                    <td key={column} className="p-0">
                      <span
                        aria-hidden="true"
                        className={cn(
                          MATRIX_CELL,
                          shapeClass,
                          MATRIX_EMPTY,
                          "animate-pulse motion-reduce:animate-none",
                        )}
                        style={{ animationDelay: `${((rowIndex + column) % 12) * 70}ms` }}
                      />
                    </td>
                  );
                }
                if (value === null || value === undefined) {
                  return (
                    <td key={column} className="p-0">
                      <span
                        data-dim={dim}
                        className={cn(MATRIX_CELL, shapeClass, MATRIX_EMPTY)}
                        onPointerEnter={(event) => enter(cell, event.currentTarget)}
                      >
                        <span className="sr-only">{name}</span>
                      </span>
                    </td>
                  );
                }
                const colors = matrixHeat(value, max, scale, tone, negativeTone);
                const style = { backgroundColor: colors.background };
                const text = Math.abs(value) >= showFrom ? cellText(value) : null;
                const shown =
                  text === null ? null : (
                    <bdi dir="ltr" aria-hidden="true">
                      {text}
                    </bdi>
                  );
                if (!selectable) {
                  return (
                    <td key={column} className="p-0">
                      <span
                        data-dim={dim}
                        data-active={active}
                        style={style}
                        className={cn(MATRIX_CELL, shapeClass)}
                        onPointerEnter={(event) => enter(cell, event.currentTarget)}
                      >
                        <span className="sr-only">{name}</span>
                        {shown}
                      </span>
                    </td>
                  );
                }
                const pressed = chosen?.row === row.id && chosen.column === column;
                const first = tabbable?.row === row.id && tabbable.column === column;
                return (
                  <td key={column} className="p-0">
                    <TogglePrimitive
                      data-cell={`${rowIndex}:${column}`}
                      data-dim={dim}
                      data-active={active}
                      aria-label={name}
                      style={style}
                      tabIndex={first ? 0 : -1}
                      pressed={pressed}
                      onPressedChange={(next, details) =>
                        choose(cell, next, feedbackSource(details.source))
                      }
                      onPointerEnter={(event) => enter(cell, event.currentTarget)}
                      onFocus={(event) => enter(cell, event.currentTarget)}
                      onBlur={leave}
                      className={cn(MATRIX_CELL, shapeClass, MATRIX_CHOSEN, "cursor-pointer")}
                    >
                      {shown}
                    </TogglePrimitive>
                  </td>
                );
              })}
              {hasTotal ? (
                <td className="p-0">
                  <span
                    data-dim={hover && hover.row !== row.id ? "" : undefined}
                    style={row.total == null ? undefined : { color: ink(row.total) }}
                    className={cn(
                      "flex h-(--ok-row-md) items-center justify-center text-xs font-medium tabular-nums",
                      "transition-[opacity,background-color] duration-(--ok-dur-hover) ease-(--ok-ease-out) motion-reduce:transition-none",
                      "data-dim:opacity-(--ok-matrix-chart-inactive)",
                      shapeClass,
                      focus?.row === row.id ? "bg-(--ok-fill-2)" : "bg-(--ok-fill-1)",
                      row.total == null ? "text-muted-foreground" : "text-foreground",
                    )}
                  >
                    {row.total == null ? "" : <bdi dir="ltr">{format(row.total)}</bdi>}
                  </span>
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
      {loading && loadingLabel !== false ? (
        <div
          role="status"
          className="pointer-events-none absolute inset-0 z-(--ok-z-sticky) flex items-center justify-center text-sm text-muted-foreground"
        >
          {loadingLabel ?? messages.heatmapLoading}
        </div>
      ) : null}
      {tooltip && tip && hover && !loading ? (
        <div
          aria-hidden="true"
          data-slot="matrix-chart-tooltip"
          style={{ insetInlineStart: tip.x, top: tip.y - 8 }}
          className="pointer-events-none absolute z-(--ok-z-float) flex w-0 -translate-y-full justify-center"
        >
          <div
            className={cn(
              CHART_FLOAT,
              "flex w-max items-center gap-2 px-2.5 py-1 text-xs whitespace-nowrap",
            )}
          >
            <span className="text-muted-foreground">{tipTitle}</span>
            {tipValue === null || tipValue === undefined ? (
              <span className="text-muted-foreground">{messages.heatmapNoData}</span>
            ) : (
              <bdi
                dir="ltr"
                className="font-mono font-medium tabular-nums"
                style={{ color: ink(tipValue) }}
              >
                {format(tipValue)}
              </bdi>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export { MatrixChart };
export type { MatrixChartCell, MatrixChartProps, MatrixChartRow };
