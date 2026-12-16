// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { ChartPortal, useChart } from "@/components/okui/chart";
import { DEFAULT_Y_AXIS_ID, linearTrend } from "@/lib/okui/chart-core";
import { usePrefersReducedMotion, useSpringNumber } from "@/lib/okui/chart-motion";

type TrendLineProps = {
  /** The series to fit. */
  dataKey: string;
  yAxisId?: string;
  /** The color of the line. The color of the main line by default. */
  stroke?: string;
  strokeWidth?: number;
  /** `dashed`, the default, `solid`, or a `gradient` from `gradientStart` to `gradientEnd`. */
  strokeStyle?: "solid" | "dashed" | "gradient";
  strokeDasharray?: string;
  /** The color at the first point of a gradient. `stroke` by default. */
  gradientStart?: string;
  /** The color at the last point of a gradient. */
  gradientEnd?: string;
  /** Fades the line out at the start, the end or both (`true`). Off by default. */
  fadeEdges?: boolean | "start" | "end";
  /** The percent of the line each fade covers. It is 15 by default. */
  fadeEdgesLength?: number;
  opacity?: number;
  /** The line glides to its new place when the data changes. On by default; reduced motion skips it. */
  animate?: boolean;
  className?: string;
};

/**
 * The least-squares line through a series, from its first value to its last. Put it after the
 * `Line` so it is drawn over it. A series with fewer than two values has none.
 */
function TrendLine({ dataKey, yAxisId = DEFAULT_Y_AXIS_ID, ...props }: TrendLineProps) {
  const { positions, columns, yScales, ready, hiddenKeys } = useChart();
  const values = columns[dataKey];
  const scale = yScales[yAxisId] ?? yScales[DEFAULT_Y_AXIS_ID];
  if (!ready || !values || !scale || hiddenKeys.has(dataKey)) return null;
  // The fit is made in pixels: the y scale is linear, so the line is the same one as in the data.
  const fit = linearTrend(
    positions,
    values.map((value) => (value === null ? null : scale(value))),
  );
  const known = positions.filter((_, index) => values[index] !== null);
  if (!fit || known.length < 2) return null;
  const x1 = known[0]!;
  const x2 = known[known.length - 1]!;
  return (
    <TrendSegment
      {...props}
      x1={x1}
      x2={x2}
      y1={fit.slope * x1 + fit.intercept}
      y2={fit.slope * x2 + fit.intercept}
    />
  );
}

function TrendSegment({
  x1,
  x2,
  y1,
  y2,
  stroke = "var(--chart-line-primary, var(--primary))",
  strokeWidth = 2,
  strokeStyle = "dashed",
  strokeDasharray = "6 4",
  gradientStart,
  gradientEnd = "var(--ok-series-5, var(--chart-5))",
  fadeEdges = false,
  fadeEdgesLength = 15,
  opacity = 1,
  animate = true,
  className,
}: Omit<TrendLineProps, "dataKey" | "yAxisId"> & {
  x1: number;
  x2: number;
  y1: number;
  y2: number;
}) {
  const { revealed } = useChart();
  const still = usePrefersReducedMotion() || !animate;
  const start = useSpringNumber(y1, still);
  const end = useSpringNumber(y2, still);
  const id = React.useId();
  const gradientId = `${id}-gradient`;
  const maskId = `${id}-fade`;
  const fadeStart = fadeEdges === true || fadeEdges === "start";
  const fadeEnd = fadeEdges === true || fadeEdges === "end";
  const faded = fadeStart || fadeEnd;
  const size = Math.min(50, Math.max(0, fadeEdgesLength)) / 100;
  // A level line has a box of no height, so gradients and the mask are in the plot's own units.
  const along = { gradientUnits: "userSpaceOnUse" as const, x1, x2, y1: start, y2: end };
  const pad = strokeWidth * 2;
  const region = {
    x: Math.min(x1, x2) - pad,
    y: Math.min(start, end) - pad,
    width: Math.abs(x2 - x1) + pad * 2,
    height: Math.abs(end - start) + pad * 2,
  };
  return (
    <ChartPortal slot="series">
      <g
        aria-hidden="true"
        className="motion-reduce:transition-none"
        style={{
          opacity: revealed || !animate ? opacity : 0,
          transition: "opacity 420ms var(--ok-ease-out)",
        }}
      >
        {strokeStyle === "gradient" || faded ? (
          <defs>
            {strokeStyle === "gradient" ? (
              <linearGradient id={gradientId} {...along}>
                <stop offset={0} style={{ stopColor: gradientStart ?? stroke }} />
                <stop offset={1} style={{ stopColor: gradientEnd }} />
              </linearGradient>
            ) : null}
            {faded ? (
              <>
                <linearGradient id={`${maskId}-ramp`} {...along}>
                  <stop offset={0} stopOpacity={fadeStart ? 0 : 1} />
                  <stop offset={fadeStart ? size : 0} />
                  <stop offset={fadeEnd ? 1 - size : 1} />
                  <stop offset={1} stopOpacity={fadeEnd ? 0 : 1} />
                </linearGradient>
                <mask
                  id={maskId}
                  maskUnits="userSpaceOnUse"
                  style={{ maskType: "alpha" }}
                  {...region}
                >
                  <rect {...region} fill={`url(#${maskId}-ramp)`} />
                </mask>
              </>
            ) : null}
          </defs>
        ) : null}
        <line
          data-slot="chart-trend"
          className={className}
          x1={x1}
          x2={x2}
          y1={start}
          y2={end}
          style={{ stroke: strokeStyle === "gradient" ? `url(#${gradientId})` : stroke }}
          strokeWidth={strokeWidth}
          strokeDasharray={strokeStyle === "dashed" ? strokeDasharray : undefined}
          strokeLinecap="round"
          mask={faded ? `url(#${maskId})` : undefined}
        />
      </g>
    </ChartPortal>
  );
}

export { TrendLine };
export type { TrendLineProps };
