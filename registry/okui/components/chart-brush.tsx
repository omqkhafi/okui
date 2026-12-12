// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { useMessages } from "@/hooks/okui/use-messages";
import { linePath, readNumber, resolveColor, type Datum } from "@/lib/okui/chart-core";
import { cn } from "@/lib/utils";

type ChartBrushProps = {
  /** How many rows there are to pick a range from. */
  length: number;
  /** How a row is written, for the line that says the range. Give it the label of row `index`. */
  formatLabel: (index: number) => string;
  /** The range, first and last row. Use it with `onValueChange`. */
  value?: [number, number];
  /** The range at the start. The whole data by default. */
  defaultValue?: [number, number];
  onValueChange?: (range: [number, number]) => void;
  /** The rows, to draw a strip of one series above the handles. Without them the brush is the handles alone. */
  data?: Datum[];
  /** The key of the series the strip draws. */
  dataKey?: string;
  /** The color of the strip's line. The first color of the chart's palette by default. */
  color?: string;
  /** The height of the strip in pixels. It is 72 by default. */
  height?: number;
  className?: string;
  "aria-label"?: string;
};

// The series as a line across a box 100 wide and 100 high, fitted to its own range.
function sparkline(data: Datum[], dataKey: string): string {
  const values = data.map((row) => readNumber(row, dataKey));
  const known = values.filter((value): value is number => value !== null);
  if (known.length < 2) return "";
  const low = Math.min(...known);
  const high = Math.max(...known);
  const span = high - low || 1;
  return linePath(
    values.map((value, index) => ({
      x: (index / (values.length - 1)) * 100,
      y: value === null ? null : 92 - ((value - low) / span) * 84,
    })),
    "monotone",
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
 */
function ChartBrush({
  length,
  formatLabel,
  value,
  defaultValue,
  onValueChange,
  data,
  dataKey,
  color,
  height = 72,
  className,
  "aria-label": ariaLabel,
}: ChartBrushProps) {
  const messages = useMessages();
  const last = Math.max(0, length - 1);
  const [own, setOwn] = React.useState<[number, number]>(defaultValue ?? [0, last]);
  const range = value ?? own;
  const from = Math.min(Math.max(range[0], 0), last);
  const to = Math.min(Math.max(range[1], from), last);
  const strip = data && dataKey && data.length > 1 ? sparkline(data, dataKey) : "";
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
        className="group absolute inset-y-0 z-[2] flex w-4 -translate-x-1/2 cursor-ew-resize items-center justify-center outline-none rtl:translate-x-1/2"
        style={{ insetInlineStart: `${share(index)}%`, touchAction: "none" }}
        onPointerDown={(event) => begin(event, { mode: edge })}
        onKeyDown={onKey(edge)}
      >
        <span className="h-6 w-1 rounded-lg bg-(--chart-brush-border,var(--border-strong,var(--border))) transition-[height,background-color] duration-(--ok-dur-hover) group-hover:h-7 group-focus-visible:h-7 group-focus-visible:ring-2 group-focus-visible:ring-ring motion-reduce:transition-none" />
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
        className="relative w-full cursor-crosshair touch-none select-none overflow-hidden rounded-(--ok-radius-surface) border border-border bg-muted/30"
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
      >
        {strip ? (
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 size-full rtl:-scale-x-100"
          >
            <path
              d={strip}
              fill="none"
              strokeWidth={2}
              vectorEffect="non-scaling-stroke"
              strokeLinecap="round"
              style={{ stroke: tone }}
            />
          </svg>
        ) : null}
        {/* What is outside the selection steps back. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 bg-background/60 backdrop-blur-[1px] transition-[inline-size] duration-(--ok-dur-hover) motion-reduce:transition-none"
          style={{ insetInlineStart: 0, inlineSize: `${start}%` }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 bg-background/60 backdrop-blur-[1px] transition-[inline-size] duration-(--ok-dur-hover) motion-reduce:transition-none"
          style={{ insetInlineEnd: 0, inlineSize: `${100 - end}%` }}
        />
        {/* The selection: hatched between the handles. */}
        <span
          aria-hidden="true"
          data-slot="chart-brush-selection"
          className="pointer-events-none absolute inset-y-0 cursor-grab"
          style={{
            insetInlineStart: `${start}%`,
            inlineSize: `${Math.max(0, end - start)}%`,
            backgroundImage: hatch(tone),
          }}
        />
        {handle("start")}
        {handle("end")}
      </div>
      <p className="sr-only" aria-live="polite">
        {messages.chartBrushRange(formatLabel(from), formatLabel(to))}
      </p>
    </div>
  );
}

export { ChartBrush };
export type { ChartBrushProps };
