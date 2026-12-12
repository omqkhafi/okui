// SPDX-License-Identifier: Apache-2.0

import type { SpringOptions } from "motion/react";
import { scaleLinear, scaleRadial } from "d3-scale";

import { type ChartPalette, resolveColor } from "@/lib/okui/chart-core";
import { TAU, isFullArc, polarToCartesian, radialArcPath } from "@/lib/okui/polar-core";

// The pure part of the Radial Chart: the layout of its rings, the scale of its values, the angle of a
// time, where a dot sits in the polar grid and where a curve's edge is along a ray. Angles are
// radians, 0 at 12 o'clock and increasing clockwise.

export interface RadialSeries {
  /** Datum key holding this series' value for a bin */
  dataKey: string;
  /** Legend / center label. Default: `dataKey` */
  label?: string;
  /**
   * Fill / stroke color. Default: the palette slot for the series index,
   * `var(--chart-N)` (see `radialSeriesColor`)
   */
  color?: string;
  /** Base opacity of the series' marks. Default: 1 */
  opacity?: number;
  /**
   * Radial opacity ramp: opacity at the band base, rising to full opacity
   * outward. Layers decide how to apply it. Default: 1 (no ramp)
   */
  rampFrom?: number;
  /** Tint this series' legend count with its color (e.g. an alert series) */
  emphasize?: boolean;
}

/**
 * What the angle encodes.
 * - `clock`: bins of a day (00 at the start angle). Tracks "now" and future
 *   bins (ghost data) and labels the axis 00 / 06 / 12 / 18.
 * - `band`: categories — `RadialAxis` labels every bin with `datum[xDataKey]`.
 * - `time`: `datum[xDataKey]` is a Date / timestamp / ISO string per evenly
 *   spaced bin — `RadialAxis` draws time ticks (e.g. months).
 */
export type RadialAngleType = "clock" | "band" | "time";

/**
 * How bins and values map onto the disc.
 * - `radial` (default): bins around the angle, value outward along the radius.
 * - `angular`: bins are concentric rings (first bin innermost) and the value
 *   sweeps along the angle — progress-ring / MUI "horizontal" radial bars.
 *   Draw it with `RadialRingBar`.
 */
export type RadialOrientation = "radial" | "angular";

/**
 * Chart-level value scale shared by every layer that doesn't pass its own
 * `maxValue`.
 * - number: the value at the band top
 * - `"auto"`: the largest single value of any series / `valueKeys` key
 * - `"stacked"`: the largest per-bin sum of the series (and any `valueKeys`)
 */
export type RadialMaxValue = number | "auto" | "stacked";

export interface RadialRingBand {
  inner: number;
  outer: number;
  /** Mid radius of the ring */
  center: number;
}

/** Finite number at `datum[key]`, else null. */
export function radialNumberAt(
  datum: Record<string, unknown> | undefined | null,
  key: string,
): number | null {
  const value = datum?.[key];
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

/** Timestamp (ms) of a Date / number / date string, else null. */
export function radialTimeOf(value: unknown): number | null {
  let time = Number.NaN;
  if (value instanceof Date) {
    time = value.getTime();
  } else if (typeof value === "number") {
    time = value;
  } else if (typeof value === "string") {
    time = Date.parse(value);
  }
  return Number.isFinite(time) ? time : null;
}

export interface RadialLayout {
  /** Center circle (hole) radius */
  center: number;
  /** Tick ring: inner end of every tick */
  tickInner: number;
  /** Tick ring: outer end of minor ticks */
  tickMinorOuter: number;
  /** Tick ring: outer end of major ticks */
  tickMajorOuter: number;
  /** Value band base — value 0 maps here */
  bandInner: number;
  /** Value band top — the max value maps here */
  bandOuter: number;
  /** Where the scrubber line ends */
  scrubberOuter: number;
  /** Axis (hour) labels */
  axisLabel: number;
}

export const defaultRadialLayout: RadialLayout = {
  center: 0.37,
  tickInner: 0.38,
  tickMinorOuter: 0.393,
  tickMajorOuter: 0.405,
  bandInner: 0.408,
  bandOuter: 0.83,
  scrubberOuter: 0.895,
  axisLabel: 0.955,
};

/** Degrees → radians. */
export function degreesToRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/** Clockwise angle from 12 o'clock for a point relative to the centre. */
export function cartesianToAngle(dx: number, dy: number): number {
  const angle = Math.atan2(dx, -dy);
  return angle < 0 ? angle + TAU : angle;
}

/** Start angle of bin `index` when `binCount` bins fill the full turn. */
export function radialBinStartAngle(index: number, binCount: number): number {
  return (index / Math.max(1, binCount)) * TAU;
}

/** Center angle of bin `index`. */
export function radialBinCenterAngle(index: number, binCount: number): number {
  return ((index + 0.5) / Math.max(1, binCount)) * TAU;
}

/** Bin under a clockwise angle (radians). */
export function radialAngleToBin(angle: number, binCount: number): number {
  const normalized = ((angle % TAU) + TAU) % TAU;
  return Math.min(binCount - 1, Math.floor((normalized / TAU) * binCount));
}

/**
 * Fraction (0–1) of the arc `start → end` at `angle`, or null when the angle
 * falls in the gap of a partial arc. Works for clockwise (end > start) and
 * counter-clockwise (end < start) arcs.
 */
export function radialArcFraction(
  angle: number,
  startAngle: number,
  endAngle: number,
): number | null {
  const span = endAngle - startAngle;
  if (span === 0) {
    return null;
  }
  const direction = Math.sign(span);
  const offset = ((((angle - startAngle) * direction) % TAU) + TAU) % TAU;
  const length = Math.abs(span);
  if (length >= TAU - 1e-6) {
    return offset / TAU;
  }
  if (offset <= length) {
    return offset / length;
  }
  return null;
}

/**
 * Bounding box of an arc of radius 1 (and the centre point), in unit
 * coordinates — used to crop the stage around partial arcs.
 */
export function radialArcBounds(startAngle: number, endAngle: number) {
  const lo = Math.min(startAngle, endAngle);
  const hi = Math.max(startAngle, endAngle);
  const points = [{ x: 0, y: 0 }, polarToCartesian(lo, 1), polarToCartesian(hi, 1)];
  // Cardinal directions inside the arc extend the box.
  const first = Math.ceil(lo / (Math.PI / 2));
  for (let k = first; k * (Math.PI / 2) <= hi; k++) {
    points.push(polarToCartesian(k * (Math.PI / 2), 1));
  }
  return {
    minX: Math.min(...points.map((p) => p.x)),
    maxX: Math.max(...points.map((p) => p.x)),
    minY: Math.min(...points.map((p) => p.y)),
    maxY: Math.max(...points.map((p) => p.y)),
  };
}

/** Pie-slice path (centre → arc → centre) of radius `r`, for clip paths. */
export function radialWedgePath(radius: number, startAngle: number, endAngle: number): string {
  if (isFullArc(startAngle, endAngle)) {
    return `${radialArcPath(radius, startAngle, endAngle)}`;
  }
  return `M0,0L${radialArcPath(radius, startAngle, endAngle).slice(1)}Z`;
}

/**
 * Value → radius with `d3.scaleRadial`, so the *area* between the band base
 * and the radius grows linearly with the value (the d3 radial bar / area
 * convention). `minValue` (default 0) maps to the band base.
 */
export function createRadialScale({
  minValue = 0,
  maxValue,
  innerRadius,
  outerRadius,
}: {
  minValue?: number;
  maxValue: number;
  innerRadius: number;
  outerRadius: number;
}) {
  return scaleRadial()
    .domain([minValue, Math.max(maxValue, minValue + Number.EPSILON)])
    .range([innerRadius, outerRadius])
    .clamp(true);
}

/** Round a value domain outward to nice tick values (d3 `scale.nice`). */
export function niceRadialDomain(domain: [number, number], count = 5): [number, number] {
  const [min, max] = scaleLinear().domain(domain).nice(count).domain();
  return [min ?? domain[0], max ?? domain[1]];
}

/** Evenly spaced round values across a domain (d3 `scale.ticks`). */
export function radialValueTicks(domain: [number, number], count = 5): number[] {
  return scaleLinear().domain(domain).ticks(count);
}

/**
 * How dots are placed on each concentric row.
 * - `grid`: constant arc spacing, so outer rows hold more dots and the dot
 *   density stays even (area ∝ value with a radial scale).
 * - `columns`: one dot per bin on every row — strict radial columns.
 */
export type RadialDotLayout = "grid" | "columns";

export interface RadialDotSlot {
  /** Row index, 0 = innermost */
  row: number;
  /** Bin (time slot) the dot belongs to */
  bin: number;
  /** Angle in radians, 0 = 12 o'clock, clockwise */
  angle: number;
  radius: number;
  x: number;
  y: number;
}

export interface RadialDotGridInput {
  binCount: number;
  /** Radius of the band's base (row 0 sits half a step outside it) */
  baseRadius: number;
  /** Centre-to-centre spacing between rows (and between dots on a row) */
  spacing: number;
  rows: number;
  layout?: RadialDotLayout;
  /** 1 runs the bins clockwise, -1 counter-clockwise (a RTL chart). Default: 1 */
  direction?: 1 | -1;
}

/** Radius of row `row` (dot centre). */
export function radialDotRowRadius(baseRadius: number, spacing: number, row: number): number {
  return baseRadius + spacing * (row + 0.5);
}

/**
 * Every dot slot of the polar grid, grouped by bin and sorted by row
 * (innermost first). Bins with no slot on a row simply skip that row.
 */
export function computeRadialDotGrid({
  binCount,
  baseRadius,
  spacing,
  rows,
  layout = "grid",
  direction = 1,
}: RadialDotGridInput): RadialDotSlot[][] {
  const byBin: RadialDotSlot[][] = Array.from({ length: binCount }, () => []);
  if (binCount <= 0 || spacing <= 0 || rows <= 0) {
    return byBin;
  }

  for (let row = 0; row < rows; row++) {
    const radius = radialDotRowRadius(baseRadius, spacing, row);
    const count =
      layout === "columns" ? binCount : Math.max(1, Math.round((TAU * radius) / spacing));

    for (let j = 0; j < count; j++) {
      const angle = ((j + 0.5) / count) * TAU;
      const bin = Math.min(binCount - 1, Math.floor((angle / TAU) * binCount));
      const { x, y } = polarToCartesian(direction * angle, radius);
      byBin[bin]?.push({ row, bin, angle: direction * angle, radius, x, y });
    }
  }

  return byBin;
}

/**
 * Value → row count, using a radial scale so the dot area (and with the `grid`
 * layout, the dot count) grows linearly with the value.
 */
export function createRadialRowScale({
  maxValue,
  baseRadius,
  spacing,
  rows,
}: {
  maxValue: number;
  baseRadius: number;
  spacing: number;
  rows: number;
}): (value: number) => number {
  const radial = createRadialScale({
    maxValue,
    innerRadius: baseRadius,
    outerRadius: baseRadius + rows * spacing,
  });
  return (value: number) => {
    if (!(value > 0)) {
      return 0;
    }
    return Math.max(0, Math.round((radial(value) - baseRadius) / spacing));
  };
}

/**
 * Stacked row boundaries for one bin: `ends[i]` is the exclusive end row of
 * series `i`. Positive values always get at least one row.
 */
export function stackRadialRows(
  values: number[],
  toRows: (value: number) => number,
  maxRows: number,
): number[] {
  const ends: number[] = [];
  let cumulative = 0;
  let previousEnd = 0;
  for (const value of values) {
    const v = value > 0 ? value : 0;
    cumulative += v;
    let end = toRows(cumulative);
    if (v > 0) {
      end = Math.max(end, previousEnd + 1);
    }
    end = Math.min(maxRows, Math.max(previousEnd, end));
    ends.push(end);
    previousEnd = end;
  }
  return ends;
}

/** Edge radius along a ray at `angle`, or null where there is no edge (gaps). */
export type RadialEdgeLookup = (angle: number) => number | null;

const BEZIER_STEPS = 10;

/**
 * Flatten whatever a d3 radial generator draws (pass it the context) into
 * segments, and look up the edge radius at any angle by ray intersection —
 * exact for the rendered curve, gaps included.
 */
export function createRadialEdgeLookup(
  draw: (context: CanvasRenderingContext2D) => void,
): RadialEdgeLookup {
  const segments: number[] = [];
  let startX = 0;
  let startY = 0;
  let x = 0;
  let y = 0;
  const push = (nx: number, ny: number) => {
    segments.push(x, y, nx, ny);
    x = nx;
    y = ny;
  };
  const context = {
    moveTo(nx: number, ny: number) {
      startX = nx;
      startY = ny;
      x = nx;
      y = ny;
    },
    lineTo: push,
    bezierCurveTo(x1: number, y1: number, x2: number, y2: number, x3: number, y3: number) {
      const x0 = x;
      const y0 = y;
      for (let k = 1; k <= BEZIER_STEPS; k++) {
        const t = k / BEZIER_STEPS;
        const u = 1 - t;
        const a = u * u * u;
        const b = 3 * u * u * t;
        const c = 3 * u * t * t;
        const d = t * t * t;
        push(a * x0 + b * x1 + c * x2 + d * x3, a * y0 + b * y1 + c * y2 + d * y3);
      }
    },
    quadraticCurveTo(x1: number, y1: number, x2: number, y2: number) {
      const x0 = x;
      const y0 = y;
      for (let k = 1; k <= BEZIER_STEPS; k++) {
        const t = k / BEZIER_STEPS;
        const u = 1 - t;
        push(u * u * x0 + 2 * u * t * x1 + t * t * x2, u * u * y0 + 2 * u * t * y1 + t * t * y2);
      }
    },
    closePath() {
      if (x !== startX || y !== startY) {
        push(startX, startY);
      }
    },
  };
  draw(context as unknown as CanvasRenderingContext2D);
  const flat = Float64Array.from(segments);

  return (angle) => {
    const dx = Math.sin(angle);
    const dy = -Math.cos(angle);
    let best = -1;
    for (let i = 0; i < flat.length; i += 4) {
      const x0 = flat[i] ?? 0;
      const y0 = flat[i + 1] ?? 0;
      const ex = (flat[i + 2] ?? 0) - x0;
      const ey = (flat[i + 3] ?? 0) - y0;
      const denom = dx * ey - dy * ex;
      if (Math.abs(denom) < 1e-9) {
        continue;
      }
      // Ray s·d meets segment P0 + t·e
      const t = (x0 * dy - y0 * dx) / denom;
      if (t < -1e-6 || t > 1 + 1e-6) {
        continue;
      }
      const s = (x0 * ey - y0 * ex) / denom;
      if (s > best) {
        best = s;
      }
    }
    return best > 0 ? best : null;
  };
}

/** Smallest / largest value of any key, and the largest per-bin series stack. */
export function scanValues(
  data: Record<string, unknown>[],
  series: RadialSeries[],
  keys: string[],
) {
  let lo = Number.POSITIVE_INFINITY;
  let hi = 0;
  let stack = 0;
  for (const d of data) {
    for (const key of keys) {
      const v = radialNumberAt(d, key);
      if (v !== null) {
        lo = Math.min(lo, v);
        hi = Math.max(hi, v);
      }
    }
    const sum = series.reduce(
      (total, s) => total + Math.max(0, radialNumberAt(d, s.dataKey) ?? 0),
      0,
    );
    stack = Math.max(stack, sum);
  }
  return { lo: Number.isFinite(lo) ? lo : 0, hi, stack };
}

export function computeValueDomain({
  data,
  series,
  valueKeys,
  maxValue,
  minValue,
  nice,
}: {
  data: Record<string, unknown>[];
  series: RadialSeries[];
  valueKeys: string[];
  maxValue: RadialMaxValue;
  minValue: number | "auto";
  nice: boolean;
}): [number, number] {
  const keys = [...series.map((s) => s.dataKey), ...valueKeys];
  const { lo, hi, stack } = scanValues(data, series, keys);
  const autoMin = minValue === "auto";
  const fixedMax = typeof maxValue === "number";
  const min = autoMin ? lo : minValue;
  let max = Math.max(hi, maxValue === "stacked" ? stack : 0);
  if (fixedMax) {
    max = maxValue;
  }
  if (!nice || (fixedMax && !autoMin)) {
    return [min, max];
  }
  const [niceMin, niceMax] = niceRadialDomain([min, Math.max(max, min)]);
  return [autoMin ? niceMin : min, fixedMax ? max : niceMax];
}

export const RADIAL_CROSSHAIR_SPRING: SpringOptions = { stiffness: 420, damping: 42 };
export const RADIAL_DOT_SPRING: SpringOptions = { stiffness: 240, damping: 24 };

/**
 * The color of a {@link RadialChart} series, first of these that is given: its own `color`, the
 * `colors` of the chart by its place, then its place in the `palette` (the theme's `--chart-N`
 * by default, through `--ok-series-N`). A layer that is not a chart series gets the text color.
 */
export function radialSeriesColor(
  series: Pick<RadialSeries, "color"> | undefined,
  index: number,
  palette: ChartPalette = "theme",
  colors?: readonly string[],
): string {
  if (!series) return "var(--foreground)";
  return resolveColor(series.color, Math.max(0, index), palette, colors);
}
