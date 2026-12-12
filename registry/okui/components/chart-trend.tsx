// SPDX-License-Identifier: Apache-2.0
"use client";

import { ChartPortal, useChart } from "@/components/okui/chart";
import { DEFAULT_Y_AXIS_ID, linearTrend, resolveColor } from "@/lib/okui/chart-core";

type TrendLineProps = {
  /** The series to fit. */
  dataKey: string;
  yAxisId?: string;
  color?: string;
  strokeWidth?: number;
  /** Dashed by default. */
  variant?: "dashed" | "solid";
};

/**
 * The least-squares line through a series, from its first point to its last. Put it after the
 * `Line` so it is drawn over it. A series with fewer than two values has none.
 */
function TrendLine({
  dataKey,
  yAxisId = DEFAULT_Y_AXIS_ID,
  color,
  strokeWidth = 1.5,
  variant = "dashed",
}: TrendLineProps) {
  const { positions, columns, yScales, ready, hiddenKeys, palette, colors } = useChart();
  const values = columns[dataKey];
  const scale = yScales[yAxisId] ?? yScales[DEFAULT_Y_AXIS_ID];
  if (!ready || !values || !scale || hiddenKeys.has(dataKey)) return null;
  // The fit is made in pixels: the y scale is linear, so the line is the same one as in the data.
  const fit = linearTrend(
    positions,
    values.map((value) => (value === null ? null : scale(value))),
  );
  if (!fit || positions.length < 2) return null;
  const xs = [positions[0]!, positions[positions.length - 1]!];
  return (
    <ChartPortal slot="series">
      <line
        aria-hidden="true"
        data-slot="chart-trend"
        x1={xs[0]}
        x2={xs[1]}
        y1={fit.slope * xs[0]! + fit.intercept}
        y2={fit.slope * xs[1]! + fit.intercept}
        stroke={resolveColor(color, 0, palette, colors)}
        strokeWidth={strokeWidth}
        strokeDasharray={variant === "dashed" ? "6 4" : undefined}
        strokeLinecap="round"
      />
    </ChartPortal>
  );
}

export { TrendLine };
export type { TrendLineProps };
