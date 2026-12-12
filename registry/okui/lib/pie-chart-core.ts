// SPDX-License-Identifier: Apache-2.0
//
// The pure part of the Pie Chart: the layout of the slices, the shape of an arc, where a slice pops out
// to, how the ticks of a ring are shared out, and how a center figure is written. No DOM, no React.

import { arc as d3Arc, pie as d3Pie } from "d3-shape";

import { type ChartPalette, resolveColor } from "@/lib/okui/chart-core";

/** Default hover offset in pixels. */
const DEFAULT_HOVER_OFFSET = 10;

type PieData = {
  /** Display label for the slice. */
  label: string;
  /** Value for the slice. It sets the size of the slice relative to the total. */
  value: number;
  /** Optional color override. It falls back to the chart's colors. */
  color?: string;
  /** Optional fill override for patterns and gradients, such as `url(#patternId)`. */
  fill?: string;
};

/** Arc data computed by the d3 pie layout. */
type PieArcData = {
  data: PieData;
  index: number;
  startAngle: number;
  endAngle: number;
  padAngle: number;
  value: number;
};

/**
 * The slices of a pie, in the order of the data, between two angles (radians, 0 at 12 o'clock and
 * clockwise: the convention of d3).
 */
function computeArcs(
  data: readonly PieData[],
  startAngle: number,
  endAngle: number,
  padAngle: number,
): PieArcData[] {
  const generator = d3Pie<PieData>()
    .value((d) => d.value)
    .startAngle(startAngle)
    .endAngle(endAngle)
    .padAngle(padAngle)
    .sort(null); // Maintain data order
  return generator([...data]).map((arc, index) => ({
    data: arc.data,
    index,
    startAngle: arc.startAngle,
    endAngle: arc.endAngle,
    padAngle: arc.padAngle,
    value: arc.value,
  }));
}

type ArcDatum = {
  innerRadius: number;
  outerRadius: number;
  startAngle: number;
  endAngle: number;
  cornerRadius: number;
  padAngle: number;
};

// One shared generator whose accessors read from the datum, so per-frame calls (enter animations,
// hover grow) allocate a single small object instead of a generator plus seven constant closures.
// The output is identical to building a fresh `arc()` with constant values.
const generator = d3Arc<ArcDatum>()
  .innerRadius((d) => d.innerRadius)
  .outerRadius((d) => d.outerRadius)
  .startAngle((d) => d.startAngle)
  .endAngle((d) => d.endAngle)
  .cornerRadius((d) => d.cornerRadius)
  .padAngle((d) => d.padAngle);

/**
 * The SVG path `d` for an annular sector centred on the origin (d3 `arc` convention: radians, 0 at
 * 12 o'clock, clockwise). `padRadius` keeps the d3 default, sqrt(inner² + outer²). It is "" when d3
 * produces no path.
 */
function arcPath(
  innerRadius: number,
  outerRadius: number,
  startAngle: number,
  endAngle: number,
  cornerRadius = 0,
  padAngle = 0,
): string {
  return (
    generator({
      innerRadius,
      outerRadius,
      startAngle,
      endAngle,
      cornerRadius,
      padAngle,
    }) || ""
  );
}

/** The translation that pops a slice out along its radial axis. */
function getSliceOffset(
  startAngle: number,
  endAngle: number,
  distance: number,
): { x: number; y: number } {
  // The midpoint angle of the slice. In d3-shape 0 radians is at 12 o'clock and angles increase
  // clockwise, so the outward direction is x = sin(angle), y = -cos(angle).
  const midAngle = (startAngle + endAngle) / 2;
  return {
    x: Math.sin(midAngle) * distance,
    y: -Math.cos(midAngle) * distance,
  };
}

/** A point at `angle` and `radius` from the center (0 rad at 12 o'clock, clockwise). */
function polar(angle: number, radius: number) {
  return { x: Math.sin(angle) * radius, y: -Math.cos(angle) * radius };
}

/**
 * The items of a legend for a pie: the label and the value of each slice, in the color the chart gives
 * it (its own `color`, then `colors`, then the `palette`), so a legend matches the slices it sits by.
 */
function pieLegendItems(
  data: readonly PieData[],
  palette?: ChartPalette,
  colors?: readonly string[],
): Array<{ label: string; value: number; color: string }> {
  return data.map((item, index) => ({
    label: item.label,
    value: item.value,
    color: resolveColor(item.color, index, palette, colors),
  }));
}

/** The share of `value` in `total`, as a percentage. 0 for an empty pie. */
function pieShare(value: number, total: number): number {
  return total > 0 ? (value / total) * 100 : 0;
}

// --- Ticks ---------------------------------------------------------------------------------------

/** Ticks that fade in at once behind the sweep's leading edge. */
const SWEEP_RAMP_TICKS = 4;
/** Tick hover: the hovered tick thickens by this fraction of its stroke width at full lift. */
const TICK_WIDEN = 0.6;
/** Lift for the hovered tick and its neighbours, by distance. */
const TICK_FALLOFF = [1, 0.45, 0.15] as const;

type Tick = {
  /** Position in the whole ring. It drives the sweep order. */
  order: number;
  angle: number;
};

type SliceTicks = {
  index: number;
  ticks: Tick[];
  /** Angular width of one tick slot. */
  step: number;
  startAngle: number;
  endAngle: number;
};

/**
 * Splits `count` slots between slices by value (largest remainder), so the ticks stay evenly spaced
 * around the ring and every slice that has a value gets at least one.
 */
function allocateTicks(values: number[], count: number): number[] {
  const total = values.reduce((sum, v) => sum + Math.max(0, v), 0);
  if (total <= 0) {
    return values.map(() => 0);
  }
  const exact = values.map((v) => (Math.max(0, v) / total) * count);
  const slots = exact.map((e, i) => ((values[i] ?? 0) > 0 ? Math.max(1, Math.floor(e)) : 0));
  let remaining = count - slots.reduce((sum, s) => sum + s, 0);
  const byRemainder = exact
    .map((e, i) => ({ i, r: e - Math.floor(e) }))
    .filter(({ i }) => (values[i] ?? 0) > 0)
    .sort((a, b) => b.r - a.r);
  for (let k = 0; remaining > 0 && byRemainder.length > 0; k++) {
    const slot = byRemainder[k % byRemainder.length];
    if (slot) {
      slots[slot.i] = (slots[slot.i] ?? 0) + 1;
    }
    remaining--;
  }
  return slots;
}

/** The ticks of every slice of a ring: where each sits, and in what order the sweep lights them. */
function sliceTicks(
  arcs: readonly PieArcData[],
  values: number[],
  count: number,
  sliceGap: number,
): SliceTicks[] {
  const first = arcs[0];
  const last = arcs.at(-1);
  if (!(first && last) || count < 1) {
    return [];
  }
  const sweepStart = Math.min(first.startAngle, last.endAngle);
  const sweepSpan = Math.abs(last.endAngle - first.startAngle);
  const direction = last.endAngle >= first.startAngle ? 1 : -1;
  const step = sweepSpan / count;
  const slots = allocateTicks(values, Math.round(count));
  const base = direction === 1 ? first.startAngle : sweepStart + sweepSpan;

  let cursor = 0;
  return arcs.map((_, index) => {
    const n = slots[index] ?? 0;
    const gap = n > sliceGap ? sliceGap : 0;
    const ticks: Tick[] = [];
    for (let k = 0; k < n - gap; k++) {
      const order = cursor + k;
      ticks.push({ order, angle: base + direction * (order + 0.5) * step });
    }
    const sliceStart = base + direction * cursor * step;
    cursor += n;
    const sliceEnd = base + direction * cursor * step;
    return {
      index,
      ticks,
      step,
      startAngle: Math.min(sliceStart, sliceEnd),
      endAngle: Math.max(sliceStart, sliceEnd),
    };
  });
}

// --- The center ----------------------------------------------------------------------------------

/** Subset of `Intl.NumberFormatOptions` the center figure takes. */
type PieStatFormat = {
  notation?: "standard" | "compact";
  compactDisplay?: "short" | "long";
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
  minimumIntegerDigits?: number;
  minimumSignificantDigits?: number;
  maximumSignificantDigits?: number;
  style?: "decimal" | "percent" | "currency";
  currency?: string;
  currencyDisplay?: "symbol" | "narrowSymbol" | "code" | "name";
  unit?: string;
  unitDisplay?: "short" | "long" | "narrow";
};

const DEFAULT_STAT_FORMAT: PieStatFormat = {
  notation: "standard",
  maximumFractionDigits: 0,
};

/**
 * Fluid typography for pie, ring and gauge center labels. CSS container query units (`cqw`) make the
 * values scale with the center hole, not the viewport, which keeps the text readable on small charts.
 */
const CENTER_CONTAINER_CLASS = "@container/chart-center size-full min-w-0";
/** Primary stat: about 22% of the center width, clamped between text-sm and text-3xl. */
const CENTER_VALUE_CLASS =
  "font-bold tabular-nums leading-none text-[clamp(0.75rem,22cqw,1.875rem)]";
/** Supporting label: about 9% of the center width, clamped between 10px and text-xs. */
const CENTER_LABEL_CLASS = "max-w-full truncate leading-tight text-[clamp(0.625rem,9cqw,0.75rem)]";

export {
  allocateTicks,
  arcPath,
  CENTER_CONTAINER_CLASS,
  CENTER_LABEL_CLASS,
  CENTER_VALUE_CLASS,
  computeArcs,
  DEFAULT_HOVER_OFFSET,
  DEFAULT_STAT_FORMAT,
  getSliceOffset,
  pieLegendItems,
  pieShare,
  polar,
  sliceTicks,
  SWEEP_RAMP_TICKS,
  TICK_FALLOFF,
  TICK_WIDEN,
};
export type { PieArcData, PieData, PieStatFormat, SliceTicks, Tick };
