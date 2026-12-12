// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { ChartPortal, useChart, useChartExtent } from "@/components/okui/chart";
import { renderPatternPreset } from "@/components/okui/chart-patterns";
import { Line, type LineProps } from "@/components/okui/line-chart";
import { areaPath, DEFAULT_Y_AXIS_ID, resolveColor } from "@/lib/okui/chart-core";
import type { PatternPresetId } from "@/lib/okui/chart-fills";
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
  const paint = color ? resolveColor(color, 0) : series.color;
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
  /** The dash pattern of the forecast. Dots (`"1 4"`, with round ends) by default; `"none"` for a solid line. */
  strokeDasharray?: string;
  /** The color the forecast turns into as it runs to the horizon, with the dot there. The line keeps its color without it. */
  endColor?: string;
  /** `gradient` runs the line from `gradientStart` to `gradientEnd`, as `endColor` does from the line's color. */
  strokeStyle?: "solid" | "gradient";
  /** The color where a gradient starts. The color of the line by default. */
  gradientStart?: string;
  /** The color where a gradient ends. */
  gradientEnd?: string;
  /** A dot where the forecast ends, at the horizon. On by default. */
  showEndMarker?: boolean;
  /** The radius of that dot. It is 4.25 by default. */
  endMarkerRadius?: number;
  /** The fill of that dot. `endColor`, or the color of the line, by default; `var(--background)` makes it hollow. */
  endMarkerFill?: string;
  /** Fills under the forecast down to the baseline: `solid`, a `gradient` that fades down, or a diagonal `pattern`. None by default. */
  areaFill?: "none" | "solid" | "gradient" | "pattern";
  /** The color of the fill. `endColor`, or the color of the line, by default. */
  areaColor?: string;
  /** The opacity of the fill: 0.12 for `solid`, 0.3 for `gradient`, 0.5 for `pattern` by default. */
  areaOpacity?: number;
  /** Fades the fill out over the bottom share of its height, 0 to 100. It is 100 for `gradient` and 0 otherwise. */
  areaFadeBottom?: number;
  /** The preset of a `pattern` fill. `diagonal-up` by default. */
  areaPattern?: PatternPresetId;
  /** How large the pattern is drawn. It is 1.5 by default. */
  areaPatternScale?: number;
  /** The opacity of a wash that fades out under a `pattern`. It is 0 by default. */
  areaPatternTint?: number;
  /** A goal: a dashed line across the plot at this value, and a ring where the forecast crosses it. The y axis grows to hold it. */
  target?: number;
  /** The color of the goal line. The muted text color by default. */
  targetStroke?: string;
  /** The dash pattern of the goal line. `"4 4"` by default. */
  targetDasharray?: string;
  /** The opacity of the goal line. It is 0.6 by default. */
  targetStrokeOpacity?: number;
  /** The ring where the forecast crosses the goal. On by default when there is a `target`. */
  showTargetMarker?: boolean;
  /** Dashed vertical guides at the hand-off and at the crossing of the goal. Off by default. */
  showGuides?: boolean;
  /** The color of the guides. The muted text color by default. */
  guideStroke?: string;
  /** The opacity of the guides. It is 0.35 by default. */
  guideStrokeOpacity?: number;
  /** Writes the value at the horizon above the end dot. Off by default. */
  showEndLabel?: boolean;
  /** How that value is written. The chart's number format by default. */
  formatEndLabel?: (value: number) => string;
  /** The color of that label. The end color by default. */
  endLabelColor?: string;
};

function defaultAreaOpacity(fill: "solid" | "gradient" | "pattern") {
  return fill === "pattern" ? 0.5 : fill === "gradient" ? 0.3 : 0.12;
}

/** What a forecast draws beside its line: the fill under it, the goal, the guides and the label of its end. */
function ProjectionExtras({
  dataKey,
  yAxisId = DEFAULT_Y_AXIS_ID,
  color,
  areaFill = "none",
  areaColor,
  areaOpacity,
  areaFadeBottom,
  areaPattern = "diagonal-up",
  areaPatternScale = 1.5,
  areaPatternTint = 0,
  target,
  targetStroke = "var(--muted-foreground)",
  targetDasharray = "4 4",
  targetStrokeOpacity = 0.6,
  showTargetMarker = true,
  showGuides = false,
  guideStroke = "var(--muted-foreground)",
  guideStrokeOpacity = 0.35,
  showEndLabel = false,
  formatEndLabel,
  endLabelColor,
}: Pick<
  ProjectionLineProps,
  | "areaFill"
  | "areaColor"
  | "areaOpacity"
  | "areaFadeBottom"
  | "areaPattern"
  | "areaPatternScale"
  | "areaPatternTint"
  | "target"
  | "targetStroke"
  | "targetDasharray"
  | "targetStrokeOpacity"
  | "showTargetMarker"
  | "showGuides"
  | "guideStroke"
  | "guideStrokeOpacity"
  | "showEndLabel"
  | "formatEndLabel"
  | "endLabelColor"
> & { dataKey: string; yAxisId?: string; color: string | undefined }) {
  const { positions, plotted, yScales, allSeries, ready, innerWidth, innerHeight, formatters } =
    useChart();
  const id = React.useId();
  useChartExtent(target === undefined ? null : { low: target, high: target }, yAxisId);
  const series = allSeries.find((entry) => entry.dataKey === dataKey);
  const scale = yScales[yAxisId] ?? yScales[DEFAULT_Y_AXIS_ID];
  const top = plotted[dataKey]?.top;
  if (!ready || !series || !scale || !top) return null;
  const rows = positions
    .map((x, index) => ({ x, value: top[index] ?? null }))
    .filter((row): row is { x: number; value: number } => row.value !== null);
  if (rows.length < 2) return null;
  const own = areaColor ?? color;
  const paint = own ? resolveColor(own, 0) : series.color;
  const points = rows.map((row) => ({ x: row.x, y: scale(row.value) }));
  const anchor = points[0]!;
  const end = points.at(-1)!;
  const topY = Math.min(...points.map((point) => point.y));
  const base = innerHeight;

  // Where the forecast crosses the goal, between two rows.
  let crossing: number | null = null;
  const goal = target === undefined ? null : scale(target);
  if (goal !== null) {
    for (let index = 1; index < points.length; index += 1) {
      const from = points[index - 1]!;
      const to = points[index]!;
      if ((from.y - goal) * (to.y - goal) <= 0 && from.y !== to.y) {
        crossing = from.x + ((to.x - from.x) * (goal - from.y)) / (to.y - from.y);
        break;
      }
    }
  }
  const fillOpacity = areaOpacity ?? (areaFill === "none" ? 0 : defaultAreaOpacity(areaFill));
  const fade =
    Math.min(100, Math.max(0, areaFadeBottom ?? (areaFill === "gradient" ? 100 : 0))) / 100;
  const area = areaPath(
    points.map((point) => ({ x: point.x, y0: base, y1: point.y })),
    "linear",
  );
  const label = showEndLabel ? (formatEndLabel ?? formatters.number)(rows.at(-1)!.value) : null;
  const guide = {
    stroke: guideStroke,
    strokeOpacity: guideStrokeOpacity,
    strokeDasharray: "3 3",
  } as const;
  const fadeId = `${id}-fade`;
  const fillId = `${id}-fill`;
  const patternId = `${id}-pattern`;
  const fillPaint =
    areaFill === "gradient"
      ? `url(#${fillId})`
      : areaFill === "pattern"
        ? `url(#${patternId})`
        : paint;
  return (
    <ChartPortal slot="series">
      <g aria-hidden="true" data-slot="chart-projection-extras" data-series={dataKey}>
        <defs>
          {areaFill === "gradient" ? (
            <linearGradient
              id={fillId}
              gradientUnits="userSpaceOnUse"
              x1={0}
              x2={0}
              y1={topY}
              y2={base}
            >
              <stop offset={0} style={{ stopColor: paint, stopOpacity: fillOpacity }} />
              <stop offset={1 - fade} style={{ stopColor: paint, stopOpacity: fillOpacity }} />
              <stop
                offset={1}
                style={{ stopColor: paint, stopOpacity: fade > 0 ? 0 : fillOpacity }}
              />
            </linearGradient>
          ) : null}
          {areaFill === "pattern" ? (
            <>
              {renderPatternPreset(areaPattern, patternId, {
                color: paint,
                scale: areaPatternScale,
              })}
              {areaPatternTint > 0 ? (
                <linearGradient
                  id={`${fillId}-tint`}
                  gradientUnits="userSpaceOnUse"
                  x1={0}
                  x2={0}
                  y1={topY}
                  y2={base}
                >
                  <stop offset={0} style={{ stopColor: paint, stopOpacity: areaPatternTint }} />
                  <stop offset={1} style={{ stopColor: paint, stopOpacity: 0 }} />
                </linearGradient>
              ) : null}
            </>
          ) : null}
          {areaFill !== "none" && areaFill !== "gradient" && fade > 0 ? (
            <>
              <linearGradient
                id={`${fadeId}-ramp`}
                gradientUnits="userSpaceOnUse"
                x1={0}
                x2={0}
                y1={topY}
                y2={base}
              >
                <stop offset={0} style={{ stopColor: "var(--foreground)" }} />
                <stop offset={1 - fade} style={{ stopColor: "var(--foreground)" }} />
                <stop offset={1} style={{ stopColor: "var(--foreground)" }} stopOpacity={0} />
              </linearGradient>
              <mask
                id={fadeId}
                maskUnits="userSpaceOnUse"
                x={0}
                y={topY}
                width={innerWidth}
                height={Math.max(1, base - topY)}
                style={{ maskType: "alpha" }}
              >
                <rect
                  x={0}
                  y={topY}
                  width={innerWidth}
                  height={Math.max(1, base - topY)}
                  fill={`url(#${fadeId}-ramp)`}
                />
              </mask>
            </>
          ) : null}
        </defs>
        {areaFill !== "none" ? (
          <g mask={areaFill !== "gradient" && fade > 0 ? `url(#${fadeId})` : undefined}>
            {areaFill === "pattern" && areaPatternTint > 0 ? (
              <path d={area} fill={`url(#${fillId}-tint)`} />
            ) : null}
            <path
              d={area}
              fill={fillPaint}
              fillOpacity={areaFill === "gradient" ? 1 : fillOpacity}
            />
          </g>
        ) : null}
        {goal !== null ? (
          <line
            x1={0}
            x2={innerWidth}
            y1={goal}
            y2={goal}
            stroke={targetStroke}
            strokeOpacity={targetStrokeOpacity}
            strokeDasharray={targetDasharray}
          />
        ) : null}
        {showGuides ? (
          <>
            <line x1={anchor.x} x2={anchor.x} y1={0} y2={innerHeight} {...guide} />
            {crossing !== null ? (
              <line x1={crossing} x2={crossing} y1={0} y2={innerHeight} {...guide} />
            ) : null}
          </>
        ) : null}
        {goal !== null && crossing !== null && showTargetMarker ? (
          <circle cx={crossing} cy={goal} r={6} fill="none" stroke={paint} strokeWidth={1.5} />
        ) : null}
        {label ? (
          <text
            x={end.x}
            y={end.y - 12}
            textAnchor="middle"
            fontSize={12}
            fontWeight={500}
            className="tabular-nums"
            style={{ fill: endLabelColor ?? paint }}
          >
            {label}
          </text>
        ) : null}
      </g>
    </ChartPortal>
  );
}

/**
 * A forecast past the last point: a dotted line through the values `projectSeries` put under a key of its own,
 * with a dot where it ends. The rows extend the x axis to the horizon, so it is not for a chart that is zoomed with a
 * brush. Give `projectSeries` `curve: "bezier"` for the S curve of a goal. It can fill under the forecast
 * (`areaFill`), draw a goal and the ring where the forecast reaches it (`target`), guides, and the value at its end.
 */
function ProjectionLine({
  strokeDasharray = "1 4",
  strokeWidth = 2,
  endColor: endColorProp,
  strokeStyle = "solid",
  gradientStart,
  gradientEnd,
  showEndMarker = true,
  endMarkerRadius = 4.25,
  endMarkerFill,
  areaFill,
  areaColor,
  areaOpacity,
  areaFadeBottom,
  areaPattern,
  areaPatternScale,
  areaPatternTint,
  target,
  targetStroke,
  targetDasharray,
  targetStrokeOpacity,
  showTargetMarker,
  showGuides,
  guideStroke,
  guideStrokeOpacity,
  showEndLabel,
  formatEndLabel,
  endLabelColor,
  ...line
}: ProjectionLineProps) {
  const endColor =
    endColorProp ??
    (strokeStyle === "gradient"
      ? (gradientEnd ?? "var(--ok-series-5, var(--chart-5))")
      : undefined);
  const extras =
    (areaFill && areaFill !== "none") || target !== undefined || showGuides || showEndLabel;
  return (
    <>
      {extras ? (
        <ProjectionExtras
          dataKey={line.dataKey}
          yAxisId={line.yAxisId}
          color={endColor ?? line.color}
          areaFill={areaFill}
          areaColor={areaColor}
          areaOpacity={areaOpacity}
          areaFadeBottom={areaFadeBottom}
          areaPattern={areaPattern}
          areaPatternScale={areaPatternScale}
          areaPatternTint={areaPatternTint}
          target={target}
          targetStroke={targetStroke}
          targetDasharray={targetDasharray}
          targetStrokeOpacity={targetStrokeOpacity}
          showTargetMarker={showTargetMarker}
          showGuides={showGuides}
          guideStroke={guideStroke}
          guideStrokeOpacity={guideStrokeOpacity}
          showEndLabel={showEndLabel}
          formatEndLabel={formatEndLabel}
          endLabelColor={endLabelColor}
        />
      ) : null}
      <Line
        {...line}
        curve="linear"
        strokeWidth={strokeWidth}
        strokeDasharray={strokeDasharray === "none" ? undefined : strokeDasharray}
        strokeGradient={endColor ? [gradientStart ?? "", endColor] : undefined}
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
