// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { ChartPortal, useChart, useChartExtent } from "@/components/okui/chart";
import {
  DEFAULT_Y_AXIS_ID,
  areaPath,
  extentOf,
  linePath,
  movingBands,
  readNumber,
  type Curve,
  type Datum,
} from "@/lib/okui/chart-core";

type BandEdgeStroke = {
  stroke?: string;
  strokeWidth?: number;
  strokeDasharray?: string;
  strokeOpacity?: number;
};

type BandProps = {
  /** The key of the upper edge in each row. */
  upperKey: string;
  /** The key of the lower edge in each row. */
  lowerKey: string;
  yAxisId?: string;
  curve?: Curve;
  /** The fill. The color of the first line by default. */
  fill?: string;
  /** `solid`, or a `gradient` that fades from the opacity at the upper edge to `gradientToOpacity` at the lower. `solid` by default. */
  fillType?: "solid" | "gradient";
  /** The opacity of the fill, or of the gradient at the upper edge. It is 0.15 by default. */
  fillOpacity?: number;
  /** The opacity of a gradient at the lower edge. It is 0 by default. */
  gradientToOpacity?: number;
  /** The fill where `upperKey` falls below `lowerKey`, as when the band is the gap between two series. Without it that stretch has the same fill. */
  negativeFill?: string;
  /** The color of the two edges. The fill by default. */
  stroke?: string;
  /** The width of the edges. It is 1 by default; 0 draws none. */
  strokeWidth?: number;
  strokeDasharray?: string;
  /** It is 1 by default. */
  strokeOpacity?: number;
  /** The upper edge on its own: options for it, or `false` for none. */
  upperStroke?: BandEdgeStroke | false;
  /** The lower edge on its own: options for it, or `false` for none. */
  lowerStroke?: BandEdgeStroke | false;
  /** Fades the fill and the edges out at the start edge, the end edge or both (`true`). Off by default. */
  fadeEdges?: boolean | "start" | "end";
  /** The share of the width each fade covers, 0 to 0.5. It is 0.15 by default. */
  fadeSize?: number;
};

/**
 * Shades the range between two values in each row: a minimum and a maximum, a confidence interval,
 * or the bands of `withBollingerBands`. Put it before the lines. The y axis grows to hold both edges.
 */
function Band({
  upperKey,
  lowerKey,
  yAxisId = DEFAULT_Y_AXIS_ID,
  curve,
  fill,
  fillType = "solid",
  fillOpacity = 0.15,
  gradientToOpacity = 0,
  negativeFill,
  stroke,
  strokeWidth = 1,
  strokeDasharray,
  strokeOpacity = 1,
  upperStroke,
  lowerStroke,
  fadeEdges = false,
  fadeSize = 0.15,
}: BandProps) {
  const { data, positions, yScales, ready, allSeries, innerWidth, rtl } = useChart();
  const id = React.useId();
  const upper = React.useMemo(() => data.map((row) => readNumber(row, upperKey)), [data, upperKey]);
  const lower = React.useMemo(() => data.map((row) => readNumber(row, lowerKey)), [data, lowerKey]);
  const highs = extentOf(upper);
  const lows = extentOf(lower);
  useChartExtent(
    highs && lows
      ? { low: Math.min(lows.low, highs.low), high: Math.max(lows.high, highs.high) }
      : null,
    yAxisId,
  );
  const scale = yScales[yAxisId] ?? yScales[DEFAULT_Y_AXIS_ID];
  if (!ready || !scale) return null;
  const color = fill ?? allSeries[0]?.color ?? "var(--foreground)";
  const at = (value: number | null) => (value === null ? null : scale(value));
  // Pixels grow downward, so a row where the upper value is the lower one on screen has `y1` below `y0`.
  // The band is split in two at those rows: each part is flat (no thickness) where the other one runs.
  const edges = positions.map((x, index) => ({
    x,
    y0: at(lower[index] ?? null),
    y1: at(upper[index] ?? null),
  }));
  const area = areaPath(
    negativeFill
      ? edges.map((edge) =>
          edge.y0 === null || edge.y1 === null
            ? edge
            : { x: edge.x, y0: Math.max(edge.y0, edge.y1), y1: edge.y1 },
        )
      : edges,
    curve,
  );
  const inverted = negativeFill
    ? areaPath(
        edges.map((edge) =>
          edge.y0 === null || edge.y1 === null
            ? edge
            : { x: edge.x, y0: Math.max(edge.y0, edge.y1), y1: edge.y0 },
        ),
        curve,
      )
    : "";
  const edge = (values: Array<number | null>) =>
    linePath(
      positions.map((x, index) => ({ x, y: at(values[index] ?? null) })),
      curve,
    );
  const ys = edges.flatMap((row) => [row.y0, row.y1]).filter((y): y is number => y !== null);
  const top = ys.length ? Math.min(...ys) : 0;
  const bottom = ys.length ? Math.max(...ys) : 0;
  const gradientId = `${id}-fill`;
  const negativeGradientId = `${id}-negative`;
  const paint = (paintColor: string, paintId: string) =>
    fillType === "gradient" && bottom > top ? `url(#${paintId})` : paintColor;
  const ramp = (paintColor: string, paintId: string) => (
    <linearGradient id={paintId} gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={top} y2={bottom}>
      <stop offset={0} style={{ stopColor: paintColor, stopOpacity: fillOpacity }} />
      <stop offset={1} style={{ stopColor: paintColor, stopOpacity: gradientToOpacity }} />
    </linearGradient>
  );
  const gradient = fillType === "gradient" && bottom > top;
  const fillAlpha = gradient ? 1 : fillOpacity;
  const resolve = (own: BandEdgeStroke | false | undefined) => {
    if (own === false) return null;
    const width = own?.strokeWidth ?? strokeWidth;
    if (width <= 0) return null;
    return {
      stroke: own?.stroke ?? stroke ?? color,
      strokeWidth: width,
      strokeDasharray: own?.strokeDasharray ?? strokeDasharray,
      strokeOpacity: own?.strokeOpacity ?? strokeOpacity,
    };
  };
  const upperLook = resolve(upperStroke);
  const lowerLook = resolve(lowerStroke);
  const fadeStart = fadeEdges === true || fadeEdges === "start";
  const fadeEnd = fadeEdges === true || fadeEdges === "end";
  const faded = fadeStart || fadeEnd;
  const size = Math.min(0.5, Math.max(0, fadeSize));
  const maskId = `${id}-fade`;
  const drawn = (
    <>
      <path d={area} fill={paint(color, gradientId)} fillOpacity={fillAlpha} />
      {negativeFill ? (
        <path d={inverted} fill={paint(negativeFill, negativeGradientId)} fillOpacity={fillAlpha} />
      ) : null}
      {upperLook ? <path d={edge(upper)} fill="none" {...upperLook} /> : null}
      {lowerLook ? <path d={edge(lower)} fill="none" {...lowerLook} /> : null}
    </>
  );
  return (
    <ChartPortal slot="series">
      <g aria-hidden="true" data-slot="chart-band">
        <defs>
          {gradient ? ramp(color, gradientId) : null}
          {gradient && negativeFill ? ramp(negativeFill, negativeGradientId) : null}
          {faded ? (
            <>
              <linearGradient
                id={`${maskId}-ramp`}
                gradientUnits="userSpaceOnUse"
                x1={rtl ? innerWidth : 0}
                x2={rtl ? 0 : innerWidth}
                y1={0}
                y2={0}
              >
                <stop
                  offset={0}
                  style={{ stopColor: "var(--foreground)" }}
                  stopOpacity={fadeStart ? 0 : 1}
                />
                <stop
                  offset={fadeStart ? size : 0}
                  style={{ stopColor: "var(--foreground)" }}
                  stopOpacity={1}
                />
                <stop
                  offset={fadeEnd ? 1 - size : 1}
                  style={{ stopColor: "var(--foreground)" }}
                  stopOpacity={1}
                />
                <stop
                  offset={1}
                  style={{ stopColor: "var(--foreground)" }}
                  stopOpacity={fadeEnd ? 0 : 1}
                />
              </linearGradient>
              <mask
                id={maskId}
                maskUnits="userSpaceOnUse"
                x={0}
                y={-1000}
                width={innerWidth}
                height={3000}
                style={{ maskType: "alpha" }}
              >
                <rect
                  x={0}
                  y={-1000}
                  width={innerWidth}
                  height={3000}
                  fill={`url(#${maskId}-ramp)`}
                />
              </mask>
            </>
          ) : null}
        </defs>
        {faded ? <g mask={`url(#${maskId})`}>{drawn}</g> : drawn}
      </g>
    </ChartPortal>
  );
}

/**
 * The data with three more keys, `${dataKey}Upper`, `${dataKey}Lower` and `${dataKey}Middle`: the
 * moving average of a series and the band `deviations` standard deviations either side of it.
 */
function withBollingerBands(
  data: Datum[],
  dataKey: string,
  options: { period?: number; deviations?: number } = {},
): Datum[] {
  const bands = movingBands(
    data.map((row) => readNumber(row, dataKey)),
    options.period,
    options.deviations,
  );
  return data.map((row, index) => ({
    ...row,
    [`${dataKey}Upper`]: bands.upper[index],
    [`${dataKey}Lower`]: bands.lower[index],
    [`${dataKey}Middle`]: bands.middle[index],
  }));
}

export { Band, withBollingerBands };
export type { BandProps };
