// SPDX-License-Identifier: Apache-2.0

import { areaPath, type AreaPoint, type Curve } from "@/lib/okui/chart-core";

/**
 * The parts of an area chart that need no DOM beyond the shared core: the edge of a stacked layer,
 * the fades at the edges and the bottom of a fill, the split of a dashed tail and the layout of value labels.
 * They are plain functions of numbers, so the tests check them without drawing anything.
 */

// ---------------------------------------------------------------------------------------------
// Stacks
// ---------------------------------------------------------------------------------------------

/** How much of its row's stack a layer takes, 0 to 1. A row with nothing in it takes 0. */
function stackShare(value: number, rowTotal: number): number {
  return rowTotal > 0 && Number.isFinite(value) ? Math.abs(value) / rowTotal : 0;
}

/**
 * The edge of a layer that marks its value: the top of one above zero and the bottom of one below
 * it. Dots, markers and value labels of a stacked area sit on it.
 */
function layerEdge(lower: number, upper: number, value: number): number {
  return value < 0 ? lower : upper;
}

// ---------------------------------------------------------------------------------------------
// Fades
// ---------------------------------------------------------------------------------------------

/**
 * What fades at the sides of a series. `true` fades both, `"start"` and `"end"` one side of the
 * time axis, and an object gives each side's zone as a percent of the plot width, 0 to 50.
 * `start` is where the time axis begins: the left in an English chart and the right in an
 * Arabic one.
 */
type FadeEdges = boolean | "start" | "end" | { start?: number; end?: number };

type FadeSides = {
  start: boolean;
  end: boolean;
  /** Whether either side fades, to gate the gradient and mask definitions. */
  any: boolean;
  /** The zone of each side, in percent of the plot width. */
  startLength: number;
  endLength: number;
};

/** The zone of a side that fades without a size of its own, in percent of the plot width. */
const DEFAULT_FADE_LENGTH = 15;

const clampFade = (length: number) => Math.min(50, Math.max(0, length));

function sides(start: number, end: number): FadeSides {
  const s = clampFade(start);
  const e = clampFade(end);
  return { start: s > 0, end: e > 0, any: s > 0 || e > 0, startLength: s, endLength: e };
}

function resolveFadeSides(fade: FadeEdges | undefined): FadeSides {
  if (fade === false || fade === undefined) return sides(0, 0);
  if (fade === "start") return sides(DEFAULT_FADE_LENGTH, 0);
  if (fade === "end") return sides(0, DEFAULT_FADE_LENGTH);
  if (typeof fade === "object" && fade !== null) return sides(fade.start ?? 0, fade.end ?? 0);
  return sides(DEFAULT_FADE_LENGTH, DEFAULT_FADE_LENGTH);
}

type FadeStop = { offset: string; opacity: number };

// A stop that repeats the one before it (a zone of 0) is dropped, so offsets stay unique keys.
function dedupe<T extends { offset: string | number; opacity: number }>(stops: T[]): T[] {
  return stops.filter(
    (stop, i) =>
      i === 0 || stop.offset !== stops[i - 1]?.offset || stop.opacity !== stops[i - 1]?.opacity,
  );
}

/**
 * The stops of a gradient across the plot from its left edge to its right, clear at the faded sides
 * and solid between them. `rtl` puts the start side on the right, where an Arabic chart begins.
 */
function fadeGradientStops(fade: FadeSides, rtl = false): FadeStop[] {
  const left = rtl ? fade.end : fade.start;
  const right = rtl ? fade.start : fade.end;
  const leftLength = rtl ? fade.endLength : fade.startLength;
  const rightLength = rtl ? fade.startLength : fade.endLength;
  return dedupe([
    { offset: "0%", opacity: left ? 0 : 1 },
    { offset: `${left ? leftLength : 0}%`, opacity: 1 },
    { offset: `${100 - (right ? rightLength : 0)}%`, opacity: 1 },
    { offset: "100%", opacity: right ? 0 : 1 },
  ]);
}

/**
 * The stops of the fade from the top of an area to its baseline. With `fadeBottom` (a percent of
 * the height, 0 to 100) the fill holds `topOpacity` and fades to nothing over the bottom
 * `fadeBottom` percent. Without it the fill runs from `topOpacity` to `bottomOpacity` over the
 * first `span` of the height.
 */
function verticalFadeStops({
  topOpacity,
  fadeBottom,
  bottomOpacity = 0,
  span = 1,
}: {
  topOpacity: number;
  fadeBottom?: number;
  bottomOpacity?: number;
  span?: number;
}): { offset: number; opacity: number }[] {
  if (fadeBottom !== undefined) {
    const zone = Math.min(100, Math.max(0, fadeBottom)) / 100;
    if (zone <= 0) {
      return [
        { offset: 0, opacity: topOpacity },
        { offset: 1, opacity: topOpacity },
      ];
    }
    return dedupe([
      { offset: 0, opacity: topOpacity },
      { offset: 1 - zone, opacity: topOpacity },
      { offset: 1, opacity: 0 },
    ]);
  }
  const reach = Math.min(1, Math.max(0.01, span));
  const stops = [
    { offset: 0, opacity: topOpacity },
    { offset: reach, opacity: bottomOpacity },
  ];
  if (reach < 1) stops.push({ offset: 1, opacity: bottomOpacity });
  return stops;
}

// ---------------------------------------------------------------------------------------------
// Loading
// ---------------------------------------------------------------------------------------------

/** The timings of the loading placeholder: a line that grows and leaves, or a band that sweeps. */
const LOADING = {
  /** One grow and exit of the pulse, in seconds. */
  pulseCycleSeconds: 2.2,
  /** The pause before the pulse starts again, in milliseconds. */
  loopPauseMs: 280,
  /** The easing of the pulse and of the hand-off, a cubic bezier. */
  ease: [0.85, 0, 0.15, 1] as const,
  /** How far the clip of the pulse reaches past the plot, in pixels. */
  clipPadding: 10,
  /** One pass of the sweep, in seconds. It is linear. */
  sweepSeconds: 2,
  /** Where the band starts and ends, as a share of the shape's width. */
  sweepStart: -1,
  sweepEnd: 2,
  /** The tilt of the band, in degrees. */
  sweepAngle: 25,
  /** The points of the sweep's shape and the range of their heights, in percent. */
  sweepPoints: 14,
  sweepMin: 20,
  sweepMax: 80,
  /** The opacity of the line of the sweep's shape, and of the top and bottom of its fill. */
  sweepStrokeOpacity: 0.55,
  sweepFillTop: 0.18,
  sweepFillBottom: 0.02,
  /** The points of the pulse's line. */
  pulsePoints: 7,
} as const;

/** The values of the pulse's line: a slow wave on a rise, the same every time. */
function skeletonValues(count: number = LOADING.pulsePoints): number[] {
  return Array.from({ length: count }, (_, index) =>
    Math.round(110 + Math.sin(index * 1.15) * 36 + index * 9),
  );
}

// A hash of the index and the seed to a fraction, so the server and the browser draw the same shape.
function hashFraction(n: number): number {
  const x = Math.sin(n) * 43_758.5453;
  return x - Math.floor(x);
}

/** Heights, in percent of the plot, for the sweep's shape. A new seed gives a new shape. */
function skeletonHeights(
  count: number = LOADING.sweepPoints,
  seed = 0,
  min: number = LOADING.sweepMin,
  max: number = LOADING.sweepMax,
): number[] {
  const range = max - min;
  return Array.from(
    { length: count },
    (_, index) => min + Math.floor(hashFraction((index + 1) * 12.9898 + seed) * range),
  );
}

/** The soft edges of the sweep's band: opacity follows a squared sine from one end to the other. */
function sweepGradientStops(steps = 17, minOpacity = 0.05, maxOpacity = 0.9): FadeStop[] {
  return Array.from({ length: steps }, (_, index) => {
    const t = index / (steps - 1);
    const eased = Math.sin(t * Math.PI) ** 2;
    return {
      offset: `${(t * 100).toFixed(0)}%`,
      opacity: Number((minOpacity + eased * (maxOpacity - minOpacity)).toFixed(3)),
    };
  });
}

/**
 * The clip of the pulse at a progress from 0 to 1: it grows from the start edge to the whole plot
 * over the first half, then shrinks toward the end edge over the second. `x` and `width` are
 * measured from the start edge, past the plot by the padding on both sides.
 */
function pulseClip(
  progress: number,
  innerWidth: number,
  padding: number = LOADING.clipPadding,
): { x: number; width: number } {
  const full = innerWidth + padding * 2;
  const rightEdge = innerWidth + padding;
  if (progress <= 0.5) return { x: -padding, width: (progress / 0.5) * full };
  const shrink = (progress - 0.5) / 0.5;
  return { x: rightEdge - (1 - shrink) * full, width: (1 - shrink) * full };
}

// ---------------------------------------------------------------------------------------------
// Dashed tail
// ---------------------------------------------------------------------------------------------

/**
 * Where the stroke turns from solid to dashed: the solid part is clipped to one side of the pixel
 * `x` of row `dashFromIndex` and the dashed part to the other, so both are one path and the join is
 * as smooth as the curve. The side follows the direction of the time axis, so it works mirrored.
 */
function dashTailClips(options: {
  xs: readonly number[];
  dashFromIndex: number | undefined;
  width: number;
  rtl?: boolean;
}): { solid: { x: number; width: number }; dashed: { x: number; width: number } } | null {
  const { xs, dashFromIndex, width, rtl = false } = options;
  if (dashFromIndex === undefined || !Number.isInteger(dashFromIndex)) return null;
  if (dashFromIndex < 0 || dashFromIndex >= xs.length) return null;
  const x = Math.min(width, Math.max(0, xs[dashFromIndex] ?? 0));
  return rtl
    ? { solid: { x, width: width - x }, dashed: { x: 0, width: x } }
    : { solid: { x: 0, width: x }, dashed: { x, width: width - x } };
}

// ---------------------------------------------------------------------------------------------
// Shapes
// ---------------------------------------------------------------------------------------------

/**
 * The points an area is drawn through, in pixels: for each row its x, the y of its top edge and the
 * y of the edge it sits on. A row with no value has no y, so the path can join across it or break.
 */
function areaPoints(
  positions: readonly number[],
  plot: { top: readonly (number | null)[]; base: readonly number[] },
  yOf: (value: number) => number,
): AreaPoint[] {
  return positions.map((x, index) => {
    const top = plot.top[index];
    const base = plot.base[index];
    if (top === null || top === undefined || base === undefined) return { x, y0: null, y1: null };
    return { x, y0: yOf(base), y1: yOf(top) };
  });
}

/** The last point that has a value, where a terminal marker sits, or `null` when there is none. */
function lastPoint(points: readonly AreaPoint[]): AreaPoint | null {
  for (let index = points.length - 1; index >= 0; index -= 1) {
    const point = points[index]!;
    if (point.y1 !== null && point.y0 !== null) return point;
  }
  return null;
}

/** The path of the fill of an area. */
function areaFillPath(points: AreaPoint[], curve?: Curve, connectNulls = true): string {
  return areaPath(points, curve, connectNulls);
}

// ---------------------------------------------------------------------------------------------
// Value labels
// ---------------------------------------------------------------------------------------------

type LabelBox = {
  index: number;
  x: number;
  y: number;
  width: number;
  height: number;
};

/**
 * Places labels, given by the center of the box each wants, inside the plot. All series share one
 * space for collisions. A label goes above its point, or below it when there is no room above, and
 * is dropped when neither is free. Endpoints are placed first so they are the ones kept.
 */
function layoutValueLabels(boxes: LabelBox[], width: number, height: number) {
  const placed: (LabelBox & { source: number })[] = [];
  const padding = 4;
  const gap = 6;
  const visible = boxes
    .map((box, source) => ({ ...box, source }))
    .filter(
      (box) =>
        [box.index, box.x, box.y, box.width, box.height].every(Number.isFinite) &&
        box.x >= 0 &&
        box.x <= width &&
        box.y >= 0 &&
        box.y <= height &&
        box.width > 0 &&
        box.height > 0 &&
        box.width + padding * 2 <= width &&
        box.height + padding * 2 <= height,
    );
  if (visible.length === 0) return placed;
  const first = Math.min(...visible.map((box) => box.index));
  const last = Math.max(...visible.map((box) => box.index));
  const edge = (index: number) => (index === first || index === last ? 0 : 1);
  visible.sort((a, b) => edge(a.index) - edge(b.index) || a.x - b.x || a.y - b.y);
  for (const box of visible) {
    const x = Math.max(padding + box.width / 2, Math.min(width - padding - box.width / 2, box.x));
    const offset = box.height / 2 + gap;
    for (const y of [box.y - offset, box.y + offset]) {
      if (y - box.height / 2 < padding || y + box.height / 2 > height - padding) continue;
      const collision = placed.some(
        (other) =>
          Math.abs(x - other.x) < (box.width + other.width) / 2 + gap &&
          Math.abs(y - other.y) < (box.height + other.height) / 2 + gap,
      );
      if (collision) continue;
      placed.push({ ...box, x, y });
      break;
    }
  }
  return placed;
}

/**
 * How many labels a series asks for. The minimum is a preference and the width and the collisions
 * can lower it. The maximum is a ceiling, and 0 hides every label.
 */
function valueLabelCount(length: number, width: number, min = 2, max?: number): number {
  const minimum = Number.isFinite(min) ? Math.max(0, Math.floor(min)) : 2;
  const maximum = max != null && Number.isFinite(max) ? Math.max(0, Math.floor(max)) : length;
  return Math.min(length, maximum, Math.max(minimum, Math.floor(Math.max(0, width) / 48)));
}

/** Every series that shows labels shows the smallest count any of them asked for, so they line up. */
function sharedValueLabelCount(counts: readonly number[]): number {
  const asked = counts.filter((count) => count > 0);
  return asked.length ? Math.min(...asked) : 0;
}

/** `count` indices spread evenly over `0` to `length - 1`, both ends included. */
function evenlySpacedIndices(length: number, count: number): number[] {
  const visible = Math.min(Math.max(0, Math.floor(count)), length);
  if (visible === 0) return [];
  if (visible === 1) return [0];
  const last = length - 1;
  return Array.from({ length: visible }, (_, i) => Math.round((i * last) / (visible - 1)));
}

type LabelSeries = {
  key: string;
  /** The value of each row, `null` where it has none. */
  column: readonly (number | null)[];
  /** What the area is drawn from. */
  plot: { top: readonly (number | null)[]; base: readonly number[] };
  /** Whether the area is part of a stack, whose value edge is not always its top. */
  stacked: boolean;
  min?: number;
  max?: number;
  /** The y of a value on the series' own axis. */
  yOf: (value: number) => number;
  text: (value: number) => string;
};

type PlacedLabel = { key: string; index: number; x: number; y: number; text: string };

// A label's size is worked out from its characters, not measured, so it lays out the same on the
// server and in the browser and does not wait for a font. Numbers are tabular, so it is close.
const LABEL_HEIGHT = 12;
const estimateLabelWidth = (text: string) => Math.ceil(text.length * 6.4) + 2;

/**
 * Which values get a label and where. Each series asks for a count by the width of the plot, all of
 * them share the smallest count that asked for any, the labels are spread evenly over the visible
 * points with both ends, and one layout places every series so none overlap.
 */
function planValueLabels(
  series: readonly LabelSeries[],
  positions: readonly number[],
  width: number,
  height: number,
): PlacedLabel[] {
  const prepared = series.map((item) => {
    const rows: number[] = [];
    for (let index = 0; index < item.column.length; index += 1) {
      const x = positions[index];
      if (item.column[index] !== null && x !== undefined && x >= 0 && x <= width) rows.push(index);
    }
    return { item, rows, count: valueLabelCount(rows.length, width, item.min, item.max) };
  });
  const shared = sharedValueLabelCount(prepared.map((entry) => entry.count));
  const boxes: (LabelBox & { key: string; text: string })[] = [];
  for (const { item, rows, count } of prepared) {
    const take = Math.min(shared, count);
    if (take === 0) continue;
    for (const position of evenlySpacedIndices(rows.length, take)) {
      const index = rows[position];
      if (index === undefined) continue;
      const value = item.column[index];
      const top = item.plot.top[index];
      const base = item.plot.base[index];
      if (
        value === null ||
        value === undefined ||
        top === null ||
        top === undefined ||
        base === undefined
      ) {
        continue;
      }
      const edge = item.stacked ? layerEdge(base, top, value) : top;
      const text = item.text(value);
      boxes.push({
        key: item.key,
        index,
        x: positions[index] ?? 0,
        y: item.yOf(edge),
        width: estimateLabelWidth(text),
        height: LABEL_HEIGHT,
        text,
      });
    }
  }
  return layoutValueLabels(boxes, width, height).map((box) => ({
    key: boxes[box.source]!.key,
    index: box.index,
    x: box.x,
    y: box.y,
    text: boxes[box.source]!.text,
  }));
}

export {
  DEFAULT_FADE_LENGTH,
  LOADING,
  LABEL_HEIGHT,
  areaFillPath,
  areaPoints,
  estimateLabelWidth,
  planValueLabels,
  dashTailClips,
  evenlySpacedIndices,
  fadeGradientStops,
  lastPoint,
  layoutValueLabels,
  pulseClip,
  skeletonHeights,
  skeletonValues,
  sweepGradientStops,
  resolveFadeSides,
  sharedValueLabelCount,
  layerEdge,
  stackShare,
  valueLabelCount,
  verticalFadeStops,
};
export type { FadeEdges, FadeSides, FadeStop, LabelBox, LabelSeries, PlacedLabel };
