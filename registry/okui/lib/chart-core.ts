// SPDX-License-Identifier: Apache-2.0
import { extent } from "d3-array";
import {
  scaleBand,
  scaleLinear,
  scaleTime,
  type ScaleBand,
  type ScaleLinear,
  type ScaleTime,
} from "d3-scale";
import {
  area as shapeArea,
  curveBasis,
  curveBumpX,
  curveCardinal,
  curveCatmullRom,
  curveLinear,
  curveMonotoneX,
  curveNatural,
  curveStep,
  curveStepAfter,
  curveStepBefore,
  line as shapeLine,
  type CurveFactory,
} from "d3-shape";

import { controlSize } from "@/lib/okui/control";

// The pure logic of the charts: scales, ticks, formatters, stacking, paths and direction. Nothing
// here touches React or the DOM, so every function is plain input to plain output and is tested as such.

// --- Direction -------------------------------------------------------------------------------------

/** The reading direction of a page. A chart follows it: time runs from the start edge to the end edge. */
type Direction = "ltr" | "rtl";

/** What a chart's `dir` prop takes. `auto` reads the computed direction of the chart's own box. */
type DirProp = "auto" | Direction;

/** Spacing round the plot, in logical sides: `start` is the left in an LTR page and the right in an RTL one. */
type Margin = { top: number; end: number; bottom: number; start: number };

const DEFAULT_MARGIN: Margin = { top: 8, end: 8, bottom: 8, start: 8 };

function resolveMargin(margin?: Partial<Margin>): Margin {
  return { ...DEFAULT_MARGIN, ...margin };
}

/**
 * The range of an x scale across a plot `width` pixels wide. Positions are always measured from the
 * physical left edge of the plot, so an RTL chart runs its range backwards: the first
 * point sits at the start edge, which is the right one.
 */
function xRange(width: number, dir: Direction): [number, number] {
  return dir === "rtl" ? [width, 0] : [0, width];
}

/** The offset of a physical x position along the inline axis, which is what `inset-inline-start` takes. */
function inlineOffset(x: number, width: number, dir: Direction): number {
  return dir === "rtl" ? width - x : x;
}

/** A step along the inline axis: 1 toward the end edge, -1 toward the start edge, in either direction. */
function inlineSign(dir: Direction): 1 | -1 {
  return dir === "rtl" ? -1 : 1;
}

type KeyMove = { to: "step"; by: number } | { to: "first" } | { to: "last" };

/**
 * What a key does to the active point. The arrow that points to the end edge moves to the next
 * point, so in an RTL chart that is the left arrow. Home and End are the first and last
 * point, and Page Up and Page Down jump ten. Other keys return `null`.
 */
function keyMove(key: string, dir: Direction): KeyMove | null {
  const sign = inlineSign(dir);
  switch (key) {
    case "ArrowRight":
      return { to: "step", by: sign };
    case "ArrowLeft":
      return { to: "step", by: -sign };
    case "ArrowUp":
      return { to: "step", by: 1 };
    case "ArrowDown":
      return { to: "step", by: -1 };
    case "PageUp":
      return { to: "step", by: 10 };
    case "PageDown":
      return { to: "step", by: -10 };
    case "Home":
      return { to: "first" };
    case "End":
      return { to: "last" };
    default:
      return null;
  }
}

/** Where a key leaves the active point, kept inside the data. A first key press lands on an end. */
function moveIndex(current: number | null, move: KeyMove, count: number): number {
  const last = count - 1;
  if (move.to === "first") return 0;
  if (move.to === "last") return last;
  if (current === null) return move.by > 0 ? 0 : last;
  return Math.min(last, Math.max(0, current + move.by));
}

// --- Data and x ------------------------------------------------------------------------------------

type Datum = Record<string, unknown>;

/** What an x value can be: a date or a number on a continuous axis, a name on a band one. */
type XValue = Date | number | string;

/** `time` and `linear` are continuous axes, `band` is one slot for each category, as a bar chart has. */
type XKind = "time" | "linear" | "band";

type ContinuousScale = ScaleTime<number, number> | ScaleLinear<number, number>;
type BandScale = ScaleBand<string>;

/** Reads the x value of a row. */
function readX(datum: Datum, key: string): XValue {
  const value = datum[key];
  if (value instanceof Date || typeof value === "number" || typeof value === "string") return value;
  return Number.NaN;
}

/** The kind of axis the data asks for, from its first x value. A string is a category unless it is made one of time. */
function detectXKind(data: Datum[], key: string): XKind {
  const first = data.length > 0 ? readX(data[0]!, key) : undefined;
  if (first instanceof Date) return "time";
  if (typeof first === "string") return "band";
  return "linear";
}

/** The number a continuous x value stands for. A date is its time in milliseconds. */
function xNumber(value: XValue): number {
  if (value instanceof Date) return value.getTime();
  if (typeof value === "number") return value;
  return Number.NaN;
}

/** A value that is a finite number, or `null` for a missing one: `null`, `undefined`, `NaN` and anything else. */
function readNumber(datum: Datum, key: string): number | null {
  const value = datum[key];
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

/** The domain a continuous x axis covers: the data's own span, or the one you give it. */
function xDomainOf(values: number[], explicit?: [Date | number, Date | number]): [number, number] {
  if (explicit) return [xNumber(explicit[0]), xNumber(explicit[1])];
  const [low, high] = extent(values) as [number | undefined, number | undefined];
  if (low === undefined || high === undefined) return [0, 1];
  return low === high ? [low - 1, high + 1] : [low, high];
}

function createContinuousScale(
  kind: "time" | "linear",
  domain: [number, number],
  range: [number, number],
): ContinuousScale {
  return kind === "time"
    ? scaleTime()
        .domain([new Date(domain[0]), new Date(domain[1])])
        .range(range)
    : scaleLinear().domain(domain).range(range);
}

/**
 * A band scale for categories. `padding` is the share of a step left empty between bands, 0 to 1.
 * In an RTL chart the range runs backwards, so the first category is at the start edge.
 */
function createBandScale(
  categories: string[],
  width: number,
  dir: Direction,
  padding = 0.2,
): BandScale {
  return scaleBand<string>()
    .domain(categories)
    .range(xRange(width, dir))
    .paddingInner(padding)
    .paddingOuter(padding / 2);
}

/**
 * The x position of the center of every row of the data, in pixels from the left edge of the plot.
 * It is what hover, focus, crosshair and dots all key on, so every kind of chart answers to one list.
 */
function xPositions(input: {
  kind: XKind;
  values: XValue[];
  width: number;
  dir: Direction;
  domain?: [Date | number, Date | number];
  padding?: number;
}): { positions: number[]; scale: ContinuousScale | null; band: BandScale | null } {
  const { kind, values, width, dir } = input;
  if (kind === "band") {
    const band = createBandScale(values.map(String), width, dir, input.padding);
    return {
      positions: values.map((value) => (band(String(value)) ?? 0) + band.bandwidth() / 2),
      scale: null,
      band,
    };
  }
  const numbers = values.map(xNumber);
  const scale = createContinuousScale(
    kind,
    xDomainOf(
      numbers.filter((n) => !Number.isNaN(n)),
      input.domain,
    ),
    xRange(width, dir),
  );
  return { positions: numbers.map((n) => scale(n)), scale, band: null };
}

/**
 * The row nearest to a pixel position. The positions are in order, running either way, so this is a
 * binary search that works on an RTL chart as well as an LTR one.
 */
function nearestIndex(positions: number[], x: number): number {
  const count = positions.length;
  if (count === 0) return -1;
  if (count === 1) return 0;
  const ascending = positions[count - 1]! >= positions[0]!;
  let low = 0;
  let high = count - 1;
  while (high - low > 1) {
    const mid = (low + high) >> 1;
    const before = ascending ? positions[mid]! <= x : positions[mid]! >= x;
    if (before) low = mid;
    else high = mid;
  }
  return Math.abs(positions[low]! - x) <= Math.abs(positions[high]! - x) ? low : high;
}

// --- Y domains -------------------------------------------------------------------------------------

type YDomain = [number, number];

/** The id of the y axis a series is on when it names none. It is the axis at the start edge. */
const DEFAULT_Y_AXIS_ID = "start";

/** The lowest and highest value a series reaches, for the domain of its axis. */
type Extent = { low: number; high: number };

function extentOf(values: Array<number | null>): Extent | null {
  let low = Infinity;
  let high = -Infinity;
  for (const value of values) {
    if (value === null) continue;
    if (value < low) low = value;
    if (value > high) high = value;
  }
  return low === Infinity ? null : { low, high };
}

/**
 * The domain of an axis from what is drawn on it, rounded outward to round numbers. It starts at
 * zero unless `zeroBased` is off or a value is below zero. A flat series gets a unit of room, so a
 * scale never has no height.
 */
function niceDomain(
  extents: Extent[],
  options: { zeroBased?: boolean; count?: number; max?: number; min?: number } = {},
): YDomain {
  const { zeroBased = true, count = 5 } = options;
  let low = Infinity;
  let high = -Infinity;
  for (const item of extents) {
    low = Math.min(low, item.low);
    high = Math.max(high, item.high);
  }
  if (low === Infinity) return [0, 1];
  if (zeroBased) {
    low = Math.min(low, 0);
    high = Math.max(high, 0);
  }
  if (options.min !== undefined) low = options.min;
  if (options.max !== undefined) high = options.max;
  if (low === high) {
    low -= 1;
    high += 1;
  }
  const nice = scaleLinear().domain([low, high]).nice(count).domain() as YDomain;
  // A bound the caller fixed stays where it was put.
  return [options.min ?? nice[0], options.max ?? nice[1]];
}

function createYScale(domain: YDomain, height: number): ScaleLinear<number, number> {
  return scaleLinear().domain(domain).range([height, 0]);
}

function yTicks(domain: YDomain, count = 5): number[] {
  return scaleLinear().domain(domain).ticks(count);
}

/** How many ticks fit along `length` pixels when each needs `step` pixels, at least two. */
function tickCount(length: number, step: number): number {
  return Math.max(2, Math.floor(length / step));
}

/**
 * Evenly spread rows to label on an axis that is labeled at its data: `count` indexes from the
 * first row to the last, always including both ends when there is room.
 */
function dataTickIndexes(rows: number, count: number): number[] {
  if (rows <= 0) return [];
  if (rows <= count) return Array.from({ length: rows }, (_, index) => index);
  const picked = new Set<number>();
  for (let step = 0; step < count; step += 1) {
    picked.add(Math.round((step * (rows - 1)) / (count - 1)));
  }
  return [...picked];
}

// --- Stacking --------------------------------------------------------------------------------------

/** `stacked` adds the series up. `percent` scales each row to a whole, so the top is always 1. */
type StackMode = "stacked" | "percent";

type Stack = { lower: number[]; upper: number[] };

/**
 * The lower and upper edge of each series in a stack, for each row, in the order of `keys`. A
 * missing value counts as zero. Positive values pile up above zero and negative ones below it, so a
 * series that dips under zero does not cut into the ones above. With `percent` each row is divided
 * by the total of its sizes, so the stack always fills 0 to 1.
 */
function stackSeries(
  columns: Record<string, Array<number | null>>,
  keys: string[],
  mode: StackMode = "stacked",
): Record<string, Stack> {
  const rows = keys.length > 0 ? columns[keys[0]!]!.length : 0;
  const result: Record<string, Stack> = {};
  for (const key of keys) result[key] = { lower: new Array(rows), upper: new Array(rows) };
  for (let row = 0; row < rows; row += 1) {
    let total = 0;
    if (mode === "percent") {
      for (const key of keys) total += Math.abs(columns[key]![row] ?? 0);
    }
    let above = 0;
    let below = 0;
    for (const key of keys) {
      let value = columns[key]![row] ?? 0;
      if (mode === "percent") value = total === 0 ? 0 : value / total;
      const entry = result[key]!;
      if (value >= 0) {
        entry.lower[row] = above;
        above += value;
        entry.upper[row] = above;
      } else {
        entry.upper[row] = below;
        below += value;
        entry.lower[row] = below;
      }
    }
  }
  return result;
}

// --- Bands for bars --------------------------------------------------------------------------------

/**
 * Where each series of a group of bars sits inside its band: the offset from the start of the band
 * and the width of one bar. `gap` is the share of a bar's width left between bars of a group.
 */
function groupedBars(
  bandwidth: number,
  count: number,
  gap = 0.1,
): { offset: (index: number) => number; width: number } {
  if (count <= 0) return { offset: () => 0, width: bandwidth };
  const width = bandwidth / (count + gap * (count - 1));
  return { width, offset: (index) => index * width * (1 + gap) };
}

// --- Paths -----------------------------------------------------------------------------------------

type CurveName =
  | "linear"
  | "monotone"
  | "natural"
  | "step"
  | "stepAfter"
  | "stepBefore"
  | "basis"
  | "cardinal"
  | "catmullRom"
  | "bump";

type Curve = CurveName | CurveFactory;

const CURVES: Record<CurveName, CurveFactory> = {
  linear: curveLinear,
  monotone: curveMonotoneX,
  natural: curveNatural,
  step: curveStep,
  stepAfter: curveStepAfter,
  stepBefore: curveStepBefore,
  basis: curveBasis,
  cardinal: curveCardinal,
  catmullRom: curveCatmullRom,
  bump: curveBumpX,
};

function resolveCurve(curve: Curve | undefined): CurveFactory {
  if (curve === undefined) return curveMonotoneX;
  return typeof curve === "string" ? CURVES[curve] : curve;
}

type PlotPoint = { x: number; y: number | null };

/**
 * The path of a line through points. A point with no `y` is a missing value: with `connectNulls`
 * the line joins across it, and without it the line is broken there.
 */
function linePath(points: PlotPoint[], curve?: Curve, connectNulls = true): string {
  const source = connectNulls ? points.filter((point) => point.y !== null) : points;
  const generator = shapeLine<PlotPoint>()
    .x((point) => point.x)
    .y((point) => point.y ?? 0)
    .defined((point) => point.y !== null)
    .curve(resolveCurve(curve));
  return generator(source) ?? "";
}

type AreaPoint = { x: number; y0: number | null; y1: number | null };

/** The path of the filled shape between a lower and an upper edge. */
function areaPath(points: AreaPoint[], curve?: Curve, connectNulls = true): string {
  const source = connectNulls
    ? points.filter((point) => point.y0 !== null && point.y1 !== null)
    : points;
  const generator = shapeArea<AreaPoint>()
    .x((point) => point.x)
    .y0((point) => point.y0 ?? 0)
    .y1((point) => point.y1 ?? 0)
    .defined((point) => point.y0 !== null && point.y1 !== null)
    .curve(resolveCurve(curve));
  return generator(source) ?? "";
}

// --- Formatters ------------------------------------------------------------------------------------

/**
 * The locale a chart formats in. Numbers are written with Western digits in both languages, as the
 * rest of the library writes them, unless the tag already names a numbering system.
 */
function chartLocale(tag: string): string {
  return /-u-/.test(tag) ? tag : `${tag}-u-nu-latn`;
}

type Formatters = {
  number: (value: number) => string;
  compact: (value: number) => string;
  percent: (value: number) => string;
  /** A date as short as its place on the axis allows, from `span` milliseconds of axis. */
  tick: (value: Date | number, span: number) => string;
  /** A date in full, for a tooltip and for a name. */
  long: (value: Date | number) => string;
  /** The words of a list, joined the way the language joins them. */
  list: (items: string[]) => string;
};

const formatterCache = new Map<string, Formatters>();

const DAY_MS = 86_400_000;

function createFormatters(tag: string, timeZone = "UTC"): Formatters {
  const key = `${tag}|${timeZone}`;
  const cached = formatterCache.get(key);
  if (cached) return cached;
  const locale = chartLocale(tag);
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const compact = new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 });
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 });
  const make = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { timeZone, ...options });
  const hour = make({ hour: "numeric", minute: "2-digit" });
  const day = make({ month: "short", day: "numeric" });
  const month = make({ month: "short" });
  const monthYear = make({ month: "short", year: "numeric" });
  const year = make({ year: "numeric" });
  const long = make({ year: "numeric", month: "short", day: "numeric" });
  const longTime = make({
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
  const list = new Intl.ListFormat(locale, { style: "long", type: "conjunction" });
  // Versions of the date rules differ on a comma between an Arabic month and its year, so a server
  // and a browser would write two texts for one date, which React reports as a mismatch.
  const dated = (text: string) => text.replace(/(\p{L})، (?=\p{Nd}{4})/gu, "$1 ");
  const formatters: Formatters = {
    number: (value) => number.format(value),
    compact: (value) => compact.format(value),
    percent: (value) => percent.format(value),
    tick: (value, span) => {
      if (span <= 2 * DAY_MS) return hour.format(value);
      if (span <= 90 * DAY_MS) return dated(day.format(value));
      if (span <= 2 * 365 * DAY_MS) return month.format(value);
      if (span <= 8 * 365 * DAY_MS) return dated(monthYear.format(value));
      return year.format(value);
    },
    long: (value) =>
      dated(
        (typeof value === "number" || value.getTime() % DAY_MS !== 0 ? longTime : long).format(
          value,
        ),
      ),
    list: (items) => list.format(items),
  };
  formatterCache.set(key, formatters);
  return formatters;
}

// --- Overlays --------------------------------------------------------------------------------------

/** The least-squares line through points, `y = slope * x + intercept`, or `null` with fewer than two. */
function linearTrend(
  xs: number[],
  ys: Array<number | null>,
): { slope: number; intercept: number } | null {
  let count = 0;
  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumXX = 0;
  for (let index = 0; index < xs.length; index += 1) {
    const y = ys[index];
    const x = xs[index];
    if (y === null || y === undefined || x === undefined || Number.isNaN(x)) continue;
    count += 1;
    sumX += x;
    sumY += y;
    sumXY += x * y;
    sumXX += x * x;
  }
  if (count < 2) return null;
  const spread = count * sumXX - sumX * sumX;
  if (spread === 0) return null;
  const slope = (count * sumXY - sumX * sumY) / spread;
  return { slope, intercept: (sumY - slope * sumX) / count };
}

/**
 * Bands round a moving average: the average of the last `period` values and that average plus and
 * minus `deviations` standard deviations. A row has none until `minPeriods` of those values are numbers,
 * which is all of them by default, so the first `period - 1` rows have none.
 */
function movingBands(
  values: Array<number | null>,
  period = 20,
  deviations = 2,
  minPeriods = period,
): { middle: Array<number | null>; upper: Array<number | null>; lower: Array<number | null> } {
  const middle: Array<number | null> = [];
  const upper: Array<number | null> = [];
  const lower: Array<number | null> = [];
  const size = Math.max(1, Math.floor(period));
  const needed = Math.min(
    size,
    Math.max(1, Number.isFinite(minPeriods) ? Math.floor(minPeriods) : size),
  );
  for (let index = 0; index < values.length; index += 1) {
    const numbers = values
      .slice(Math.max(0, index - size + 1), index + 1)
      .filter((value): value is number => value !== null);
    if (numbers.length < needed) {
      middle.push(null);
      upper.push(null);
      lower.push(null);
      continue;
    }
    const mean = numbers.reduce((sum, value) => sum + value, 0) / numbers.length;
    const variance = numbers.reduce((sum, value) => sum + (value - mean) ** 2, 0) / numbers.length;
    const spread = Math.sqrt(variance) * deviations;
    middle.push(mean);
    upper.push(mean + spread);
    lower.push(mean - spread);
  }
  return { middle, upper, lower };
}

// --- Moving between two sets of data ------------------------------------------------------------

const lerp = (from: number, to: number, t: number) => from + (to - from) * t;

// The old values taken to `count` rows by their relative place, so a longer or shorter set morphs into
// the new one instead of jumping. A row with no value on either side takes the new value at once.
function blendColumns(
  from: Record<string, Array<number | null>>,
  to: Record<string, Array<number | null>>,
  t: number,
): Record<string, Array<number | null>> {
  const result: Record<string, Array<number | null>> = {};
  for (const [key, target] of Object.entries(to)) {
    const old = from[key];
    if (!old || old.length === 0 || target.length === 0) {
      result[key] = target;
      continue;
    }
    result[key] = target.map((value, index) => {
      if (value === null) return null;
      const place = target.length === 1 ? 0 : (index / (target.length - 1)) * (old.length - 1);
      const low = old[Math.floor(place)] ?? null;
      const high = old[Math.ceil(place)] ?? null;
      if (low === null || high === null) return value;
      return lerp(lerp(low, high, place - Math.floor(place)), value, t);
    });
  }
  return result;
}

function blendDomains(
  from: Record<string, YDomain>,
  to: Record<string, YDomain>,
  t: number,
): Record<string, YDomain> {
  const result: Record<string, YDomain> = {};
  for (const [axis, domain] of Object.entries(to)) {
    const old = from[axis] ?? domain;
    result[axis] = [lerp(old[0], domain[0], t), lerp(old[1], domain[1], t)];
  }
  return result;
}

/**
 * The value at a share of the way along an S curve from `from` to `to` whose control points sit at 45% and 55% of the
 * span and level with the ends, found by bisection since the curve is given by its parameter, not its x.
 */
function easedForecast(from: number, to: number, share: number): number {
  let low = 0;
  let high = 1;
  for (let round = 0; round < 32; round += 1) {
    const mid = (low + high) / 2;
    const u = 1 - mid;
    const x = 3 * u * u * mid * 0.45 + 3 * u * mid * mid * 0.55 + mid * mid * mid;
    if (x < share) low = mid;
    else high = mid;
  }
  const t = (low + high) / 2;
  const u = 1 - t;
  return from * (u * u * u + 3 * u * u * t) + to * (3 * u * t * t + t * t * t);
}

/**
 * Rows to add after the data so a line carries on past its last point, holding the projected values under
 * `key` (`${dataKey}Projected` by default). The last real row holds the projection's start, so the two
 * lines meet. The slope is the last two points' (`lastSegment`) or the least-squares line of all of
 * them (`trend`); `target` instead runs straight to a value at the horizon, and `points` gives each
 * step's value by hand. `steps` rows are added, each `step` after the last (a number of units, or
 * milliseconds for dates). Rows already past the last real one, from an earlier call, are filled
 * rather than added to, so several scenarios under different keys share the same rows.
 */
function projectSeries(
  data: Datum[],
  options: {
    xKey: string;
    dataKey: string;
    steps?: number;
    step?: number;
    /**
     * `lastSegment` carries the slope of the last two points on, `trend` runs the least-squares line of
     * all of them from where that line is, and `linearRegression` takes its slope from the last value.
     */
    method?: "lastSegment" | "trend" | "linearRegression";
    /** The row the projection starts from. The last one with a value by default. */
    startIndex?: number;
    /** The value the projection reaches at the last step. */
    target?: number;
    /** The value at each step, one after the other. The count of steps is theirs. */
    points?: number[];
    /** The key the values go under. `${dataKey}Projected` by default. */
    key?: string;
    /** `bezier` runs the forecast as an S curve that leaves and arrives flat, as the forecast of a goal does. Straight by default. */
    curve?: "linear" | "bezier";
  },
): Datum[] {
  const { xKey, dataKey, method = "lastSegment", target, points, curve = "linear" } = options;
  const steps = points ? points.length : (options.steps ?? 0);
  const projectedKey = options.key ?? `${dataKey}Projected`;
  const xs = data.map((row) => xNumber(readX(row, xKey)));
  const ys = data.map((row) => readNumber(row, dataKey));
  let lastIndex = Math.min(ys.length - 1, options.startIndex ?? ys.length - 1);
  while (lastIndex >= 0 && ys[lastIndex] === null) lastIndex -= 1;
  if (lastIndex < 1 || steps < 1) return data;
  const lastX = xs[lastIndex]!;
  const lastY = ys[lastIndex]!;
  const step = options.step ?? lastX - xs[lastIndex - 1]!;
  let slope: number;
  let anchor = lastY;
  if (target !== undefined) {
    slope = (target - lastY) / (step * steps);
  } else if (method === "trend" || method === "linearRegression") {
    const fit = linearTrend(xs.slice(0, lastIndex + 1), ys.slice(0, lastIndex + 1));
    if (!fit) return data;
    slope = fit.slope;
    if (method === "trend") anchor = fit.slope * lastX + fit.intercept;
  } else {
    const before = ys[lastIndex - 1] ?? lastY;
    slope = (lastY - before) / (lastX - xs[lastIndex - 1]!);
  }
  const first = readX(data[lastIndex]!, xKey);
  const rows: Datum[] = data.map((row, index) =>
    index === lastIndex
      ? { ...row, [projectedKey]: method === "trend" && target === undefined ? anchor : lastY }
      : row,
  );
  for (let count = 1; count <= steps; count += 1) {
    const value = points
      ? points[count - 1]!
      : curve === "bezier"
        ? easedForecast(anchor, anchor + slope * step * steps, count / steps)
        : anchor + slope * step * count;
    const at = lastIndex + count;
    if (rows[at]) {
      rows[at] = { ...rows[at], [projectedKey]: value };
      continue;
    }
    const x = lastX + step * count;
    rows.push({ [xKey]: first instanceof Date ? new Date(x) : x, [projectedKey]: value });
  }
  return rows;
}

/**
 * The weekdays of a language's weekend as `Date#getUTCDay` numbers, 0 for Sunday. It reads the
 * browser's own week data and falls back to Friday and Saturday for Arabic and Saturday and Sunday otherwise.
 */
function weekendDays(tag: string): number[] {
  try {
    const locale = new Intl.Locale(tag) as unknown as {
      getWeekInfo?: () => { weekend: number[] };
      weekInfo?: { weekend: number[] };
    };
    const info = locale.getWeekInfo?.() ?? locale.weekInfo;
    if (info?.weekend) return info.weekend.map((day) => day % 7);
  } catch {
    // Fall through to the defaults.
  }
  return tag.toLowerCase().startsWith("ar") ? [5, 6] : [6, 0];
}

/** The stretches of whole days, as `[from, to]` in milliseconds, that fall on `days` between two times. */
function weekendSpans(from: number, to: number, days: number[]): Array<[number, number]> {
  const spans: Array<[number, number]> = [];
  const first = Math.floor(from / DAY_MS) * DAY_MS;
  let open: [number, number] | null = null;
  for (let day = first; day <= to; day += DAY_MS) {
    const inside = days.includes(new Date(day).getUTCDay());
    if (inside) {
      if (open) open[1] = day + DAY_MS;
      else {
        open = [day, day + DAY_MS];
        spans.push(open);
      }
    } else open = null;
  }
  return spans;
}

// --- Series colors ---------------------------------------------------------------------------------

type ChartPalette = "theme" | "default" | "ocean" | "sunset" | "grove" | "monochrome";

const CHART_PALETTE_NAMES: readonly ChartPalette[] = [
  "theme",
  "default",
  "ocean",
  "sunset",
  "grove",
  "monochrome",
];

/**
 * How much of the theme's `--chart-N` the `theme` palette keeps, the rest being the text color. A
 * theme's chart colors run from light to dark in one set for both modes, so the lightest is faint on a
 * light card and the darkest on a dark one. Mixing toward the text color, which is dark in the light
 * theme and light in the dark one, lifts each to 3:1 or more on the card for every base and accent of
 * the generator, in light and dark (tests/unit/chart-theme-colors.test.ts), and keeps the hue.
 */
const THEME_SHARE = [62, 66, 74, 74, 62] as const;
const themeColor = (index: number) =>
  `color-mix(in oklab, var(--chart-${index + 1}) ${THEME_SHARE[index]}%, var(--foreground))`;

/**
 * The default colors of a chart, five to a palette. `theme` is the colors of the theme, so a chosen base
 * or accent colors the charts. The others are in oklch, each held at a lightness where it reads at
 * 3:1 or more on a white page and on a near-black one, and inside the sRGB gamut, so a line or a bar
 * is seen on either without a second set. `monochrome` is the text color and steps of it mixed into
 * the page, so it stays gray.
 */
const CHART_PALETTES: Record<ChartPalette, readonly [string, string, string, string, string]> = {
  theme: [themeColor(0), themeColor(1), themeColor(2), themeColor(3), themeColor(4)],
  default: [
    "oklch(0.55 0.2 277)",
    "oklch(0.66 0.125 75)",
    "oklch(0.6 0.105 185)",
    "oklch(0.6 0.2 15)",
    "oklch(0.56 0.2 305)",
  ],
  ocean: [
    "oklch(0.5 0.165 255)",
    "oklch(0.62 0.105 215)",
    "oklch(0.57 0.13 240)",
    "oklch(0.64 0.1 195)",
    "oklch(0.52 0.16 270)",
  ],
  sunset: [
    "oklch(0.58 0.2 25)",
    "oklch(0.66 0.16 55)",
    "oklch(0.56 0.22 350)",
    "oklch(0.64 0.17 40)",
    "oklch(0.54 0.2 325)",
  ],
  grove: [
    "oklch(0.56 0.15 150)",
    "oklch(0.64 0.13 125)",
    "oklch(0.52 0.105 165)",
    "oklch(0.65 0.13 105)",
    "oklch(0.58 0.1 135)",
  ],
  monochrome: [
    "var(--foreground)",
    "color-mix(in oklab, var(--foreground) 66%, var(--background))",
    "color-mix(in oklab, var(--foreground) 46%, var(--background))",
    "color-mix(in oklab, var(--foreground) 34%, var(--background))",
    "color-mix(in oklab, var(--foreground) 26%, var(--background))",
  ],
};

/**
 * The default color of a series, by its place among the series: `var(--ok-series-N, <palette color>)`
 * with N from 1 to 5. A project overrides a series color in plain CSS by setting `--ok-series-1`, and
 * the palette picks the fallbacks. The colors differ in hue and lightness, but color is never the only
 * mark: `seriesDash` and `seriesMarker` give each series a dash and a shape.
 */
function seriesColor(index: number, palette: ChartPalette = "theme"): string {
  const slot = index % 5;
  const colors = CHART_PALETTES[palette] ?? CHART_PALETTES.default;
  return `var(--ok-series-${slot + 1}, ${colors[slot]})`;
}

/** A `color`: any CSS color, or `chart-1` to `chart-5` for the theme's chart colors. */
function cssColor(color: string): string {
  return /^chart-[1-5]$/.test(color) ? `var(--${color})` : color;
}

/**
 * The color of a series, first of these that is given: its own `color`, the `colors` of the chart by
 * its place, then its place in the `palette` (the theme's colors by default). The palette colors can
 * be overridden in CSS with `--ok-series-1` to `--ok-series-5`.
 */
function resolveColor(
  color: string | undefined,
  index: number,
  palette: ChartPalette = "theme",
  colors?: readonly string[],
): string {
  if (color) return cssColor(color);
  if (colors && colors.length > 0) return cssColor(colors[index % colors.length]!);
  return seriesColor(index, palette);
}

type MarkerShape = "circle" | "square" | "diamond" | "triangle";
const MARKER_SHAPES: MarkerShape[] = ["circle", "square", "diamond", "triangle"];

/** The marker shape of a series by its place, so series differ without color. */
function seriesMarker(index: number): MarkerShape {
  return MARKER_SHAPES[index % MARKER_SHAPES.length]!;
}

/** A dash pattern for a series by its place: the first is solid. */
function seriesDash(index: number): string | undefined {
  return [undefined, "6 4", "2 3", "10 4 2 4", "1 5"][index % 5];
}

// --- Floating surfaces -----------------------------------------------------------------------------

// Everything a chart floats above its plot (the tooltip card, a callout, a marker's note) wears one
// flat surface, the one of the library's Popover and Menu: the overlay fill (`--ok-surface-float`,
// the lightest layer, white in light and a step off the card's fill in dark), `shadow-lg` and the
// corner of the theme's surfaces. Its edge is `--ok-edge-overlay` (clear in light, a hairline of the
// text color in dark, where a shadow is weak), and `ok-edge-contrast` makes it a strong one under more
// contrast and in forced colors. Colors are tokens only, so mode, accent and Preview settings reach it.
// Written out in full here, once: Tailwind reads the source.
// The card takes the width of its text up to `--ok-chart-tooltip-max` (24rem, and never past the
// viewport), then the text goes to the next line: it never overflows or is clipped, in either
// direction. It does not shrink in the zero-width box a chart anchors it in, or it would fall to its
// narrowest. A part that must not break (a value) is `CHART_FLOAT_VALUE`; a part that may (a label, a
// title, a description) is `CHART_FLOAT_TEXT`.
const CHART_FLOAT =
  "ok-text ok-edge-contrast max-w-(--ok-chart-tooltip-max) shrink-0 rounded-(--ok-radius-surface) border border-(--ok-edge-overlay) bg-(color:--chart-tooltip-background,var(--ok-surface-float)) text-(color:--chart-tooltip-foreground,var(--popover-foreground)) shadow-lg break-words whitespace-normal";
const CHART_FLOAT_TEXT = "min-w-0 text-pretty wrap-anywhere";
const CHART_FLOAT_VALUE = "shrink-0 whitespace-nowrap";
// The parts of the card every chart's default tooltip is made of: the body (its padding, the gap between
// its lines and its type, `xs`), a rule between the title and the rows, the muted ink of a label, a row
// and the dot that names its series.
const CHART_FLOAT_BODY = "flex flex-col gap-2 px-3 py-2 text-xs";
const CHART_FLOAT_RULE = "-mx-3 h-px bg-(--ok-fill-2)";
const CHART_FLOAT_MUTED = "text-(color:--chart-tooltip-muted,var(--muted-foreground))";
const CHART_FLOAT_ROW = "flex items-center gap-2";
const CHART_FLOAT_DOT = "size-2 shrink-0 rounded-(--ok-radius-badge)";
// The panel a chart sits on when it has a `surface`: a raised surface like the Card's, the raised fill
// set off by `shadow-md` and no edge (`ok-edge-contrast` gives one back under more contrast and in
// forced colors), with the space of a `sm` card. It is the one shadow of the stack: nothing inside the
// chart draws its own.
const CHART_SURFACE =
  "ok-edge-contrast rounded-(--ok-radius-surface-lg) bg-(--ok-surface-raised) p-(--ok-space-inset-md) text-card-foreground shadow-md";
// A legend toggle (one series, pressed while it is shown): a control of the `xs` size of the ladder (its
// height, padding and gap) in the 2xs type step. Its fill is a step of the fill scale, washed by hover and
// press; a series that is hidden dims to the disabled opacity and its name is struck through. The caller
// adds `bg-(--ok-fill-1)` while it is shown and `opacity-(--ok-disabled-opacity)` while it is not.
const LEGEND_SIZE = controlSize("xs");
const CHART_LEGEND_TOGGLE = `ok-focus-ring ok-hover ok-press inline-flex cursor-pointer items-center rounded-(--ok-radius-control) text-foreground outline-transparent ${LEGEND_SIZE.height} ${LEGEND_SIZE.px} ${LEGEND_SIZE.gap} ok-text ok-step-2xs transition-[opacity,background-color] duration-(--ok-dur-hover) motion-reduce:transition-none`;
// The mark of a chosen cell (layer rule 6: a mark first): an outline in the focus color drawn inside the
// part by its `::after`, so that it sits with the keyboard focus ring (the part's own outline) and casts
// no shadow. The part gives its corner as `--ok-chart-mark-radius`; a square one gives none.
const CHART_CHOSEN =
  "data-pressed:after:pointer-events-none data-pressed:after:absolute data-pressed:after:inset-0 data-pressed:after:rounded-(--ok-chart-mark-radius) data-pressed:after:outline-2 data-pressed:after:-outline-offset-2 data-pressed:after:outline-(--ok-ring-color)";
// The center of a pie, a ring, a radial chart and a gauge: fluid type, which follows the width of the
// center's own container (its `cqw`), not the viewport, so the figure stays readable on a small chart.
// The figure is about 22% of the width between the `sm` and `3xl` steps, its label about 9% between `2xs`
// and `xs` (`--ok-chart-center-value` and `--ok-chart-center-label`).
const CHART_CENTER_CONTAINER_CLASS = "@container/chart-center size-full min-w-0";
const CHART_CENTER_VALUE_CLASS =
  "font-bold tabular-nums leading-none text-(length:--ok-chart-center-value)";
const CHART_CENTER_LABEL_CLASS =
  "max-w-full truncate leading-tight text-(length:--ok-chart-center-label)";
// The chip a chart sets on an axis (the date under the crosshair): the inverse pair of the theme, as
// the Tooltip wears it, in the corner of the theme's surfaces.
const CHART_CHIP =
  "ok-text rounded-(--ok-radius-surface) bg-(color:--chart-foreground,var(--foreground)) text-(color:--chart-background,var(--background)) tabular-nums";
// The type of a tick, an axis label and an axis chip: the 2xs step of the scale (11px), with the Arabic
// leading of that step through `ok-text`.
const CHART_TICK = "ok-text ok-step-2xs";
// The box of an axis chip (the date under the crosshair, the value beside it): one height in either
// script, the label centered in it.
const CHART_CHIP_BOX = "flex h-(--ok-badge-lg) items-center px-2.5 font-medium whitespace-nowrap";

export {
  blendColumns,
  blendDomains,
  CHART_CHIP,
  CHART_CENTER_CONTAINER_CLASS,
  CHART_CENTER_LABEL_CLASS,
  CHART_CENTER_VALUE_CLASS,
  CHART_CHIP_BOX,
  CHART_CHOSEN,
  CHART_FLOAT,
  CHART_FLOAT_BODY,
  CHART_FLOAT_DOT,
  CHART_FLOAT_MUTED,
  CHART_FLOAT_ROW,
  CHART_FLOAT_RULE,
  CHART_FLOAT_TEXT,
  CHART_FLOAT_VALUE,
  CHART_LEGEND_TOGGLE,
  CHART_PALETTES,
  CHART_SURFACE,
  CHART_TICK,
  CHART_PALETTE_NAMES,
  DAY_MS,
  DEFAULT_MARGIN,
  DEFAULT_Y_AXIS_ID,
  areaPath,
  chartLocale,
  createBandScale,
  createContinuousScale,
  createFormatters,
  createYScale,
  dataTickIndexes,
  detectXKind,
  extentOf,
  groupedBars,
  inlineOffset,
  inlineSign,
  keyMove,
  linePath,
  linearTrend,
  moveIndex,
  movingBands,
  nearestIndex,
  niceDomain,
  projectSeries,
  readNumber,
  readX,
  resolveColor,
  resolveCurve,
  resolveMargin,
  seriesColor,
  seriesDash,
  seriesMarker,
  stackSeries,
  tickCount,
  weekendDays,
  weekendSpans,
  xDomainOf,
  xNumber,
  xPositions,
  xRange,
  yTicks,
};
export type {
  AreaPoint,
  BandScale,
  ContinuousScale,
  Curve,
  ChartPalette,
  CurveName,
  Datum,
  Direction,
  DirProp,
  Extent,
  Formatters,
  KeyMove,
  Margin,
  MarkerShape,
  PlotPoint,
  Stack,
  StackMode,
  XKind,
  XValue,
  YDomain,
};
