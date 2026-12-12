// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { ChartPortal, useChart } from "@/components/okui/chart";
import { Line, type LineProps } from "@/components/okui/line-chart";
import { DEFAULT_Y_AXIS_ID } from "@/lib/okui/chart-core";
import { useArmed, usePrefersReducedMotion } from "@/lib/okui/chart-motion";

type TerminalMarkerProps = {
  /** The series the dot sits on, at its last value. */
  dataKey: string;
  yAxisId?: string;
  /** The radius of the dot. It is 5 by default. */
  radius?: number;
  /** The gap between the dot and a ring round it. There is no ring by default. */
  ringGap?: number;
  /** The width of the ring. It is 1.5 by default. */
  strokeWidth?: number;
  /** The color of the dot and the ring. The color of the series by default. */
  color?: string;
  /** The fill of the dot. `color` by default; `"transparent"` makes it hollow. */
  fill?: string;
  /** A ring that breathes round the dot. Off by default; reduced motion keeps it still. */
  pulse?: boolean;
};

/**
 * A dot, and with `ringGap` a ring round it, at the last value of a series: the anchor a forecast starts from.
 * It fades and grows in once the chart is ready.
 */
function TerminalMarker({
  dataKey,
  yAxisId = DEFAULT_Y_AXIS_ID,
  radius = 5,
  ringGap = 0,
  strokeWidth = 1.5,
  color,
  fill,
  pulse,
}: TerminalMarkerProps) {
  const { positions, plotted, yScales, allSeries, hiddenKeys, ready } = useChart();
  const reduced = usePrefersReducedMotion();
  const armed = useArmed(ready && !reduced);
  const series = allSeries.find((entry) => entry.dataKey === dataKey);
  const scale = yScales[yAxisId] ?? yScales[DEFAULT_Y_AXIS_ID];
  const top = plotted[dataKey]?.top;
  if (!ready || !series || !scale || !top || hiddenKeys.has(dataKey)) return null;
  let last = top.length - 1;
  while (last >= 0 && top[last] === null) last -= 1;
  if (last < 0) return null;
  const x = positions[last] ?? 0;
  const y = scale(top[last]!);
  const paint = color ?? series.color;
  return (
    <ChartPortal slot="series">
      <g
        aria-hidden="true"
        data-slot="chart-terminal-marker"
        data-series={dataKey}
        style={{
          opacity: armed ? 1 : 0,
          transform: `scale(${armed ? 1 : 0.55})`,
          transformOrigin: `${x}px ${y}px`,
          transition: reduced
            ? "none"
            : `opacity 280ms cubic-bezier(0.22, 1, 0.36, 1), transform 280ms cubic-bezier(0.22, 1, 0.36, 1)`,
        }}
      >
        {pulse ? (
          <circle
            cx={x}
            cy={y}
            r={radius * 2}
            fill={paint}
            className="animate-ping origin-center opacity-30 [transform-box:fill-box] motion-reduce:animate-none"
          />
        ) : null}
        <circle cx={x} cy={y} r={radius} fill={fill ?? paint} />
        {ringGap > 0 && strokeWidth > 0 ? (
          <circle
            cx={x}
            cy={y}
            r={radius + ringGap + strokeWidth / 2}
            fill="none"
            stroke={paint}
            strokeWidth={strokeWidth}
          />
        ) : null}
      </g>
    </ChartPortal>
  );
}

type ProjectionLineProps = Omit<
  LineProps,
  "curve" | "strokeDasharray" | "dashFromIndex" | "strokeGradient" | "strokeGradientSpan"
> & {
  /** The dash pattern of the forecast. Dots (`"1 4"`, with round ends) by default. */
  strokeDasharray?: string;
  /** The color the forecast turns into as it runs to the horizon, with the dot there. The line keeps its color without it. */
  endColor?: string;
  /** A dot where the forecast ends, at the horizon. On by default. */
  showEndMarker?: boolean;
  /** The radius of that dot. It is 4.25 by default. */
  endMarkerRadius?: number;
  /** The fill of that dot. `endColor`, or the color of the line, by default; `var(--background)` makes it hollow. */
  endMarkerFill?: string;
};

/**
 * A forecast past the last point: a dotted line through the values `projectSeries` put under a key of its own,
 * with a dot where it ends. The rows extend the x axis to the horizon, so it is not for a chart that is zoomed with a
 * brush. Give `projectSeries` `curve: "bezier"` for the S curve of a goal.
 */
function ProjectionLine({
  strokeDasharray = "1 4",
  strokeWidth = 2,
  endColor,
  showEndMarker = true,
  endMarkerRadius = 4.25,
  endMarkerFill,
  ...line
}: ProjectionLineProps) {
  return (
    <>
      <Line
        {...line}
        curve="linear"
        strokeWidth={strokeWidth}
        strokeDasharray={strokeDasharray}
        strokeGradient={endColor ? ["", endColor] : undefined}
        strokeGradientSpan="series"
      />
      {showEndMarker ? (
        <TerminalMarker
          dataKey={line.dataKey}
          yAxisId={line.yAxisId}
          radius={endMarkerRadius}
          color={endColor ?? line.color}
          fill={endMarkerFill}
        />
      ) : null}
    </>
  );
}

export { ProjectionLine, TerminalMarker };
export type { ProjectionLineProps, TerminalMarkerProps };
