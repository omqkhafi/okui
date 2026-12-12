// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  animate,
  domAnimation,
  LazyMotion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";

import {
  Chart,
  ChartPortal,
  useChart,
  useChartActive,
  useChartFocusKey,
  useChartSelection,
  useSeries,
  type ChartProps,
  type ChartSeries,
  type Plotted,
} from "@/components/okui/chart";
import { renderPatternPreset, type PatternPresetOptions } from "@/components/okui/chart-patterns";
import {
  areaDitherPath,
  resolveDither,
  type DitherOptions,
  type PatternPresetId,
} from "@/lib/okui/chart-fills";
import {
  LOADING,
  areaFillPath,
  areaPoints,
  dashTailClips,
  fadeGradientStops,
  lastPoint,
  planValueLabels,
  pulseClip,
  resolveFadeSides,
  skeletonHeights,
  skeletonValues,
  sweepGradientStops,
  verticalFadeStops,
  type FadeEdges,
  type FadeSides,
} from "@/lib/okui/area-chart-core";
import {
  DEFAULT_Y_AXIS_ID,
  areaPath,
  extentOf,
  linePath,
  niceDomain,
  createYScale,
  type Curve,
  type MarkerShape,
} from "@/lib/okui/chart-core";
import { useMessages } from "@/hooks/okui/use-messages";

// --- The chart -------------------------------------------------------------------------------------

type LabelConfig = {
  dataKey: string;
  min?: number;
  max?: number;
  color?: string;
  fade: FadeSides | null;
  format: { current: ((value: number) => string) | undefined };
};

type AreaChartContextValue = {
  stacked: boolean;
  loadingStyle: "pulse" | "sweep";
  registerLabels: (id: string, config: LabelConfig | null) => void;
};

const AreaChartContext = React.createContext<AreaChartContextValue>({
  stacked: false,
  loadingStyle: "pulse",
  registerLabels: () => {},
});
const LabelsContext = React.createContext<ReadonlyMap<string, LabelConfig>>(new Map());

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

type AreaChartProps = DistributiveOmit<ChartProps, "stackMode"> & {
  /** Stacks the areas in the order they are written, the first at the bottom. Values below zero stack down from zero, and a missing value counts as 0. */
  stacked?: boolean;
  /** With `stacked`, `expand` scales every row so the stack fills 0 to 1: a percent area chart. */
  stackOffset?: "none" | "expand";
  /** How the placeholder moves while `status` is `loading`: the area pulses, or a soft band sweeps across it. */
  loadingStyle?: "pulse" | "sweep";
};

/**
 * Shows how one or more values change over a range as filled areas: with gradients, patterns or
 * dither, a crosshair and tooltip, stacking, missing values and value labels. It is a `Chart`, so it
 * is one tab stop moved with the arrow keys, announces the active point, has a hidden data table
 * and mirrors in an Arabic page, where time runs from the right.
 */
function AreaChart({
  stacked = false,
  stackOffset = "none",
  loadingStyle = "pulse",
  children,
  ...props
}: AreaChartProps) {
  const messages = useMessages();
  const expand = stacked && stackOffset === "expand";
  const kind = !stacked ? "area" : expand ? "percent" : "stacked";
  const [labels, setLabels] = React.useState<ReadonlyMap<string, LabelConfig>>(() => new Map());
  const registerLabels = React.useCallback((id: string, config: LabelConfig | null) => {
    setLabels((current) => {
      const next = new Map(current);
      if (config) next.set(id, config);
      else next.delete(id);
      return next;
    });
  }, []);
  const context = React.useMemo(
    () => ({ stacked, loadingStyle, registerLabels }),
    [stacked, loadingStyle, registerLabels],
  );
  const chartProps = {
    ...props,
    name: props.name ?? messages.areaChartName(kind),
    // The area draws its own placeholder while loading.
    placeholderLine: false,
    stackMode: expand ? "percent" : "stacked",
  } as ChartProps;
  return (
    <AreaChartContext.Provider value={context}>
      <LabelsContext.Provider value={labels}>
        <Chart {...chartProps}>
          {children}
          <ValueLabels />
        </Chart>
      </LabelsContext.Provider>
    </AreaChartContext.Provider>
  );
}

// --- Area ------------------------------------------------------------------------------------------

type AreaDitherOptions = DitherOptions & {
  /**
   * At 0 the density follows the height in the plot, so tall stretches are dense and the low tail
   * is sparse. At 1 it follows the depth under the curve, so it is always solid right under the
   * line. 0.35 by default.
   */
  relative?: number;
};

type AreaPattern = PatternPresetId | ({ preset: PatternPresetId } & PatternPresetOptions);

type AreaProps = {
  /** The key of the value in each row. */
  dataKey: string;
  /** The name in the legend, the tooltip and the data table. The key by default. */
  label?: string;
  /** Any CSS color, or `chart-1` to `chart-5`. By default the next color of the chart's `palette`. */
  color?: string;
  /** The value axis it is drawn on: `start` (the default), `end`, or any id a `YAxis` names. Areas on different axes stack apart. */
  yAxisId?: string;
  /** How strong the fill is at the top of the area, 0 to 1. 0.4 by default. */
  fillOpacity?: number;
  /** How strong the fill is at the bottom of the gradient. 0 by default. */
  gradientToOpacity?: number;
  /** How far down the area the gradient runs, 0 to 1. 1 by default. */
  gradientSpan?: number;
  /** Fades the fill out over the bottom part of the area, a percent of its height, 0 to 100. It replaces `gradientToOpacity` and `gradientSpan`. */
  fadeBottom?: number;
  /** Fades the fill and the line out at the edges of the plot: `true`, `"start"`, `"end"`, or a size for each side in percent of the plot width, 0 to 50. `start` is where time begins, the right in an Arabic page. */
  fadeEdges?: FadeEdges;
  /** Fills the area with a pattern as well as, or in place of, a gradient, so it can be told apart without color. A preset name, or a preset with its options. */
  pattern?: AreaPattern;
  /** Fills the area with ordered dither: dense under the line, breaking into pixels toward the baseline, over a faint tint. `true` for the defaults, or the options. */
  dither?: boolean | AreaDitherOptions;
  /** The color of the line along the top, its markers and its terminal marker. The color of the area by default. */
  stroke?: string;
  /** The width of the line along the top. 2 by default. */
  strokeWidth?: number;
  /** Draws the line along the top. On by default. */
  showLine?: boolean;
  /** Dims the areas while the chart is hovered and lights the stretch of line around the active point. On by default. */
  showHighlight?: boolean;
  /** The color of the placeholder's line while loading. The foreground color by default. */
  loadingStroke?: string;
  /** How strong the placeholder's line is while loading, 0 to 1. 0.5 by default. */
  loadingStrokeOpacity?: number;
  /** How this area's placeholder moves while loading, in place of the chart's `loadingStyle`. */
  loadingStyle?: "pulse" | "sweep";
  /** A dash pattern for the whole line, such as `"5 5"`. */
  strokeDasharray?: string;
  /** The row from which the line is dashed to the end, for a last period still in progress. It is inclusive. */
  dashFromIndex?: number;
  /** The dash pattern of that tail. `"6 4"` by default. */
  dashArray?: string;
  /** The curve: a name, or any d3 curve factory. `monotone` by default. */
  curve?: Curve;
  /** Joins the area across rows that have no value. With `false` there is a gap. On by default. */
  connectNulls?: boolean;
  /** Rings the last point that has a value: a dot in the color of the page with a ring in the color of the line. For the end of what is known before a forecast. */
  terminalMarker?: boolean;
  /** Draws a marker on each point. */
  showMarkers?: boolean;
  /** The shape of a marker. `series` gives each series its own, so the areas can be told apart without color. `circle` by default. */
  markerShape?: MarkerShape | "series";
  /** The radius of a marker. 3.5 by default. */
  markerSize?: number;
  /** Writes the value above a few of the points. Labels stay inside the plot and are left out where they would crowd. */
  showValue?: boolean;
  /** How many labels it prefers, at least. 2 by default. Room and collisions can lower it. */
  valueLabelMinCount?: number;
  /** The most labels, 0 to 1 hide them all. As many as fit by default. */
  valueLabelMaxCount?: number;
  /** How a value is written in a label. The compact form in the language of the page by default. */
  valueLabelFormatter?: (value: number) => string;
  /** The color of the labels. The color of the area by default. */
  valueLabelColor?: string;
  /** Fades the labels with `fadeEdges`. */
  fadeValueLabels?: boolean;
};

/** One area of an `AreaChart`. It registers itself with the chart, which gives it its axis, its color and its place in the stack. */
function Area(props: AreaProps) {
  const {
    dataKey,
    label,
    color,
    yAxisId,
    showValue = false,
    valueLabelMinCount,
    valueLabelMaxCount,
    valueLabelColor,
    valueLabelFormatter,
    fadeValueLabels = false,
    fadeEdges,
  } = props;
  const chart = useChart();
  const { stacked, loadingStyle, registerLabels } = React.useContext(AreaChartContext);
  const series = useSeries({
    dataKey,
    label,
    color,
    kind: "area",
    yAxisId,
    stackId: stacked ? "area" : undefined,
  });
  const id = React.useId();
  const format = React.useRef(valueLabelFormatter);
  React.useEffect(() => {
    format.current = valueLabelFormatter;
  }, [valueLabelFormatter]);
  const fade = React.useMemo(
    () => (fadeValueLabels ? resolveFadeSides(fadeEdges) : null),
    [fadeValueLabels, fadeEdges],
  );
  React.useEffect(() => {
    if (!showValue) return;
    registerLabels(id, {
      dataKey,
      min: valueLabelMinCount,
      max: valueLabelMaxCount,
      color: valueLabelColor,
      fade,
      format,
    });
    return () => registerLabels(id, null);
  }, [
    showValue,
    id,
    dataKey,
    valueLabelMinCount,
    valueLabelMaxCount,
    valueLabelColor,
    fade,
    registerLabels,
  ]);

  const plot = series ? chart.plotted[dataKey] : undefined;
  if (chart.loading) {
    return series?.index === 0 ? (
      <AreaSkeleton
        style={props.loadingStyle ?? loadingStyle}
        stroke={props.loadingStroke}
        strokeOpacity={props.loadingStrokeOpacity}
        strokeWidth={props.strokeWidth}
      />
    ) : null;
  }
  if (!series || !plot || chart.width === 0) return null;
  return <AreaLayers {...props} series={series} plot={plot} />;
}

type AreaLayersProps = AreaProps & { series: ChartSeries; plot: Plotted };

function AreaLayers({
  dataKey,
  series,
  plot,
  fillOpacity = 0.4,
  gradientToOpacity = 0,
  gradientSpan = 1,
  fadeBottom,
  fadeEdges,
  pattern,
  dither,
  stroke,
  strokeWidth = 2,
  showLine = true,
  showHighlight = true,
  strokeDasharray,
  dashFromIndex,
  dashArray = "6 4",
  curve,
  connectNulls = true,
  terminalMarker = false,
  showMarkers = false,
  markerShape = "circle",
  markerSize = 3.5,
}: AreaLayersProps) {
  const { positions, yScales, innerWidth, innerHeight, rtl } = useChart();
  const focusKey = useChartFocusKey();
  const active = useChartActive();
  const selection = useChartSelection();
  const uid = React.useId().replaceAll(":", "");
  const scale = yScales[series.yAxisId] ?? yScales[DEFAULT_Y_AXIS_ID]!;
  const color = series.color;
  const lineColor = stroke ?? color;

  const points = React.useMemo(
    () => areaPoints(positions, plot, (value) => scale(value)),
    [positions, plot, scale],
  );
  const fillD = React.useMemo(
    () => areaFillPath(points, curve, connectNulls),
    [points, curve, connectNulls],
  );
  const lineD = React.useMemo(
    () =>
      linePath(
        points.map((point) => ({ x: point.x, y: point.y1 })),
        curve,
        connectNulls,
      ),
    [points, curve, connectNulls],
  );

  const terminalPoint = React.useMemo(() => lastPoint(points), [points]);

  const ditherOptions = React.useMemo(() => resolveDither(dither), [dither]);
  const ditherRelative = typeof dither === "object" ? (dither.relative ?? 0.35) : 0.35;
  const ditherD = React.useMemo(() => {
    if (!ditherOptions) return "";
    const column = points
      .filter((point) => point.y0 !== null && point.y1 !== null)
      .map((point) => ({ x: point.x, y: point.y1 as number, y0: point.y0 as number }))
      .sort((a, b) => a.x - b.x);
    return areaDitherPath(column, {
      width: innerWidth,
      cell: ditherOptions.cell,
      gap: ditherOptions.gap,
      gamma: ditherOptions.gamma,
      matrix: ditherOptions.matrix,
      relative: ditherRelative,
    });
  }, [ditherOptions, ditherRelative, innerWidth, points]);

  const fade = resolveFadeSides(fadeEdges);
  const gradientId = `ok-area-g-${uid}`;
  const patternId = `ok-area-p-${uid}`;
  const maskId = `ok-area-m-${uid}`;
  const edgeId = `ok-area-e-${uid}`;
  const clipId = `ok-area-c-${uid}`;
  const solidId = `ok-area-s-${uid}`;
  const dashId = `ok-area-d-${uid}`;

  const patternSpec = typeof pattern === "string" ? { preset: pattern } : pattern;
  const hasPattern = patternSpec !== undefined && patternSpec.preset !== "none";
  const verticalFade = fadeBottom !== undefined && fadeBottom > 0;
  // A pattern keeps its own strength, so only a fade out over the bottom dims it.
  const gradientStops = verticalFadeStops({
    topOpacity: ditherOptions ? ditherOptions.tint : fillOpacity,
    fadeBottom,
    bottomOpacity: ditherOptions ? ditherOptions.tint : gradientToOpacity,
    span: gradientSpan,
  });
  const showGradient = !hasPattern || ditherOptions !== null;
  const ink = ditherOptions?.color ?? color;

  const clips = dashTailClips({ xs: positions, dashFromIndex, width: innerWidth, rtl });
  const dashPattern = strokeDasharray;
  // The areas step back while the chart is hovered, or the legend is on another series.
  const dimmed = showHighlight && (active !== null || (focusKey !== null && focusKey !== dataKey));
  const lit =
    showHighlight && showLine && lineD ? band(positions, active?.index ?? null, selection) : null;
  const overflow = 12;

  const edgeStops = fadeGradientStops(fade, rtl);
  const content = (
    <>
      {fillD && showGradient && (!ditherOptions || ditherOptions.tint > 0) ? (
        <path d={fillD} fill={`url(#${gradientId})`} />
      ) : null}
      {fillD && hasPattern ? (
        <path
          d={fillD}
          fill={`url(#${patternId})`}
          mask={verticalFade ? `url(#${maskId})` : undefined}
        />
      ) : null}
      {fillD && ditherD ? (
        <g data-slot="area-dither" pointerEvents="none">
          <clipPath id={clipId}>
            <path d={fillD} />
          </clipPath>
          <path clipPath={`url(#${clipId})`} d={ditherD} fill={ink} shapeRendering="crispEdges" />
        </g>
      ) : null}
      {showLine && lineD ? (
        clips ? (
          <>
            <path
              d={lineD}
              fill="none"
              stroke={lineColor}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={dashPattern}
              clipPath={`url(#${solidId})`}
            />
            <path
              d={lineD}
              fill="none"
              stroke={lineColor}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={dashArray}
              clipPath={`url(#${dashId})`}
            />
          </>
        ) : (
          <path
            d={lineD}
            fill="none"
            stroke={lineColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={dashPattern}
          />
        )
      ) : null}
      {showMarkers
        ? points.map((point, index) =>
            point.y1 === null ? null : (
              <Marker
                key={index}
                shape={markerShape === "series" ? series.marker : markerShape}
                size={markerSize}
                x={point.x}
                y={point.y1}
                color={lineColor}
              />
            ),
          )
        : null}
      {terminalMarker && terminalPoint ? (
        <g data-slot="area-terminal-marker" pointerEvents="none">
          <circle
            cx={terminalPoint.x}
            cy={terminalPoint.y1 as number}
            r={markerSize + 2}
            fill="var(--background)"
            stroke={lineColor}
            strokeWidth={strokeWidth}
          />
        </g>
      ) : null}
    </>
  );

  return (
    <ChartPortal slot="series">
      <g
        data-slot="chart-area"
        data-series={dataKey}
        className="transition-opacity duration-400 ease-in-out motion-reduce:transition-none"
        opacity={dimmed ? 0.6 : 1}
      >
        <defs>
          {showGradient ? (
            <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
              {gradientStops.map((stop) => (
                <stop
                  key={stop.offset}
                  offset={stop.offset}
                  style={{ stopColor: color }}
                  stopOpacity={stop.opacity}
                />
              ))}
            </linearGradient>
          ) : null}
          {hasPattern && patternSpec
            ? renderPatternPreset(patternSpec.preset, patternId, {
                color,
                ...("preset" in patternSpec ? patternSpec : {}),
              })
            : null}
          {hasPattern && verticalFade ? (
            <>
              <linearGradient id={`${maskId}-g`} x1="0" x2="0" y1="0" y2="1">
                {verticalFadeStops({ topOpacity: 1, fadeBottom }).map((stop) => (
                  <stop
                    key={stop.offset}
                    offset={stop.offset}
                    style={{ stopColor: "var(--foreground)" }}
                    stopOpacity={stop.opacity}
                  />
                ))}
              </linearGradient>
              <mask id={maskId} maskContentUnits="objectBoundingBox" style={{ maskType: "alpha" }}>
                <rect fill={`url(#${maskId}-g)`} height="1" width="1" />
              </mask>
            </>
          ) : null}
          {fade.any ? (
            <>
              <linearGradient
                id={`${edgeId}-g`}
                gradientUnits="userSpaceOnUse"
                x1={0}
                x2={innerWidth}
                y1={0}
                y2={0}
              >
                {edgeStops.map((stop) => (
                  <stop
                    key={stop.offset}
                    offset={stop.offset}
                    style={{ stopColor: "var(--foreground)" }}
                    stopOpacity={stop.opacity}
                  />
                ))}
              </linearGradient>
              <mask
                id={edgeId}
                style={{ maskType: "alpha" }}
                maskUnits="userSpaceOnUse"
                x={-overflow}
                y={-overflow}
                width={innerWidth + overflow * 2}
                height={innerHeight + overflow * 2}
              >
                <rect
                  fill={`url(#${edgeId}-g)`}
                  x={-overflow}
                  y={-overflow}
                  width={innerWidth + overflow * 2}
                  height={innerHeight + overflow * 2}
                />
              </mask>
            </>
          ) : null}
          {clips ? (
            <>
              <clipPath id={solidId}>
                <rect
                  x={clips.solid.x}
                  y={-overflow}
                  width={clips.solid.width}
                  height={innerHeight + overflow * 2}
                />
              </clipPath>
              <clipPath id={dashId}>
                <rect
                  x={clips.dashed.x}
                  y={-overflow}
                  width={clips.dashed.width}
                  height={innerHeight + overflow * 2}
                />
              </clipPath>
            </>
          ) : null}
        </defs>
        {fade.any ? <g mask={`url(#${edgeId})`}>{content}</g> : content}
        {lit ? (
          <g mask={fade.any ? `url(#${edgeId})` : undefined}>
            <HighlightBand
              d={lineD}
              stroke={lineColor}
              strokeWidth={strokeWidth}
              height={innerHeight}
              from={lit.x}
              width={lit.width}
            />
          </g>
        ) : null}
      </g>
    </ChartPortal>
  );
}

/** How many points either side of the active one the highlighted stretch covers. */
const HIGHLIGHT_SPAN = 1;
/** The spring of the highlighted stretch as it follows the pointer. */
const HIGHLIGHT_SPRING = { stiffness: 180, damping: 28 } as const;

/**
 * The stretch of the line that lights up: a point either side of the active one, or the whole of
 * a selection while one is dragged. In pixels from the left of the plot.
 */
function band(
  positions: number[],
  index: number | null,
  selection: { from: number; to: number } | null,
): { x: number; width: number } | null {
  if (positions.length === 0) return null;
  if (selection) {
    const a = positions[selection.from];
    const b = positions[selection.to];
    if (a === undefined || b === undefined) return null;
    return { x: Math.min(a, b), width: Math.abs(b - a) };
  }
  if (index === null) return null;
  const a = positions[Math.max(0, index - HIGHLIGHT_SPAN)];
  const b = positions[Math.min(positions.length - 1, index + HIGHLIGHT_SPAN)];
  if (a === undefined || b === undefined) return null;
  return { x: Math.min(a, b), width: Math.abs(b - a) };
}

/**
 * The line drawn again on top, clipped to a band that springs to the active point, so only the
 * stretch around it shows stronger.
 */
function HighlightBand({
  d,
  stroke,
  strokeWidth,
  height,
  from,
  width,
}: {
  d: string;
  stroke: string;
  strokeWidth: number;
  height: number;
  from: number;
  width: number;
}) {
  const id = React.useId().replaceAll(":", "");
  const reduced = useReducedMotion();
  const x = useSpring(from, HIGHLIGHT_SPRING);
  const w = useSpring(width, HIGHLIGHT_SPRING);
  React.useEffect(() => {
    if (reduced) {
      x.jump(from);
      w.jump(width);
    } else {
      x.set(from);
      w.set(width);
    }
  }, [from, width, reduced, x, w]);
  const bleed = strokeWidth;
  return (
    <LazyMotion features={domAnimation}>
      <defs>
        <clipPath id={`ok-area-h-${id}`}>
          <m.rect height={height + bleed * 2} width={w} x={x} y={-bleed} />
        </clipPath>
      </defs>
      <path
        data-slot="area-highlight"
        d={d}
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        clipPath={`url(#ok-area-h-${id})`}
        pointerEvents="none"
      />
    </LazyMotion>
  );
}

/** A marker on a point. The shapes differ by series, so a series can be told apart without its color. */
function Marker({
  shape,
  x,
  y,
  size: r,
  color,
}: {
  shape: MarkerShape;
  x: number;
  y: number;
  size: number;
  color: string;
}) {
  const common = {
    fill: "var(--background)",
    stroke: color,
    strokeWidth: 1.5,
    pointerEvents: "none" as const,
  };
  if (shape === "square") {
    return (
      <rect data-slot="area-marker" x={x - r} y={y - r} width={r * 2} height={r * 2} {...common} />
    );
  }
  if (shape === "diamond") {
    const d = r * 1.3;
    return (
      <polygon
        data-slot="area-marker"
        points={`${x},${y - d} ${x + d},${y} ${x},${y + d} ${x - d},${y}`}
        {...common}
      />
    );
  }
  if (shape === "triangle") {
    const d = r * 1.25;
    return (
      <polygon
        data-slot="area-marker"
        points={`${x},${y - d} ${x + d},${y + d * 0.8} ${x - d},${y + d * 0.8}`}
        {...common}
      />
    );
  }
  return <circle data-slot="area-marker" cx={x} cy={y} r={r} {...common} />;
}

// --- Loading ---------------------------------------------------------------------------------------

/**
 * The placeholder of an area while the data is on the way. In `pulse` the line of a few made-up
 * points grows from the start edge to the end edge and leaves, then starts again; in `sweep` a
 * soft band crosses the shape of an area at an angle, and the shape changes between passes.
 * Both run from the start edge toward the end edge, so they mirror in an Arabic page. Reduced
 * motion keeps the shape still.
 */
function AreaSkeleton({
  style,
  stroke = "var(--foreground)",
  strokeOpacity = 0.5,
  strokeWidth = 2,
}: {
  style: "pulse" | "sweep";
  stroke?: string;
  strokeOpacity?: number;
  strokeWidth?: number;
}) {
  const { innerWidth, innerHeight, rtl } = useChart();
  if (innerWidth <= 0 || innerHeight <= 0) return null;
  return (
    <ChartPortal slot="series">
      <g
        aria-hidden="true"
        data-slot="area-skeleton"
        data-style={style}
        pointerEvents="none"
        transform={rtl ? `translate(${innerWidth} 0) scale(-1 1)` : undefined}
      >
        <LazyMotion features={domAnimation}>
          {style === "sweep" ? (
            <SweepSkeleton
              innerWidth={innerWidth}
              innerHeight={innerHeight}
              stroke={stroke}
              strokeOpacity={strokeOpacity}
              strokeWidth={strokeWidth}
            />
          ) : (
            <PulseSkeleton
              innerWidth={innerWidth}
              innerHeight={innerHeight}
              stroke={stroke}
              strokeOpacity={strokeOpacity}
              strokeWidth={strokeWidth}
            />
          )}
        </LazyMotion>
      </g>
    </ChartPortal>
  );
}

type SkeletonProps = {
  innerWidth: number;
  innerHeight: number;
  stroke: string;
  strokeOpacity: number;
  strokeWidth: number;
};

function PulseSkeleton({
  innerWidth,
  innerHeight,
  stroke,
  strokeOpacity,
  strokeWidth,
}: SkeletonProps) {
  const reduced = useReducedMotion() === true;
  const uid = React.useId().replaceAll(":", "");
  const progress = useMotionValue(0);
  const clipWidth = useTransform(progress, (value) => pulseClip(value, innerWidth).width);
  const clipX = useTransform(progress, (value) => pulseClip(value, innerWidth).x);
  const [epoch, setEpoch] = React.useState(0);
  React.useEffect(() => {
    if (reduced) return;
    progress.set(0);
    let timer: ReturnType<typeof setTimeout> | undefined;
    const controls = animate(progress, 1, {
      duration: LOADING.pulseCycleSeconds,
      ease: [...LOADING.ease],
      onComplete: () => {
        timer = setTimeout(() => setEpoch((value) => value + 1), LOADING.loopPauseMs);
      },
    });
    return () => {
      controls.stop();
      clearTimeout(timer);
    };
  }, [epoch, progress, reduced]);

  const d = React.useMemo(() => {
    const values = skeletonValues();
    const extent = extentOf(values);
    const scale = createYScale(niceDomain(extent ? [extent] : []), innerHeight);
    return linePath(
      values.map((value, index) => ({
        x: (index / (values.length - 1)) * innerWidth,
        y: scale(value),
      })),
      "monotone",
    );
  }, [innerWidth, innerHeight]);
  const fade = fadeGradientStops(resolveFadeSides(true));
  const clipId = `ok-area-pc-${uid}`;
  const gradientId = `ok-area-pg-${uid}`;
  const pad = LOADING.clipPadding;
  return (
    <>
      <defs>
        {reduced ? null : (
          <clipPath id={clipId}>
            <m.rect
              height={innerHeight + pad * 2}
              style={{ width: clipWidth, x: clipX }}
              y={-pad}
            />
          </clipPath>
        )}
        <linearGradient
          id={gradientId}
          gradientUnits="userSpaceOnUse"
          x1={0}
          x2={innerWidth}
          y1={0}
          y2={0}
        >
          {fade.map((stop) => (
            <stop
              key={stop.offset}
              offset={stop.offset}
              style={{ stopColor: stroke }}
              stopOpacity={stop.opacity}
            />
          ))}
        </linearGradient>
      </defs>
      <path
        d={d}
        fill="none"
        opacity={strokeOpacity}
        stroke={`url(#${gradientId})`}
        strokeLinecap="round"
        strokeWidth={strokeWidth}
        clipPath={reduced ? undefined : `url(#${clipId})`}
      />
    </>
  );
}

function SweepSkeleton({
  innerWidth,
  innerHeight,
  stroke,
  strokeOpacity,
  strokeWidth,
}: SkeletonProps) {
  const reduced = useReducedMotion() === true;
  const uid = React.useId().replaceAll(":", "");
  const [tick, setTick] = React.useState(0);
  const lastX = React.useRef<number>(LOADING.sweepStart);
  const stops = React.useMemo(() => sweepGradientStops(), []);
  const heights = React.useMemo(() => skeletonHeights(LOADING.sweepPoints, tick), [tick]);
  const points = heights.map((height, index) => ({
    x: (index / (heights.length - 1)) * innerWidth,
    y0: innerHeight,
    y1: innerHeight * (1 - height / 100),
  }));
  const areaD = areaPath(points, "monotone");
  const lineD = linePath(
    points.map((point) => ({ x: point.x, y: point.y1 })),
    "monotone",
  );
  const silhouette = (
    <>
      <path d={areaD} fill={`url(#ok-area-sf-${uid})`} />
      <path
        d={lineD}
        fill="none"
        stroke={stroke}
        strokeLinecap="round"
        strokeOpacity={strokeOpacity}
        strokeWidth={strokeWidth}
      />
    </>
  );
  const fill = (
    <linearGradient id={`ok-area-sf-${uid}`} x1="0" x2="0" y1="0" y2="1">
      <stop offset="0%" style={{ stopColor: stroke }} stopOpacity={LOADING.sweepFillTop} />
      <stop offset="100%" style={{ stopColor: stroke }} stopOpacity={LOADING.sweepFillBottom} />
    </linearGradient>
  );
  if (reduced) {
    return (
      <>
        <defs>{fill}</defs>
        {silhouette}
      </>
    );
  }
  // The shape changes once the band has crossed the right edge, never under the reader's eye.
  const handleUpdate = (latest: Record<string, unknown>) => {
    const x = typeof latest.x === "number" ? latest.x : LOADING.sweepStart;
    if (x >= 1 && lastX.current < 1) setTick((value) => value + 1);
    lastX.current = x;
  };
  return (
    <>
      <defs>
        {fill}
        <linearGradient id={`ok-area-sg-${uid}`} x1="0" x2="1" y1="0" y2="0">
          {stops.map((stop) => (
            <stop
              key={stop.offset}
              offset={stop.offset}
              style={{ stopColor: "var(--foreground)" }}
              stopOpacity={stop.opacity}
            />
          ))}
        </linearGradient>
        <pattern
          id={`ok-area-sp-${uid}`}
          height="1"
          patternContentUnits="objectBoundingBox"
          patternTransform={`rotate(${LOADING.sweepAngle})`}
          patternUnits="objectBoundingBox"
          width={3}
          x="0"
          y="0"
        >
          <m.rect
            animate={{ x: LOADING.sweepEnd }}
            fill={`url(#ok-area-sg-${uid})`}
            height="1"
            initial={{ x: LOADING.sweepStart }}
            onUpdate={handleUpdate}
            transition={{
              duration: LOADING.sweepSeconds,
              ease: "linear",
              repeat: Number.POSITIVE_INFINITY,
              repeatType: "loop",
            }}
            width="1"
            y="0"
          />
        </pattern>
        <mask id={`ok-area-sm-${uid}`} maskUnits="userSpaceOnUse" style={{ maskType: "alpha" }}>
          <rect fill={`url(#ok-area-sp-${uid})`} height={innerHeight} width={innerWidth} />
        </mask>
      </defs>
      <g mask={`url(#ok-area-sm-${uid})`}>{silhouette}</g>
    </>
  );
}

// --- Value labels ----------------------------------------------------------------------------------

function ValueLabels() {
  const labels = React.useContext(LabelsContext);
  const {
    ready,
    revealed,
    series,
    plotted,
    columns,
    positions,
    yScales,
    innerWidth,
    innerHeight,
    formatters,
    rtl,
  } = useChart();
  const uid = React.useId().replaceAll(":", "");

  const placed = React.useMemo(() => {
    if (!ready || labels.size === 0) return [];
    const configs = new Map<string, LabelConfig>();
    const planned = [...labels.values()].flatMap((config) => {
      const entry = series.find((item) => item.dataKey === config.dataKey);
      const plot = entry ? plotted[entry.dataKey] : undefined;
      const scale = entry ? (yScales[entry.yAxisId] ?? yScales[DEFAULT_Y_AXIS_ID]) : undefined;
      if (!entry || !plot || !scale) return [];
      configs.set(entry.dataKey, config);
      return [
        {
          key: entry.dataKey,
          column: columns[entry.dataKey] ?? [],
          plot,
          stacked: entry.stackId !== undefined,
          min: config.min,
          max: config.max,
          yOf: (value: number) => scale(value),
          text: (value: number) => config.format.current?.(value) ?? formatters.compact(value),
        },
      ];
    });
    return planValueLabels(planned, positions, innerWidth, innerHeight).map((label) => {
      const config = configs.get(label.key)!;
      const entry = series.find((item) => item.dataKey === label.key)!;
      return { ...label, color: config.color ?? entry.color, fade: config.fade };
    });
  }, [
    labels,
    ready,
    series,
    plotted,
    columns,
    positions,
    yScales,
    innerWidth,
    innerHeight,
    formatters,
  ]);

  if (!ready || !revealed || placed.length === 0) return null;
  const faded = placed.find((label) => label.fade?.any)?.fade ?? null;
  const maskId = `ok-area-lm-${uid}`;
  return (
    <ChartPortal slot="overlay">
      <g aria-hidden="true" data-slot="area-value-labels" pointerEvents="none">
        {faded ? (
          <defs>
            <linearGradient
              id={`${maskId}-g`}
              gradientUnits="userSpaceOnUse"
              x1={0}
              x2={innerWidth}
              y1={0}
              y2={0}
            >
              {fadeGradientStops(faded, rtl).map((stop) => (
                <stop
                  key={stop.offset}
                  offset={stop.offset}
                  style={{ stopColor: "var(--foreground)" }}
                  stopOpacity={stop.opacity}
                />
              ))}
            </linearGradient>
            <mask
              id={maskId}
              style={{ maskType: "alpha" }}
              maskUnits="userSpaceOnUse"
              x={0}
              y={0}
              width={innerWidth}
              height={innerHeight}
            >
              <rect fill={`url(#${maskId}-g)`} width={innerWidth} height={innerHeight} />
            </mask>
          </defs>
        ) : null}
        {placed.map((label) => (
          <text
            key={`${label.key}-${label.index}`}
            x={label.x}
            y={label.y}
            textAnchor="middle"
            dominantBaseline="central"
            mask={label.fade?.any ? `url(#${maskId})` : undefined}
            fill={label.color}
            className="text-[0.625rem] font-medium tabular-nums"
            style={{ paintOrder: "stroke", stroke: "var(--background)", strokeWidth: 3 }}
          >
            {label.text}
          </text>
        ))}
      </g>
    </ChartPortal>
  );
}

export { Area, AreaChart };
export type { AreaChartProps, AreaDitherOptions, AreaPattern, AreaProps };
