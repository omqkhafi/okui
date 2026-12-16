// SPDX-License-Identifier: Apache-2.0
"use client";

import { Button } from "@ui-sdk/react/button";
import * as m from "motion/react-m";
import * as React from "react";
import { createPortal } from "react-dom";

import { useGantt, useGanttHover } from "@/components/okui/gantt-chart-context";
import { useMessages } from "@/hooks/okui/use-messages";
import {
  type GanttDependencyType,
  type GanttLinkCorner,
  type GanttLinkCurve,
  type GanttLinkEnds,
  type GanttRowLayout,
  ganttLinkGeometry,
  ganttMarkerPath,
  ganttNearStart,
  ganttWidth,
  ganttX,
} from "@/lib/okui/gantt-chart-core";
import { CHART_FLOAT } from "@/lib/okui/chart-core";
import { cn } from "@/lib/utils";

// Drawing a dependency by dragging: hover near a bar's start to show a small handle, and drag it onto
// another bar to make that bar its predecessor. Plot coordinates run from the start edge, so the
// drawing mirrors in an RTL page.

/** A dependency drawn by dragging: `source` then `target`. */
interface GanttConnection {
  /** The predecessor's row id. */
  source: string;
  /** The successor's row id. */
  target: string;
  type: GanttDependencyType;
}

/** How far before the bar's start the handle sits, px. */
const HANDLE_OFFSET = 10;
/** The slack, px, around a target bar that still counts as dropping on it. */
const DROP_SLACK = 12;
/** The preview of a link being drawn: the muted ink of the chart, not the selection color. */
const PREVIEW_STROKE = "var(--chart-foreground-muted, var(--muted-foreground))";

interface DragState {
  row: GanttRowLayout;
  /** The pointer in plot px, from the start edge. */
  x: number;
  y: number;
  target: GanttRowLayout | null;
}

/** The predecessor (the drop bar's end, or the pointer) to the dragged bar's start. */
function connectPreviewEnds(
  d: DragState,
  {
    xOf,
    endOf,
    rowY,
    gap,
  }: {
    xOf: (day: number) => number;
    endOf: (row: GanttRowLayout) => number;
    rowY: (index: number) => number;
    gap: number;
  },
): GanttLinkEnds | null {
  if (d.row.start === null) return null;
  const x1 = xOf(d.row.start) + gap / 2 - 1;
  const y1 = rowY(d.row.index);
  return d.target
    ? { x0: xOf(endOf(d.target)) - gap / 2, y0: rowY(d.target.index), x1, y1, type: "FS" }
    : { x0: d.x, y0: d.y, x1, y1, type: "FS" };
}

/** The bar under a plot point, if it can be the predecessor of `from`. */
function findDropTarget(
  rows: GanttRowLayout[],
  from: GanttRowLayout,
  { x, y }: { x: number; y: number },
  rowHeight: number,
  xOf: (day: number) => number,
  endOf: (row: GanttRowLayout) => number,
): GanttRowLayout | null {
  const target = rows[Math.floor(y / rowHeight)];
  if (!target || target === from || target.start === null) return null;
  const inside = x >= xOf(target.start) - DROP_SLACK && x <= xOf(endOf(target)) + DROP_SLACK;
  return inside ? target : null;
}

/** The handle before a bar's start and the dashed line that follows a drag. Sits above the bars. */
function GanttConnectHandles({
  onConnect,
  gap,
  stub,
  curve,
  corner,
  cornerRadius,
  strokeDasharray,
  strokeWidth,
  markerSize,
}: {
  onConnect: (connection: GanttConnection) => void;
  gap: number;
  stub: number;
  curve: GanttLinkCurve;
  corner: GanttLinkCorner;
  cornerRadius: number;
  strokeDasharray: string;
  strokeWidth: number;
  markerSize: number;
}) {
  const { rows, rowHeight, barHeight, plotWidth, t0, t1, horizon, regions, rtl } = useGantt();
  const hover = useGanttHover();
  const [drag, setDrag] = React.useState<DragState | null>(null);
  const plotRect = React.useRef<DOMRect | null>(null);

  const span = t1.get() - t0.get();
  const dayPx = span > 0 ? plotWidth / span : 0;
  const xOf = (day: number) => (day - t0.get()) * dayPx;
  const rowY = (index: number) => (index + 0.5) * rowHeight;
  const endOf = (r: GanttRowLayout) => r.end ?? horizon.end + 1;

  const hoveredRow = hover ? rows[hover.row] : undefined;
  const handleRow = drag?.row ?? hoveredRow;
  const handleStart = handleRow?.start ?? null;
  const showHandle =
    handleStart !== null &&
    (drag !== null || (hover !== null && ganttNearStart(hover.x, xOf(handleStart), dayPx)));

  const toPlot = (e: React.PointerEvent<HTMLElement>) => {
    const rect = plotRect.current;
    if (!rect) return { x: 0, y: 0 };
    return {
      x: rtl ? rect.right - e.clientX : e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const begin = (e: React.PointerEvent<HTMLElement>, row: GanttRowLayout) => {
    // The handle owns this press: no plot pan, no click to select.
    e.stopPropagation();
    e.preventDefault();
    plotRect.current =
      e.currentTarget.closest("[data-slot=gantt-chart-plot]")?.getBoundingClientRect() ?? null;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = toPlot(e);
    setDrag({ row, x: p.x, y: p.y, target: null });
  };
  const move = (e: React.PointerEvent<HTMLElement>) => {
    if (!drag) return;
    const p = toPlot(e);
    setDrag({
      ...drag,
      x: p.x,
      y: p.y,
      target: findDropTarget(rows, drag.row, p, rowHeight, xOf, endOf),
    });
  };
  const end = (e: React.PointerEvent<HTMLElement>) => {
    e.stopPropagation();
    if (drag?.target) {
      onConnect({ source: drag.target.row.id, target: drag.row.row.id, type: "FS" });
    }
    setDrag(null);
  };

  const ends = drag ? connectPreviewEnds(drag, { xOf, endOf, rowY, gap }) : null;
  const preview = ends
    ? ganttLinkGeometry(ends, {
        curve,
        corner,
        cornerRadius,
        stub,
        rowHeight,
        tip: markerSize * 0.8,
      })
    : null;

  if (!regions.plotTop) return null;
  return createPortal(
    <>
      {preview ? (
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full overflow-visible"
        >
          <g transform={rtl ? `translate(${plotWidth} 0) scale(-1 1)` : undefined}>
            <path
              d={preview.d}
              fill="none"
              stroke={PREVIEW_STROKE}
              strokeDasharray={strokeDasharray}
              strokeWidth={strokeWidth}
            />
            <path
              d={ganttMarkerPath("arrow", preview.end, preview.dir, markerSize)}
              fill={PREVIEW_STROKE}
            />
          </g>
        </svg>
      ) : null}

      {/* The drop target: a dashed ring around the bar under the pointer. */}
      {drag?.target?.start == null ? null : (
        <div
          className="pointer-events-none absolute rounded-(--ok-radius-control) outline-2 outline-dashed outline-(--ok-fill-strong)"
          style={{
            insetInlineStart: `calc(${ganttX(drag.target.start)} + ${gap / 2 - 3}px)`,
            width: ganttWidth(endOf(drag.target) - drag.target.start, 6 - gap),
            top: rowY(drag.target.index) - barHeight / 2 - 3,
            height: barHeight + 6,
          }}
        />
      )}

      {showHandle && handleRow ? (
        <ConnectHandle
          dragging={drag !== null}
          offset={`calc(${ganttX(handleStart ?? 0)} + ${gap / 2 - HANDLE_OFFSET}px)`}
          onPointerCancel={() => setDrag(null)}
          onPointerDown={(e) => begin(e, handleRow)}
          onPointerMove={move}
          onPointerUp={end}
          top={rowY(handleRow.index)}
        />
      ) : null}
    </>,
    regions.plotTop,
  );
}

/** The circle before a bar's start: press and drag to connect. */
function ConnectHandle({
  offset,
  top,
  dragging,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
}: {
  offset: string;
  top: number;
  dragging: boolean;
  onPointerDown: (e: React.PointerEvent<HTMLElement>) => void;
  onPointerMove: (e: React.PointerEvent<HTMLElement>) => void;
  onPointerUp: (e: React.PointerEvent<HTMLElement>) => void;
  onPointerCancel: () => void;
}) {
  const messages = useMessages();
  return (
    <Button
      aria-label={messages.ganttDragDependency}
      className="group pointer-events-auto absolute flex size-5 -translate-x-1/2 -translate-y-1/2 touch-none items-center justify-center rtl:translate-x-1/2"
      data-gantt-connect=""
      onPointerCancel={onPointerCancel}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      style={{ insetInlineStart: offset, top }}
      tabIndex={-1}
    >
      <m.span
        animate={{ opacity: 1, scale: 1 }}
        className="block size-3 rounded-full bg-(--ok-fill-strong) transition-[scale,background-color] duration-(--ok-dur-hover) ease-(--ok-ease-out) group-hover:scale-125 group-hover:bg-foreground data-dragging:bg-foreground"
        data-dragging={dragging ? "" : undefined}
        initial={{ opacity: 0, scale: 0.6 }}
        transition={{ duration: 0.15, ease: "easeOut" }}
      />
      {dragging ? null : (
        <span
          className={cn(
            CHART_FLOAT,
            "pointer-events-none absolute bottom-full mb-1.5 w-max px-2 py-1 text-xs font-medium whitespace-nowrap opacity-0 transition-opacity delay-0 duration-(--ok-dur-hover) group-hover:opacity-100 group-hover:delay-300",
          )}
        >
          {messages.ganttDragDependency}
        </span>
      )}
    </Button>
  );
}

export { GanttConnectHandles };
export type { GanttConnection };
