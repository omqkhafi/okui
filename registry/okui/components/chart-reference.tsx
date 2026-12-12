// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { ChartAnchor, ChartPortal, useChart } from "@/components/okui/chart";
import {
  DEFAULT_Y_AXIS_ID,
  weekendDays,
  weekendSpans,
  xNumber,
  type XValue,
} from "@/lib/okui/chart-core";

// Shapes behind the series that mark a stretch of the plot: a range of values, a line, the weekends
// of a date axis and a due date. They draw in the grid layer, so a series passes over them.

const SHADE = "color-mix(in oklab, var(--foreground) 7%, transparent)";

type ReferenceAreaProps = {
  /** The first value of the range on the y axis. Leave out both `y1` and `y2` for a band that spans the plot. */
  y1?: number;
  y2?: number;
  /** An x range to confine it to, on a continuous x axis. */
  x1?: Date | number;
  x2?: Date | number;
  yAxisId?: string;
  fill?: string;
  /** A name written at the start edge of the band. */
  label?: React.ReactNode;
};

/** Shades a range of values, such as a target or a safe band, across the plot or over part of it. */
function ReferenceArea({
  y1,
  y2,
  x1,
  x2,
  yAxisId = DEFAULT_Y_AXIS_ID,
  fill = SHADE,
  label,
}: ReferenceAreaProps) {
  const { yScales, xScale, innerWidth, innerHeight, ready, inline, box } = useChart();
  if (!ready) return null;
  const scale = yScales[yAxisId] ?? yScales[DEFAULT_Y_AXIS_ID]!;
  const top = y2 === undefined ? 0 : scale(y2);
  const bottom = y1 === undefined ? innerHeight : scale(y1);
  const edges = [x1, x2].map((value, index) =>
    value === undefined || !xScale ? (index === 0 ? 0 : innerWidth) : xScale(value as never),
  );
  const left = Math.min(edges[0]!, edges[1]!);
  const width = Math.abs(edges[1]! - edges[0]!);
  const high = Math.min(top, bottom);
  return (
    <>
      <ChartPortal slot="grid">
        <rect
          aria-hidden="true"
          data-slot="chart-reference-area"
          x={left}
          y={high}
          width={width}
          height={Math.abs(bottom - top)}
          fill={fill}
        />
      </ChartPortal>
      {label ? (
        <ChartPortal slot="html">
          <ChartAnchor inline={inline(left) + 6} top={box.y + high + 4} align="start">
            <span className="text-[0.6875rem] leading-none whitespace-nowrap text-muted-foreground">
              {label}
            </span>
          </ChartAnchor>
        </ChartPortal>
      ) : null}
    </>
  );
}

type ReferenceLineProps = {
  /** A value on the y axis for a line across the plot. */
  y?: number;
  /** A value on a continuous x axis for a line down the plot. */
  x?: Date | number;
  yAxisId?: string;
  stroke?: string;
  strokeDasharray?: string;
  /** A name written at the start of the line. */
  label?: React.ReactNode;
};

/** A line at a value on an axis: a target, a limit, a date. */
function ReferenceLine({
  y,
  x,
  yAxisId = DEFAULT_Y_AXIS_ID,
  stroke = "var(--border-strong)",
  strokeDasharray = "4 4",
  label,
}: ReferenceLineProps) {
  const { yScales, xScale, innerWidth, innerHeight, ready, inline, box } = useChart();
  if (!ready) return null;
  const scale = yScales[yAxisId] ?? yScales[DEFAULT_Y_AXIS_ID]!;
  const horizontal = y !== undefined;
  const position = horizontal ? scale(y) : xScale && x !== undefined ? xScale(x as never) : null;
  if (position === null) return null;
  return (
    <>
      <ChartPortal slot="overlay">
        <line
          aria-hidden="true"
          data-slot="chart-reference-line"
          x1={horizontal ? 0 : position}
          x2={horizontal ? innerWidth : position}
          y1={horizontal ? position : 0}
          y2={horizontal ? position : innerHeight}
          stroke={stroke}
          strokeDasharray={strokeDasharray}
        />
      </ChartPortal>
      {label ? (
        <ChartPortal slot="html">
          <ChartAnchor
            inline={inline(horizontal ? 0 : position) + 6}
            top={box.y + (horizontal ? position - 14 : 4)}
            align="start"
          >
            <span className="text-[0.6875rem] leading-none whitespace-nowrap text-muted-foreground">
              {label}
            </span>
          </ChartAnchor>
        </ChartPortal>
      ) : null}
    </>
  );
}

type WeekendsProps = {
  /** The days that count as the weekend, 0 for Sunday. By default the language's own: Friday and Saturday in Arabic. */
  days?: number[];
  fill?: string;
};

/** Shades the weekends on a date axis, behind the series. The days follow the language. */
function Weekends({ days, fill = SHADE }: WeekendsProps) {
  const { xScale, xKind, innerHeight, ready, tag } = useChart();
  if (!ready || !xScale || xKind !== "time") return null;
  const [from, to] = xScale.domain().map((value) => xNumber(value as XValue)) as [number, number];
  const spans = weekendSpans(Math.min(from, to), Math.max(from, to), days ?? weekendDays(tag));
  return (
    <ChartPortal slot="grid">
      <g aria-hidden="true" data-slot="chart-weekends">
        {spans.map(([start, end]) => {
          const a = xScale(new Date(Math.max(start, Math.min(from, to))) as never);
          const b = xScale(new Date(Math.min(end, Math.max(from, to))) as never);
          return (
            <rect
              key={start}
              x={Math.min(a, b)}
              y={0}
              width={Math.abs(b - a)}
              height={innerHeight}
              fill={fill}
            />
          );
        })}
      </g>
    </ChartPortal>
  );
}

type DeadlineProps = {
  /** The due date. */
  date: Date | number;
  /** A name written at the line. */
  label?: React.ReactNode;
  stroke?: string;
  /** The color of the stretch after the line, which fades toward the end edge. */
  fill?: string;
  /** Draws diagonal stripes in the stretch, which fade out with it. On by default. */
  striped?: boolean;
};

/**
 * A line at a due date, and a striped stretch after it, toward the end edge, that fades out. It is drawn
 * behind the series and only inside the visible x range, so it follows a zoom: the line is there while the date
 * is, and the stretch while any of it is.
 */
function Deadline({
  date,
  label,
  stroke = "var(--destructive)",
  fill,
  striped = true,
}: DeadlineProps) {
  const { xScale, xKind, innerWidth, innerHeight, rtl, ready, inline, box } = useChart();
  const id = React.useId();
  if (!ready || !xScale || xKind === "band") return null;
  const x = xScale(date as never);
  const end = rtl ? 0 : innerWidth;
  // The stretch runs from the line, or the near edge of the plot when the line is before it, to the end edge.
  const from = Math.min(innerWidth, Math.max(0, x));
  const before = rtl ? x > innerWidth : x < 0;
  const beyond = rtl ? x < 0 : x > innerWidth;
  if (beyond) return null;
  const inside = x >= 0 && x <= innerWidth;
  const start = before ? (rtl ? innerWidth : 0) : from;
  const shade = fill ?? `color-mix(in oklab, ${stroke} 14%, transparent)`;
  return (
    <>
      <ChartPortal slot="grid">
        <g aria-hidden="true" data-slot="chart-deadline">
          <defs>
            <linearGradient
              id={`${id}-fade`}
              gradientUnits="userSpaceOnUse"
              x1={start}
              x2={end}
              y1={0}
              y2={0}
            >
              <stop offset={0} style={{ stopColor: "var(--foreground)" }} />
              <stop offset={1} style={{ stopColor: "var(--foreground)", stopOpacity: 0 }} />
            </linearGradient>
            <mask
              id={`${id}-mask`}
              style={{ maskType: "alpha" }}
              maskUnits="userSpaceOnUse"
              x={0}
              y={0}
              width={innerWidth}
              height={innerHeight}
            >
              <rect x={0} y={0} width={innerWidth} height={innerHeight} fill={`url(#${id}-fade)`} />
            </mask>
            <pattern
              id={`${id}-stripes`}
              patternUnits="userSpaceOnUse"
              width={7}
              height={7}
              patternTransform="rotate(45)"
            >
              <line
                x1={0}
                x2={0}
                y1={0}
                y2={7}
                style={{ stroke }}
                strokeWidth={1.5}
                strokeOpacity={0.4}
              />
            </pattern>
          </defs>
          <g mask={`url(#${id}-mask)`}>
            <rect
              x={Math.min(start, end)}
              y={0}
              width={Math.abs(end - start)}
              height={innerHeight}
              style={{ fill: shade }}
            />
            {striped ? (
              <rect
                x={Math.min(start, end)}
                y={0}
                width={Math.abs(end - start)}
                height={innerHeight}
                fill={`url(#${id}-stripes)`}
              />
            ) : null}
          </g>
          {inside ? (
            <line x1={x} x2={x} y1={0} y2={innerHeight} style={{ stroke }} strokeWidth={1.5} />
          ) : null}
        </g>
      </ChartPortal>
      {label && inside ? (
        <ChartPortal slot="html">
          <ChartAnchor inline={inline(x) + (rtl ? -6 : 6)} top={box.y + 4} align="start">
            <span className="text-[0.6875rem] leading-none font-medium whitespace-nowrap text-foreground">
              {label}
            </span>
          </ChartAnchor>
        </ChartPortal>
      ) : null}
    </>
  );
}

export { Deadline, ReferenceArea, ReferenceLine, Weekends };
export type { DeadlineProps, ReferenceAreaProps, ReferenceLineProps, WeekendsProps };
