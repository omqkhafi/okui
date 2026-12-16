// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { renderPatternPreset } from "@/components/okui/chart-patterns";
import { useMessages } from "@/hooks/okui/use-messages";
import {
  linePath,
  nearestIndex,
  readNumber,
  readX,
  resolveColor,
  xNumber,
  type Datum,
} from "@/lib/okui/chart-core";
import type { PatternPresetId } from "@/lib/okui/chart-fills";
import { cn } from "@/lib/utils";

// The fade of the outer edges: transparent at the end of the strip, opaque 15% in. Only the alpha of
// the mask counts, so its opaque stop is the text color.
const FADE = "mask-linear-from-transparent mask-linear-to-foreground mask-linear-to-15%";

/** A range of the x axis, as dates. */
type ChartBrushSelection = { start: Date; end: Date };

type ChartBrushProps = {
  /** How many rows there are to pick a range from. The length of `data` by default. */
  length?: number;
  /** How a row is written, for the line that says the range. Give it the label of row `index`. Its number by default. */
  formatLabel?: (index: number) => string;
  /** The range, first and last row. Use it with `onValueChange`. */
  value?: [number, number];
  /** The range at the start. The whole data by default. */
  defaultValue?: [number, number];
  onValueChange?: (range: [number, number]) => void;
  /** The key of the date in each row of `data`, for the three props below. `date` by default. */
  xKey?: string;
  /** The range as dates, in place of `value`. */
  selection?: ChartBrushSelection;
  /** The range at the start, as dates. */
  initialSelection?: ChartBrushSelection;
  /** Called with the dates of the range as it changes. */
  onSelectionChange?: (selection: ChartBrushSelection) => void;
  /** How much what is outside the range is blurred, 0 to 5 pixels. It is 1.5 by default. */
  blurPx?: number;
  /** What is outside the range fades out toward the ends of the strip. On by default. */
  fadeOuterEdges?: boolean;
  /** A pattern inside the range, in place of the fine hatch. `preset: "none"` is a plain wash. */
  selectionPattern?: { preset: PatternPresetId; color?: string };
  /** The rows, to draw a strip of one series above the handles. Without them the brush is the handles alone. */
  data?: Datum[];
  /** The key of the series the strip draws. */
  dataKey?: string | string[];
  /** The color of the strip's line. The first color of the chart's palette by default. */
  color?: string;
  /** The height of the strip in pixels. It is 72 by default. */
  height?: number;
  className?: string;
  "aria-label"?: string;
};

// The series as a line across a box 100 wide and 100 high, fitted to its own range.
// One path for each key, all on the scale of the lowest and highest value among them.
function sparklines(data: Datum[], keys: string[]): string[] {
  const series = keys.map((key) => data.map((row) => readNumber(row, key)));
  const known = series.flat().filter((value): value is number => value !== null);
  if (data.length < 2 || known.length < 2) return [];
  const low = Math.min(...known);
  const high = Math.max(...known);
  const span = high - low || 1;
  return series.map((values) =>
    linePath(
      values.map((value, index) => ({
        x: (index / (values.length - 1)) * 100,
        y: value === null ? null : 92 - ((value - low) / span) * 84,
      })),
      "monotone",
    ),
  );
}

// A diagonal hatch over the selection: fine lines of the strip's color, the same as the reference's pattern preset.
const hatch = (color: string) =>
  `repeating-linear-gradient(135deg, color-mix(in oklab, ${color} 55%, transparent) 0 1px, transparent 1px 6px)`;

type Drag =
  | { mode: "start" }
  | { mode: "end" }
  | { mode: "move"; grab: number; from: number; to: number }
  | { mode: "create"; anchor: number };

/**
 * Picks the part of a chart that is shown on a strip that is the control itself: the strip draws the whole series,
 * the selection is hatched between two pill handles, and what is outside it steps back. Drag a handle to
 * resize, drag the selection to move it, drag outside it to pick a new range. The handles are sliders, so
 * they move with the arrow keys, Home, End and Page Up and Down. The strip runs from the start edge to the end edge
 * of the page, like the chart it drives. Slice the chart's data with the range, or give the chart `xDomain`.
 * A double click picks the whole series again.
 */
function ChartBrush({
  length: count,
  formatLabel = (index) => String(index + 1),
  value,
  defaultValue,
  onValueChange,
  xKey = "date",
  selection,
  initialSelection,
  onSelectionChange,
  blurPx = 1.5,
  fadeOuterEdges = true,
  selectionPattern,
  data,
  dataKey,
  color,
  height = 72,
  className,
  "aria-label": ariaLabel,
}: ChartBrushProps) {
  const messages = useMessages();
  const last = Math.max(0, (count ?? data?.length ?? 0) - 1);
  const times = React.useMemo(
    () => (data ?? []).map((row) => xNumber(readX(row, xKey))),
    [data, xKey],
  );
  const rowsOf = (range: ChartBrushSelection): [number, number] => [
    nearestIndex(times, range.start.getTime()),
    nearestIndex(times, range.end.getTime()),
  ];
  const [own, setOwn] = React.useState<[number, number]>(
    () => defaultValue ?? (initialSelection ? rowsOf(initialSelection) : [0, last]),
  );
  const range = value ?? (selection ? rowsOf(selection) : own);
  const patternId = `${React.useId()}-pattern`;
  const from = Math.min(Math.max(range[0], 0), last);
  const to = Math.min(Math.max(range[1], from), last);
  const keys = dataKey === undefined ? [] : [dataKey].flat();
  const strips = data ? sparklines(data, keys) : [];
  const track = React.useRef<HTMLDivElement>(null);
  const drag = React.useRef<Drag | null>(null);
  const tone = resolveColor(color, 0);
  const share = (index: number) => (last === 0 ? 0 : (index / last) * 100);
  const start = share(from);
  const end = last === 0 ? 100 : share(to);

  const commit = (next: [number, number]) => {
    const pair: [number, number] = [
      Math.max(0, Math.min(next[0], last)),
      Math.max(0, Math.min(next[1], last)),
    ];
    if (pair[0] === from && pair[1] === to) return;
    setOwn(pair);
    onValueChange?.(pair);
    const first = times[pair[0]];
    const end = times[pair[1]];
    if (first !== undefined && end !== undefined && Number.isFinite(first + end)) {
      onSelectionChange?.({ start: new Date(first), end: new Date(end) });
    }
  };
  // The row under the pointer: the strip runs from the start edge, so the share is measured from it.
  const rowAt = (clientX: number) => {
    const box = track.current?.getBoundingClientRect();
    if (!box || box.width === 0) return 0;
    const rtl = getComputedStyle(track.current!).direction === "rtl";
    const along = rtl ? box.right - clientX : clientX - box.left;
    return Math.round(Math.min(1, Math.max(0, along / box.width)) * last);
  };
  const begin = (event: React.PointerEvent<HTMLElement>, next: Drag) => {
    event.preventDefault();
    event.stopPropagation();
    track.current?.setPointerCapture(event.pointerId);
    drag.current = next;
  };
  const onMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const active = drag.current;
    if (!active) return;
    const row = rowAt(event.clientX);
    if (active.mode === "start") commit([Math.min(row, to), to]);
    else if (active.mode === "end") commit([from, Math.max(row, from)]);
    else if (active.mode === "create") {
      commit([Math.min(row, active.anchor), Math.max(row, active.anchor)]);
    } else {
      const shift = Math.max(-active.from, Math.min(row - active.grab, last - active.to));
      commit([active.from + shift, active.to + shift]);
    }
  };
  const release = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    drag.current = null;
    track.current?.releasePointerCapture(event.pointerId);
  };
  const onKey = (edge: "start" | "end") => (event: React.KeyboardEvent<HTMLElement>) => {
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const page = Math.max(1, Math.round(last / 10));
    const toward = (rtl ? "ArrowLeft" : "ArrowRight") as string;
    const away = (rtl ? "ArrowRight" : "ArrowLeft") as string;
    const current = edge === "start" ? from : to;
    let next = current;
    if (event.key === toward || event.key === "ArrowUp") next = current + 1;
    else if (event.key === away || event.key === "ArrowDown") next = current - 1;
    else if (event.key === "PageUp") next = current + page;
    else if (event.key === "PageDown") next = current - page;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    else return;
    event.preventDefault();
    commit(edge === "start" ? [Math.min(next, to), to] : [from, Math.max(next, from)]);
  };
  const handle = (edge: "start" | "end") => {
    const index = edge === "start" ? from : to;
    return (
      <div
        key={edge}
        role="slider"
        tabIndex={0}
        aria-label={edge === "start" ? messages.chartBrushStart : messages.chartBrushEnd}
        aria-orientation="horizontal"
        aria-valuemin={0}
        aria-valuemax={last}
        aria-valuenow={index}
        aria-valuetext={formatLabel(index)}
        data-slot="chart-brush-handle"
        data-edge={edge}
        className="group absolute inset-y-0 z-(--ok-z-raised) flex w-4 -translate-x-1/2 cursor-ew-resize items-center justify-center outline-none rtl:translate-x-1/2"
        style={{ insetInlineStart: `${share(index)}%`, touchAction: "none" }}
        onPointerDown={(event) => begin(event, { mode: edge })}
        onKeyDown={onKey(edge)}
      >
        <span className="h-(--ok-control-xs) w-1 rounded-(--ok-radius-control) bg-(--chart-brush-border,var(--border-strong,var(--border))) transition-[height,background-color] duration-(--ok-dur-hover) ease-(--ok-ease-out) group-hover:h-(--ok-control-sm) group-focus-visible:h-(--ok-control-sm) group-focus-visible:ring-2 group-focus-visible:ring-ring motion-reduce:transition-none" />
      </div>
    );
  };
  return (
    <div data-slot="chart-brush" className={cn("flex flex-col gap-1.5", className)}>
      <div
        ref={track}
        data-slot="chart-brush-strip"
        role="group"
        aria-label={ariaLabel ?? messages.chartBrushLabel}
        className="ok-edge-contrast relative w-full cursor-crosshair touch-none select-none overflow-hidden rounded-(--ok-radius-surface) bg-(--ok-fill-1)"
        style={{ height }}
        onPointerDown={(event) => {
          const row = rowAt(event.clientX);
          if (row >= from && row <= to && to > from) {
            begin(event, { mode: "move", grab: row, from, to });
          } else begin(event, { mode: "create", anchor: row });
        }}
        onPointerMove={onMove}
        onPointerUp={release}
        onPointerCancel={release}
        onDoubleClick={() => commit([0, last])}
      >
        {strips.length > 0 ? (
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 size-full rtl:-scale-x-100"
          >
            {strips.map((d, index) => (
              <path
                key={keys[index]}
                d={d}
                fill="none"
                strokeWidth={keys.length > 1 ? 1.5 : 2}
                vectorEffect="non-scaling-stroke"
                strokeLinecap="round"
                style={{ stroke: index === 0 ? tone : resolveColor(undefined, index) }}
              />
            ))}
          </svg>
        ) : null}
        {/* What is outside the selection steps back. */}
        {(["start", "end"] as const).map((side) => (
          <span
            key={side}
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-y-0 bg-(--ok-fill-2) transition-[inline-size] duration-(--ok-dur-hover) motion-reduce:transition-none",
              fadeOuterEdges &&
                // Clear at the outer end, whole by 15% of the way in: a mask whose opaque stop is any color.
                (side === "start"
                  ? `${FADE} mask-linear-90 rtl:mask-linear-270`
                  : `${FADE} mask-linear-270 rtl:mask-linear-90`),
            )}
            style={{
              ...(side === "start" ? { insetInlineStart: 0 } : { insetInlineEnd: 0 }),
              inlineSize: `${side === "start" ? start : 100 - end}%`,
              backdropFilter: `blur(${Math.min(5, Math.max(0, blurPx))}px)`,
            }}
          />
        ))}
        {/* The selection: hatched between the handles. */}
        <span
          aria-hidden="true"
          data-slot="chart-brush-selection"
          className="pointer-events-none absolute inset-y-0 cursor-grab"
          style={{
            insetInlineStart: `${start}%`,
            inlineSize: `${Math.max(0, end - start)}%`,
            backgroundImage: selectionPattern ? undefined : hatch(tone),
          }}
        >
          {selectionPattern ? (
            <svg className="size-full">
              <defs>
                {renderPatternPreset(selectionPattern.preset, patternId, {
                  color: selectionPattern.color ?? tone,
                })}
              </defs>
              <rect
                width="100%"
                height="100%"
                fill={
                  selectionPattern.preset === "none"
                    ? `color-mix(in oklab, ${selectionPattern.color ?? tone} 12%, transparent)`
                    : `url(#${patternId})`
                }
              />
            </svg>
          ) : null}
        </span>
        {handle("start")}
        {handle("end")}
      </div>
      <p className="sr-only" aria-live="polite">
        {messages.chartBrushRange(formatLabel(from), formatLabel(to))}
      </p>
    </div>
  );
}

type ChartBrushLayoutState = {
  /** The range of the x axis to show: keep the rows of the chart within it. `undefined` shows all of them. */
  xDomain: [Date, Date] | undefined;
  brushSelection: ChartBrushSelection | null;
  onBrushSelectionChange: (selection: ChartBrushSelection) => void;
};

type ChartBrushLayoutProps = {
  data: Datum[];
  /** The key of the date in each row. `date` by default. */
  xDataKey?: string;
  /** With `false` the chart is drawn alone, showing everything. On by default. */
  enabled?: boolean;
  /** The height of the strip in pixels, given to `brushStrip`. It is 72 by default. */
  height?: number;
  /** The strip under the chart, such as a `ChartBrush`. */
  brushStrip?: (layout: ChartBrushLayoutState & { height: number }) => React.ReactNode;
  /** The chart. Give it the rows within `xDomain`. */
  children: (layout: ChartBrushLayoutState) => React.ReactNode;
  className?: string;
};

/** Keeps the range a brush picks, and gives it to the chart above it as `xDomain`. */
function ChartBrushLayout({
  data,
  xDataKey = "date",
  enabled = true,
  height = 72,
  brushStrip,
  children,
  className,
}: ChartBrushLayoutProps) {
  const [picked, setPicked] = React.useState<ChartBrushSelection | null>(null);
  const times = data.map((row) => xNumber(readX(row, xDataKey))).filter(Number.isFinite);
  const whole =
    !picked ||
    times.length === 0 ||
    (picked.start.getTime() <= times[0]! && picked.end.getTime() >= times[times.length - 1]!);
  const layout: ChartBrushLayoutState = {
    // A range of one row has no width to draw, so the chart keeps showing everything.
    xDomain:
      enabled && !whole && picked.end > picked.start ? [picked.start, picked.end] : undefined,
    brushSelection: picked,
    onBrushSelectionChange: setPicked,
  };
  return (
    <div
      data-slot="chart-brush-layout"
      className={cn("flex w-full min-w-0 flex-col gap-3", className)}
    >
      {children(layout)}
      {enabled ? brushStrip?.({ ...layout, height }) : null}
    </div>
  );
}

export { ChartBrush, ChartBrushLayout };
export type { ChartBrushLayoutProps, ChartBrushLayoutState, ChartBrushProps, ChartBrushSelection };
