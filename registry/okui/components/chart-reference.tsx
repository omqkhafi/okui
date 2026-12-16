// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { ChartAnchor, ChartPortal, useChart } from "@/components/okui/chart";
import { renderPatternPreset } from "@/components/okui/chart-patterns";
import {
  CHART_TICK,
  DEFAULT_Y_AXIS_ID,
  readX,
  weekendDays as weekendOf,
  weekendSpans,
  xNumber,
  type XValue,
} from "@/lib/okui/chart-core";
import { fadeMaskStops, type PatternPresetId } from "@/lib/okui/chart-fills";

// Shapes behind the series that mark a stretch of the plot: a range of values, a line, the weekends
// of a date axis and a due date. They draw in the grid layer, so a series passes over them.

const MUTED = "var(--chart-foreground-muted, var(--muted-foreground))";
const SHADE = `color-mix(in oklab, ${MUTED} 12%, transparent)`;
const DAY = 86_400_000;
// A label on a reference: the 2xs step (11px) and its Arabic leading, as a tick.
const LABEL_TEXT = `${CHART_TICK} whitespace-nowrap`;

/** The pixels a row of a category axis takes, from its physical left to its right, gaps and all. */
function useSlots() {
  const { band, bandwidth } = useChart();
  return React.useCallback(
    (category: string): [number, number] | null => {
      const at = band?.(category);
      if (band === null || at === undefined) return null;
      const gap = Math.max(0, band.step() - bandwidth);
      return [at - gap / 2, at + bandwidth + gap / 2];
    },
    [band, bandwidth],
  );
}

/** The date of each row, for a category axis whose rows carry one under `dateKey`. */
function useRowTimes(dateKey: string | undefined): number[] {
  const { data, xKey } = useChart();
  return React.useMemo(
    () =>
      data.map((row) => {
        const value = readX(row, dateKey ?? xKey);
        const time = typeof value === "string" ? Date.parse(value) : xNumber(value);
        return Number.isFinite(time) ? time : Number.NaN;
      }),
    [data, xKey, dateKey],
  );
}

type ReferenceAreaProps = {
  /** The first value of the range on the y axis. Leave out both `y1` and `y2` for a band that spans the plot. */
  y1?: number;
  y2?: number;
  /** An x range to confine it to: values of a continuous axis, or categories of a category axis. */
  x1?: Date | number | string;
  x2?: Date | number | string;
  yAxisId?: string;
  fill?: string;
  fillOpacity?: number;
  /** A preset drawn in place of the fill. `none` by default. */
  pattern?: PatternPresetId;
  patternColor?: string;
  patternScale?: number;
  patternStrokeWidth?: number;
  /** A fill under the lines of the pattern. */
  patternTileBackground?: string;
  /** The color of the lines along the two edges of the range. `"none"` draws none. */
  stroke?: string;
  strokeWidth?: number;
  /** `dashed`, the default, or `solid`. */
  strokeStyle?: "solid" | "dashed";
  strokeDasharray?: string;
  /** The range fades out toward both sides. On by default. */
  fadeEdges?: boolean;
  /** The percent of the width each fade covers. It is 10 by default. */
  fadeEdgesLength?: number;
  /** Colors the y axis labels that fall inside the range. */
  axisLabelColor?: string;
  /** Small arrows at the middle of the two edges, pointing into the range. */
  showMarkers?: boolean;
  markerColor?: string;
  markerSize?: number;
  /**
   * What happens to a range that reaches past the plot: `hidden`, the default, cuts it to the plot,
   * `visible` draws it whole and `discard` leaves it out.
   */
  ifOverflow?: "hidden" | "visible" | "discard";
  /** A name written at the start edge of the band. */
  label?: React.ReactNode;
  /** A class for the shapes of the range. */
  className?: string;
};

/** Shades a range of values, such as a target or a safe band, across the plot or over part of it. */
function ReferenceArea({
  y1,
  y2,
  x1,
  x2,
  yAxisId = DEFAULT_Y_AXIS_ID,
  fill = SHADE,
  fillOpacity = 1,
  pattern = "none",
  patternColor = MUTED,
  patternScale = 1,
  patternStrokeWidth,
  patternTileBackground,
  stroke = MUTED,
  strokeWidth = 1,
  strokeStyle = "dashed",
  strokeDasharray = "4 4",
  fadeEdges = true,
  fadeEdgesLength = 10,
  axisLabelColor,
  showMarkers = false,
  markerColor = "var(--ok-series-1, var(--chart-1))",
  markerSize = 6,
  ifOverflow = "hidden",
  label,
  className,
}: ReferenceAreaProps) {
  const { yScales, xScale, innerWidth, innerHeight, ready, inline, box, rtl, registerTint } =
    useChart();
  const slot = useSlots();
  const id = React.useId();
  React.useEffect(() => {
    if (!axisLabelColor) return;
    const ends = [y1, y2].filter((value): value is number => value !== undefined);
    registerTint(id, {
      yAxisId,
      low: y1 === undefined || y2 === undefined ? y1 : Math.min(...ends),
      high: y1 === undefined || y2 === undefined ? y2 : Math.max(...ends),
      color: axisLabelColor,
    });
    return () => registerTint(id, null);
  }, [registerTint, id, yAxisId, y1, y2, axisLabelColor]);
  if (!ready) return null;
  const scale = yScales[yAxisId] ?? yScales[DEFAULT_Y_AXIS_ID]!;

  // The physical pixel of an x bound, or the edge of the plot for a missing one.
  const across = (value: Date | number | string | undefined, first: boolean): number | null => {
    if (value === undefined) return first === rtl ? innerWidth : 0;
    if (typeof value === "string" && !xScale) {
      const edges = slot(value);
      if (!edges) return null;
      return edges[first === rtl ? 1 : 0];
    }
    if (!xScale) return null;
    return xScale((typeof value === "string" ? new Date(value) : value) as never);
  };
  const a = across(x1, true);
  const b = across(x2, false);
  if (a === null || b === null) return null;
  let left = Math.min(a, b);
  let right = Math.max(a, b);
  const c = y2 === undefined ? 0 : scale(y2);
  const d = y1 === undefined ? innerHeight : scale(y1);
  let top = Math.min(c, d);
  let bottom = Math.max(c, d);
  if (ifOverflow === "discard") {
    if (left < 0 || right > innerWidth || top < 0 || bottom > innerHeight) return null;
  } else if (ifOverflow === "hidden") {
    left = Math.max(0, left);
    right = Math.min(innerWidth, right);
    top = Math.max(0, top);
    bottom = Math.min(innerHeight, bottom);
  }
  const width = right - left;
  const height = bottom - top;
  if (width <= 0 || height < 0) return null;

  const patternId = `${id}-pattern`;
  const maskId = `${id}-fade`;
  const tile =
    pattern === "none"
      ? null
      : renderPatternPreset(pattern, patternId, {
          color: patternColor,
          scale: patternScale,
          strokeWidth: patternStrokeWidth,
          tileBackground: patternTileBackground,
        });
  const mask = fadeEdges ? `url(#${maskId})` : undefined;
  // The mask spans the plot, and further for a range that is drawn past it.
  const reach = ifOverflow === "visible" ? Math.max(innerWidth, innerHeight) : 0;
  const center = left + width / 2;
  const half = markerSize / 2;
  return (
    <>
      <ChartPortal slot="grid">
        <g aria-hidden="true" data-slot="chart-reference-area" className={className}>
          {fadeEdges || tile ? (
            <defs>
              {tile}
              {fadeEdges ? (
                <>
                  <linearGradient
                    id={`${maskId}-ramp`}
                    gradientUnits="userSpaceOnUse"
                    x1={0}
                    x2={innerWidth}
                    y1={0}
                    y2={0}
                  >
                    {fadeMaskStops(fadeEdgesLength).map((stop) => (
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
                    maskUnits="userSpaceOnUse"
                    x={-reach}
                    y={-reach}
                    width={innerWidth + reach * 2}
                    height={innerHeight + reach * 2}
                    style={{ maskType: "alpha" }}
                  >
                    <rect
                      x={-reach}
                      y={-reach}
                      width={innerWidth + reach * 2}
                      height={innerHeight + reach * 2}
                      fill={`url(#${maskId}-ramp)`}
                    />
                  </mask>
                </>
              ) : null}
            </defs>
          ) : null}
          <rect
            x={left}
            y={top}
            width={width}
            height={height}
            fill={tile ? `url(#${patternId})` : fill}
            fillOpacity={fillOpacity}
            mask={mask}
          />
          {stroke === "none" ? null : (
            <g mask={mask}>
              {[top, bottom].map((edge, index) => (
                <line
                  key={index}
                  x1={left}
                  x2={right}
                  y1={edge}
                  y2={edge}
                  stroke={stroke}
                  strokeWidth={strokeWidth}
                  strokeDasharray={strokeStyle === "dashed" ? strokeDasharray : undefined}
                />
              ))}
            </g>
          )}
          {showMarkers ? (
            <g fill={markerColor} data-slot="chart-reference-markers">
              <path d={`M${center - half} ${top}h${markerSize}L${center} ${top + markerSize}Z`} />
              <path
                d={`M${center - half} ${bottom}h${markerSize}L${center} ${bottom - markerSize}Z`}
              />
            </g>
          ) : null}
        </g>
      </ChartPortal>
      {label ? (
        <ChartPortal slot="html">
          <ChartAnchor inline={inline(rtl ? right : left) + 6} top={box.y + top + 2} align="start">
            <span className={`${LABEL_TEXT} text-muted-foreground`}>{label}</span>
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
  const { yScales, xScale, innerWidth, innerHeight, ready, inline, box, rtl } = useChart();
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
            inline={inline(horizontal ? (rtl ? innerWidth : 0) : position) + 6}
            top={box.y + (horizontal ? position - 16 : 2)}
            align="start"
          >
            <span className={`${LABEL_TEXT} text-muted-foreground`}>{label}</span>
          </ChartAnchor>
        </ChartPortal>
      ) : null}
    </>
  );
}

type WeekendsProps = {
  /** The days that count as the weekend, 0 for Sunday. By default the language's own: Friday and Saturday in Arabic. */
  days?: number[];
  /** The same as `days`. */
  weekendDays?: number[];
  /** A `pattern`, the default, or a `solid` wash. */
  fillType?: "pattern" | "solid";
  fill?: string;
  /** It is 0.22 for a pattern and 0.04 for a solid wash. */
  fillOpacity?: number;
  pattern?: PatternPresetId;
  patternScale?: number;
  patternStrokeWidth?: number;
  /**
   * `calendar` shades from midnight to midnight, and `centered` half a day earlier, so a column of a
   * day sits in the middle of its shade. `auto` centers when there are columns at midnight.
   */
  align?: "auto" | "calendar" | "centered";
  /** A day narrower than this many pixels is not shaded. It is 2 by default. */
  minDayWidth?: number;
  /** The key of the date in each row, for a category axis. */
  dateKey?: string;
  /** Fades the shade in over the top third and out over the bottom third. */
  fade?: boolean;
  className?: string;
};

/** Shades the weekends on a date axis, behind the series. The days follow the language. */
function Weekends({
  days,
  weekendDays,
  fillType = "pattern",
  fill = MUTED,
  fillOpacity,
  pattern = "diagonal-up",
  patternScale = 1.5,
  patternStrokeWidth = 1,
  align = "auto",
  minDayWidth = 2,
  dateKey,
  fade = false,
  className,
}: WeekendsProps) {
  const { xScale, xKind, xValues, series, innerWidth, innerHeight, ready, tag } = useChart();
  const slot = useSlots();
  const times = useRowTimes(dateKey);
  const patternId = `${React.useId()}-pattern`;
  const fadeId = `${React.useId()}-fade`;
  if (!ready) return null;
  const off = days ?? weekendDays ?? weekendOf(tag);

  // Each stretch as physical pixels.
  const stretches: Array<[number, number]> = [];
  if (xScale && xKind === "time") {
    const [from, to] = xScale.domain().map((value) => xNumber(value as XValue)) as [number, number];
    const low = Math.min(from, to);
    const high = Math.max(from, to);
    if (high <= low || (innerWidth * DAY) / (high - low) < minDayWidth) return null;
    const first = xValues[0];
    const columns = series.some((entry) => entry.kind === "bar");
    const centered =
      align === "centered" ||
      (align === "auto" && columns && first !== undefined && xNumber(first) % DAY === 0);
    const shift = centered ? DAY / 2 : 0;
    for (const [start, end] of weekendSpans(low + shift, high + shift, off)) {
      const a = Math.max(low, start - shift);
      const b = Math.min(high, end - shift);
      if (b <= a) continue;
      const x1 = xScale(new Date(a) as never);
      const x2 = xScale(new Date(b) as never);
      stretches.push([Math.min(x1, x2), Math.max(x1, x2)]);
    }
  } else if (xKind === "band") {
    let run: [number, number] | null = null;
    times.forEach((time, index) => {
      const edges = Number.isFinite(time) ? slot(String(xValues[index])) : null;
      if (
        !edges ||
        !off.includes(new Date(time).getUTCDay()) ||
        edges[1] - edges[0] < minDayWidth
      ) {
        run = null;
        return;
      }
      if (run) {
        run[0] = Math.min(run[0], edges[0]);
        run[1] = Math.max(run[1], edges[1]);
      } else {
        run = [...edges];
        stretches.push(run);
      }
    });
  }
  if (stretches.length === 0) return null;
  const tile =
    fillType === "pattern" && pattern !== "none"
      ? renderPatternPreset(pattern, patternId, {
          color: fill,
          scale: patternScale,
          strokeWidth: patternStrokeWidth,
        })
      : null;
  return (
    <ChartPortal slot="grid">
      <g
        aria-hidden="true"
        data-slot="chart-weekends"
        className={className}
        mask={fade ? `url(#${fadeId})` : undefined}
      >
        {tile ? <defs>{tile}</defs> : null}
        {fade ? (
          <>
            <linearGradient id={`${fadeId}-ramp`} x1="0" x2="0" y1="0" y2="1">
              <stop offset={0} stopColor="currentColor" stopOpacity={0} />
              <stop offset={0.33} stopColor="currentColor" />
              <stop offset={0.67} stopColor="currentColor" />
              <stop offset={1} stopColor="currentColor" stopOpacity={0} />
            </linearGradient>
            <mask
              id={fadeId}
              style={{ maskType: "alpha" }}
              maskUnits="userSpaceOnUse"
              x={0}
              y={0}
              width={innerWidth}
              height={innerHeight}
            >
              <rect width={innerWidth} height={innerHeight} fill={`url(#${fadeId}-ramp)`} />
            </mask>
          </>
        ) : null}
        <g fill={tile ? `url(#${patternId})` : fill} opacity={fillOpacity ?? (tile ? 0.22 : 0.04)}>
          {stretches.map(([start, end]) => {
            const x = Math.max(0, start);
            return (
              <rect
                key={start}
                x={x}
                y={0}
                width={Math.max(0, Math.min(innerWidth, end) - x)}
                height={innerHeight}
              />
            );
          })}
        </g>
      </g>
    </ChartPortal>
  );
}

type DeadlineProps = {
  /** The due date. */
  date: Date | number;
  /** Where the stretch ends. The end edge of the plot by default. */
  endDate?: Date | number;
  /** The color of the line, the stretch and the label. The color for a loss by default. */
  color?: string;
  /** How the stretch after the line is filled: a `pattern`, the default, a `gradient`, a `solid` wash or `none`. */
  fillType?: "pattern" | "gradient" | "solid" | "none";
  /** It is 0.3 for a pattern, 0.12 for a gradient and 0.06 for a solid wash. */
  fillOpacity?: number;
  /** The opacity of a gradient at its far end. It is 0 by default. */
  gradientToOpacity?: number;
  pattern?: PatternPresetId;
  patternScale?: number;
  patternStrokeWidth?: number;
  /** The stretch fades out toward its end. On by default. */
  fade?: boolean;
  /** The share of the stretch the fade covers, 0 to 1. It is 0.5 by default. */
  fadeLength?: number;
  /** The line at the date. On by default. */
  showLine?: boolean;
  /** The color of the line. `color` by default. */
  stroke?: string;
  strokeWidth?: number;
  strokeDasharray?: string;
  strokeOpacity?: number;
  /** A name written beside the line. */
  label?: React.ReactNode;
  labelPosition?: "top" | "bottom";
  labelColor?: string;
  /** The key of the date in each row, for a category axis. */
  dateKey?: string;
  className?: string;
};

const LABEL_ROOM = 96;

/**
 * A line at a due date, and a stretch after it, toward the end edge, that fades out. It is drawn behind
 * the series and only inside the visible x range, so it follows a zoom: the line is there while the date
 * is, and the stretch while any of it is.
 */
function Deadline({
  date,
  endDate,
  color = "var(--chart-negative, var(--destructive))",
  fillType = "pattern",
  fillOpacity,
  gradientToOpacity = 0,
  pattern = "diagonal-up",
  patternScale = 1.5,
  patternStrokeWidth = 1,
  fade = true,
  fadeLength = 0.5,
  showLine = true,
  stroke,
  strokeWidth = 1,
  strokeDasharray,
  strokeOpacity = 0.5,
  label,
  labelPosition = "top",
  labelColor,
  dateKey,
  className,
}: DeadlineProps) {
  const { xScale, xKind, xValues, innerWidth, innerHeight, rtl, ready, inline, box } = useChart();
  const slot = useSlots();
  const times = useRowTimes(dateKey);
  const id = React.useId();
  if (!ready) return null;
  const end = rtl ? 0 : innerWidth;
  // The physical pixel of a date: on a category axis, the near side of the first row on or after it.
  const at = (value: Date | number): number | null => {
    const time = xNumber(value);
    if (xScale && xKind !== "band") return xScale(value as never);
    const index = times.findIndex((row) => row >= time);
    const edges = index < 0 ? null : slot(String(xValues[index]));
    return edges ? edges[rtl ? 1 : 0] : null;
  };
  const x = at(date);
  if (x === null) return null;
  const far = endDate === undefined ? end : (at(endDate) ?? end);
  const clamp = (value: number) => Math.min(innerWidth, Math.max(0, value));
  const from = clamp(x);
  const to = clamp(far);
  // How far along the reading direction a pixel is, so the two directions are handled alike.
  const along = (value: number) => (rtl ? innerWidth - value : value);
  const filled = fillType !== "none" && along(to) > along(from);
  const lined = showLine && x >= 0 && x <= innerWidth;
  if (!filled && !lined) return null;
  const opacity =
    fillOpacity ?? (fillType === "pattern" ? 0.3 : fillType === "gradient" ? 0.12 : 0.06);
  const patternId = `${id}-pattern`;
  const gradientId = `${id}-gradient`;
  const maskId = `${id}-fade`;
  const tile =
    fillType === "pattern" && pattern !== "none"
      ? renderPatternPreset(pattern, patternId, {
          color,
          scale: patternScale,
          strokeWidth: patternStrokeWidth,
        })
      : null;
  const faded = fade && fadeLength > 0;
  const line = { gradientUnits: "userSpaceOnUse" as const, x1: x, x2: far, y1: 0, y2: 0 };
  const rect = { x: Math.min(from, to), y: 0, width: Math.abs(to - from), height: innerHeight };
  const flipped = along(x) > innerWidth - LABEL_ROOM;
  return (
    <>
      <ChartPortal slot="grid">
        <g aria-hidden="true" data-slot="chart-deadline" className={className}>
          <defs>
            {tile}
            {fillType === "gradient" ? (
              <linearGradient id={gradientId} {...line}>
                <stop offset={0} style={{ stopColor: color }} />
                <stop
                  offset={1}
                  style={{ stopColor: color }}
                  stopOpacity={opacity > 0 ? gradientToOpacity / opacity : 0}
                />
              </linearGradient>
            ) : null}
            {faded ? (
              <>
                <linearGradient id={`${maskId}-ramp`} {...line}>
                  <stop offset={0} style={{ stopColor: "var(--foreground)" }} />
                  <stop
                    offset={1 - Math.min(1, fadeLength)}
                    style={{ stopColor: "var(--foreground)" }}
                  />
                  <stop offset={1} style={{ stopColor: "var(--foreground)" }} stopOpacity={0} />
                </linearGradient>
                <mask
                  id={maskId}
                  maskUnits="userSpaceOnUse"
                  style={{ maskType: "alpha" }}
                  {...rect}
                >
                  <rect {...rect} fill={`url(#${maskId}-ramp)`} />
                </mask>
              </>
            ) : null}
          </defs>
          {filled ? (
            <rect
              {...rect}
              data-slot="chart-deadline-fill"
              style={{
                fill:
                  fillType === "gradient"
                    ? `url(#${gradientId})`
                    : tile
                      ? `url(#${patternId})`
                      : color,
              }}
              opacity={opacity}
              mask={faded ? `url(#${maskId})` : undefined}
            />
          ) : null}
          {lined ? (
            <line
              x1={x}
              x2={x}
              y1={0}
              y2={innerHeight}
              style={{ stroke: stroke ?? color }}
              strokeWidth={strokeWidth}
              strokeDasharray={strokeDasharray}
              strokeOpacity={strokeOpacity}
            />
          ) : null}
        </g>
      </ChartPortal>
      {label && lined ? (
        <ChartPortal slot="html">
          <ChartAnchor
            inline={inline(x) + (flipped ? -6 : 6)}
            top={box.y + (labelPosition === "bottom" ? innerHeight - 19 : 4)}
            align={flipped ? "end" : "start"}
          >
            <span className={`${LABEL_TEXT} font-medium`} style={{ color: labelColor ?? color }}>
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
