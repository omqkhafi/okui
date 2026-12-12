// SPDX-License-Identifier: Apache-2.0

// The math of the Gantt chart: rows and their segments, day offsets and zoom presets, the time-axis
// tiers, dependency link geometry, pan and pinch limits and the CSS strings that place a bar. It has
// no React and no DOM. Everything is measured along the reading direction, from the start edge; the
// components mirror the result in an RTL page.

import type { CSSProperties } from "react";

// --- Dates -------------------------------------------------------------------------------------------

const ISO_DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Coerce a user date-ish value to a valid `Date` (or `null`). Date-only ISO
 * strings (`"2024-01-06"`) parse as local midnight, not UTC, so the weekday
 * matches the calendar date.
 */
function toValidDate(value: unknown): Date | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  if (typeof value === "string") {
    const match = ISO_DATE_ONLY.exec(value.trim());
    if (match) {
      return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    }
  }
  if (typeof value === "number" || typeof value === "string") {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }
  return null;
}

// --- Rows --------------------------------------------------------------------------------------------

/**
 * Normalizes `GanttChart` data (plain objects + `*Key` props) into rows of
 * dated segments. Rows with `segments` keep them; otherwise `start`/`end`
 * become one segment.
 */

type GanttDependencyType = "FS" | "SS" | "FF" | "SF";

interface GanttDependency {
  /** Predecessor row id. */
  id: string;
  /** Default "FS" (finish → start). */
  type?: GanttDependencyType;
  /** Days. */
  lag?: number;
}

interface GanttSegmentInput {
  start: unknown;
  end?: unknown;
  kind?: string;
  /** 0–1 done. Overrides the row's `progress` for this segment. */
  progress?: number;
}

interface GanttKeys {
  idKey?: string;
  nameKey?: string;
  startKey?: string;
  endKey?: string;
  segmentsKey?: string;
  progressKey?: string;
  dependenciesKey?: string;
  groupKey?: string;
}

interface GanttSegment {
  start: Date;
  /** `null` = open-ended (runs past the view). */
  end: Date | null;
  kind?: string;
  /** 0–1, clamped. */
  progress?: number;
}

interface GanttRow<T = Record<string, unknown>> {
  id: string;
  name: string;
  segments: GanttSegment[];
  /** 0–1, clamped. */
  progress?: number;
  dependencies: Required<GanttDependency>[];
  group?: string;
  datum: T;
}

const DEFAULT_KEYS: Required<GanttKeys> = {
  idKey: "id",
  nameKey: "name",
  startKey: "start",
  endKey: "end",
  segmentsKey: "segments",
  progressKey: "progress",
  dependenciesKey: "dependencies",
  groupKey: "group",
};

function toProgress(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.min(1, Math.max(0, value))
    : undefined;
}

function toSegment(
  start: unknown,
  end: unknown,
  kind?: string,
  progress?: unknown,
): GanttSegment | null {
  const s = toValidDate(start);
  if (!s) {
    return null;
  }
  const e = end === null || end === undefined ? null : toValidDate(end);
  if (e && e < s) {
    return null;
  }
  const p = toProgress(progress);
  return p === undefined ? { start: s, end: e, kind } : { start: s, end: e, kind, progress: p };
}

function toDependencies(value: unknown): Required<GanttDependency>[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const out: Required<GanttDependency>[] = [];
  for (const dep of value) {
    if (typeof dep === "string") {
      out.push({ id: dep, type: "FS", lag: 0 });
    } else if (dep && typeof dep === "object" && "id" in dep) {
      const d = dep as GanttDependency;
      out.push({ id: String(d.id), type: d.type ?? "FS", lag: d.lag ?? 0 });
    }
  }
  return out;
}

/**
 * Rows in input order. Invalid segments (no valid start, or end before start)
 * are dropped; a row with no valid segment keeps an empty `segments` array so
 * its label still renders.
 */
function normalizeGanttRows<T extends Record<string, unknown>>(
  data: readonly T[],
  keys: GanttKeys = {},
): GanttRow<T>[] {
  // Skip `undefined` overrides (e.g. unset `*Key` props spread through).
  const k = { ...DEFAULT_KEYS };
  for (const [name, value] of Object.entries(keys) as [keyof GanttKeys, string | undefined][]) {
    if (value !== undefined) {
      k[name] = value;
    }
  }
  return data.map((datum, index) => {
    const raw = datum[k.segmentsKey];
    const segments: GanttSegment[] = [];
    if (Array.isArray(raw)) {
      for (const seg of raw as GanttSegmentInput[]) {
        const s = seg && toSegment(seg.start, seg.end, seg.kind, seg.progress);
        if (s) {
          segments.push(s);
        }
      }
      segments.sort((a, b) => a.start.getTime() - b.start.getTime());
    } else {
      const s = toSegment(datum[k.startKey], datum[k.endKey]);
      if (s) {
        segments.push(s);
      }
    }

    const progressRaw = datum[k.progressKey];
    const group = datum[k.groupKey];
    return {
      id: String(datum[k.idKey] ?? index),
      name: String(datum[k.nameKey] ?? ""),
      segments,
      progress: toProgress(progressRaw),
      dependencies: toDependencies(datum[k.dependenciesKey]),
      group: group === undefined || group === null ? undefined : String(group),
      datum,
    };
  });
}

// --- Scales and tiers --------------------------------------------------------------------------------

/**
 * Gantt zoom presets ("scales") and their time-axis tiers.
 *
 * A scale is a zoom preset: how many days fit in the plot and which earlier
 * period the Today control reveals. Tick tiers (month / week / day) are not
 * tied to a scale: each fades in by how many pixels one of its units gets, so
 * switching scale reads as a semantic zoom instead of a label swap.
 */

type GanttScaleName = "week" | "month";
type GanttTier = "month" | "week" | "day";
type GanttRevealUnit = "week" | "month";

interface GanttScaleConfig {
  /** Days visible from today when nothing is revealed. */
  spanDays: number;
  /** Period the Today control reveals before today. */
  reveal: GanttRevealUnit;
}

const GANTT_SCALES: Record<GanttScaleName, GanttScaleConfig> = {
  week: { spanDays: 14, reveal: "week" },
  month: { spanDays: 28, reveal: "month" },
};

const GANTT_SCALE_NAMES = Object.keys(GANTT_SCALES) as GanttScaleName[];

interface GanttViewport {
  start: Date;
  end: Date;
}

/** Local midnight, so day offsets stay whole across DST changes. */
function ganttStartOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function ganttAddDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/** Whole local days from `from` to `to` (DST-safe). */
function ganttDayOffset(from: Date, to: Date): number {
  const a = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  const b = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((b - a) / 86_400_000);
}

/**
 * First day the reveal shows: the previous week (7 days back) or the first
 * of the previous month.
 */
function ganttRevealStart(unit: GanttRevealUnit, today: Date): Date {
  const day = ganttStartOfDay(today);
  if (unit === "week") {
    return ganttAddDays(day, -7);
  }
  return new Date(day.getFullYear(), day.getMonth() - 1, 1);
}

/**
 * Visible range for a scale. Collapsed: today pinned to the start edge.
 * Revealed: the scale's reveal period is added at the start and the end edge
 * stays put, so revealing never hides the future.
 */
function ganttScaleViewport(
  scale: GanttScaleConfig,
  today: Date,
  revealed: boolean,
): GanttViewport {
  const day = ganttStartOfDay(today);
  return {
    start: revealed ? ganttRevealStart(scale.reveal, day) : day,
    end: ganttAddDays(day, scale.spanDays),
  };
}

/* ---------------------------------------------------------------------- */
/* Tiers                                                                   */
/* ---------------------------------------------------------------------- */

/** Nominal unit length in days (month is an average; good enough for density). */
const GANTT_TIER_DAYS: Record<GanttTier, number> = {
  day: 1,
  week: 7,
  month: 30,
};

/** A tier's labels are hidden below this many px per unit. */
const GANTT_TIER_MIN_PX: Record<GanttTier, number> = {
  day: 40,
  week: 56,
  month: 40,
};

/** Labels fade over [min, min × this]. */
const GANTT_TIER_FADE = 1.25;

/** Label opacity for a tier at the current zoom (0–1, linear ramp). */
function ganttTierOpacity(tier: GanttTier, pxPerDay: number): number {
  const unitPx = pxPerDay * GANTT_TIER_DAYS[tier];
  const min = GANTT_TIER_MIN_PX[tier];
  const t = (unitPx - min) / (min * GANTT_TIER_FADE - min);
  return Math.min(1, Math.max(0, t));
}

/**
 * Tick dates for a tier within [start, end] (both inclusive, local days).
 * Weeks start on `weekStartsOn` (0 = Sunday … 6; default Monday).
 */
function ganttTierTicks(tier: GanttTier, start: Date, end: Date, weekStartsOn = 1): Date[] {
  const out: Date[] = [];
  const last = ganttStartOfDay(end).getTime();
  let d = ganttStartOfDay(start);

  if (tier === "month") {
    if (d.getDate() !== 1) {
      d = new Date(d.getFullYear(), d.getMonth() + 1, 1);
    }
    while (d.getTime() <= last) {
      out.push(d);
      d = new Date(d.getFullYear(), d.getMonth() + 1, 1);
    }
    return out;
  }

  if (tier === "week") {
    d = ganttAddDays(d, (weekStartsOn - d.getDay() + 7) % 7);
  }
  const step = tier === "week" ? 7 : 1;
  while (d.getTime() <= last) {
    out.push(d);
    d = ganttAddDays(d, step);
  }
  return out;
}

// --- Zooming -----------------------------------------------------------------------------------------

/**
 * Viewport math for free-form zooming (pointer / brush / scrollToDate).
 * Unit-agnostic: ranges are plain numbers (ms, or day offsets).
 */

interface GanttRange {
  start: number;
  end: number;
}

/**
 * Zoom `range` to `span`, keeping `anchor` at the same fraction of the width.
 * An anchor outside the range is clamped to the nearest edge.
 */
function ganttZoomRange(range: GanttRange, span: number, anchor: number): GanttRange {
  const width = range.end - range.start;
  const f = width > 0 ? Math.min(1, Math.max(0, (anchor - range.start) / width)) : 0;
  const pinned = range.start + f * width;
  const start = pinned - f * span;
  return { start, end: start + span };
}

/** Zoom anchor: today when visible, else the pointer, else the centre. */
function ganttZoomAnchor(
  range: GanttRange,
  { today, pointer }: { today?: number; pointer?: number } = {},
): number {
  if (today !== undefined && today >= range.start && today <= range.end) {
    return today;
  }
  if (pointer !== undefined) {
    return pointer;
  }
  return (range.start + range.end) / 2;
}

// --- Panning and pinching ----------------------------------------------------------------------------

interface GanttPanBounds {
  min: number;
  max: number;
}

/**
 * Pan limits (days) for a base view `[b0, b1]` so the view stays within the
 * data's extent plus `pad`. Panning to 0 (today's view) is always allowed.
 */
function ganttPanBounds(
  extent: { start: number; end: number } | null,
  b0: number,
  b1: number,
  pad: number,
): GanttPanBounds {
  if (!extent) {
    return { min: 0, max: 0 };
  }
  return {
    min: Math.min(0, extent.start - pad - b0),
    max: Math.max(0, extent.end + pad - b1),
  };
}

/**
 * Days to render around the view `[t0, t1]`: `buffer` days each side,
 * snapped outward to `chunk`-day steps so panning only changes it (and
 * re-renders ticks) every `chunk` days.
 */
function ganttHorizon(
  t0: number,
  t1: number,
  buffer: number,
  chunk = 14,
): { start: number; end: number } {
  return {
    start: Math.floor((t0 - buffer) / chunk) * chunk,
    end: Math.ceil((t1 + buffer) / chunk) * chunk,
  };
}

/**
 * A pinch: scale the visible range `[t0, t1]` by `factor` (> 1 = zoom out)
 * around `anchor` (0–1 across the plot), clamped to `[minSpan, maxSpan]`
 * days. Returns the `zoom` (span multiplier on the base view `[b0, b1]`,
 * scaled about its middle) and `pan` that produce the new range.
 */
function ganttPinchView({
  b0,
  b1,
  t0,
  t1,
  factor,
  anchor,
  minSpan,
  maxSpan,
}: {
  b0: number;
  b1: number;
  t0: number;
  t1: number;
  factor: number;
  anchor: number;
  minSpan: number;
  maxSpan: number;
}): { zoom: number; pan: number } {
  const span = t1 - t0;
  const baseSpan = b1 - b0;
  if (span <= 0 || baseSpan <= 0) {
    return { zoom: 1, pan: 0 };
  }
  const next = Math.min(maxSpan, Math.max(minSpan, span * factor));
  const f = Math.min(1, Math.max(0, anchor));
  // Keep the day under the fingers where it is.
  const start = t0 + f * span - f * next;
  const zoom = next / baseSpan;
  const mid = (b0 + b1) / 2;
  return { zoom, pan: start - (mid + (b0 - mid) * zoom) };
}

/** Wheel delta → zoom factor. Damped and capped so pinches feel calm. */
function ganttPinchFactor(deltaY: number): number {
  const capped = Math.max(-PINCH_DELTA_CAP, Math.min(PINCH_DELTA_CAP, deltaY));
  return Math.exp(capped * PINCH_SENSITIVITY);
}

/** Larger = more zoom per pinch delta. */
const PINCH_SENSITIVITY = 0.006;
/** Mouse Ctrl + wheel sends ±100 per notch: cap it to a gentle step. */
const PINCH_DELTA_CAP = 30;

// --- Dependency links --------------------------------------------------------------------------------

/**
 * Dependency link geometry (pure, px). A link leaves its predecessor's anchor
 * (`F` = bar end, exits forward; `S` = bar start, exits backward) and enters its
 * successor's anchor (`S` = bar start, approached moving forward; `F` = bar end,
 * approached moving backward). Forward is the reading direction.
 */

/**
 * How a link's elbows turn, named after SVG `stroke-linejoin`: `"round"` =
 * curved, `"bevel"` = angled (a 45° chamfer), `"miter"` = square.
 */
type GanttLinkCorner = "round" | "bevel" | "miter";

type GanttPoint = readonly [x: number, y: number];

interface GanttLinkEnds {
  /** Source anchor. */
  x0: number;
  y0: number;
  /** Target anchor (the arrow tip). */
  x1: number;
  y1: number;
  type: GanttDependencyType;
}

interface GanttLinkOptions {
  /** Horizontal run out of / into a bar before turning, px. Default: 10 */
  stub?: number;
  /** Row height, px: detours run along the row boundary. */
  rowHeight: number;
  /**
   * Half the successor bar's height, px. When set, a finish → start link
   * whose successor starts right where (or just after) its predecessor ends
   * drops onto the top of the successor bar instead of zigzagging back.
   */
  dropInto?: number;
}

/** +1 = leaves moving forward (from a bar end), -1 = backward. */
function exitDir(type: GanttDependencyType): 1 | -1 {
  return type[0] === "F" ? 1 : -1;
}

/** +1 = arrives moving forward (into a bar start), -1 = backward. */
function entryDir(type: GanttDependencyType): 1 | -1 {
  return type[1] === "S" ? 1 : -1;
}

/**
 * Elbow points for a `"step"` link. One vertical run when the anchors allow
 * it; otherwise the link turns back along the boundary below (or above) the
 * source row.
 */
function ganttLinkPoints(
  ends: GanttLinkEnds,
  { stub = 10, rowHeight, dropInto }: GanttLinkOptions,
): GanttPoint[] {
  const { x0, y0, x1, y1, type } = ends;
  const out = exitDir(type);
  const into = entryDir(type);
  const s0 = x0 + out * stub;
  const s1 = x1 - into * stub;

  let vx: number | null = null;
  if (out === 1 && into === 1) {
    vx = s0 <= s1 ? s0 : null;
  } else if (out === -1 && into === 1) {
    vx = Math.min(s0, s1);
  } else if (out === 1 && into === -1) {
    vx = Math.max(s0, s1);
  } else {
    vx = s0 >= s1 ? s0 : null;
  }

  // Back-to-back tasks: no room to enter from before it, so drop straight
  // onto the successor bar, just inside its start.
  if (
    vx === null &&
    out === 1 &&
    into === 1 &&
    dropInto !== undefined &&
    x1 >= x0 - stub &&
    y1 !== y0
  ) {
    const x = Math.max(s0, x1 + stub);
    const yEnd = y1 > y0 ? y1 - dropInto : y1 + dropInto;
    return [
      [x0, y0],
      [x, y0],
      [x, yEnd],
    ];
  }

  if (vx !== null) {
    return [
      [x0, y0],
      [vx, y0],
      [vx, y1],
      [x1, y1],
    ];
  }
  const midY = y1 >= y0 ? y0 + rowHeight / 2 : y0 - rowHeight / 2;
  return [
    [x0, y0],
    [s0, y0],
    [s0, midY],
    [s1, midY],
    [s1, y1],
    [x1, y1],
  ];
}

/** Drop repeated and collinear points so corners are only real turns. */
function simplify(points: GanttPoint[]): GanttPoint[] {
  const out: GanttPoint[] = [];
  for (const p of points) {
    const prev = out.at(-1);
    if (prev && prev[0] === p[0] && prev[1] === p[1]) {
      continue;
    }
    const before = out.at(-2);
    if (
      prev &&
      before &&
      ((before[0] === prev[0] && prev[0] === p[0]) || (before[1] === prev[1] && prev[1] === p[1]))
    ) {
      out[out.length - 1] = p;
      continue;
    }
    out.push(p);
  }
  return out;
}

const r2 = (n: number) => Math.round(n * 100) / 100;

/**
 * SVG path through `points`. Each corner is cut back by up to `cornerRadius`
 * px and joined with a quadratic curve (`"round"`) or a straight chamfer
 * (`"bevel"`); `"miter"` or radius 0 keeps it square.
 */
function ganttElbowPath(
  points: GanttPoint[],
  cornerRadius: number,
  corner: GanttLinkCorner = "round",
): string {
  const pts = simplify(points);
  if (pts.length === 0 || !pts[0]) {
    return "";
  }
  const first = pts[0] as GanttPoint;
  let d = `M${r2(first[0])},${r2(first[1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i - 1] as GanttPoint;
    const [cx, cy] = pts[i] as GanttPoint;
    const [nx, ny] = pts[i + 1] as GanttPoint;
    const inLen = Math.hypot(cx - px, cy - py);
    const outLen = Math.hypot(nx - cx, ny - cy);
    const r = corner === "miter" ? 0 : Math.min(cornerRadius, inLen / 2, outLen / 2);
    if (r <= 0) {
      d += `L${r2(cx)},${r2(cy)}`;
      continue;
    }
    const ax = cx - ((cx - px) / inLen) * r;
    const ay = cy - ((cy - py) / inLen) * r;
    const bx = cx + ((nx - cx) / outLen) * r;
    const by = cy + ((ny - cy) / outLen) * r;
    d +=
      corner === "bevel"
        ? `L${r2(ax)},${r2(ay)}L${r2(bx)},${r2(by)}`
        : `L${r2(ax)},${r2(ay)}Q${r2(cx)},${r2(cy)} ${r2(bx)},${r2(by)}`;
  }
  const last = pts.at(-1) as GanttPoint;
  if (pts.length > 1) {
    d += `L${r2(last[0])},${r2(last[1])}`;
  }
  return d;
}

/** Unit direction of a route's final run (where an arrow points). */
function ganttEndDirection(points: GanttPoint[]): GanttPoint {
  const pts = simplify(points);
  const last = pts.at(-1);
  const before = pts.at(-2);
  if (!(last && before)) {
    return [1, 0];
  }
  const dx = last[0] - before[0];
  const dy = last[1] - before[1];
  const len = Math.hypot(dx, dy) || 1;
  return [dx / len, dy / len];
}

/** The route with its final point pulled back `by` px (room for an arrow). */
function ganttTrimEnd(points: GanttPoint[], by: number): GanttPoint[] {
  const pts = simplify(points);
  const last = pts.at(-1);
  if (!last || by <= 0) {
    return pts;
  }
  const [dx, dy] = ganttEndDirection(pts);
  return [...pts.slice(0, -1), [last[0] - dx * by, last[1] - dy * by]];
}

/**
 * Link routing: `"step"` = orthogonal runs with shaped corners, `"bump"` =
 * one smooth cubic Bézier leaving and entering the bars horizontally.
 */
type GanttLinkCurve = "step" | "bump";

/** Smooth S-curve from `(x0, y0)` to `(x1, y1)` with horizontal tangents. */
function ganttBumpPath(ends: GanttLinkEnds, stub = 10): string {
  const { x0, y0, x1, y1, type } = ends;
  const dx = Math.max(stub * 2.5, Math.abs(x1 - x0) / 2);
  const c0 = x0 + exitDir(type) * dx;
  const c1 = x1 - entryDir(type) * dx;
  return `M${r2(x0)},${r2(y0)}C${r2(c0)},${r2(y0)} ${r2(c1)},${r2(y1)} ${r2(x1)},${r2(y1)}`;
}

/**
 * Everything needed to draw one link: the path `d` (stopping `tip` px short
 * of the end, where an arrowhead takes over), the end point and its
 * direction.
 */
function ganttLinkGeometry(
  ends: GanttLinkEnds,
  {
    curve = "step",
    corner = "round",
    cornerRadius = 6,
    stub = 10,
    rowHeight,
    dropInto,
    tip = 0,
  }: GanttLinkOptions & {
    curve?: GanttLinkCurve;
    corner?: GanttLinkCorner;
    cornerRadius?: number;
    tip?: number;
  },
): { d: string; end: GanttPoint; dir: GanttPoint } {
  if (curve === "bump") {
    const into = entryDir(ends.type);
    return {
      d: ganttBumpPath({ ...ends, x1: ends.x1 - into * tip }, stub),
      end: [ends.x1, ends.y1],
      dir: [into, 0],
    };
  }
  const route = ganttLinkPoints(ends, { stub, rowHeight, dropInto });
  return {
    d: ganttElbowPath(ganttTrimEnd(route, tip), cornerRadius, corner),
    end: route.at(-1) ?? [ends.x1, ends.y1],
    dir: ganttEndDirection(route),
  };
}

/** Full SVG `d` for one link: orthogonal steps with shaped corners. */
function ganttLinkPath(
  ends: GanttLinkEnds,
  {
    corner = "round",
    cornerRadius = 6,
    stub = 10,
    rowHeight,
    dropInto,
  }: GanttLinkOptions & { corner?: GanttLinkCorner; cornerRadius?: number },
): string {
  return ganttElbowPath(ganttLinkPoints(ends, { stub, rowHeight, dropInto }), cornerRadius, corner);
}

/** Arrowhead (pointing along `dir`) or dot at `tip`, as an SVG path `d`. */
function ganttMarkerPath(
  marker: "arrow" | "dot" | "none",
  [x, y]: GanttPoint,
  [dx, dy]: GanttPoint,
  size: number,
): string {
  if (marker === "dot") {
    const r = size / 2;
    return `M${x - r},${y}a${r},${r} 0 1,0 ${r * 2},0a${r},${r} 0 1,0 ${-r * 2},0`;
  }
  if (marker === "none") {
    return "";
  }
  const half = size * 0.6;
  const bx = x - dx * size;
  const by = y - dy * size;
  return `M${x},${y}L${bx - dy * half},${by + dx * half}L${bx + dy * half},${by - dx * half}Z`;
}

/** Point halfway along a polyline (by length). */
function polylineMidpoint(points: GanttPoint[]): GanttPoint {
  const pts = simplify(points);
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1] as GanttPoint;
    const [bx, by] = pts[i] as GanttPoint;
    total += Math.hypot(bx - ax, by - ay);
  }
  let left = total / 2;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1] as GanttPoint;
    const [bx, by] = pts[i] as GanttPoint;
    const len = Math.hypot(bx - ax, by - ay);
    if (left <= len && len > 0) {
      const t = left / len;
      return [ax + (bx - ax) * t, ay + (by - ay) * t];
    }
    left -= len;
  }
  return pts.at(-1) ?? [0, 0];
}

/**
 * Where a link's midpoint sits (for a remove button): halfway along the step
 * route, or the bump curve at t = 0.5 (its centre by symmetry).
 */
function ganttLinkMidpoint(
  ends: GanttLinkEnds,
  { curve = "step", stub = 10, rowHeight, dropInto }: GanttLinkOptions & { curve?: GanttLinkCurve },
): GanttPoint {
  if (curve === "bump") {
    return [(ends.x0 + ends.x1) / 2, (ends.y0 + ends.y1) / 2];
  }
  return polylineMidpoint(ganttLinkPoints(ends, { stub, rowHeight, dropInto }));
}

// --- Placing things with CSS -------------------------------------------------------------------------

/*
 * GanttChart positions everything with CSS against four custom properties on
 * its root, driven by motion values:
 *
 *   --gantt-t0 / --gantt-t1  visible range (day offsets from `today`)
 *   --gantt-p                Today reveal morph (0 collapsed → 1 revealed)
 *   --gantt-w                plot width (px, unitless)
 *
 * Animating the viewport changes two numbers; bars, ticks and gridlines
 * re-lay themselves with no React re-render.
 */

const GANTT_SPAN = "(var(--gantt-t1) - var(--gantt-t0))";

/** The inline-start offset of a day inside the plot. */
function ganttX(day: number): string {
  return `calc((${day} - var(--gantt-t0)) / ${GANTT_SPAN} * 100%)`;
}

/** Width of `days` inside the plot, plus a px adjustment. */
function ganttWidth(days: number, adjustPx = 0): string {
  return `calc(${days} / ${GANTT_SPAN} * 100% + ${adjustPx}px)`;
}

/** Bar segment box with a half-gap inset on both sides. */
function ganttSegmentStyle(from: number, to: number, gap: number): CSSProperties {
  return {
    insetInlineStart: `calc(${ganttX(from)} + ${gap / 2}px)`,
    width: ganttWidth(to - from, -gap),
  };
}

/**
 * CSS twin of `ganttTierOpacity`: a tier fades in by px per unit, live while
 * the viewport animates. `min` overrides the label threshold (gridlines).
 */
function ganttTierOpacityCss(tier: GanttTier, min = GANTT_TIER_MIN_PX[tier]): string {
  const unitPx = `var(--gantt-w) * ${GANTT_TIER_DAYS[tier]} / ${GANTT_SPAN}`;
  const ramp = min * (GANTT_TIER_FADE - 1);
  return `clamp(0, calc((${unitPx} - ${min}) / ${ramp}), 1)`;
}

// --- Axis labels near the crosshair ---------------------------------------------------------------

/** Label opacity while hovering: hidden under the date pill, fading back in over 20px beyond it. */
function ganttLabelOpacity(
  label: string,
  x: number,
  crosshairX: number,
  hoveredLabel: string | null,
  tickerHalfWidth: number,
): number {
  const fadeBuffer = 20;
  const distance = Math.abs(x - crosshairX);
  if (distance < tickerHalfWidth || label === hoveredLabel) return 0;
  if (distance < tickerHalfWidth + fadeBuffer) return (distance - tickerHalfWidth) / fadeBuffer;
  return 1;
}

/**
 * The color of a label near the crosshair: the active color for the hovered day's label, else a blend
 * toward it by distance (rounded to whole percent). `undefined` keeps the label color.
 */
function ganttLabelColor(
  label: string,
  x: number,
  crosshairX: number,
  hoveredLabel: string | null,
  radius: number,
  activeColor: string,
  nearbyColor: string,
): { active: boolean; color?: string } {
  if (label === hoveredLabel) return { active: true, color: activeColor };
  if (radius <= 0) return { active: false };
  const strength = Math.round(Math.max(0, 1 - Math.abs(x - crosshairX) / radius) * 100);
  if (strength <= 0) return { active: false };
  return {
    active: false,
    color: `color-mix(in oklab, ${nearbyColor} ${strength}%, var(--chart-label, var(--muted-foreground)))`,
  };
}

// --- Rows in day offsets --------------------------------------------------------------------------

/** A segment in day offsets from `today` (`to: null` = open-ended). */
interface GanttDaySegment {
  from: number;
  to: number | null;
  kind?: string;
  segment: GanttSegment;
}

/** One selected bar: a row's segment (by index in `row.segments`). */
interface GanttSelection {
  rowId: string;
  segment: number;
}

/** Same selection? (Selections are plain objects, compare by value.) */
function ganttSameSelection(a: GanttSelection | null, b: GanttSelection | null): boolean {
  return a === b || (!!a && !!b && a.rowId === b.rowId && a.segment === b.segment);
}

/** A normalized row plus its layout in day offsets. */
interface GanttRowLayout<T = Record<string, unknown>> {
  row: GanttRow<T>;
  index: number;
  segments: GanttDaySegment[];
  /** First segment start, or `null` when the row has no segments. */
  start: number | null;
  /** Last segment end; `null` when open-ended or empty. */
  end: number | null;
  /** Index of the segment that ends the row (where outgoing links leave). */
  endSegment: number;
}

/** Rows `[start, end)` that render (all of them unless `rowWindow` is set). */
interface GanttRowWindow {
  start: number;
  end: number;
}

/** Intro stagger stops growing after this many rows. */
const MAX_STAGGER_ROWS = 24;

/** Stagger step for a row: counted from the first rendered row, capped. */
function ganttStaggerIndex(index: number, window: GanttRowWindow): number {
  return Math.min(Math.max(0, index - window.start), MAX_STAGGER_ROWS);
}

/** A normalized row in day offsets from `today`. */
function ganttLayoutRow<T = Record<string, unknown>>(
  row: GanttRow<T>,
  index: number,
  today: Date,
): GanttRowLayout<T> {
  const segments = row.segments.map((segment) => {
    const from = ganttDayOffset(today, segment.start);
    // Ends are exclusive; a same-day segment still covers that day.
    const to = segment.end ? Math.max(from + 1, ganttDayOffset(today, segment.end)) : null;
    return { from, to, kind: segment.kind, segment };
  });
  // Open if any segment is open; else the latest end (not the last start).
  let end: number | null = null;
  let endSegment = Math.max(0, segments.length - 1);
  const open = segments.findIndex((seg) => seg.to === null);
  if (open >= 0) {
    endSegment = open;
  } else {
    segments.forEach((seg, i) => {
      if (end === null || (seg.to ?? 0) > end) {
        end = seg.to ?? 0;
        endSegment = i;
      }
    });
  }
  return { row, index, segments, start: segments[0]?.from ?? null, end, endSegment };
}

/** First start to last end over all rows (day offsets), or null. */
function ganttDataExtent(
  rows: readonly GanttRowLayout[],
  openPad: number,
): { start: number; end: number } | null {
  let start = Number.POSITIVE_INFINITY;
  let end = Number.NEGATIVE_INFINITY;
  for (const r of rows) {
    if (r.start === null) continue;
    start = Math.min(start, r.start);
    end = Math.max(end, r.end ?? r.start + openPad);
  }
  return Number.isFinite(start) ? { start, end } : null;
}

/** Row and day under a pointer, `x` measured from the start edge of the plot. */
function ganttHoverAt(
  pointer: { x: number; y: number },
  start: number,
  end: number,
  plotWidth: number,
  rowHeight: number,
  rowCount: number,
): { row: number; day: number; x: number } {
  const span = end - start;
  const raw = start + (pointer.x / plotWidth) * span;
  const day = Math.min(Math.ceil(end) - 1, Math.max(Math.ceil(start), Math.floor(raw)));
  return {
    row: Math.min(rowCount - 1, Math.max(0, Math.floor(pointer.y / rowHeight))),
    day,
    x: ((day + 0.5 - start) / span) * plotWidth,
  };
}

/**
 * Done fraction (0 to 1) of one segment: its own `progress`, else the row's progress spread over the
 * row's span. `undefined` = no progress to show.
 */
function ganttSegmentProgress(
  seg: GanttDaySegment,
  row: { progress?: number },
  rowStart: number,
  rowEnd: number | null,
): number | undefined {
  if (seg.segment.progress !== undefined) return seg.segment.progress;
  if (row.progress === undefined || rowEnd === null || seg.to === null) return;
  const cutoff = rowStart + row.progress * (rowEnd - rowStart);
  return Math.min(1, Math.max(0, (cutoff - seg.from) / (seg.to - seg.from)));
}

/** Notch day offsets inside (not at the edges of) a segment, without duplicates. */
function ganttSegmentNotches(
  dates: ReadonlyArray<Date | string | number>,
  today: Date,
  from: number,
  to: number,
): number[] {
  const days = new Set<number>();
  for (const d of dates) {
    const date = toValidDate(d);
    if (date) {
      const n = ganttDayOffset(today, date);
      if (n > from + 1 && n < to - 1) days.add(n);
    }
  }
  return [...days];
}

/** Consecutive weekend day runs inside `[start, end)`, as day offsets. */
function ganttWeekendRuns(
  start: number,
  end: number,
  dayOfWeek: (day: number) => number,
  weekendDays: readonly number[],
): Array<{ from: number; to: number }> {
  const runs: Array<{ from: number; to: number }> = [];
  for (let day = Math.floor(start); day < Math.ceil(end); day++) {
    if (!weekendDays.includes(dayOfWeek(day))) continue;
    const last = runs.at(-1);
    if (last && last.to === day) last.to = day + 1;
    else runs.push({ from: day, to: day + 1 });
  }
  return runs;
}

/** How close (px) to a bar's start the pointer must be for its connect handle. */
const GANTT_NEAR_START_PX = 25;

/**
 * Whether the start handle shows for a hovered row: the pointer's day cell is the bar's first day
 * (within `GANTT_NEAR_START_PX`) or the day just before it.
 */
function ganttNearStart(hoverX: number, startX: number, dayPx: number): boolean {
  return hoverX >= startX - dayPx && hoverX - startX <= GANTT_NEAR_START_PX + dayPx / 2;
}

// --- The week and the language --------------------------------------------------------------------

/**
 * The first day of the week for ticks and gridlines, as `Date#getDay` numbers it. English keeps the
 * Monday of the design; other languages use their own first day.
 */
function ganttWeekStart(tag: string): number {
  if (tag.toLowerCase().startsWith("en")) return 1;
  try {
    const locale = new Intl.Locale(tag) as unknown as {
      getWeekInfo?: () => { firstDay: number };
      weekInfo?: { firstDay: number };
    };
    const info = locale.getWeekInfo?.() ?? locale.weekInfo;
    if (info) return info.firstDay % 7;
  } catch {
    // Fall through to the default.
  }
  return tag.toLowerCase().startsWith("ar") ? 6 : 1;
}

/** The orderings a language writes a day in, supplied by the message table. */
interface GanttDateWords {
  ganttDay: (day: string, month: string) => string;
  ganttWeekday: (weekday: string, date: string) => string;
  ganttWeekdayDay: (weekday: string, day: string) => string;
}

interface GanttFormatters {
  /** "Dec 1". */
  day: (date: Date) => string;
  /** "Tue 22", a day tick. */
  weekdayDay: (date: Date) => string;
  /** "Tue, Dec 22", the pill under the pointer. */
  weekdayDate: (date: Date) => string;
  /** "Dec", a month tick. */
  month: (date: Date) => string;
  /** "December", a month in a sentence. */
  monthLong: (date: Date) => string;
}

/**
 * Dates put together from their parts and not from a pattern, so a server and a browser write the
 * same text. The local day is read and formatted as that day in UTC.
 */
function ganttFormatters(tag: string, words: GanttDateWords): GanttFormatters {
  const locale = /-u-/.test(tag) ? tag : `${tag}-u-nu-latn-ca-gregory`;
  const make = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { timeZone: "UTC", ...options });
  const monthShort = make({ month: "short" });
  const monthLong = make({ month: "long" });
  // Arabic has no short weekday names, and runtimes disagree on the "short" form: some drop the
  // article. The long form is the same everywhere.
  const weekday = make({ weekday: /^ar\b/.test(tag) ? "long" : "short" });
  const utc = (date: Date) =>
    new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = (date: Date) => words.ganttDay(String(date.getDate()), monthShort.format(utc(date)));
  return {
    day,
    weekdayDay: (date) => words.ganttWeekdayDay(weekday.format(utc(date)), String(date.getDate())),
    weekdayDate: (date) => words.ganttWeekday(weekday.format(utc(date)), day(date)),
    month: (date) => monthShort.format(utc(date)),
    monthLong: (date) => monthLong.format(utc(date)),
  };
}

export {
  GANTT_NEAR_START_PX,
  GANTT_SCALES,
  GANTT_SCALE_NAMES,
  GANTT_SPAN,
  GANTT_TIER_DAYS,
  GANTT_TIER_FADE,
  GANTT_TIER_MIN_PX,
  ganttAddDays,
  ganttBumpPath,
  ganttDataExtent,
  ganttDayOffset,
  ganttElbowPath,
  ganttEndDirection,
  ganttFormatters,
  ganttHorizon,
  ganttHoverAt,
  ganttLabelColor,
  ganttLabelOpacity,
  ganttLayoutRow,
  ganttLinkGeometry,
  ganttLinkMidpoint,
  ganttLinkPath,
  ganttLinkPoints,
  ganttMarkerPath,
  ganttNearStart,
  ganttPanBounds,
  ganttPinchFactor,
  ganttPinchView,
  ganttRevealStart,
  ganttSameSelection,
  ganttScaleViewport,
  ganttSegmentNotches,
  ganttSegmentProgress,
  ganttSegmentStyle,
  ganttStaggerIndex,
  ganttStartOfDay,
  ganttTierOpacity,
  ganttTierOpacityCss,
  ganttTierTicks,
  ganttTrimEnd,
  ganttWeekStart,
  ganttWeekendRuns,
  ganttWidth,
  ganttX,
  ganttZoomAnchor,
  ganttZoomRange,
  normalizeGanttRows,
  toValidDate,
};
export type {
  GanttDateWords,
  GanttDaySegment,
  GanttDependency,
  GanttDependencyType,
  GanttFormatters,
  GanttKeys,
  GanttLinkCorner,
  GanttLinkCurve,
  GanttLinkEnds,
  GanttLinkOptions,
  GanttPanBounds,
  GanttPoint,
  GanttRange,
  GanttRevealUnit,
  GanttRow,
  GanttRowLayout,
  GanttRowWindow,
  GanttScaleConfig,
  GanttScaleName,
  GanttSegment,
  GanttSegmentInput,
  GanttSelection,
  GanttTier,
  GanttViewport,
};
