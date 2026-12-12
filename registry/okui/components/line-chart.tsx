// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import {
  Chart,
  ChartPortal,
  useChart,
  useChartActive,
  useChartFocusKey,
  useSeries,
  type ChartProps,
} from "@/components/okui/chart";
import { useMessages } from "@/hooks/okui/use-messages";
import {
  DEFAULT_Y_AXIS_ID,
  areaPath,
  linePath,
  type Curve,
  type MarkerShape,
  type PlotPoint,
} from "@/lib/okui/chart-core";

/**
 * A line chart: the chart shell with the name of a line chart. Put `Line`s, a `Grid`, axes, a
 * `ChartTooltip` and a `Legend` inside it. A line chart runs from the start edge to the end edge of the page.
 */
function LineChart(props: ChartProps) {
  const messages = useMessages();
  return <Chart {...props} name={props.name ?? messages.lineChartName} />;
}

type LineGlow = { blur?: number; opacity?: number; strokeWidth?: number };

type LineHighlight = {
  /** How many points either side of the active one the highlighted stretch covers. It is 1 by default. */
  span?: number;
  /** The width of the highlighted stretch. A little more than the line by default. */
  strokeWidth?: number;
  /** How strong the rest of the line stays, from 0 to 1. It is 0.35 by default. */
  dimOpacity?: number;
  /** Blooms the highlighted stretch like `glow` does the line. */
  glow?: boolean | LineGlow;
  /** Softens the ends of the stretch, as a share of its width at each end from 0 to 50. Hard edges (0) by default. */
  fadeLength?: number;
};

type LineProps = {
  /** The key of the value in each row. */
  dataKey: string;
  /** The name in the legend, the tooltip and the table. The key by default. */
  label?: string;
  /** Any CSS color, or `chart-1` to `chart-5`. By default the series place in the chart palette. */
  color?: string;
  /** The y axis it is drawn on, as for a chart with two scales. `start` by default. */
  yAxisId?: string;
  strokeWidth?: number;
  /** The opacity of the line, from 0 to 1. */
  strokeOpacity?: number;
  /** The shape between points: a name, or any d3 curve. `monotone` by default. */
  curve?: Curve;
  /** Joins across a row that has no value. With `false` the line is broken there. On by default. */
  connectNulls?: boolean;
  /** A dash pattern for the whole line, such as `"5 5"`. */
  strokeDasharray?: string;
  /** Draws the line solid up to this row, then dashed to the end: for a period that is not over. */
  dashFromIndex?: number;
  /** The pattern of the dashed tail. `"6 4"` by default. */
  dashArray?: string;
  /** A color ramp along the line, from its start to its end. It replaces the color of the stroke. An empty entry is the color of the series. */
  strokeGradient?: string[];
  /** What the ramp spans: the whole `plot` (the default) or only the stretch of the line, `series`. */
  strokeGradientSpan?: "plot" | "series";
  /** A blurred copy of the stroke behind the line. */
  glow?: boolean | LineGlow;
  /** Fades the line out at its ends: both, or only the start or the end. */
  fadeEdges?: boolean | "start" | "end";
  /** Draws a marker on each point. */
  showMarkers?: boolean;
  /** The shape of a marker. `series` gives each series its own, so the lines can be told apart without color. */
  markerShape?: MarkerShape | "series";
  /** The radius of a marker. It is 3.5 by default. */
  markerSize?: number;
  /** The stretch of the line round the active point stands out and the rest steps back. On by default; give it options, or `false`. */
  highlight?: boolean | LineHighlight;
};

const GLOW_DEFAULT = { blur: 6, opacity: 0.7, factor: 2 } as const;

function glowOf(glow: boolean | LineGlow | undefined, width: number) {
  if (!glow) return null;
  const options = glow === true ? {} : glow;
  return {
    blur: options.blur ?? GLOW_DEFAULT.blur,
    opacity: options.opacity ?? GLOW_DEFAULT.opacity,
    width: options.strokeWidth ?? width * GLOW_DEFAULT.factor,
  };
}

/** A marker of a shape, centered on a point. */
function Marker({
  shape,
  x,
  y,
  size,
  color,
}: {
  shape: MarkerShape;
  x: number;
  y: number;
  size: number;
  color: string;
}) {
  const common = { fill: color, stroke: "var(--background)", strokeWidth: 1.5 } as const;
  if (shape === "square") {
    return <rect x={x - size} y={y - size} width={size * 2} height={size * 2} {...common} />;
  }
  if (shape === "diamond") {
    const points = `${x},${y - size * 1.3} ${x + size * 1.3},${y} ${x},${y + size * 1.3} ${x - size * 1.3},${y}`;
    return <polygon points={points} {...common} />;
  }
  if (shape === "triangle") {
    const points = `${x},${y - size * 1.2} ${x + size * 1.2},${y + size} ${x - size * 1.2},${y + size}`;
    return <polygon points={points} {...common} />;
  }
  return <circle cx={x} cy={y} r={size} {...common} />;
}

/** A line through one series. It registers the series with the chart, which then scales the axes to it. */
function Line({
  dataKey,
  label,
  color,
  yAxisId = DEFAULT_Y_AXIS_ID,
  strokeWidth = 2,
  strokeOpacity,
  curve,
  connectNulls = true,
  strokeDasharray,
  dashFromIndex,
  dashArray = "6 4",
  strokeGradient,
  strokeGradientSpan = "plot",
  glow,
  fadeEdges = false,
  showMarkers = false,
  markerShape = "circle",
  markerSize = 3.5,
  highlight = true,
}: LineProps) {
  const chart = useChart();
  const series = useSeries({ dataKey, label, color, kind: "line", yAxisId });
  const active = useChartActive();
  const focusKey = useChartFocusKey();
  const gradientId = React.useId();
  const maskId = React.useId();
  const { positions, plotted, yScales, innerWidth, innerHeight, rtl, hiddenKeys, ready } = chart;

  const points = React.useMemo<PlotPoint[]>(() => {
    const scale = yScales[yAxisId] ?? yScales[DEFAULT_Y_AXIS_ID];
    const top = plotted[dataKey]?.top ?? [];
    return positions.map((x, index) => {
      const value = top[index] ?? null;
      return { x, y: value === null || !scale ? null : scale(value) };
    });
  }, [positions, plotted, yScales, yAxisId, dataKey]);

  if (!series || !ready || hiddenKeys.has(dataKey)) return null;
  const stroke = series.color;
  const paint = strokeGradient && strokeGradient.length > 0 ? `url(#${gradientId})` : stroke;
  const tail =
    dashFromIndex !== undefined && dashFromIndex >= 0 && dashFromIndex < points.length - 1;
  const solidPoints = tail ? points.slice(0, dashFromIndex! + 1) : points;
  const solid = linePath(solidPoints, curve, connectNulls);
  const dashed = tail ? linePath(points.slice(dashFromIndex!), curve, connectNulls) : null;
  const glowing = glowOf(glow, strokeWidth);

  const options = highlight === false ? null : highlight === true ? {} : highlight;
  const span = Math.max(0, Math.round(options?.span ?? 1));
  const dim = options?.dimOpacity ?? 0.35;
  const lit = options && active ? active.index : null;
  const stretch =
    lit === null
      ? null
      : linePath(points.slice(Math.max(0, lit - span), lit + span + 1), curve, connectNulls);
  const backed = focusKey !== null && focusKey !== dataKey;
  const opacity = backed ? 0.25 : lit !== null && stretch ? dim : 1;
  const highlightGlow = glowOf(options?.glow, options?.strokeWidth ?? strokeWidth + 0.5);
  const lit0 = lit === null ? [] : points.slice(Math.max(0, lit - span), lit + span + 1);
  const softness = Math.min(50, Math.max(0, options?.fadeLength ?? 0)) / 100;
  const soft = stretch !== null && softness > 0 && lit0.length > 1;

  const fadeStart = fadeEdges === true || fadeEdges === "start";
  const fadeEnd = fadeEdges === true || fadeEdges === "end";
  // The gradient and the fade are drawn across the plot from the physical left, so an RTL
  // chart lists its stops from the right, which is where its start edge is.
  const stops = strokeGradient?.map((stopColor, index) => ({
    offset: strokeGradient.length === 1 ? 0 : index / (strokeGradient.length - 1),
    color: stopColor || stroke,
  }));
  const drawn = points.filter((point) => point.y !== null);
  const rampFrom =
    strokeGradientSpan === "series" && drawn.length > 1 ? drawn[0]!.x : rtl ? innerWidth : 0;
  const rampTo =
    strokeGradientSpan === "series" && drawn.length > 1 ? drawn.at(-1)!.x : rtl ? 0 : innerWidth;
  const edge = 0.08;
  const faded = fadeStart || fadeEnd;
  const tween = "transition-opacity duration-(--ok-dur-hover) motion-reduce:transition-none";

  return (
    <ChartPortal slot="series">
      <g data-slot="chart-line" data-series={dataKey} data-kind="line">
        <defs>
          {stops ? (
            <linearGradient
              id={gradientId}
              gradientUnits="userSpaceOnUse"
              x1={rampFrom}
              x2={rampTo}
              y1={0}
              y2={0}
            >
              {stops.map((stop) => (
                <stop key={stop.offset} offset={stop.offset} stopColor={stop.color} />
              ))}
            </linearGradient>
          ) : null}
          {faded ? (
            <>
              <linearGradient
                id={`${maskId}-fade`}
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
                  offset={fadeStart ? edge : 0}
                  style={{ stopColor: "var(--foreground)" }}
                  stopOpacity={1}
                />
                <stop
                  offset={fadeEnd ? 1 - edge : 1}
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
                style={{ maskType: "alpha" }}
                maskUnits="userSpaceOnUse"
                x={-12}
                y={-12}
                width={innerWidth + 24}
                height={innerHeight + 24}
              >
                <rect
                  x={-12}
                  y={-12}
                  width={innerWidth + 24}
                  height={innerHeight + 24}
                  fill={`url(#${maskId}-fade)`}
                />
              </mask>
            </>
          ) : null}
          {soft ? (
            <>
              <linearGradient
                id={`${maskId}-ramp`}
                gradientUnits="userSpaceOnUse"
                x1={lit0[0]!.x}
                x2={lit0[lit0.length - 1]!.x}
                y1={0}
                y2={0}
              >
                <stop offset={0} style={{ stopColor: "var(--foreground)", stopOpacity: 0 }} />
                <stop offset={softness} style={{ stopColor: "var(--foreground)" }} />
                <stop offset={1 - softness} style={{ stopColor: "var(--foreground)" }} />
                <stop offset={1} style={{ stopColor: "var(--foreground)", stopOpacity: 0 }} />
              </linearGradient>
              <mask
                id={`${maskId}-soft`}
                style={{ maskType: "alpha" }}
                maskUnits="userSpaceOnUse"
                x={-12}
                y={-12}
                width={innerWidth + 24}
                height={innerHeight + 24}
              >
                <rect
                  x={-12}
                  y={-12}
                  width={innerWidth + 24}
                  height={innerHeight + 24}
                  fill={`url(#${maskId}-ramp)`}
                />
              </mask>
            </>
          ) : null}
        </defs>
        <g mask={faded ? `url(#${maskId})` : undefined} className={tween} opacity={opacity}>
          {glowing ? (
            <path
              d={solid}
              fill="none"
              stroke={paint}
              strokeWidth={glowing.width}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={glowing.opacity}
              style={{ filter: `blur(${glowing.blur}px)` }}
            />
          ) : null}
          <path
            d={solid}
            fill="none"
            stroke={paint}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={strokeDasharray}
            strokeOpacity={strokeOpacity}
          />
          {dashed ? (
            <path
              d={dashed}
              fill="none"
              stroke={paint}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={dashArray}
              strokeOpacity={strokeOpacity}
            />
          ) : null}
        </g>
        {stretch ? (
          <g mask={faded ? `url(#${maskId})` : undefined}>
            <g mask={soft ? `url(#${maskId}-soft)` : undefined}>
              {highlightGlow ? (
                <path
                  d={stretch}
                  fill="none"
                  stroke={paint}
                  strokeWidth={highlightGlow.width}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={highlightGlow.opacity}
                  style={{ filter: `blur(${highlightGlow.blur}px)` }}
                />
              ) : null}
              <path
                d={stretch}
                fill="none"
                stroke={paint}
                strokeWidth={options?.strokeWidth ?? strokeWidth + 0.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          </g>
        ) : null}
        {showMarkers ? (
          <g className={tween} opacity={opacity}>
            {points.map((point, index) =>
              point.y === null ? null : (
                <Marker
                  key={index}
                  shape={markerShape === "series" ? series.marker : markerShape}
                  x={point.x}
                  y={point.y}
                  size={markerSize}
                  color={stroke}
                />
              ),
            )}
          </g>
        ) : null}
      </g>
    </ChartPortal>
  );
}

type BackdropStop = { offset: number; color: string; opacity?: number };

type LineBackdropProps = {
  /** The series to follow. Match the `Line`. */
  dataKey: string;
  yAxisId?: string;
  /** Fills between the line and the top of the plot (`above`, the sky), or the line and the bottom (`below`). */
  side?: "above" | "below";
  /** Keep it the same as the `Line`. */
  curve?: Curve;
  /** Radial gradient stops from the center to the rim. The color of the series, from 35% to nothing, by default. */
  stops?: BackdropStop[];
  /** Where the gradient is centered, as a share of the plot. `{ x: 0.5, y: 1 }` by default. */
  center?: { x: number; y: number };
  /** The radii of the gradient, as a share of the width and the height of the plot. `{ x: 0.75, y: 1 }` by default. */
  radius?: { x: number; y: number };
  opacity?: number;
  /** Your own SVG, in the coordinates of the plot in percent or pixels, in place of the gradient: stars, for a sky. It is clipped and fades in with it. */
  children?: React.ReactNode;
};

/**
 * A fill behind a line, clipped to the stretch between it and the top (or the bottom) of the plot, so
 * it shows only above the line. It follows the path of the `Line`, through the entrance, a change of
 * data and a rescaled axis, and fades in once the line has drawn. Put it before the `Line`.
 */
function LineBackdrop({
  dataKey,
  yAxisId = DEFAULT_Y_AXIS_ID,
  side = "above",
  curve,
  stops,
  center = { x: 0.5, y: 1 },
  radius = { x: 0.75, y: 1 },
  opacity = 1,
  children,
}: LineBackdropProps) {
  const {
    positions,
    plotted,
    yScales,
    innerWidth,
    innerHeight,
    hiddenKeys,
    ready,
    allSeries,
    revealed,
  } = useChart();
  const id = React.useId();
  const series = allSeries.find((entry) => entry.dataKey === dataKey);
  const scale = yScales[yAxisId] ?? yScales[DEFAULT_Y_AXIS_ID];
  const top = plotted[dataKey]?.top;
  if (!ready || !series || !scale || !top || hiddenKeys.has(dataKey)) return null;
  const edge = side === "above" ? 0 : innerHeight;
  const clip = areaPath(
    positions.map((x, index) => {
      const value = top[index] ?? null;
      return { x, y0: edge, y1: value === null ? null : scale(value) };
    }),
    curve,
  );
  const rimX = Math.max(1, radius.x * innerWidth);
  const rimY = Math.max(1, radius.y * innerHeight);
  const cx = center.x * innerWidth;
  const cy = center.y * innerHeight;
  const ramp: BackdropStop[] = stops ?? [
    { offset: 0, color: series.color, opacity: 0.35 },
    { offset: 1, color: series.color, opacity: 0 },
  ];
  return (
    <ChartPortal slot="series">
      <g
        aria-hidden="true"
        data-slot="chart-line-backdrop"
        data-series={dataKey}
        opacity={revealed ? opacity : 0}
        className="transition-opacity delay-(--ok-dur-modal) duration-(--ok-dur-modal) ease-out motion-reduce:transition-none motion-reduce:delay-0"
      >
        <defs>
          <clipPath id={`${id}-clip`}>
            <path d={clip} />
          </clipPath>
          <radialGradient
            id={`${id}-sky`}
            gradientUnits="userSpaceOnUse"
            cx={cx}
            cy={cy}
            r={rimX}
            gradientTransform={`translate(${cx} ${cy}) scale(1 ${rimY / rimX}) translate(${-cx} ${-cy})`}
          >
            {ramp.map((stop) => (
              <stop
                key={stop.offset}
                offset={stop.offset}
                style={{ stopColor: stop.color, stopOpacity: stop.opacity ?? 1 }}
              />
            ))}
          </radialGradient>
        </defs>
        <g clipPath={`url(#${id}-clip)`}>
          {children ? (
            <svg x={0} y={0} width={innerWidth} height={innerHeight} overflow="visible">
              {children}
            </svg>
          ) : (
            <rect x={0} y={0} width={innerWidth} height={innerHeight} fill={`url(#${id}-sky)`} />
          )}
        </g>
      </g>
    </ChartPortal>
  );
}

export { Line, LineBackdrop, LineChart };
export type { BackdropStop, LineBackdropProps, LineGlow, LineHighlight, LineProps };
