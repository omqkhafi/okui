// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { ChartPortal, useChart, useChartExtent } from "@/components/okui/chart";
import { renderPatternPreset } from "@/components/okui/chart-patterns";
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
import { fadeMaskStops, type PatternPresetId } from "@/lib/okui/chart-fills";

type BandEdgeStroke = {
  stroke?: string;
  strokeWidth?: number;
  strokeDasharray?: string;
  strokeOpacity?: number;
};

/** Which sides a band fades at: `true` is the start and the end, and a side on its own can be named. */
type BandFadeEdges =
  | boolean
  | "start"
  | "end"
  | "top"
  | "bottom"
  | { top?: boolean; end?: boolean; bottom?: boolean; start?: boolean };

function fadeSides(edges: BandFadeEdges) {
  if (typeof edges === "object") {
    const { top = false, end = false, bottom = false, start = false } = edges;
    return { top, end, bottom, start };
  }
  return {
    start: edges === true || edges === "start",
    end: edges === true || edges === "end",
    top: edges === "top",
    bottom: edges === "bottom",
  };
}

type BandProps = {
  /** The key of the upper edge in each row. */
  upperKey: string;
  /** The key of the lower edge in each row. */
  lowerKey: string;
  yAxisId?: string;
  curve?: Curve;
  /** A name for the range in the tooltip. The two keys by default. */
  label?: string;
  /** Lists the range in the tooltip as "low – high", with a dot on each edge. On by default. */
  showInTooltip?: boolean;
  /** The fill. The color of the main line by default. */
  fill?: string;
  /**
   * `solid`, a `gradient` that fades from the opacity at the upper edge to `gradientToOpacity` at the lower,
   * or a `pattern`. `solid` by default.
   */
  fillType?: "solid" | "gradient" | "pattern";
  /** The preset drawn when `fillType` is `pattern`. `diagonal-up` by default. */
  pattern?: PatternPresetId;
  /** The color of the pattern. The fill by default. */
  patternColor?: string;
  patternScale?: number;
  patternStrokeWidth?: number;
  /** The opacity of the pattern, in place of `fillOpacity`. It is 1 by default. */
  patternOpacity?: number;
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
  /** Fades the fill and the edges out. Off by default. */
  fadeEdges?: BandFadeEdges;
  /** The share of the width or the height each fade covers, 0 to 0.5. It is 0.15 by default. */
  fadeSize?: number;
  /** A class for the shapes of the band. */
  className?: string;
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
  label,
  showInTooltip = true,
  fill = "var(--chart-line-primary, var(--primary))",
  fillType = "solid",
  pattern = "diagonal-up",
  patternColor,
  patternScale,
  patternStrokeWidth,
  patternOpacity = 1,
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
  className,
}: BandProps) {
  const { data, positions, yScales, ready, innerWidth, innerHeight, rtl, registerRange } =
    useChart();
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
  const name = label ?? `${lowerKey} – ${upperKey}`;
  React.useEffect(() => {
    if (!showInTooltip) return;
    registerRange(id, { lowerKey, upperKey, label: name, color: fill, yAxisId });
    return () => registerRange(id, null);
  }, [registerRange, id, showInTooltip, lowerKey, upperKey, name, fill, yAxisId]);
  const scale = yScales[yAxisId] ?? yScales[DEFAULT_Y_AXIS_ID];
  if (!ready || !scale) return null;
  const color = fill;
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
  const gradient = fillType === "gradient" && bottom > top;
  const patterned = fillType === "pattern" && pattern !== "none";
  const paint = (paintColor: string, paintId: string) =>
    gradient || patterned ? `url(#${paintId})` : paintColor;
  const define = (paintColor: string, paintId: string, own?: string) => {
    if (patterned) {
      return renderPatternPreset(pattern, paintId, {
        color: own ?? paintColor,
        scale: patternScale,
        strokeWidth: patternStrokeWidth,
      });
    }
    if (!gradient) return null;
    return (
      <linearGradient
        id={paintId}
        gradientUnits="userSpaceOnUse"
        x1={0}
        x2={0}
        y1={top}
        y2={bottom}
      >
        <stop offset={0} style={{ stopColor: paintColor, stopOpacity: fillOpacity }} />
        <stop offset={1} style={{ stopColor: paintColor, stopOpacity: gradientToOpacity }} />
      </linearGradient>
    );
  };
  const fillAlpha = patterned ? patternOpacity : gradient ? 1 : fillOpacity;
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
  const sides = fadeSides(fadeEdges);
  const across = sides.start || sides.end;
  const down = (sides.top || sides.bottom) && bottom > top;
  const size = Math.min(0.5, Math.max(0, fadeSize)) * 100;
  const maskId = `${id}-fade`;
  const acrossId = `${maskId}-across`;
  const downId = `${maskId}-down`;
  // The mask reaches well past the plot, so an edge that runs out of it is not cut.
  const region = { x: 0, y: -innerHeight, width: innerWidth, height: innerHeight * 3 };
  const mask = (
    maskName: string,
    from: boolean,
    to: boolean,
    line: { x1: number; x2: number; y1: number; y2: number },
  ) => (
    <>
      <linearGradient id={`${maskName}-ramp`} gradientUnits="userSpaceOnUse" {...line}>
        {fadeMaskStops(size).map((stop, index, stops) => (
          <stop
            key={index}
            offset={stop.offset}
            style={{ stopColor: "var(--foreground)" }}
            stopOpacity={(index < stops.length / 2 ? from : to) ? stop.opacity : 1}
          />
        ))}
      </linearGradient>
      <mask id={maskName} maskUnits="userSpaceOnUse" style={{ maskType: "alpha" }} {...region}>
        <rect {...region} fill={`url(#${maskName}-ramp)`} />
      </mask>
    </>
  );
  let drawn = (
    <>
      <path d={area} fill={paint(color, gradientId)} fillOpacity={fillAlpha} />
      {negativeFill ? (
        <path d={inverted} fill={paint(negativeFill, negativeGradientId)} fillOpacity={fillAlpha} />
      ) : null}
      {upperLook ? <path d={edge(upper)} fill="none" {...upperLook} /> : null}
      {lowerLook ? <path d={edge(lower)} fill="none" {...lowerLook} /> : null}
    </>
  );
  if (across) drawn = <g mask={`url(#${acrossId})`}>{drawn}</g>;
  if (down) drawn = <g mask={`url(#${downId})`}>{drawn}</g>;
  return (
    <ChartPortal slot="series">
      <g aria-hidden="true" data-slot="chart-band" className={className}>
        <defs>
          {define(color, gradientId, patternColor)}
          {negativeFill ? define(negativeFill, negativeGradientId) : null}
          {across
            ? mask(acrossId, sides.start, sides.end, {
                x1: rtl ? innerWidth : 0,
                x2: rtl ? 0 : innerWidth,
                y1: 0,
                y2: 0,
              })
            : null}
          {down
            ? mask(downId, sides.top, sides.bottom, { x1: 0, x2: 0, y1: top, y2: bottom })
            : null}
        </defs>
        {drawn}
      </g>
    </ChartPortal>
  );
}

type BollingerOptions = {
  /** How many rows the moving average takes. It is 20 by default. */
  period?: number;
  /** How many standard deviations the edges sit from the average. It is 2 by default. */
  multiplier?: number;
  /** The same as `multiplier`. */
  deviations?: number;
  /** How many numbers a row needs behind it to have a value. All of `period` by default; 1 starts at the first row. */
  minPeriods?: number;
  upperKey?: string;
  lowerKey?: string;
  middleKey?: string;
};

/**
 * The data with three more keys, `${dataKey}Upper`, `${dataKey}Lower` and `${dataKey}Middle`: the
 * moving average of a series and the band `multiplier` standard deviations either side of it.
 */
function withBollingerBands(
  data: Datum[],
  dataKey: string,
  options: BollingerOptions = {},
): Datum[] {
  const bands = movingBands(
    data.map((row) => readNumber(row, dataKey)),
    options.period,
    options.multiplier ?? options.deviations,
    options.minPeriods,
  );
  const {
    upperKey = `${dataKey}Upper`,
    lowerKey = `${dataKey}Lower`,
    middleKey = `${dataKey}Middle`,
  } = options;
  return data.map((row, index) => ({
    ...row,
    [upperKey]: bands.upper[index],
    [lowerKey]: bands.lower[index],
    [middleKey]: bands.middle[index],
  }));
}

export { Band, withBollingerBands };
export type { BandFadeEdges, BandProps, BollingerOptions };
