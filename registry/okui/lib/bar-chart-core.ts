// SPDX-License-Identifier: Apache-2.0

/**
 * The maths of a bar chart, with no React and no scale library in it.
 *
 * A chart is laid out in two logical axes. The category axis runs along the inline direction of a
 * vertical chart (from its start edge) and down a horizontal one. The value axis runs the other way:
 * up a vertical chart, and from the start edge toward the end edge of a horizontal one. Everything
 * here works in those two axes; `placeRect` and `placePoint` are the only places that turn them into
 * screen x and y, and the only ones that know about an RTL page.
 */

export type BarOrientation = "vertical" | "horizontal";
export type Row = Record<string, unknown>;

export const isFiniteNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

/* ------------------------------------------------------------------ the value axis */

export type ValueExtent = { low: number; high: number };

/** The lowest and highest value of some keys. A stack counts the sum of each side of zero. */
export function valueExtent(
  rows: readonly Row[],
  keys: readonly string[],
  stacked: boolean,
): ValueExtent {
  let low = Infinity;
  let high = -Infinity;
  for (const row of rows) {
    if (stacked) {
      let up = 0;
      let down = 0;
      for (const key of keys) {
        const value = row[key];
        if (!isFiniteNumber(value)) continue;
        if (value < 0) down += value;
        else up += value;
      }
      low = Math.min(low, down);
      high = Math.max(high, up);
      continue;
    }
    for (const key of keys) {
      const value = row[key];
      if (!isFiniteNumber(value)) continue;
      low = Math.min(low, value);
      high = Math.max(high, value);
    }
  }
  if (!Number.isFinite(low) || !Number.isFinite(high)) return { low: 0, high: 0 };
  return { low, high };
}

/** The start of each segment of a stack: positive values pile up from zero and negative ones down from it. */
export function stackOffsets(rows: readonly Row[], keys: readonly string[]): Map<string, number>[] {
  return rows.map((row) => {
    const offsets = new Map<string, number>();
    let up = 0;
    let down = 0;
    for (const key of keys) {
      const value = row[key];
      if (!isFiniteNumber(value)) {
        offsets.set(key, 0);
      } else if (value < 0) {
        offsets.set(key, down);
        down += value;
      } else {
        offsets.set(key, up);
        up += value;
      }
    }
    return offsets;
  });
}

/** Where a segment sits among the ones on its own side of zero: how many come before it, and whether it is the outermost. */
export function stackSegmentPosition(
  row: Row,
  keys: readonly string[],
  key: string,
): { index: number; isLast: boolean } {
  const negative = (value: unknown) => isFiniteNumber(value) && value < 0;
  const side = negative(row[key]);
  let index = 0;
  let seen = false;
  for (const other of keys) {
    if (other === key) {
      seen = true;
      continue;
    }
    if (!isFiniteNumber(row[other]) || negative(row[other]) !== side) continue;
    if (seen) return { index, isLast: false };
    index += 1;
  }
  return { index, isLast: true };
}

/* ------------------------------------------------------------------ the category axis */

export type Bands = {
  /** Distance from the start of one band to the start of the next. */
  step: number;
  /** The width of a band: the step less the space between bands. */
  size: number;
  /** Where band `index` starts, measured from the start of the axis. */
  at: (index: number) => number;
};

/** Evenly spaced bands, laid out the way d3's band scale lays them out (the same space inside and at the outer ends). */
export function bandLayout(count: number, extent: number, padding: number): Bands {
  const gap = Math.min(1, Math.max(0, padding));
  const step = extent / Math.max(1, count - gap + gap * 2);
  const first = (extent - step * (count - gap)) * 0.5;
  return { step, size: step * (1 - gap), at: (index) => first + step * index };
}

/** The share of a band one series takes when several sit side by side, and where it starts inside the band. */
export function groupSlot(
  band: number,
  count: number,
  index: number,
  gap: number,
): { offset: number; size: number } {
  const total = Math.max(1, count);
  const space = total > 1 ? gap : 0;
  const size = Math.max(0, (band - space * (total - 1)) / total);
  return { offset: index * (size + space), size };
}

/** A fixed bar width, centered in its band and never wider than it. */
export function fixedBarWidth(
  band: number,
  barWidth: number | undefined,
): { offset: number; size: number } {
  if (barWidth === undefined) return { offset: 0, size: band };
  const size = Math.max(0, Math.min(band, barWidth));
  return { offset: (band - size) / 2, size };
}

/* ------------------------------------------------------------------ one bar along the value axis */

export type SpanInput = {
  /** A value turned into a position along the value axis. */
  pos: (value: number) => number;
  value: number;
  /** Where a range bar starts. Without it a bar starts at zero. */
  base?: number;
  /** For a stack, the value the segment starts from. */
  offset?: number;
  stacked: boolean;
  /** The space left between the segments of a stack, in pixels. */
  stackGap: number;
  /** For a stack, where the segment is on its own side of zero. */
  segment?: { index: number; isLast: boolean };
  /** A bar shorter than this, at zero or above, is drawn this long. */
  minLength?: number;
};

export type Span = {
  /** The end on the base. */
  from: number;
  /** The end at the value. */
  to: number;
};

/**
 * The two ends of a bar along the value axis. A stack shares its gap out evenly: each segment gives
 * up half of it at each end it has a neighbour, so a stack stays inside the space its total owns
 * and the first segment still starts on the baseline.
 */
export function barSpan(input: SpanInput): Span {
  const { pos, value, base, offset = 0, stacked, stackGap, segment, minLength = 0 } = input;
  const grow = Math.sign(pos(1) - pos(0)) || 1;

  if (stacked) {
    const inner = pos(offset);
    const outer = pos(offset + value);
    const way = Math.sign(outer - inner) || grow;
    const half = Math.max(0, stackGap) / 2;
    const first = segment ? segment.index === 0 : true;
    const last = segment ? segment.isLast : true;
    let from = inner + (first ? 0 : half) * way;
    let to = outer - (last ? 0 : half) * way;
    if ((to - from) * way < 0) from = to = (from + to) / 2;
    return { from, to };
  }

  const from = pos(isFiniteNumber(base) ? base : 0);
  let to = pos(value);
  if (minLength > 0 && !isFiniteNumber(base) && value >= 0 && Math.abs(to - from) < minLength) {
    to = from + grow * minLength;
  }
  return { from, to };
}

/* ------------------------------------------------------------------ screen coordinates */

export type Rect = { x: number; y: number; width: number; height: number };

export type PlaceInput = {
  orientation: BarOrientation;
  rtl: boolean;
  /** The size of the plot: its width and height in pixels. */
  width: number;
  height: number;
};

/**
 * Turns a bar from the two logical axes into a screen rectangle. `category` is the bar's offset from
 * the start of the category axis and its thickness; `span` is where it runs along the value axis.
 * In a vertical chart the value axis is already vertical (a larger value is a smaller y). In a
 * horizontal one it is measured from the start edge, so an RTL page mirrors it.
 */
export function placeRect(
  input: PlaceInput,
  category: { offset: number; size: number },
  span: Span,
): Rect {
  const lo = Math.min(span.from, span.to);
  const length = Math.abs(span.to - span.from);
  if (input.orientation === "vertical") {
    const x = input.rtl ? input.width - category.offset - category.size : category.offset;
    return { x, y: lo, width: category.size, height: length };
  }
  const x = input.rtl ? input.width - lo - length : lo;
  return { x, y: category.offset, width: length, height: category.size };
}

/** A point given as a position on the category axis and one on the value axis, as screen x and y. */
export function placePoint(
  input: PlaceInput,
  category: number,
  value: number,
): { x: number; y: number } {
  if (input.orientation === "vertical") {
    return { x: input.rtl ? input.width - category : category, y: value };
  }
  return { x: input.rtl ? input.width - value : value, y: category };
}

/** The position along the category axis of a screen point, from the start edge. The reverse of the above. */
export function categoryOfPoint(input: PlaceInput, x: number, y: number): number {
  if (input.orientation === "vertical") return input.rtl ? input.width - x : x;
  return y;
}

/** The screen edge of a bar that holds its value: `min` is the top or the lower x, `max` the other. */
export function valueEdge(orientation: BarOrientation, rtl: boolean, span: Span): "min" | "max" {
  const towardsMin = span.to < span.from !== (orientation === "horizontal" && rtl);
  return towardsMin ? "min" : "max";
}

/**
 * The outline of a bar whose end at the value is rounded and whose base is square, so a bar looks
 * like it grows out of its axis. `edge` is the side of the box that holds the value.
 * `radius` is held to half the bar's thickness and to its length.
 */
export function roundedEndPath(
  rect: Rect,
  radius: number,
  orientation: BarOrientation,
  edge: "min" | "max",
): string {
  const { x, y, width, height } = rect;
  const r = Math.max(
    0,
    Math.min(
      radius,
      (orientation === "vertical" ? width : height) / 2,
      orientation === "vertical" ? height : width,
    ),
  );
  if (r === 0) return `M${round(x)} ${round(y)}h${round(width)}v${round(height)}h${round(-width)}Z`;
  const [x2, y2] = [x + width, y + height];
  if (orientation === "vertical") {
    return edge === "min"
      ? `M${round(x)} ${round(y2)}V${round(y + r)}A${r} ${r} 0 0 1 ${round(x + r)} ${round(y)}H${round(x2 - r)}A${r} ${r} 0 0 1 ${round(x2)} ${round(y + r)}V${round(y2)}Z`
      : `M${round(x)} ${round(y)}V${round(y2 - r)}A${r} ${r} 0 0 0 ${round(x + r)} ${round(y2)}H${round(x2 - r)}A${r} ${r} 0 0 0 ${round(x2)} ${round(y2 - r)}V${round(y)}Z`;
  }
  return edge === "min"
    ? `M${round(x2)} ${round(y)}H${round(x + r)}A${r} ${r} 0 0 0 ${round(x)} ${round(y + r)}V${round(y2 - r)}A${r} ${r} 0 0 0 ${round(x + r)} ${round(y2)}H${round(x2)}Z`
    : `M${round(x)} ${round(y)}H${round(x2 - r)}A${r} ${r} 0 0 1 ${round(x2)} ${round(y + r)}V${round(y2 - r)}A${r} ${r} 0 0 1 ${round(x2 - r)} ${round(y2)}H${round(x)}Z`;
}

/** The index of the band under a position on the category axis, nearest when it falls between two. */
export function bandIndexAt(position: number, bands: Bands, count: number): number {
  if (count <= 0) return -1;
  const index = Math.floor((position - bands.at(0) + (bands.step - bands.size) / 2) / bands.step);
  return Math.max(0, Math.min(count - 1, index));
}

/* ------------------------------------------------------------------ the keys */

/**
 * The bar to move to for a key, or null for a key that does nothing here. A vertical chart moves
 * with the horizontal arrows, and they swap in an RTL page since the bars run from its
 * other edge; a horizontal chart moves with the vertical ones. With no bar active yet, a first
 * arrow lands on the end it points to: the first bar going forward, the last going back.
 */
export function stepIndex(
  key: string,
  index: number | null,
  count: number,
  orientation: BarOrientation,
  rtl: boolean,
): number | null {
  if (count <= 0) return null;
  const last = count - 1;
  const forward = orientation === "vertical" ? (rtl ? "ArrowLeft" : "ArrowRight") : "ArrowDown";
  const back = orientation === "vertical" ? (rtl ? "ArrowRight" : "ArrowLeft") : "ArrowUp";
  if (key === forward) return index === null ? 0 : Math.min(last, index + 1);
  if (key === back) return index === null ? last : Math.max(0, index - 1);
  if (key === "Home") return 0;
  if (key === "End") return last;
  return null;
}

/* ------------------------------------------------------------------ value labels */

export type LabelOrientation = "auto" | "horizontal" | "vertical";
export type LabelPosition = "start" | "center" | "end";

/** Rough height of the 12px text of a label. */
const LABEL_LINE = 12;
/** How far a label at either end stays from the edge of its bar. */
const LABEL_INSET = 6;
/** The thinnest a bar can be and still hold a line of text. */
const LABEL_CROSS = LABEL_LINE + 6;

export type LabelLayout = {
  fits: boolean;
  /** The text is turned a quarter, to read along a tall bar. */
  rotated: boolean;
  /** The center of the label, on screen. */
  x: number;
  y: number;
};

/**
 * Where the value written in a bar goes, and whether it fits. `auto` writes it flat when it fits that
 * way, turns it when it only fits turned, and leaves it out when it fits neither way. The position
 * is along the value axis: `end` is by the value, `start` by the base; `valueAt` says which screen
 * edge of the bar holds the value ("min" is the top or the leading side, "max" the other).
 */
export function valueLabelLayout(input: {
  rect: Rect;
  textWidth: number;
  orientation: BarOrientation;
  labelOrientation: LabelOrientation;
  position: LabelPosition;
  valueAt: "min" | "max";
}): LabelLayout {
  const { rect, textWidth, orientation, labelOrientation, position, valueAt } = input;
  const flatFits = rect.width >= textWidth + 10 && rect.height >= LABEL_CROSS;
  const turnedFits = rect.height >= textWidth + 10 && rect.width >= LABEL_CROSS;
  let fits = flatFits || turnedFits;
  if (labelOrientation === "horizontal") fits = flatFits;
  else if (labelOrientation === "vertical") fits = turnedFits;
  const rotated =
    fits && (labelOrientation === "vertical" || (labelOrientation === "auto" && !flatFits));
  const spanX = rotated ? LABEL_LINE : textWidth;
  const spanY = rotated ? textWidth : LABEL_LINE;

  let x = rect.x + rect.width / 2;
  let y = rect.y + rect.height / 2;
  if (position !== "center") {
    const atMin = (position === "end") === (valueAt === "min");
    if (orientation === "horizontal") {
      x = atMin ? rect.x + LABEL_INSET + spanX / 2 : rect.x + rect.width - LABEL_INSET - spanX / 2;
    } else {
      y = atMin ? rect.y + LABEL_INSET + spanY / 2 : rect.y + rect.height - LABEL_INSET - spanY / 2;
    }
  }
  return { fits, rotated, x, y };
}

/* ------------------------------------------------------------------ squares */

export type SquareColumn = {
  count: number;
  /** The offset of each square from the base of the column, the one on the base first. */
  offsets: number[];
  /** The length of the column along the value axis. */
  length: number;
  size: number;
  gap: number;
};

/**
 * A bar cut into squares: how many fit, and where. By default the column is as long as a whole number
 * of squares and gaps; with `fit` the gap is shared out so the column is as long as the bar.
 */
export function squareColumn(input: {
  length: number;
  size: number;
  gap: number;
  fit?: boolean;
}): SquareColumn {
  const { length, size, gap, fit = false } = input;
  if (length <= 0 || size <= 0) return { count: 0, offsets: [], length: 0, size, gap };
  if (fit) {
    const count = Math.max(1, Math.floor((length + gap) / (size + gap)));
    const spare = count > 1 ? Math.max(0, (length - count * size) / (count - 1)) : 0;
    return {
      count,
      offsets: Array.from({ length: count }, (_, at) => at * (size + spare)),
      length,
      size,
      gap: spare,
    };
  }
  const step = size + gap;
  const count = Math.max(1, Math.round(length / step));
  return {
    count,
    offsets: Array.from({ length: count }, (_, at) => at * step),
    length: count * size + Math.max(0, count - 1) * gap,
    size,
    gap,
  };
}

/* ------------------------------------------------------------------ depth */

/** The most a side face may be, in pixels. */
export const DEPTH_MAX = 7;
/** How much the far edge of a side face lifts, against its depth. */
export const DEPTH_RISE = 0.45;

/** The depth of a side face, kept under the gap between bars so it never reaches the next one. */
export function depthLimit(step: number, size: number): number {
  const gap = Math.max(0, step - size);
  return Math.min(size * 0.22, Math.max(0, gap - 1), DEPTH_MAX);
}

/**
 * How deep a bar's side face is, and how far its far edge lifts. A bar on the middle line shows no
 * side; the further out it is the more of it we see, as when looking at a row head on.
 */
export function depthOf(
  distance: number,
  length: number,
  limit: number,
): { depth: number; rise: number } {
  const share = Math.min(1, Math.max(0, distance));
  const depth = share * Math.min(limit, Math.max(0, length));
  return { depth, rise: depth * DEPTH_RISE };
}

export type Point = [number, number];

/**
 * The faces of a bar seen with depth, for a bar that rises from a baseline: its top (lid) and its
 * side, as polygons. `sideSign` is 1 when the side is on the larger x of the bar, and -1 on the other
 * (it is the one nearest the middle of the plot). Only a vertical bar above its baseline has depth.
 */
export function depthFaces(rect: Rect, depth: number, rise: number, sideSign: 1 | -1) {
  const near = sideSign === 1 ? rect.x + rect.width : rect.x;
  const far = near + sideSign * depth;
  const top = rect.y;
  const bottom = rect.y + rect.height;
  const side: Point[] = [
    [near, top],
    [far, top - rise],
    [far, bottom - rise],
    [near, bottom],
  ];
  const lid: Point[] = [
    [rect.x, top],
    [rect.x + rect.width, top],
    [rect.x + rect.width + sideSign * depth, top - rise],
    [rect.x + sideSign * depth, top - rise],
  ];
  return { side, lid };
}

export const pointsPath = (points: readonly Point[]) =>
  `M${points.map(([x, y]) => `${round(x)} ${round(y)}`).join("L")}Z`;

export const round = (value: number) => Math.round(value * 100) / 100;

/* ------------------------------------------------------------------ whiskers, ticks, lollipops */

/** A segment along the value axis at a place on the category axis, in logical coordinates (cat, value) pairs. */
export function whiskerSegments(input: {
  center: number;
  low: number;
  high: number;
  halfCap: number;
}): { line: [Point, Point]; caps: [Point, Point][] } {
  const { center, low, high, halfCap } = input;
  const line: [Point, Point] = [
    [center, low],
    [center, high],
  ];
  const caps: [Point, Point][] =
    halfCap > 0
      ? [low, high].map(
          (at) =>
            [
              [center - halfCap, at],
              [center + halfCap, at],
            ] as [Point, Point],
        )
      : [];
  return { line, caps };
}

/** A lollipop: where its stem runs and whether it has one. The stem stops short of the dot by `gap`. */
export function lollipopStem(base: number, tip: number, radius: number, gap: number) {
  const length = tip - base;
  const way = Math.sign(length) || 1;
  const reach = radius + gap;
  return { from: base, to: tip - way * reach, visible: Math.abs(length) > reach };
}

/* ------------------------------------------------------------------ box plots and waterfalls */

export type BoxPlotOptions = {
  /** The key that holds the samples of a row, a list of numbers. `values` by default. */
  valuesKey?: string;
  /** How far the whiskers reach past the box, in box heights (Tukey's 1.5 by default), or `minmax` for every sample. */
  whisker?: number | "minmax";
};

export type BoxPlotFields = {
  boxMin: number;
  boxQ1: number;
  boxMedian: number;
  boxQ3: number;
  boxMax: number;
  boxMean: number;
  boxCount: number;
  boxOutliers: number[];
};

export type BoxPlotRow<T extends object = Row> = T & BoxPlotFields & Row;

/** A quantile of sorted samples, with the samples either side blended (the method of R and d3). */
export function quantileSorted(sorted: readonly number[], share: number): number {
  const count = sorted.length;
  if (count === 0) return Number.NaN;
  const at = (count - 1) * share;
  const below = Math.floor(at);
  const a = sorted[below] as number;
  const b = sorted[Math.min(below + 1, count - 1)] as number;
  return a + (at - below) * (b - a);
}

const samplesOf = (value: unknown): number[] =>
  Array.isArray(value) ? value.filter(isFiniteNumber) : [];

/** The five numbers of a box plot, the mean and the outliers, from one set of samples. */
export function boxPlotStats(
  samples: readonly number[],
  whisker: number | "minmax" = 1.5,
): BoxPlotFields {
  const sorted = samplesOf(samples).sort((a, b) => a - b);
  const count = sorted.length;
  if (count === 0) {
    return {
      boxMin: Number.NaN,
      boxQ1: Number.NaN,
      boxMedian: Number.NaN,
      boxQ3: Number.NaN,
      boxMax: Number.NaN,
      boxMean: Number.NaN,
      boxCount: 0,
      boxOutliers: [],
    };
  }
  const q1 = quantileSorted(sorted, 0.25);
  const median = quantileSorted(sorted, 0.5);
  const q3 = quantileSorted(sorted, 0.75);
  const mean = sorted.reduce((sum, value) => sum + value, 0) / count;
  if (whisker === "minmax") {
    return {
      boxMin: sorted[0] as number,
      boxQ1: q1,
      boxMedian: median,
      boxQ3: q3,
      boxMax: sorted[count - 1] as number,
      boxMean: mean,
      boxCount: count,
      boxOutliers: [],
    };
  }
  const reach = (q3 - q1) * whisker;
  const lowFence = q1 - reach;
  const highFence = q3 + reach;
  const inside = sorted.filter((value) => value >= lowFence && value <= highFence);
  return {
    boxMin: Math.min(inside[0] ?? q1, q1),
    boxQ1: q1,
    boxMedian: median,
    boxQ3: q3,
    boxMax: Math.max(inside.at(-1) ?? q3, q3),
    boxMean: mean,
    boxCount: count,
    boxOutliers: sorted.filter((value) => value < lowFence || value > highFence),
  };
}

/** Rows with the box plot fields added, worked out from the samples of each. Your own fields stay. */
export function boxPlotData<T extends object>(
  data: readonly T[],
  { valuesKey = "values", whisker = 1.5 }: BoxPlotOptions = {},
): BoxPlotRow<T>[] {
  return data.map(
    (item) =>
      ({
        ...item,
        ...boxPlotStats(samplesOf((item as Row)[valuesKey]), whisker),
      }) as BoxPlotRow<T>,
  );
}

export type WaterfallKind = "increase" | "decrease" | "total";

export type WaterfallOptions = {
  /** The key that holds the change of a row. `value` by default. */
  valueKey?: string;
  /** The key that marks a row as a total when it is truthy. `total` by default. */
  totalKey?: string;
  /** The color of each kind. A gain, a loss and a total take the chart's own colors by default. */
  colors?: Partial<Record<WaterfallKind, string>>;
};

export type WaterfallFields = {
  waterfallStart: number;
  waterfallEnd: number;
  waterfallKind: WaterfallKind;
  waterfallColor: string;
};

export type WaterfallRow<T extends object = Row> = T & WaterfallFields & Row;

export const WATERFALL_COLORS: Record<WaterfallKind, string> = {
  increase: "var(--success)",
  decrease: "var(--destructive)",
  total: "var(--chart-1, var(--foreground))",
};

/**
 * Rows for a running total: where each bar starts (the total before it), where it ends (the total
 * after) and its kind and color. A total draws from zero. One with a value sets the running total,
 * an opening balance; one without shows the total so far, a subtotal or a closing balance.
 */
export function waterfallData<T extends object>(
  data: readonly T[],
  { valueKey = "value", totalKey = "total", colors: colorsProp }: WaterfallOptions = {},
): WaterfallRow<T>[] {
  const colors = { ...WATERFALL_COLORS, ...colorsProp };
  let running = 0;
  return data.map((item) => {
    const row = item as Row;
    const raw = row[valueKey];
    const value = isFiniteNumber(raw) ? raw : undefined;
    let start: number;
    let kind: WaterfallKind;
    if (row[totalKey]) {
      if (value !== undefined) running = value;
      start = 0;
      kind = "total";
    } else {
      start = running;
      running += value ?? 0;
      kind = (value ?? 0) < 0 ? "decrease" : "increase";
    }
    return {
      ...item,
      waterfallStart: start,
      waterfallEnd: running,
      waterfallKind: kind,
      waterfallColor: colors[kind],
    } as WaterfallRow<T>;
  });
}

/* ------------------------------------------------------------------ changing data */

/** What decides whether two sets of rows are the same bars: the category and the numbers of each row. */
export function rowSignature(rows: readonly Row[], xKey: string, keys: readonly string[]): string {
  return rows
    .map((row) => [row[xKey], ...keys.map((key) => row[key])].map(String).join("\u0001"))
    .join("\u0002");
}

/**
 * The rows part of the way from one set to another, for a chart whose data changes. A row is the same
 * bar when it has the same category, wherever it sits now, so a sorted chart slides its bars into
 * their new places and a changed value grows or shrinks. `slots` is where each row stands, in bands,
 * between its old place and its new one. A row that was not there is at its final value, and arrives
 * on its own.
 */
export function mixRows(
  from: readonly Row[],
  to: readonly Row[],
  xKey: string,
  keys: readonly string[],
  t: number,
): { rows: Row[]; slots: number[] } {
  const before = new Map<string, number>();
  from.forEach((row, index) => before.set(String(row[xKey]), index));
  const slots: number[] = [];
  const rows = to.map((row, index) => {
    const at = before.get(String(row[xKey]));
    const old = at === undefined ? undefined : from[at];
    slots.push(at === undefined ? index : at + (index - at) * t);
    if (!old) return row;
    let next: Row | undefined;
    for (const key of keys) {
      const target = row[key];
      const start = old[key];
      if (!isFiniteNumber(target) || !isFiniteNumber(start) || start === target) continue;
      next ??= { ...row };
      next[key] = start + (target - start) * t;
    }
    return next ?? row;
  });
  return { rows, slots };
}

/** A pair of numbers part of the way from one to another. */
export const mixPair = (
  from: readonly [number, number],
  to: readonly [number, number],
  t: number,
): [number, number] => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];

/* ------------------------------------------------------------------ overlays */

/** A date from what a category holds: a `Date`, or a `YYYY-MM-DD` text (the start of that day). Anything else is not a date. */
export function dateOf(value: unknown, utc = false): Date | null {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  if (typeof value !== "string") return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return null;
  const [year, month, day] = [Number(match[1]), Number(match[2]) - 1, Number(match[3])];
  return utc ? new Date(Date.UTC(year, month, day)) : new Date(year, month, day);
}

/** The rows whose date falls on one of `days` (`Date#getDay()` numbers: 0 is Sunday). */
export function weekendRows(
  rows: readonly Row[],
  key: string,
  days: readonly number[] = [6, 0],
  utc = false,
): number[] {
  const found: number[] = [];
  rows.forEach((row, index) => {
    const date = dateOf(row[key], utc);
    if (!date) return;
    if (days.includes(utc ? date.getUTCDay() : date.getDay())) found.push(index);
  });
  return found;
}

/** The row for a category, matched by its text or, for a date, by its day. `-1` when none matches. */
export function rowOfCategory(
  rows: readonly Row[],
  key: string,
  wanted: unknown,
  utc = false,
): number {
  const day = dateOf(wanted, utc);
  const stamp = (date: Date) =>
    utc
      ? Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
      : new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const at = rows.findIndex((row) => {
    if (String(row[key]) === String(wanted)) return true;
    const date = day ? dateOf(row[key], utc) : null;
    return Boolean(day && date && stamp(day) === stamp(date));
  });
  return at;
}

/** How many labels an axis may show: a number, or a number for each width of the chart (640, 768, 1024 and 1280 pixels). */
export type LabelCount =
  | number
  | { base: number; sm?: number; md?: number; lg?: number; xl?: number };

export function labelCountAt(
  count: LabelCount | undefined,
  width: number,
  fallback: number,
): number {
  if (count === undefined) return fallback;
  if (typeof count === "number") return Math.max(1, Math.floor(count));
  let value = count.base;
  if (width >= 640 && count.sm !== undefined) value = count.sm;
  if (width >= 768 && count.md !== undefined) value = count.md;
  if (width >= 1024 && count.lg !== undefined) value = count.lg;
  if (width >= 1280 && count.xl !== undefined) value = count.xl;
  return Math.max(1, Math.floor(value));
}

/** How many digits a number has after its point. */
export function decimalsOf(value: number): number {
  if (!Number.isFinite(value) || Number.isInteger(value)) return 0;
  const text = String(value);
  if (text.includes("e-"))
    return Number(text.split("e-")[1]) + (text.split("e-")[0]!.split(".")[1]?.length ?? 0);
  return text.split(".")[1]?.length ?? 0;
}
