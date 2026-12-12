// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { ChartAnchor, ChartPortal, useChart } from "@/components/okui/chart";
import { useFieldLook, LIT_EDGE } from "@/hooks/okui/use-field-look";
import {
  CHART_FLOAT,
  CHART_FLOAT_LOOK,
  CHART_FLOAT_TEXT,
  DEFAULT_Y_AXIS_ID,
  nearestIndex,
  xNumber,
} from "@/lib/okui/chart-core";
import { cn } from "@/lib/utils";

// Notes on a chart: markers at dates and a callout tied to one point.

type ChartMarker = {
  /** The place on a continuous x axis. */
  date: Date | number;
  /** What is drawn in the badge: an icon or an emoji. */
  icon: React.ReactNode;
  /** The name of the marker. It is shown in the tooltip and read out with the point. */
  title: string;
  description?: string;
  /** A small count on the badge, for a marker that stands for several things. */
  count?: number;
  /** Run when the badge is pressed, or Enter is pressed on its point with the keyboard. */
  onClick?: () => void;
};

type ChartMarkersProps = {
  items: ChartMarker[];
  /** A dashed line from each marker down to the axis. On by default. */
  showLines?: boolean;
};

const MARKER_STEP = 34;
// Room a callout label needs beside its point, in pixels, before it goes to the other side.
const CALLOUT_ROOM = 96;

/**
 * Round badges at dates, each joined to its date by a dashed line down to the axis. The keyboard
 * reaches them through the chart's one tab stop: moving to the point of a marker shows its title and
 * description in the tooltip, reads them out, and Enter runs `onClick`. With a pointer a badge can be
 * pressed. Markers on the same date stack downward.
 */
function ChartMarkers({ items, showLines = true }: ChartMarkersProps) {
  const { xScale, xValues, innerWidth, innerHeight, inline, box, ready, registerNotes } =
    useChart();
  const { variant: look, depth } = useFieldLook({});
  const id = React.useId();
  const numbers = React.useMemo(() => xValues.map((value) => xNumber(value)), [xValues]);
  const rows = React.useMemo(
    () =>
      items.map((item) => (numbers.length > 0 ? nearestIndex(numbers, xNumber(item.date)) : -1)),
    [items, numbers],
  );
  React.useEffect(() => {
    registerNotes(
      id,
      items.flatMap((item, index) =>
        rows[index]! < 0
          ? []
          : [
              {
                index: rows[index]!,
                note: {
                  title: item.title,
                  description: item.description,
                  icon: item.icon,
                  onActivate: item.onClick,
                },
              },
            ],
      ),
    );
    return () => registerNotes(id, null);
  }, [registerNotes, id, items, rows]);
  if (!ready || !xScale) return null;
  const seen = new Map<number, number>();
  const placed = items.flatMap((item) => {
    const x = xScale(item.date as never);
    if (Number.isNaN(x) || x < 0 || x > innerWidth) return [];
    const key = Math.round(x);
    const level = seen.get(key) ?? 0;
    seen.set(key, level + 1);
    return [{ item, x, level }];
  });
  return (
    <>
      {showLines ? (
        <ChartPortal slot="overlay">
          <g aria-hidden="true" data-slot="chart-marker-lines">
            {placed.map(({ x, level }, index) => (
              <line
                key={index}
                x1={x}
                x2={x}
                y1={level * MARKER_STEP + 30}
                y2={innerHeight}
                stroke="var(--border-strong)"
                strokeOpacity={0.55}
                strokeDasharray="3 4"
              />
            ))}
          </g>
        </ChartPortal>
      ) : null}
      <ChartPortal slot="html">
        <div data-slot="chart-markers">
          {placed.map(({ item, x, level }, index) => (
            <ChartAnchor
              key={index}
              inline={inline(x)}
              top={box.y + level * MARKER_STEP + 2}
              align="center"
            >
              <span className="group/marker pointer-events-auto relative flex">
                <Button
                  variant="outline"
                  size="icon-sm"
                  tabIndex={-1}
                  aria-hidden="true"
                  onClick={item.onClick}
                  className="rounded-(--ok-radius-badge) bg-popover text-sm leading-none shadow-sm"
                >
                  {item.icon}
                </Button>
                {item.count !== undefined ? (
                  <span
                    aria-hidden="true"
                    data-slot="chart-marker-count"
                    className="pointer-events-none absolute -end-1 -top-1 flex size-4 items-center justify-center rounded-(--ok-radius-badge) bg-foreground text-[0.625rem] leading-none font-medium text-background tabular-nums"
                  >
                    <bdi>{item.count}</bdi>
                  </span>
                ) : null}
                <span
                  aria-hidden="true"
                  className={cn(
                    CHART_FLOAT,
                    CHART_FLOAT_LOOK[look],
                    depth && LIT_EDGE[look],
                    "pointer-events-none absolute top-full z-30 mt-1 flex w-max max-w-[min(14rem,calc(100vw-2rem))] -translate-x-1/2 flex-col gap-0.5 px-2.5 py-1.5 text-xs opacity-0 transition-opacity duration-(--ok-dur-hover) group-hover/marker:opacity-100 motion-reduce:transition-none rtl:translate-x-1/2",
                  )}
                >
                  <span className={cn(CHART_FLOAT_TEXT, "font-medium")}>{item.title}</span>
                  {item.description ? (
                    <span className={cn(CHART_FLOAT_TEXT, "text-muted-foreground")}>
                      {item.description}
                    </span>
                  ) : null}
                </span>
              </span>
            </ChartAnchor>
          ))}
        </div>
      </ChartPortal>
    </>
  );
}

type ChartCalloutProps = {
  /** The series the point is on. */
  dataKey: string;
  /** The place of the point: a date or a number on the x axis, or an index of the data. */
  at: Date | number;
  /** Whether `at` is an index of the data instead of a place on the axis. */
  atIndex?: boolean;
  yAxisId?: string;
  /** What the label says. */
  label: React.ReactNode;
  /** The shape of the dot at the point. */
  marker?: "circle" | "square" | "diamond";
  /** Which way the label sits from the point. Up and toward the end edge by default, and it moves to the other side when there is no room. */
  placement?: "top-end" | "top-start" | "bottom-end" | "bottom-start";
};

/** A label tied to one point by a leader line. */
function ChartCallout({
  dataKey,
  at,
  atIndex = false,
  yAxisId = DEFAULT_Y_AXIS_ID,
  label,
  marker = "circle",
  placement = "top-end",
}: ChartCalloutProps) {
  const { positions, xValues, plotted, yScales, rtl, inline, box, ready, hiddenKeys, innerWidth } =
    useChart();
  const { variant: look, depth } = useFieldLook({});
  if (!ready || hiddenKeys.has(dataKey)) return null;
  const index = atIndex
    ? Math.round(xNumber(at))
    : nearestIndex(
        xValues.map((value) => xNumber(value)),
        xNumber(at),
      );
  const top = plotted[dataKey]?.top[index];
  const scale = yScales[yAxisId] ?? yScales[DEFAULT_Y_AXIS_ID];
  const x = positions[index];
  if (top === null || top === undefined || !scale || x === undefined) return null;
  const y = scale(top);
  const [vertical, preferred] = placement.split("-") as ["top" | "bottom", "start" | "end"];
  // A label that would run past the edge of the plot goes to the other side of its point.
  const toEnd = rtl ? x : innerWidth - x;
  const toStart = rtl ? innerWidth - x : x;
  const side =
    preferred === "end" && toEnd < CALLOUT_ROOM && toStart > toEnd
      ? "start"
      : preferred === "start" && toStart < CALLOUT_ROOM && toEnd > toStart
        ? "end"
        : preferred;
  // Toward the end edge is right in an LTR page and left in an RTL one.
  const toward = (side === "end" ? 1 : -1) * (rtl ? -1 : 1);
  const lx = x + toward * 28;
  const ly = y + (vertical === "top" ? -28 : 28);
  const size = 4;
  return (
    <>
      <ChartPortal slot="overlay">
        <g aria-hidden="true" data-slot="chart-callout" pointerEvents="none">
          <line x1={x} y1={y} x2={lx} y2={ly} stroke="var(--border-strong)" />
          {marker === "square" ? (
            <rect
              x={x - size}
              y={y - size}
              width={size * 2}
              height={size * 2}
              fill="var(--foreground)"
            />
          ) : marker === "diamond" ? (
            <polygon
              points={`${x},${y - size * 1.4} ${x + size * 1.4},${y} ${x},${y + size * 1.4} ${x - size * 1.4},${y}`}
              fill="var(--foreground)"
            />
          ) : (
            <circle
              cx={x}
              cy={y}
              r={size}
              fill="var(--foreground)"
              stroke="var(--background)"
              strokeWidth={2}
            />
          )}
        </g>
      </ChartPortal>
      <ChartPortal slot="html">
        <ChartAnchor
          inline={inline(lx)}
          top={box.y + ly - (vertical === "top" ? 18 : 0)}
          align={side === "end" ? "start" : "end"}
        >
          <span
            className={cn(
              CHART_FLOAT,
              CHART_FLOAT_LOOK[look],
              depth && LIT_EDGE[look],
              "w-max px-2 py-1 text-xs",
              CHART_FLOAT_TEXT,
            )}
          >
            {label}
          </span>
        </ChartAnchor>
      </ChartPortal>
    </>
  );
}

export { ChartCallout, ChartMarkers };
export type { ChartCalloutProps, ChartMarker, ChartMarkersProps };
