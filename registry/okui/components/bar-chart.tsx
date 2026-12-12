// SPDX-License-Identifier: Apache-2.0
"use client";

import { scaleLinear } from "d3-scale";
import { Toggle as TogglePrimitive } from "@ui-sdk/react/toggle";
import {
  AnimatePresence,
  LazyMotion,
  type MotionValue,
  MotionConfig,
  domAnimation,
  useSpring,
} from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";

import { useFieldLook, SURFACE_DEPTH, LIT_EDGE } from "@/hooks/okui/use-field-look";
import { useLocale, useMessages } from "@/hooks/okui/use-messages";
import {
  type BarOrientation,
  type LabelOrientation,
  type LabelPosition,
  type PlaceInput,
  type Point,
  type Rect,
  type Row,
  type LabelCount,
  type Span,
  bandIndexAt,
  bandLayout,
  barSpan,
  categoryOfPoint,
  decimalsOf,
  depthFaces,
  depthLimit,
  depthOf,
  fixedBarWidth,
  groupSlot,
  isFiniteNumber,
  labelCountAt,
  lollipopStem,
  mixPair,
  mixRows,
  placePoint,
  placeRect,
  pointsPath,
  roundedEndPath,
  rowOfCategory,
  rowSignature,
  squareColumn,
  stackOffsets,
  stackSegmentPosition,
  stepIndex,
  valueEdge,
  valueExtent,
  valueLabelLayout,
  weekendRows,
  whiskerSegments,
} from "@/lib/okui/bar-chart-core";
import {
  type DirProp,
  type Direction,
  type ChartPalette,
  type Margin,
  CHART_FLOAT,
  CHART_FLOAT_LOOK,
  CHART_FLOAT_TEXT,
  CHART_FLOAT_VALUE,
  createFormatters,
  dataTickIndexes,
  linearTrend,
  niceDomain,
  resolveColor,
  resolveMargin,
  tickCount,
  yTicks,
} from "@/lib/okui/chart-core";
import {
  type DitherOptions,
  type PatternPresetId,
  barDitherPath,
  resolveDither,
} from "@/lib/okui/chart-fills";
import { usePrefersReducedMotion } from "@/lib/okui/chart-motion";
import { DURATION, EASE_OUT, SPRING_PANEL } from "@/lib/okui/motion";
import { warnOnce } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";
import { PatternPreset } from "@/components/okui/chart-patterns";

type BarSeries = {
  /** The key of the value in each row. */
  key: string;
  /** What the series is called in the legend, the tooltip and the table. The key by default. */
  label?: string;
  /** Any CSS color, or `chart-1` to `chart-5`. Without one, `colors` and then the chart's `palette` choose it. */
  color?: string;
  /** The key of where each bar starts: the bar then floats from this value to its own, as a range or a step of a waterfall. Not used in a stack. */
  baseKey?: string;
  /** The key of a color for each bar. A row without one takes `color`. */
  colorKey?: string;
  /** A pattern drawn over the bars, so the series can be told apart without color. */
  pattern?: PatternPresetId;
  /** Fills the bars with dither: solid at the value end and breaking into dots toward the base. */
  dither?: boolean | (DitherOptions & { from?: number; to?: number });
  /** Fades the color from solid at the value end to a soft tint at the base, or runs through your own colors, from the value end to the base. */
  gradient?: boolean | string[];
  /** The value axis the series is drawn on: `start`, the default, or `end`, a second scale at the end edge. Not used in a stack. */
  yAxisId?: "start" | "end";
  /** A line drawn just inside the edge of each bar: its width in pixels, or its width and color. The color of the bar by default. */
  outline?: number | { width?: number; color?: string };
};

type BarGrid = {
  /** Draws the lines dashed (4 and 4). On by default. */
  dashed?: boolean;
  /** Fades each line out toward both of its ends, over the first and last tenth. On by default. */
  fade?: boolean;
  /** The lines at each figure of the value axis, across the bars. On by default. */
  values?: boolean;
  /** Lines between the categories, along the bars. Off by default. */
  categories?: boolean;
  /** Values whose line is drawn stronger than the rest, such as a goal. */
  emphasis?: number[];
};

type BarAxes = {
  /** The names of the categories. On by default. */
  category?: boolean;
  /** The figures along the value axis. On by default. */
  value?: boolean;
  /** The most category names to write: a number, or a number for each width of the chart (`base`, `sm`, `md`, `lg`, `xl`, from 640, 768, 1024 and 1280 pixels). Worked out from the room by default. */
  maxLabels?: LabelCount;
  /** Writes every category name, even when they crowd. */
  showAll?: boolean;
  /** About how many figures to write along the value axis. Worked out from the room by default. */
  ticks?: number;
};

type BarTrend = {
  /** The key of the series to fit a line through. The first by default. */
  series?: string;
  /** `dashed` by default. `gradient` fades from the color of the series to the next chart color. */
  style?: "solid" | "dashed" | "gradient";
  /** Any CSS color. The color of the series by default. */
  color?: string;
  /** In pixels. 2 by default. */
  width?: number;
  /** Fades the ends of the line out. */
  fade?: boolean;
};

type BarWeekends = {
  /** The days that count, as `Date#getDay()` numbers. Saturday and Sunday, `[6, 0]`, by default. */
  days?: number[];
  /** The key of each row's date, when it is not the category. */
  key?: string;
  /** Reads the days as UTC. */
  utc?: boolean;
  /** Diagonal stripes or a plain tint. Stripes by default. */
  fill?: "pattern" | "solid";
  /** Fades the stripes in over the top third and out over the bottom third. */
  fade?: boolean;
};

type BarDeadline = {
  /** The day, a `Date` or a `YYYY-MM-DD` text. */
  date: Date | string;
  label?: string;
  /** The key of each row's date, when it is not the category. */
  key?: string;
  utc?: boolean;
};

type BarArea = {
  /** The values the band spans, from one to the other. Leave out to span them all. */
  values?: [number, number];
  /** The categories the band spans, from one to the other: a label or a date. Leave out to span them all. */
  categories?: [unknown, unknown];
  label?: string;
  /** Dashes the two edges. */
  dashed?: boolean;
  /** Fills the band with a pattern in place of the tint. */
  pattern?: PatternPresetId;
};

type BarDepth = {
  /** How dark the shadow under each bar is, from 0 to 1. 0.26 by default. */
  ground?: number;
  /** The row to run a slow sweep of light up, such as the live one. */
  pulse?: number;
  /** Holds the sweep still. */
  paused?: boolean;
};

type BarDetail = {
  /** The name of the figure. */
  label: string;
  /** The key of the figure in each row. */
  key?: string;
  /** Works the figure out from the row instead. */
  value?: (row: Row) => string | number | null | undefined;
};

type BarWhisker = {
  /** The key of the low end of the line. */
  low: string;
  /** The key of the high end. */
  high: string;
  /** The key of a list of values to draw as dots, such as the outliers of a box plot. */
  outliers?: string;
  /** The key of the series the whisker sits on, the first by default. */
  series?: string;
  color?: string;
  /** In pixels. 1.5 by default. */
  width?: number;
  dash?: string;
  /** The length of the caps as a share of the bar. 0 for none. 0.5 by default. */
  cap?: number;
  outlierRadius?: number;
  /** Hollow dots, the default, or dots filled with the line's color. */
  outlierFill?: "hollow" | "solid";
};

type BarTick = {
  /** The key of the value to mark with a line across the bar, such as a median or a target. */
  key: string;
  series?: string;
  color?: string;
  /** The length as a share of the bar. Above 1 it reaches past it. 1 by default. */
  width?: number;
  /** The thickness in pixels. 2 by default. */
  thickness?: number;
  dash?: string;
};

type BarValueLabels =
  | boolean
  | {
      /** `auto` writes flat, turns the text when it only fits turned, and hides it when it fits neither way. */
      orientation?: LabelOrientation;
      /** Inside the bar by its base, middle or value end, or `outside` past the value end. */
      position?: LabelPosition | "outside";
      format?: (value: number) => string;
      /** The text color inside a bar. The page background by default, which reads on the default colors. */
      color?: string;
      /** A class for each label. */
      className?: string;
    };

type BarReference = {
  value: number;
  label?: string;
  dashed?: boolean;
};

type BarTooltipItem = {
  key: string;
  label: string;
  color: string;
  value: number | null;
  /** The value as it is written. */
  text: string;
};

type BarTooltipContext = {
  index: number;
  row: Row;
  category: string;
  items: BarTooltipItem[];
};

/** Where the bars are, for something you draw over them. Lengths are pixels from the top left of the plot. */
type BarChartPlot = {
  width: number;
  height: number;
  bars: Array<{
    /** The key of the series. */
    dataKey: string;
    /** The row of the data. */
    index: number;
    value: number;
    color: string;
    x: number;
    y: number;
    width: number;
    height: number;
  }>;
  /** The row the pointer or the keyboard is on, or `null`. */
  activeIndex: number | null;
};

type BarChartProps = {
  data: Row[];
  /** The key of the category of each row. */
  x: string;
  series: BarSeries[];
  /** `vertical` runs the bars up from the category axis along the bottom. `horizontal` runs them toward the end edge from the axis at the start edge. */
  orientation?: BarOrientation;
  /** Piles the series up in one bar for each category, positive values up from zero and negative ones down from it. */
  stacked?: boolean;
  /** The space between the segments of a stack, in pixels. */
  stackGap?: number;
  /**
   * `bar` is a solid bar. `squares` cuts each bar into squares, one column for each series. `lollipop`
   * is a stem with a dot at the value. The last two do not stack.
   */
  variant?: "bar" | "squares" | "lollipop";
  /** The space between the bars of a group, as a share of a band. 0.2 by default. */
  gap?: number;
  /** The space between the bars of a group, in pixels. 4 by default. */
  groupGap?: number;
  /** A fixed thickness for a bar, in pixels. Without it the bars fill their bands. */
  barWidth?: number;
  /** How round the value end of a bar is: `round`, the default, `square`, or a radius in pixels. */
  cap?: "round" | "square" | number;
  /** A bar shorter than this, at zero or above, is drawn this long, so a small value stays visible. */
  minBarLength?: number;
  /** `squares`: the space between squares, in pixels. 3 by default. */
  squareGap?: number;
  /** `squares`: the corners of a square, as a share of its size from 0 to 0.5. 0.25 by default. */
  squareRadius?: number;
  /** `squares`: shares the gap out so a column is as long as its bar. */
  squareFit?: boolean;
  /** `squares`: a faint column of squares behind each, up to the top of the plot. */
  track?: boolean;
  /** `lollipop`: the radius of the dot, in pixels. 6 by default. */
  dotRadius?: number;
  /** The bars as a solid block with a side and a top, seen head on. Vertical bars that rise from zero only. An object tunes the shadow under each bar and the sweep of light. */
  depth?: boolean | BarDepth;
  /** The figures written in the bars. They are for the eye only: the table of data has every value. */
  valueLabels?: BarValueLabels;
  /** A line with a cap at each end on every bar: an error bar, an interval or the whisker of a box plot. Not in a stack. */
  whisker?: BarWhisker;
  /** A line across every bar at a value: a median, a mean or a target. Not in a stack. */
  ticks?: BarTick[];
  /** Lines across the plot at values. */
  references?: BarReference[];
  /** More figures of a row for the tooltip, the table and what is announced. */
  details?: BarDetail[];
  /** A least-squares line through the bars of a series, or of several. Not in a stack. */
  trend?: boolean | BarTrend | BarTrend[];
  /** Stripes behind the weekend days, when the categories are dates. */
  weekends?: boolean | BarWeekends;
  /** A line at a day, when the categories are dates. */
  deadline?: BarDeadline;
  /** Bands across the plot, over some values or some categories. */
  areas?: BarArea[];
  /** A line along the active category, drawn behind the bars. */
  crosshair?: boolean;
  /** SVG drawn over the bars, such as an indicator of your own on the active category. */
  overlay?: (plot: BarChartPlot) => React.ReactNode;
  /** SVG drawn behind the bars, over the grid: a background of your own. */
  underlay?: (plot: BarChartPlot) => React.ReactNode;
  /** Fades the bars of the rows it returns `true` for, as for the rows a legend of your own does not point at. */
  dimRow?: (row: Row, index: number) => boolean;
  /** The lines of the grid: dashed and fading at their ends by default, or an object to set that. */
  grid?: boolean | BarGrid;
  /** The names on each axis. All on by default; an object turns the category names and the value figures off one by one. */
  axes?: boolean | BarAxes;
  /** The palette the default series colors come from: `theme`, the chart colors of the theme and so of the chosen base and accent, or `default`, `ocean`, `sunset`, `grove` or `monochrome`. */
  palette?: ChartPalette;
  /** A color for each series by its place, instead of the palette: any CSS color or `chart-1` to `chart-5`. It starts over after the last. A series' own `color` comes first. */
  colors?: string[];
  /** A soft band behind the category under the pointer or focus. */
  highlight?: boolean;
  /** Gives the chart the look of a Card, in the look of the page's fields (outline, soft or bare): its background, border, corners and padding. Off by default, so the chart is transparent and takes the page or the card it sits on. */
  surface?: boolean;
  /** How a value is written in the tooltip, the labels and the table. A number in the language by default. */
  format?: (value: number) => string;
  /** How a value is written on the value axis. Shortened, as 1.2K, by default. */
  axisFormat?: (value: number) => string;
  /** How the category of a row is written. A date is written in full. */
  categoryFormat?: (value: unknown, row: Row) => string;
  /** The legend, shown from two series: a toggle for each that hides its series, and brings it forward while it is pointed at. `false` hides it. */
  legend?: boolean;
  /** The pill under the axis that names the column under the pointer, rolling from one to the next. On by default for vertical bars. */
  pill?: boolean;
  /** A dot on the end of each bar of the column under the pointer, with a halo. On by default for vertical bars. */
  dots?: boolean;
  /** A label above the bar under the pointer or focus. `false` for none, or a function to write what it says. */
  tooltip?: boolean | ((context: BarTooltipContext) => React.ReactNode);
  /** How faint the other bars go while one is under the pointer or focus, 1 for not at all. 0.3 by default. */
  inactiveOpacity?: number;
  /** `grow` raises the bars from their base, `fade` shows them. */
  animation?: "grow" | "fade";
  /** Plays the first draw, and moves the bars when the data changes. On by default and off under reduced motion. */
  animate?: boolean;
  /** How long a bar takes to grow, in milliseconds. 1100 by default. A change of data takes 500. */
  duration?: number;
  /** The wait between one bar and the next in the first draw, in milliseconds. 40% of `duration` shared by the bars by default; 0 for all at once. */
  stagger?: number;
  /** Shows a pulsing placeholder in place of the bars. */
  loading?: boolean;
  /** The space round the plot, from the sides of the page: `start` is the left in an LTR page. The room for the names is worked out. */
  margin?: Partial<Margin>;
  /** The size of the chart. By default it fills its box: the width is the box's and the height is half of it, or what its categories need when horizontal. */
  width?: number;
  height?: number;
  /** The width over the height of a vertical chart. 2 by default. */
  aspectRatio?: number;
  /** `auto` follows the page. */
  dir?: DirProp;
  /** The language of the numbers and dates. It is the language of the page by default. */
  locale?: string;
  /** The bar under the pointer or focus, for a chart you drive yourself. */
  activeIndex?: number | null;
  onActiveChange?: (index: number | null) => void;
  className?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
};

const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

const GLYPH = 6.5;
// What the surface wears in each look of the page's fields, as a Card does. Written out in full:
// Tailwind finds classes by reading the source.
const SURFACE_LOOK = {
  outline: "border-border bg-card",
  soft: "border-transparent bg-card",
  bare: "border-transparent bg-transparent shadow-none",
} as const;
// The opacity along a faded grid line: clear at the ends, whole from a tenth to nine tenths of it.
const FADE_STOPS: [number, number][] = [
  [0, 0],
  [0.1, 1],
  [0.9, 1],
  [1, 0],
];
// The grid, the axis names and the tooltip read the chart tokens, with the theme's own as fallback.
const GRID_STROKE = "var(--chart-grid, var(--border))";
const LABEL_SIZE = "text-xs leading-none";
// A bar steps back to this opacity, over this long, when the pointer is on another.
const FADE_CLASS = "transition-opacity duration-150 ease-in-out motion-reduce:transition-none";

// The motion of the reference: one easing for the reveal and for a change of data, a reveal that
// takes 1100 ms with the bars starting 40% of that apart, and a change of data that takes 500 ms.
const REFERENCE_EASE = [0.85, 0, 0.15, 1] as const;
const ENTER_MS = 1100;
const ENTER_SPREAD = 0.4;
const CHANGE_MS = 500;

/** A CSS cubic-bezier as a function of time, by Newton's method. */
function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const axis = (a: number, b: number, t: number) =>
    3 * a * (1 - t) * (1 - t) * t + 3 * b * (1 - t) * t * t + t * t * t;
  const slope = (a: number, b: number, t: number) =>
    3 * a * (1 - t) * (1 - t) + 6 * (b - a) * (1 - t) * t + 3 * (1 - b) * t * t;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let step = 0; step < 8; step += 1) {
      const error = axis(x1, x2, t) - x;
      if (Math.abs(error) < 1e-5) break;
      const rate = slope(x1, x2, t);
      if (Math.abs(rate) < 1e-6) break;
      t -= error / rate;
    }
    return axis(y1, y2, Math.min(1, Math.max(0, t)));
  };
}
const referenceEase = cubicBezier(...REFERENCE_EASE);

/**
 * The time since the bars started to rise, in milliseconds, while they do; `null` when they have
 * landed, or are not to move. It starts again when `key` changes (loading to ready).
 */
function useEnterClock(run: boolean, total: number, key: string): number | null {
  const [state, setState] = React.useState({ key, elapsed: 0, done: false });
  if (state.key !== key) setState({ key, elapsed: 0, done: false });
  React.useEffect(() => {
    if (!run) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = now - start;
      if (elapsed >= total) {
        setState((was) => (was.key === key ? { key, elapsed: total, done: true } : was));
        return;
      }
      setState((was) => (was.key === key ? { ...was, elapsed } : was));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [run, total, key]);
  if (!run) return null;
  if (state.key !== key) return 0;
  return state.done ? null : state.elapsed;
}

/**
 * Follows `target` through a change: when `key` changes, the value runs from what was on screen to the
 * new target over `duration`, eased. With `enabled` off a change happens at once. Because it runs on
 * the key, a new array with the same content moves nothing, and one that changes while it runs starts
 * from where it has got to.
 */
function useMixed<T>(
  target: T,
  key: string,
  enabled: boolean,
  duration: number,
  mix: (from: T, to: T, t: number) => T,
): T {
  const [state, setState] = React.useState<{ key: string; from: T; to: T; progress: number }>({
    key,
    from: target,
    to: target,
    progress: 1,
  });
  const shown = (from: T, to: T, progress: number) =>
    progress >= 1 ? to : mix(from, to, referenceEase(progress));
  if (state.key !== key) {
    const run = enabled && duration > 0;
    setState({
      key,
      from: run ? shown(state.from, state.to, state.progress) : target,
      to: target,
      progress: run ? 0 : 1,
    });
  }
  const running = state.progress < 1;
  React.useEffect(() => {
    if (!running) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      setState((was) => (was.key === key ? { ...was, progress } : was));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, key, duration]);
  return state.progress >= 1 ? target : mix(state.from, target, referenceEase(state.progress));
}

const LOADING_BARS = 12;
const LOADING_SWEEP_S = 2;
const LOADING_SKELETON_OPACITY = 0.45;
const LOADING_BAR_SHARE = 0.7;
const LOADING_ANGLE = 25;
// The opacity along the band of light: a bell, so its edges are soft.
const SWEEP_STOPS = Array.from({ length: 17 }, (_, index) => {
  const t = index / 16;
  return { offset: `${Math.round(t * 100)}%`, opacity: 0.05 + Math.sin(t * Math.PI) ** 2 * 0.85 };
});

/** A number in [0, 1) from a number, the same on the server and in the browser. */
function hashFract(n: number) {
  const x = Math.sin(n) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * The bars of a chart that is loading: bars of a height from a fixed hash, seen through a mask where
 * a tilted band of light travels over them, in the direction of reading. The heights are drawn again
 * each time the band has crossed, so the bars never change under the eye.
 */
function LoadingBars({
  count,
  fill,
  width,
  height,
  rtl,
  reduced,
  id,
}: {
  count: number;
  fill: string;
  width: number;
  height: number;
  rtl: boolean;
  reduced: boolean;
  id: string;
}) {
  const [tick, setTick] = React.useState(0);
  const passed = React.useRef(rtl ? 2 : -1);
  const heights = React.useMemo(
    () =>
      Array.from({ length: count }, (_, index) =>
        Math.floor(20 + hashFract((index + 1) * 12.9898 + tick) * 60),
      ),
    [count, tick],
  );
  if (width <= 0 || height <= 0) return null;
  const band = width / count;
  const barWidth = band * LOADING_BAR_SHARE;
  const radius = Math.min(barWidth / 2, 8);
  const bars = heights.map((share, index) => {
    const length = Math.max(1, height * (share / 100));
    return (
      <rect
        fill={fill}
        fillOpacity={LOADING_SKELETON_OPACITY}
        height={length}
        key={`${index}-${share}`}
        rx={radius}
        width={barWidth}
        x={index * band + (band - barWidth) / 2}
        y={height - length}
      />
    );
  });
  if (reduced) return <g aria-hidden="true">{bars}</g>;
  const from = rtl ? 2 : -1;
  const to = rtl ? -1 : 2;
  return (
    <g aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-sweep-grad`} x1={rtl ? 1 : 0} x2={rtl ? 0 : 1} y1="0" y2="0">
          {SWEEP_STOPS.map((stop) => (
            <stop
              key={stop.offset}
              offset={stop.offset}
              stopColor="var(--foreground)"
              stopOpacity={stop.opacity}
            />
          ))}
        </linearGradient>
        <pattern
          height="1"
          id={`${id}-sweep-pattern`}
          patternContentUnits="objectBoundingBox"
          patternTransform={`rotate(${rtl ? -LOADING_ANGLE : LOADING_ANGLE})`}
          patternUnits="objectBoundingBox"
          width={3}
          x="0"
          y="0"
        >
          <m.rect
            animate={{ x: to }}
            data-slot="bar-chart-shimmer"
            fill={`url(#${id}-sweep-grad)`}
            height="1"
            initial={{ x: from }}
            onUpdate={(latest: { x?: number }) => {
              const x = typeof latest.x === "number" ? latest.x : from;
              const crossed = rtl
                ? x <= -0.5 && passed.current > -0.5
                : x >= 1 && passed.current < 1;
              if (crossed) setTick((was) => was + 1);
              passed.current = x;
            }}
            transition={{
              duration: LOADING_SWEEP_S,
              ease: "linear",
              repeat: Infinity,
              repeatType: "loop",
            }}
            width="1"
            y="0"
          />
        </pattern>
        <mask id={`${id}-sweep-mask`} maskUnits="userSpaceOnUse" style={{ maskType: "alpha" }}>
          <rect fill={`url(#${id}-sweep-pattern)`} height={height} width={width} />
        </mask>
      </defs>
      <g mask={`url(#${id}-sweep-mask)`}>{bars}</g>
    </g>
  );
}

// The springs of the reference: the dots and the pill follow the pointer on one, the panel on a
// slower one, the panel arrives and the dots swell on others, and the pill's label rolls on the last.
const DOT_SPRING = { stiffness: 300, damping: 30 } as const;
const BOX_SPRING = { stiffness: 100, damping: 20 } as const;
const HALO_SPRING = { type: "spring", stiffness: 420, damping: 28 } as const;
const PANEL_SPRING = { type: "spring", stiffness: 300, damping: 25 } as const;
const TICKER_SPRING = { stiffness: 400, damping: 35 } as const;
const TIP_OFFSET = 16;
// What the panel is taken to measure before it has been measured.
const TIP_GUESS = { w: 180, h: 80 } as const;
const DOT_SIZE = 5;
const DOT_HALO = 2.6;
const TICKER_ITEM = 24;
const TICKER_COMPACT = 60;
// The tokens the parts of a chart read; each falls back to the theme's own.
const TOKEN = {
  label: "var(--chart-label, var(--muted-foreground))",
  tipMuted: "var(--chart-tooltip-muted, var(--muted-foreground))",
  tipText: "var(--chart-tooltip-foreground, var(--popover-foreground))",
  emphasis: "var(--chart-foreground-muted, var(--muted-foreground))",
} as const;

/** Moves a spring to a value, or puts it there when it should not travel. */
function moveTo(spring: MotionValue<number>, value: number, snap: boolean) {
  if (snap) spring.jump(value);
  else spring.set(value);
}

/**
 * The panel of the tooltip, as the reference places it: beside the column, 16 pixels from it, on the
 * side of the end edge unless it would leave the chart, pinned to the top of the plot for vertical
 * bars and centered on the bar for horizontal ones. Its left and top follow on a spring; it arrives
 * with a scale and a slide from its anchor, and fades out in a tenth of a second.
 */
function TipBox({
  x,
  y,
  pinnedTop,
  containerWidth,
  containerHeight,
  rtl,
  reduced,
  className,
  children,
}: {
  x: number;
  y: number;
  pinnedTop?: number;
  containerWidth: number;
  containerHeight: number;
  rtl: boolean;
  reduced: boolean;
  className: string;
  children: React.ReactNode;
}) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const size = React.useRef<{ w: number; h: number }>({ ...TIP_GUESS });
  const placed = React.useRef(false);
  const target = (w: number, h: number) => {
    const flipped = rtl ? x - w - TIP_OFFSET < 0 : x + w + TIP_OFFSET > containerWidth;
    const toEnd = rtl ? flipped : !flipped;
    return {
      toEnd,
      left: toEnd ? x + TIP_OFFSET : x - TIP_OFFSET - w,
      top: pinnedTop ?? Math.max(TIP_OFFSET, Math.min(y - h / 2, containerHeight - h - TIP_OFFSET)),
    };
  };
  const first = target(TIP_GUESS.w, TIP_GUESS.h);
  const [side, setSide] = React.useState({ toEnd: first.toEnd, key: 0 });
  const left = useSpring(first.left, BOX_SPRING);
  const top = useSpring(first.top, BOX_SPRING);

  const place = React.useCallback(() => {
    const flipped = rtl
      ? x - size.current.w - TIP_OFFSET < 0
      : x + size.current.w + TIP_OFFSET > containerWidth;
    const toEnd = rtl ? flipped : !flipped;
    const next = {
      toEnd,
      left: toEnd ? x + TIP_OFFSET : x - TIP_OFFSET - size.current.w,
      top:
        pinnedTop ??
        Math.max(
          TIP_OFFSET,
          Math.min(y - size.current.h / 2, containerHeight - size.current.h - TIP_OFFSET),
        ),
    };
    setSide((was) => (was.toEnd === next.toEnd ? was : { toEnd: next.toEnd, key: was.key + 1 }));
    const snap = reduced || !placed.current;
    placed.current = true;
    moveTo(left, next.left, snap);
    moveTo(top, next.top, snap);
  }, [x, y, pinnedTop, containerWidth, containerHeight, rtl, reduced, left, top]);

  useIsoLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    size.current = {
      w: element.offsetWidth || size.current.w,
      h: element.offsetHeight || size.current.h,
    };
    place();
  }, [place]);
  React.useEffect(() => {
    const element = ref.current;
    if (!element || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      const w = element.offsetWidth;
      const h = element.offsetHeight;
      if ((w > 0 && w !== size.current.w) || (h > 0 && h !== size.current.h)) {
        size.current = { w: w || size.current.w, h: h || size.current.h };
        place();
      }
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [place]);

  return (
    <m.div
      animate={{ opacity: 1 }}
      aria-hidden="true"
      className="pointer-events-none absolute z-50"
      data-slot="bar-chart-tooltip"
      exit={{ opacity: 0 }}
      initial={{ opacity: 0 }}
      ref={ref}
      style={{ left, top: pinnedTop === undefined ? top : pinnedTop }}
      transition={{ duration: 0.1 }}
    >
      <m.div
        animate={{ scale: 1, x: 0 }}
        initial={reduced ? false : { scale: 0.85, x: side.toEnd ? -20 : 20 }}
        key={side.key}
        style={{ transformOrigin: side.toEnd ? "left top" : "right top" }}
        transition={PANEL_SPRING}
      >
        <m.div
          animate={{ opacity: 1 }}
          className={className}
          initial={{ opacity: 0 }}
          transition={PANEL_SPRING}
        >
          {children}
        </m.div>
      </m.div>
    </m.div>
  );
}

/** A dot on the end of a bar: a core with a soft halo of the same color, both swelling in. */
function TipDot({ x, y, color }: { x: number; y: number; color: string }) {
  const cx = useSpring(x, DOT_SPRING);
  const cy = useSpring(y, DOT_SPRING);
  useIsoLayoutEffect(() => {
    cx.set(x);
    cy.set(y);
  }, [x, y, cx, cy]);
  return (
    <g>
      <m.circle
        animate={{ r: DOT_SIZE * DOT_HALO }}
        cx={cx}
        cy={cy}
        fill={color}
        fillOpacity={0.3}
        initial={{ r: DOT_SIZE }}
        transition={HALO_SPRING}
      />
      <m.circle
        animate={{ r: DOT_SIZE }}
        cx={cx}
        cy={cy}
        fill={color}
        initial={{ r: DOT_SIZE * 0.5 }}
        transition={HALO_SPRING}
      />
    </g>
  );
}

/** One entry in a run of equal values: the first row it covers. */
function segmentsOf(values: readonly string[]) {
  const out: { value: string; key: string; start: number }[] = [];
  values.forEach((value, index) => {
    if (out.at(-1)?.value !== value) out.push({ value, key: `${value}-${index}`, start: index });
  });
  return out;
}

function segmentAt(segments: readonly { start: number }[], index: number, total: number): number {
  if (index < 0 || index >= total) return 0;
  for (let at = segments.length - 1; at >= 0; at -= 1) {
    if (segments[at]!.start <= index) return at;
  }
  return 0;
}

/** Drives a spring to a value, or puts it there when it should not travel. */
function useStackWidth(
  stack: React.RefObject<HTMLElement | null>,
  items: readonly unknown[],
  at: number,
  width: MotionValue<number>,
  reduced: boolean,
) {
  const widths = React.useRef<number[]>([]);
  const atRef = React.useRef(at);
  useIsoLayoutEffect(() => {
    atRef.current = at;
  });
  useIsoLayoutEffect(() => {
    const measure = (snap: boolean) => {
      const node = stack.current;
      if (!node) return;
      widths.current = Array.from(
        node.querySelectorAll<HTMLElement>("[data-ticker-item]"),
        (item) => item.getBoundingClientRect().width,
      );
      const next = widths.current[atRef.current];
      if (next !== undefined) moveTo(width, next, snap || reduced);
    };
    measure(widths.current.length === 0);
    const fonts = typeof document === "undefined" ? undefined : document.fonts;
    if (fonts && fonts.status === "loading") void fonts.ready.then(() => measure(false));
  }, [stack, items, width, reduced]);
  useIsoLayoutEffect(() => {
    const next = widths.current[at];
    if (next !== undefined) moveTo(width, next, reduced);
  }, [at, width, reduced]);
}

/**
 * The pill under the axis that names the column under the pointer, as the reference draws it: a
 * capsule of the theme's inverse pair that follows the pointer on a spring, and whose label rolls
 * like a slot machine, a stack for the first word and one for the second.
 */
function CategoryPill({
  labels,
  index,
  x,
  reduced,
}: {
  labels: string[];
  index: number;
  x: number;
  reduced: boolean;
}) {
  const left = useSpring(x, DOT_SPRING);
  useIsoLayoutEffect(() => {
    left.set(x);
  }, [x, left]);
  const parts = React.useMemo(
    () =>
      labels.map((label) => {
        const [first = "", ...rest] = label.split(" ");
        return { first, second: rest.join(" ") };
      }),
    [labels],
  );
  const firsts = React.useMemo(() => segmentsOf(parts.map((part) => part.first)), [parts]);
  const seconds = React.useMemo(() => segmentsOf(parts.map((part) => part.second)), [parts]);
  const firstAt = segmentAt(firsts, index, parts.length);
  const secondAt = segmentAt(seconds, index, parts.length);
  const firstY = useSpring(0, TICKER_SPRING);
  const secondY = useSpring(0, TICKER_SPRING);
  const firstWidth = useSpring(0, TICKER_SPRING);
  const secondWidth = useSpring(0, TICKER_SPRING);
  const firstStack = React.useRef<HTMLDivElement | null>(null);
  const secondStack = React.useRef<HTMLDivElement | null>(null);
  useStackWidth(firstStack, firsts, firstAt, firstWidth, reduced);
  useStackWidth(secondStack, seconds, secondAt, secondWidth, reduced);
  useIsoLayoutEffect(() => {
    moveTo(firstY, -firstAt * TICKER_ITEM, reduced);
  }, [firstAt, firstY, reduced]);
  useIsoLayoutEffect(() => {
    moveTo(secondY, -secondAt * TICKER_ITEM, reduced);
  }, [secondAt, secondY, reduced]);

  const stack = (
    segments: ReturnType<typeof segmentsOf>,
    width: MotionValue<number>,
    offset: MotionValue<number>,
    ref: React.RefObject<HTMLDivElement | null>,
  ) => (
    <m.div className="relative h-6 overflow-hidden" style={{ width }}>
      <m.div
        className="absolute top-0 flex flex-col items-center"
        ref={ref}
        style={{ left: "50%", x: "-50%", y: offset }}
      >
        {segments.map((segment) => (
          <div
            className="flex h-6 shrink-0 items-center justify-center"
            data-ticker-item
            key={segment.key}
          >
            <span className="font-medium text-sm whitespace-nowrap">{segment.value}</span>
          </div>
        ))}
      </m.div>
    </m.div>
  );

  return (
    <m.div
      className="pointer-events-none absolute z-50 w-max"
      data-slot="bar-chart-pill"
      style={{ bottom: 4, left, x: "-50%" }}
    >
      <div className="overflow-hidden rounded-full bg-foreground px-4 py-1 text-background shadow-lg">
        {labels.length > TICKER_COMPACT ? (
          <span className="block h-6 text-center font-medium text-sm leading-6 whitespace-nowrap">
            {labels[index] ?? ""}
          </span>
        ) : (
          <div className="relative h-6 overflow-hidden">
            <div className="flex items-center justify-center gap-1">
              {stack(firsts, firstWidth, firstY, firstStack)}
              {stack(seconds, secondWidth, secondY, secondStack)}
            </div>
          </div>
        )}
      </div>
    </m.div>
  );
}

type Item = {
  series: number;
  row: number;
  value: number;
  /** The value the bar is on its way to, which is its value once it has settled. */
  final: unknown;
  span: Span;
  rect: Rect;
  edge: "min" | "max";
  color: string;
  text: string;
  rounded: boolean;
  /** For a stack: where the segment is, so only the top of a stack gets a lid and a round end. */
  top: boolean;
  base: number | undefined;
};

function textWidth(text: string, size = GLYPH) {
  return text.length * size;
}

function asText(
  value: unknown,
  formatters: ReturnType<typeof createFormatters>,
  custom?: (v: unknown, row: Row) => string,
  row?: Row,
) {
  if (custom) return custom(value, row ?? {});
  if (value instanceof Date) return formatters.long(value);
  if (typeof value === "number") return formatters.number(value);
  return value === undefined || value === null ? "" : String(value);
}

// The corner radius of the theme, in pixels, read from the stage, which is rounded by it. A bar's
// end follows it, so a squarer or rounder theme changes the bars with the rest. It is read again when
// a style, a class or the shape of the page changes, which is what the preview settings do.
const RADIUS_FALLBACK = 8;
const radiusListeners = new Set<() => void>();
let radiusObserver: MutationObserver | null = null;
let radiusFrame = 0;

function watchRadius(listener: () => void) {
  radiusListeners.add(listener);
  if (!radiusObserver && typeof MutationObserver !== "undefined") {
    radiusObserver = new MutationObserver(() => {
      cancelAnimationFrame(radiusFrame);
      radiusFrame = requestAnimationFrame(() => radiusListeners.forEach((run) => run()));
    });
    radiusObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["style", "class", "data-ok-shape", "data-ok-colors", "data-ok-scope"],
      childList: true,
      subtree: true,
    });
  }
  return () => {
    radiusListeners.delete(listener);
    if (radiusListeners.size === 0) {
      radiusObserver?.disconnect();
      radiusObserver = null;
    }
  };
}

function useThemeRadius(target: React.RefObject<HTMLElement | null>) {
  const [radius, setRadius] = React.useState(RADIUS_FALLBACK);
  useIsoLayoutEffect(() => {
    const read = () => {
      const node = target.current;
      if (!node) return;
      const value = Number.parseFloat(getComputedStyle(node).borderTopLeftRadius);
      if (Number.isFinite(value)) setRadius((current) => (current === value ? current : value));
    };
    read();
    return watchRadius(read);
  }, [target]);
  return radius;
}

function useStageSize(
  ref: React.RefObject<HTMLDivElement | null>,
  fixed: { width?: number; height?: number },
) {
  const [size, setSize] = React.useState({ width: fixed.width ?? 0, height: fixed.height ?? 0 });
  useIsoLayoutEffect(() => {
    const box = ref.current;
    if (!box) return;
    const measure = () => {
      const rect = box.getBoundingClientRect();
      setSize((was) =>
        was.width === Math.round(rect.width) && was.height === Math.round(rect.height)
          ? was
          : { width: Math.round(rect.width), height: Math.round(rect.height) },
      );
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, [ref]);
  return { width: fixed.width ?? size.width, height: fixed.height ?? size.height };
}

/**
 * A bar chart: the size of values across categories, as vertical or horizontal bars that can be
 * grouped or stacked, cut into squares, drawn as lollipops, given whiskers and ticks, a pattern or
 * a dither. It follows the direction of the page, so an RTL chart starts at the right and
 * its horizontal bars grow toward the left. It is one tab stop: the arrow keys move between the
 * bars and each one is read out, while the pointer and touch show the same label. A table of every
 * value stays in the page for a screen reader.
 */
function BarChart({
  data,
  x: xKey,
  series: seriesProp,
  orientation = "vertical",
  stacked: stackedProp = false,
  stackGap = 0,
  variant = "bar",
  gap = 0.2,
  groupGap = 4,
  barWidth,
  cap = "round",
  minBarLength = 0,
  squareGap = 3,
  squareRadius = 0.25,
  squareFit = false,
  track = false,
  dotRadius = 6,
  depth: depthProp = false,
  valueLabels = false,
  whisker,
  ticks = [],
  references = [],
  details = [],
  trend,
  weekends,
  deadline,
  areas = [],
  crosshair = false,
  overlay,
  underlay,
  dimRow,
  grid = true,
  axes = true,
  palette = "theme",
  colors: colorsProp,
  highlight = false,
  surface = false,
  format: formatProp,
  axisFormat,
  categoryFormat,
  legend,
  tooltip = true,
  pill = true,
  dots,
  inactiveOpacity = 0.3,
  animation = "grow",
  animate = true,
  duration,
  stagger,
  loading = false,
  margin: marginProp,
  width: widthProp,
  height: heightProp,
  aspectRatio = 2,
  dir: dirProp = "auto",
  locale,
  activeIndex: activeProp,
  onActiveChange,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
}: BarChartProps) {
  const messages = useMessages();
  const look = useFieldLook({});
  const language = useLocale();
  const tag = locale ?? language;
  const formatters = React.useMemo(() => createFormatters(tag), [tag]);
  const format = formatProp ?? formatters.number;
  const id = React.useId();
  const horizontal = orientation === "horizontal";
  const depth = Boolean(depthProp);
  const depthOptions = typeof depthProp === "object" ? depthProp : {};
  // Only a solid bar stacks, and a stack has no range, whisker or tick: those belong to one bar.
  const stacked = stackedProp && variant === "bar";
  const count = data.length;

  const root = React.useRef<HTMLDivElement | null>(null);
  const stage = React.useRef<HTMLDivElement | null>(null);
  const themeRadius = useThemeRadius(stage);

  const [autoDir, setAutoDir] = React.useState<Direction>("ltr");
  useIsoLayoutEffect(() => {
    if (dirProp !== "auto" || !root.current) return;
    setAutoDir(getComputedStyle(root.current).direction === "rtl" ? "rtl" : "ltr");
  }, [dirProp]);
  const dir: Direction = dirProp === "auto" ? autoDir : dirProp;
  const rtl = dir === "rtl";

  React.useEffect(() => {
    if (!ariaLabel && !ariaLabelledby) warnOnce("barChartNeedsName");
  }, [ariaLabel, ariaLabelledby]);

  // --- Text ----------------------------------------------------------------------------------

  const names = React.useMemo(
    () => data.map((row) => asText(row[xKey], formatters, categoryFormat, row)),
    [data, xKey, formatters, categoryFormat],
  );
  // A series the legend has turned off is left out of the bars, the axis and the tooltip. Its color
  // stays where it was, so the others do not change.
  const [hidden, setHidden] = React.useState<ReadonlySet<string>>(() => new Set());
  const allColors = React.useMemo(
    () => seriesProp.map((entry, index) => resolveColor(entry.color, index, palette, colorsProp)),
    [seriesProp, palette, colorsProp],
  );
  const allLabels = React.useMemo(
    () => seriesProp.map((entry) => entry.label ?? entry.key),
    [seriesProp],
  );
  const shown = React.useMemo(
    () => seriesProp.flatMap((entry, index) => (hidden.has(entry.key) ? [] : [index])),
    [seriesProp, hidden],
  );
  const series = React.useMemo(() => shown.map((index) => seriesProp[index]!), [shown, seriesProp]);
  const colors = React.useMemo(() => shown.map((index) => allColors[index]!), [shown, allColors]);
  const labels = React.useMemo(() => shown.map((index) => allLabels[index]!), [shown, allLabels]);

  // --- Size and margins ----------------------------------------------------------------------

  const guessHeight = (margins: Margin) => {
    const bars = Math.max(1, count) * (stacked ? 1 : Math.max(1, series.length));
    return Math.min(640, Math.max(160, bars * 26 + margins.top + margins.bottom));
  };
  const longestName = names.reduce((most, name) => Math.max(most, name.length), 0);

  // --- The value axis ------------------------------------------------------------------------

  const onEnd = React.useCallback(
    (entry: BarSeries | undefined) => !stacked && entry?.yAxisId === "end",
    [stacked],
  );
  const model = React.useMemo(() => {
    const keys = series.map((entry) => entry.key);
    const startKeys = series.filter((entry) => !onEnd(entry)).map((entry) => entry.key);
    const endKeys = series.filter(onEnd).map((entry) => entry.key);
    const extraKeys: string[] = [];
    if (!stacked) {
      for (const entry of series) if (entry.baseKey) extraKeys.push(entry.baseKey);
      if (whisker) extraKeys.push(whisker.low, whisker.high);
      for (const tick of ticks) extraKeys.push(tick.key);
    }
    let { low, high } = valueExtent(data, [...startKeys, ...extraKeys], stacked);
    if (!stacked && whisker?.outliers) {
      for (const row of data) {
        const list = row[whisker.outliers];
        if (!Array.isArray(list)) continue;
        for (const value of list) {
          if (!isFiniteNumber(value)) continue;
          low = Math.min(low, value);
          high = Math.max(high, value);
        }
      }
    }
    for (const reference of references) {
      low = Math.min(low, reference.value);
      high = Math.max(high, reference.value);
    }
    const empty = low === 0 && high === 0;
    const domain: [number, number] = empty ? [0, 1] : niceDomain([{ low, high }]);
    const second = endKeys.length > 0 ? valueExtent(data, endKeys, false) : null;
    const endDomain: [number, number] | null = second
      ? second.low === 0 && second.high === 0
        ? [0, 1]
        : niceDomain([second])
      : null;
    return { keys, fields: [...keys, ...extraKeys], domain, endDomain };
  }, [data, series, stacked, whisker, ticks, references, onEnd]);

  const axisText = axisFormat ?? formatters.compact;
  const tickLabelWidth = model.domain
    .flatMap((edge) => [edge, edge / 2])
    .reduce((most, value) => Math.max(most, axisText(value).length), 0);

  const showCategoryNames = typeof axes === "object" ? axes.category !== false : axes;
  const showValueFigures = typeof axes === "object" ? axes.value !== false : axes;
  const weekendOptions: BarWeekends | null = weekends
    ? typeof weekends === "object"
      ? weekends
      : {}
    : null;
  const gridLook: BarGrid | null = grid ? (typeof grid === "object" ? grid : {}) : null;
  const endLabelWidth = (model.endDomain ?? [])
    .flatMap((edge) => [edge, edge / 2])
    .reduce((most, value) => Math.max(most, axisText(value).length), 0);
  const endFigures = model.endDomain !== null && showValueFigures;
  const autoMargin: Margin = horizontal
    ? {
        top: endFigures ? 24 : 12,
        end: 20,
        bottom: showValueFigures ? 28 : 12,
        start: showCategoryNames ? Math.min(180, Math.max(40, longestName * GLYPH + 16)) : 12,
      }
    : {
        top: 14,
        end: endFigures ? Math.max(32, endLabelWidth * GLYPH + 14) : 12,
        bottom: showCategoryNames ? 30 : 12,
        start: showValueFigures ? Math.max(32, tickLabelWidth * GLYPH + 14) : 12,
      };
  const margin = resolveMargin({ ...autoMargin, ...marginProp });

  const fixedHeight = heightProp ?? (horizontal ? guessHeight(margin) : undefined);
  const stageStyle: React.CSSProperties = fixedHeight
    ? { height: fixedHeight }
    : { aspectRatio: String(aspectRatio) };
  const measured = useStageSize(stage, { width: widthProp, height: heightProp });
  const width = measured.width;
  const height = measured.height || fixedHeight || 0;
  const plotW = Math.max(0, width - margin.start - margin.end);
  const plotH = Math.max(0, height - margin.top - margin.bottom);
  const ready = width > 0 && height > 0 && plotW > 0 && plotH > 0;
  const place = React.useMemo<PlaceInput>(
    () => ({ orientation, rtl, width: plotW, height: plotH }),
    [orientation, rtl, plotW, plotH],
  );
  const offsetX = rtl ? margin.end : margin.start;

  // --- Changing data -------------------------------------------------------------------------
  // When the numbers or the order of the rows change, the bars and the axis move together from
  // where they were to where they go. A change of size or direction is not tweened, so a resize
  // follows the pointer at once.

  const reduced = usePrefersReducedMotion();
  const settled = React.useMemo(
    () => ({
      rows: data,
      domain: model.domain,
      endDomain: model.endDomain,
      slots: undefined as number[] | undefined,
    }),
    [data, model.domain, model.endDomain],
  );
  const signature = React.useMemo(
    () =>
      `${rowSignature(data, xKey, model.fields)}|${model.domain.join(",")}|${model.endDomain?.join(",") ?? ""}`,
    [data, xKey, model.fields, model.domain, model.endDomain],
  );
  const view = useMixed(
    settled,
    signature,
    animate && ready && !loading && !reduced,
    CHANGE_MS,
    (from, to, t) => ({
      ...mixRows(from.rows, to.rows, xKey, model.fields, t),
      domain: mixPair(from.domain, to.domain, t),
      endDomain:
        from.endDomain && to.endDomain ? mixPair(from.endDomain, to.endDomain, t) : to.endDomain,
    }),
  );
  const finals = React.useMemo(
    () => new Map(data.map((row) => [String(row[xKey]), row] as const)),
    [data, xKey],
  );

  const slotOf = (row: number) => view.slots?.[row] ?? row;

  // --- Geometry ------------------------------------------------------------------------------

  const geometry = React.useMemo(() => {
    if (!ready || count === 0) return null;
    const extent = horizontal ? plotH : plotW;
    const bands = bandLayout(count, extent, gap);
    const fixed = fixedBarWidth(bands.size, barWidth);
    const groupCount = stacked ? 1 : series.length;
    const slot = (index: number) =>
      stacked
        ? { offset: 0, size: fixed.size }
        : groupSlot(fixed.size, groupCount, index, groupGap);
    const scale = scaleLinear()
      .domain(view.domain)
      .range(horizontal ? [0, plotW] : [plotH, 0]);
    const pos = (value: number) => scale(value);
    const endScale = view.endDomain
      ? scaleLinear().domain(view.endDomain).range(scale.range())
      : null;
    const posOf = (at: number) =>
      endScale && onEnd(series[at]) ? (value: number) => endScale(value) : pos;
    const radiusOf = (thickness: number) => {
      if (variant !== "bar") return 0;
      if (typeof cap === "number") return cap;
      return cap === "round" ? Math.min(thickness / 2, themeRadius * 0.75) : 0;
    };

    const items: Item[] = [];
    const offsets = stacked ? stackOffsets(view.rows, model.keys) : [];
    series.forEach((entry, si) => {
      const { offset, size } = slot(si);
      view.rows.forEach((row, ri) => {
        const raw = row[entry.key];
        if (!isFiniteNumber(raw)) return;
        const base =
          !stacked && entry.baseKey && isFiniteNumber(row[entry.baseKey])
            ? (row[entry.baseKey] as number)
            : undefined;
        const segment = stacked ? stackSegmentPosition(row, model.keys, entry.key) : undefined;
        const span = barSpan({
          pos: posOf(si),
          value: raw,
          base,
          offset: stacked ? (offsets[ri]?.get(entry.key) ?? 0) : undefined,
          stacked,
          stackGap,
          segment,
          minLength: variant === "bar" ? minBarLength : 0,
        });
        const catOffset = bands.at(view.slots?.[ri] ?? ri) + fixed.offset + offset;
        const rect = placeRect(place, { offset: catOffset, size }, span);
        const rowColor = entry.colorKey ? row[entry.colorKey] : undefined;
        items.push({
          series: si,
          row: ri,
          value: raw,
          final: finals.get(String(row[xKey]))?.[entry.key],
          span,
          rect,
          edge: valueEdge(orientation, rtl, span),
          color: typeof rowColor === "string" && rowColor ? rowColor : colors[si]!,
          text: format(raw),
          rounded: !stacked || stackGap > 0 || (segment?.isLast ?? true),
          top: !stacked || (segment?.isLast ?? true),
          base,
        });
      });
    });

    const slotSize = slot(0).size;
    const neighbor =
      !stacked && series.length > 1
        ? Math.min(groupGap, bands.step - bands.size)
        : bands.step - bands.size;
    return {
      bands,
      pos,
      posOf,
      scale,
      endScale,
      items,
      slot,
      slotSize,
      radiusOf,
      depthMax: depthLimit(slotSize + neighbor, slotSize),
      zero: pos(0),
    };
  }, [
    ready,
    count,
    horizontal,
    plotW,
    plotH,
    gap,
    barWidth,
    stacked,
    series,
    groupGap,
    model,
    view,
    finals,
    xKey,
    variant,
    cap,
    stackGap,
    minBarLength,
    colors,
    format,
    orientation,
    place,
    rtl,
    themeRadius,
    onEnd,
  ]);

  // --- Active bar ----------------------------------------------------------------------------

  const [ownActive, setOwnActive] = React.useState<number | null>(null);
  const [source, setSource] = React.useState<"pointer" | "key">("pointer");
  const controlled = activeProp !== undefined;
  const active = controlled ? activeProp : ownActive;
  // The line of the crosshair stays where it was, fading out, when the pointer leaves.
  const [crossHeld, setCrossHeld] = React.useState<number | null>(null);
  if (active !== null && crossHeld !== active) setCrossHeld(active);
  const crossShown = active ?? crossHeld;
  const [legendFocus, setLegendFocus] = React.useState<string | null>(null);
  const [announcement, setAnnouncement] = React.useState("");

  const setActive = React.useCallback(
    (next: number | null, by: "pointer" | "key") => {
      setSource(by);
      setOwnActive(next);
      onActiveChange?.(next);
    },
    [onActiveChange],
  );

  const itemsOf = React.useCallback(
    (index: number, every = false): BarTooltipItem[] =>
      (every ? seriesProp : series).flatMap((entry, si) => {
        const row = data[index];
        const raw = row?.[entry.key];
        if (!row) return [];
        const value = isFiniteNumber(raw) ? raw : null;
        const base = entry.baseKey ? row[entry.baseKey] : undefined;
        const text =
          value === null
            ? messages.chartNoValue
            : isFiniteNumber(base) && !stacked
              ? messages.barChartRange(format(base), format(value))
              : format(value);
        const label = (every ? allLabels : labels)[si]!;
        const color = (every ? allColors : colors)[si]!;
        return [{ key: entry.key, label, color, value, text }];
      }),
    [series, seriesProp, data, messages, stacked, format, colors, labels, allColors, allLabels],
  );

  const detailsOf = React.useCallback(
    (row: Row) =>
      details.flatMap((detail) => {
        const raw = detail.value ? detail.value(row) : detail.key ? row[detail.key] : undefined;
        if (raw === undefined || raw === null || raw === "") return [];
        return [{ label: detail.label, text: typeof raw === "number" ? format(raw) : String(raw) }];
      }),
    [details, format],
  );

  const announce = React.useCallback(
    (index: number) => {
      const row = data[index];
      if (!row) return "";
      const parts = [
        ...itemsOf(index).map((item) => `${item.label} ${item.text}`),
        ...detailsOf(row).map((detail) => `${detail.label} ${detail.text}`),
      ];
      return messages.chartPointAnnouncement(
        names[index] ?? "",
        index + 1,
        count,
        formatters.list(parts),
      );
    },
    [data, itemsOf, detailsOf, names, formatters, messages, count],
  );

  // --- Keys and pointer ----------------------------------------------------------------------

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (loading || count === 0) return;
    if (event.key === "Escape") {
      if (active === null) return;
      event.preventDefault();
      event.stopPropagation();
      setActive(null, "key");
      setAnnouncement("");
      return;
    }
    const next = stepIndex(event.key, active, count, orientation, rtl);
    if (next === null) return;
    event.preventDefault();
    setActive(next, "key");
    setAnnouncement(announce(next));
  };

  const indexAtPointer = (event: React.PointerEvent<HTMLElement>) => {
    const box = stage.current?.getBoundingClientRect();
    if (!box || !geometry) return null;
    const px = event.clientX - box.left - offsetX;
    const py = event.clientY - box.top - margin.top;
    const slack = 6;
    if (px < -slack || py < -slack || px > plotW + slack || py > plotH + slack) return null;
    const position = categoryOfPoint(place, px, py);
    return bandIndexAt(position, geometry.bands, count);
  };

  const onPointer = (event: React.PointerEvent<HTMLElement>) => {
    if (loading || !geometry) return;
    setActive(indexAtPointer(event), "pointer");
  };

  const onPointerLeave = (event: React.PointerEvent<HTMLElement>) => {
    // A finger lifts when it taps, so the label of a touched bar stays until the next touch.
    if (event.pointerType === "touch" || source === "key") return;
    setActive(null, "pointer");
  };

  const onFocus = (event: React.FocusEvent<HTMLDivElement>) => {
    if (loading || count === 0 || active !== null) return;
    if (!event.currentTarget.matches(":focus-visible")) return;
    setActive(0, "key");
    setAnnouncement(announce(0));
  };

  const onBlur = () => {
    setActive(null, "key");
    setAnnouncement("");
  };

  // --- The tooltip's place -------------------------------------------------------------------

  // Where the label and the pill go: on the column under the pointer, and, for horizontal bars,
  // past the end of the longest bar of its row, level with the first.
  const anchor = React.useMemo(() => {
    if (active === null || !geometry) return null;
    const rects = geometry.items.filter((item) => item.row === active).map((item) => item.rect);
    const center = geometry.bands.at(active) + geometry.bands.size / 2;
    const point = placePoint(place, center, 0);
    if (!horizontal) return { x: point.x, middle: 0 };
    const first = rects[0];
    const end = rtl
      ? Math.min(plotW, ...rects.map((rect) => rect.x))
      : Math.max(0, ...rects.map((rect) => rect.x + rect.width));
    return { x: end, middle: first ? first.y + first.height / 2 : point.y };
  }, [active, geometry, horizontal, place, plotW, rtl]);

  // --- Drawing -------------------------------------------------------------------------------

  // The names near the pill step aside for it: gone within 50 pixels of the column, back at 70.
  const nameOpacity = (at: number) => {
    if (!pillOn || active === null || !anchor) return 1;
    const distance = Math.abs(at - anchor.x);
    if (distance < 50) return 0;
    if (distance < 70) return (distance - 50) / 20;
    return 1;
  };
  const showLegend = (legend ?? seriesProp.length > 1) && seriesProp.length > 0;
  const pillOn = pill && !horizontal && showCategoryNames;
  const dotsOn = (dots ?? variant === "bar") && !horizontal;
  const labelOptions = typeof valueLabels === "object" ? valueLabels : {};
  const labelsOn = Boolean(valueLabels) && variant === "bar";
  const labelFormat = labelOptions.format ?? format;
  // The series the pointer is on in the legend, if it is still in the chart.
  const focusShown = legendFocus !== null && series.some((entry) => entry.key === legendFocus);
  const dimmed = (row: number, seriesIndex: number) =>
    (active !== null && active !== row) ||
    Boolean(data[row] && dimRow?.(data[row]!, row)) ||
    (legendFocus !== null && focusShown && series[seriesIndex]?.key !== legendFocus);
  const dither = React.useMemo(() => series.map((entry) => resolveDither(entry.dither)), [series]);

  // The reveal of the reference: the bars rise over 1100 ms, each one starting a share of 40% of that
  // after the one before, with an easing that holds at both ends.
  const enterMs = duration ?? ENTER_MS;
  const stepMs = stagger ?? (count > 1 ? (ENTER_SPREAD * enterMs) / count : 0);
  const enter = (row: number, extra = 0) => ({
    duration: enterMs / 1000,
    ease: REFERENCE_EASE,
    delay: animate ? (row * stepMs) / 1000 + extra : 0,
  });
  const clock = useEnterClock(
    animate && ready && !loading && !reduced && variant === "bar" && animation === "grow",
    enterMs + Math.max(0, count - 1) * stepMs,
    loading ? "loading" : "ready",
  );
  const progressOf = (row: number) =>
    clock === null ? 1 : referenceEase(Math.min(1, Math.max(0, (clock - row * stepMs) / enterMs)));
  // A bar grows out of its base: the rectangle gets longer, its corners keep their radius.
  const grown = (item: Item, rect: Rect): Rect => {
    const progress = progressOf(item.row);
    if (progress >= 1) return rect;
    const baseAtEnd = item.edge === "min";
    if (horizontal) {
      const length = rect.width * progress;
      return { ...rect, width: length, x: baseAtEnd ? rect.x + rect.width - length : rect.x };
    }
    const length = rect.height * progress;
    return { ...rect, height: length, y: baseAtEnd ? rect.y + rect.height - length : rect.y };
  };
  const reveal =
    animate && !loading && animation === "fade"
      ? {
          initial: { opacity: 0, filter: "blur(2px)" },
          animate: { opacity: 1, filter: "blur(0px)" },
        }
      : { initial: false as const };

  const patternId = (si: number) => `${id}-pattern-${si}`;
  const ditherId = (si: number, row: number) => `${id}-dither-${si}-${row}`;
  const gradientId = (si: number, row: number) => `${id}-gradient-${si}-${row}`;

  const barDefs = geometry ? (
    <defs>
      {series.map((entry, si) =>
        entry.pattern && entry.pattern !== ("none" as PatternPresetId) ? (
          <PatternPreset
            key={`p${si}`}
            color="var(--background)"
            id={patternId(si)}
            opacity={0.55}
            preset={entry.pattern}
          />
        ) : null,
      )}
      {geometry.items.map((item) => {
        const config = dither[item.series];
        if (!config || variant !== "bar") return null;
        const options =
          typeof series[item.series]!.dither === "object"
            ? (series[item.series]!.dither as { from?: number; to?: number })
            : {};
        const valueAtStart = item.edge === "min";
        const dense = horizontal
          ? valueAtStart
            ? "start"
            : "end"
          : valueAtStart
            ? "top"
            : "bottom";
        const path = barDitherPath(
          { x: 0, y: 0, width: item.rect.width, height: item.rect.height, dense },
          {
            cell: config.cell,
            gap: config.gap,
            gamma: config.gamma,
            matrix: config.matrix,
            from: options.from,
            to: options.to,
          },
        );
        return (
          <pattern
            height={1}
            id={ditherId(item.series, item.row)}
            key={`d${item.series}-${item.row}`}
            patternUnits="objectBoundingBox"
            width={1}
          >
            <path d={path} fill={config.color ?? item.color} shapeRendering="crispEdges" />
          </pattern>
        );
      })}
      {gridLook && gridLook.fade !== false ? (
        <>
          <linearGradient
            gradientUnits="userSpaceOnUse"
            id={`${id}-fade-h`}
            x1={0}
            x2={plotW}
            y1={0}
            y2={0}
          >
            {FADE_STOPS.map(([offset, opacity]) => (
              <stop
                key={offset}
                offset={offset}
                stopOpacity={opacity}
                style={{ stopColor: GRID_STROKE }}
              />
            ))}
          </linearGradient>
          <linearGradient
            gradientUnits="userSpaceOnUse"
            id={`${id}-fade-v`}
            x1={0}
            x2={0}
            y1={0}
            y2={plotH}
          >
            {FADE_STOPS.map(([offset, opacity]) => (
              <stop
                key={offset}
                offset={offset}
                stopOpacity={opacity}
                style={{ stopColor: GRID_STROKE }}
              />
            ))}
          </linearGradient>
        </>
      ) : null}
      {variant !== "lollipop"
        ? geometry.items.map((item) => {
            const paint = series[item.series]!.gradient;
            if (!paint || dither[item.series]) return null;
            const flip = item.edge === "max";
            // A column of squares is many shapes under one ramp, so the ramp is laid across the bar in the plot.
            const { x, y, width: w, height: h } = item.rect;
            const squares = variant === "squares";
            const [left, right, up, down] = squares ? [x, x + w, y, y + h] : [0, 1, 0, 1];
            const along = horizontal
              ? { x1: flip ? right : left, x2: flip ? left : right, y1: up, y2: up }
              : { x1: left, x2: left, y1: flip ? down : up, y2: flip ? up : down };
            const stops = Array.isArray(paint) && paint.length > 1 ? paint : null;
            return (
              <linearGradient
                id={gradientId(item.series, item.row)}
                gradientUnits={squares ? "userSpaceOnUse" : "objectBoundingBox"}
                key={`gr${item.series}-${item.row}`}
                {...along}
              >
                {stops ? (
                  stops.map((color, at) => (
                    <stop
                      key={at}
                      offset={at / (stops.length - 1)}
                      style={{ stopColor: resolveColor(color, at) }}
                    />
                  ))
                ) : (
                  <>
                    <stop offset={0} stopColor={item.color} stopOpacity={1} />
                    <stop offset={1} stopColor={item.color} stopOpacity={0.3} />
                  </>
                )}
              </linearGradient>
            );
          })
        : null}
      <radialGradient id={`${id}-ground`}>
        <stop offset="0" style={{ stopColor: "var(--foreground)" }} stopOpacity="0.9" />
        <stop offset="1" style={{ stopColor: "var(--foreground)" }} stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${id}-sweep`} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" style={{ stopColor: "var(--background)" }} stopOpacity="0" />
        <stop offset="0.5" style={{ stopColor: "var(--background)" }} stopOpacity="0.4" />
        <stop offset="1" style={{ stopColor: "var(--background)" }} stopOpacity="0" />
      </linearGradient>
      {weekendOptions && weekendOptions.fill !== "solid" ? (
        <PatternPreset
          color="var(--foreground)"
          id={`${id}-weekend`}
          opacity={0.18}
          preset="diagonal-up"
          scale={1.5}
        />
      ) : null}
      <linearGradient id={`${id}-glass`} x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" style={{ stopColor: "var(--foreground)" }} stopOpacity="0.2" />
        <stop offset="0.45" style={{ stopColor: "var(--foreground)" }} stopOpacity="0.03" />
        <stop offset="1" style={{ stopColor: "var(--background)" }} stopOpacity="0.16" />
      </linearGradient>
    </defs>
  ) : null;

  const ink = (item: Item) => {
    const config = dither[item.series];
    return config
      ? `color-mix(in oklab, ${item.color} ${Math.round(config.tint * 100)}%, transparent)`
      : item.color;
  };

  const drawBar = (item: Item, rect: Rect, radius: number) => {
    const entry = series[item.series]!;
    const config = dither[item.series];
    const shape = (fill: string, key: string) =>
      radius > 0 && item.rounded ? (
        <path d={roundedEndPath(rect, radius, orientation, item.edge)} fill={fill} key={key} />
      ) : (
        <rect fill={fill} height={rect.height} key={key} width={rect.width} x={rect.x} y={rect.y} />
      );
    const line =
      typeof entry.outline === "number"
        ? { width: entry.outline, color: undefined }
        : entry.outline
          ? { width: entry.outline.width ?? 1, color: entry.outline.color }
          : null;
    const inset = line ? line.width / 2 : 0;
    const inner: Rect = {
      x: rect.x + inset,
      y: rect.y + inset,
      width: Math.max(0, rect.width - inset * 2),
      height: Math.max(0, rect.height - inset * 2),
    };
    return (
      <>
        {shape(
          entry.gradient && !config ? `url(#${gradientId(item.series, item.row)})` : ink(item),
          "fill",
        )}
        {config ? shape(`url(#${ditherId(item.series, item.row)})`, "dither") : null}
        {!config && entry.pattern ? shape(`url(#${patternId(item.series)})`, "pattern") : null}
        {line && line.width > 0 ? (
          radius > 0 && item.rounded ? (
            <path
              d={roundedEndPath(inner, Math.max(0, radius - inset), orientation, item.edge)}
              fill="none"
              stroke={line.color ?? item.color}
              strokeWidth={line.width}
            />
          ) : (
            <rect
              fill="none"
              height={inner.height}
              stroke={line.color ?? item.color}
              strokeWidth={line.width}
              width={inner.width}
              x={inner.x}
              y={inner.y}
            />
          )
        ) : null}
      </>
    );
  };

  const barNodes = (g: NonNullable<typeof geometry>) =>
    g.items.map((item) => {
      const faded = dimmed(item.row, item.series);
      const rect = variant === "bar" ? grown(item, item.rect) : item.rect;
      const thickness = horizontal ? rect.height : rect.width;
      const radius = typeof cap === "number" ? cap : g.radiusOf(thickness);
      const key = `${item.series}-${item.row}`;
      const wrap = (children: React.ReactNode) => (
        <g
          className={FADE_CLASS}
          data-row={item.row}
          key={key}
          style={{ opacity: faded ? inactiveOpacity : 1 }}
        >
          {children}
        </g>
      );

      if (variant === "squares") {
        const length = horizontal ? rect.width : rect.height;
        const column = squareColumn({ length, size: g.slotSize, gap: squareGap, fit: squareFit });
        const way = Math.sign(item.span.to - item.span.from) || 1;
        const square = (offset: number): Rect =>
          placeRect(
            place,
            { offset: horizontal ? rect.y : categoryStart(rect), size: g.slotSize },
            {
              from: item.span.from + way * offset,
              to: item.span.from + way * (offset + g.slotSize),
            },
          );
        const trackLength = horizontal ? plotW : plotH;
        const room = squareColumn({
          length: trackLength,
          size: g.slotSize,
          gap: squareGap,
          fit: squareFit,
        });
        return wrap(
          <>
            {track
              ? room.offsets.slice(column.count).map((offset) => {
                  const cell = placeRect(
                    place,
                    { offset: horizontal ? rect.y : categoryStart(rect), size: g.slotSize },
                    { from: g.zero + way * offset, to: g.zero + way * (offset + g.slotSize) },
                  );
                  return (
                    <rect
                      className="fill-foreground/[0.07]"
                      height={cell.height}
                      key={offset}
                      rx={g.slotSize * squareRadius}
                      width={cell.width}
                      x={cell.x}
                      y={cell.y}
                    />
                  );
                })
              : null}
            {column.offsets.map((offset, at) => {
              const cell = square(offset);
              const entry = series[item.series]!;
              const rx = g.slotSize * squareRadius;
              return (
                <m.g
                  animate={animate && !loading ? { opacity: 1, scale: 1 } : undefined}
                  initial={animate && !loading ? { opacity: 0, scale: 0.6 } : false}
                  key={at}
                  style={{ transformBox: "fill-box", transformOrigin: "50% 50%" }}
                  transition={enter(item.row, at * 0.025)}
                >
                  <rect
                    fill={
                      entry.gradient ? `url(#${gradientId(item.series, item.row)})` : item.color
                    }
                    height={cell.height}
                    rx={rx}
                    width={cell.width}
                    x={cell.x}
                    y={cell.y}
                  />
                  {entry.pattern ? (
                    <rect
                      fill={`url(#${patternId(item.series)})`}
                      height={cell.height}
                      rx={rx}
                      width={cell.width}
                      x={cell.x}
                      y={cell.y}
                    />
                  ) : null}
                </m.g>
              );
            })}
          </>,
        );
      }

      if (variant === "lollipop") {
        const around = horizontal ? rect.y + rect.height / 2 : rect.x + rect.width / 2;
        const stem = lollipopStem(item.span.from, item.span.to, dotRadius, 3);
        const tip = horizontal
          ? { x: rtl ? plotW - item.span.to : item.span.to, y: around }
          : { x: around, y: item.span.to };
        const start = horizontal
          ? { x: rtl ? plotW - stem.from : stem.from, y: around }
          : { x: around, y: stem.from };
        const end = horizontal
          ? { x: rtl ? plotW - stem.to : stem.to, y: around }
          : { x: around, y: stem.to };
        const isActive = active === item.row;
        return wrap(
          <>
            {stem.visible ? (
              <m.line
                animate={animate && !loading ? { opacity: isActive ? 0.9 : 0.45 } : undefined}
                className="stroke-muted-foreground"
                initial={animate && !loading ? { opacity: 0 } : false}
                strokeDasharray="4 4"
                strokeOpacity={animate && !loading ? undefined : isActive ? 0.9 : 0.45}
                strokeWidth={1.5}
                transition={enter(item.row)}
                x1={start.x}
                x2={end.x}
                y1={start.y}
                y2={end.y}
              />
            ) : null}
            <m.circle
              animate={animate && !loading ? { opacity: 1 } : undefined}
              cx={tip.x}
              cy={tip.y}
              fill={item.color}
              initial={animate && !loading ? { opacity: 0 } : false}
              r={isActive ? dotRadius + 1.5 : dotRadius}
              transition={enter(item.row, 0.1)}
            />
          </>,
        );
      }

      // A solid bar, with the side and top of a block when it has depth.
      const deep =
        depth && !horizontal && !item.base && item.value > 0 && g.depthMax > 0 && rect.height > 1;
      let face: Rect = rect;
      let faces: ReturnType<typeof depthFaces> | null = null;
      if (deep) {
        const middle = plotW / 2;
        const distance = middle > 0 ? Math.abs(rect.x + rect.width / 2 - middle) / middle : 0;
        // The segments of a stack are one block, so they share the depth of the whole column.
        const tall = stacked
          ? g.items.reduce(
              (sum, other) =>
                other.row === item.row && other.value > 0 ? sum + other.rect.height : sum,
              0,
            )
          : rect.height;
        const { depth: size, rise } = depthOf(distance, tall, g.depthMax);
        if (size > 0) {
          const trim = item.top ? Math.min(rise, Math.max(0, rect.height - 1)) : 0;
          face = { ...rect, y: rect.y + trim, height: rect.height - trim };
          faces = depthFaces(face, size, rise, rect.x + rect.width / 2 > middle ? -1 : 1);
        }
      }
      const ground = depthOptions.ground ?? 0.26;
      const pulsing =
        deep &&
        faces !== null &&
        depthOptions.pulse === item.row &&
        !depthOptions.paused &&
        !reduced &&
        !loading;
      return wrap(
        <m.g {...reveal} transition={enter(item.row)}>
          {faces && ground > 0 && (!stacked || Math.abs(face.y + face.height - g.zero) < 0.5) ? (
            <ellipse
              cx={face.x + face.width / 2}
              cy={face.y + face.height}
              fill={`url(#${id}-ground)`}
              opacity={ground}
              pointerEvents="none"
              rx={face.width * 0.62}
              ry={Math.min(8, face.width * 0.16)}
            />
          ) : null}
          {faces ? (
            <>
              <path
                d={pointsPath(faces.side)}
                fill={`color-mix(in oklab, ${item.color} 72%, var(--background))`}
              />
              {item.top ? (
                <path
                  d={pointsPath(faces.lid)}
                  fill={`color-mix(in oklab, ${item.color} 80%, var(--foreground))`}
                />
              ) : null}
            </>
          ) : null}
          {drawBar(item, face, deep ? 0 : radius)}
          {deep ? (
            <rect
              fill={`url(#${id}-glass)`}
              height={face.height}
              pointerEvents="none"
              width={face.width}
              x={face.x}
              y={face.y}
            />
          ) : null}
          {pulsing ? (
            <g clipPath={`url(#${id}-pulse-${item.row})`} pointerEvents="none">
              <clipPath id={`${id}-pulse-${item.row}`}>
                <rect height={face.height} width={face.width} x={face.x} y={face.y} />
              </clipPath>
              <m.rect
                animate={{ y: [face.y + face.height, face.y - face.height * 0.5] }}
                fill={`url(#${id}-sweep)`}
                height={face.height * 0.5}
                transition={{ duration: 2.4, ease: "linear", repeat: Infinity }}
                width={face.width}
                x={face.x}
              />
            </g>
          ) : null}
        </m.g>,
      );
    });

  function categoryStart(rect: Rect) {
    // The offset of a bar from the start of the category axis, from where it sits on screen.
    return rtl ? plotW - rect.x - rect.width : rect.x;
  }

  const overlays = (g: NonNullable<typeof geometry>) => {
    if (stacked) return null;
    const find = (key: string | undefined) => {
      const at = key ? series.findIndex((entry) => entry.key === key) : 0;
      return Math.max(0, at);
    };
    const nodes: React.ReactNode[] = [];
    const line = (a: Point, b: Point) => {
      const from = placePoint(place, a[0], a[1]);
      const to = placePoint(place, b[0], b[1]);
      return { x1: from.x, y1: from.y, x2: to.x, y2: to.y };
    };
    view.rows.forEach((row, ri) => {
      const faded = (si: number) => dimmed(ri, si);
      if (whisker) {
        const si = find(whisker.series);
        const slot = g.slot(si);
        const fixed = fixedBarWidth(g.bands.size, barWidth);
        const center = g.bands.at(slotOf(ri)) + fixed.offset + slot.offset + slot.size / 2;
        const lowV = row[whisker.low];
        const highV = row[whisker.high];
        const outliers = whisker.outliers ? row[whisker.outliers] : undefined;
        const color = whisker.color ?? "var(--foreground)";
        const parts: React.ReactNode[] = [];
        if (isFiniteNumber(lowV) && isFiniteNumber(highV)) {
          const segs = whiskerSegments({
            center,
            low: g.posOf(si)(lowV),
            high: g.posOf(si)(highV),
            halfCap: (slot.size * (whisker.cap ?? 0.5)) / 2,
          });
          parts.push(
            <line
              key="line"
              strokeDasharray={whisker.dash}
              {...line(segs.line[0], segs.line[1])}
            />,
            ...segs.caps.map((end, index) => (
              <line key={`cap${index}`} {...line(end[0], end[1])} />
            )),
          );
        }
        if (Array.isArray(outliers)) {
          for (const [index, value] of outliers.entries()) {
            if (!isFiniteNumber(value)) continue;
            const p = placePoint(place, center, g.posOf(si)(value));
            parts.push(
              <circle
                cx={p.x}
                cy={p.y}
                fill={whisker.outlierFill === "solid" ? color : "var(--background)"}
                key={`o${index}`}
                r={whisker.outlierRadius ?? 3}
              />,
            );
          }
        }
        if (parts.length > 0) {
          nodes.push(
            <g
              className={FADE_CLASS}
              fill="none"
              key={`w${ri}`}
              stroke={color}
              strokeLinecap="round"
              strokeWidth={whisker.width ?? 1.5}
              style={{ opacity: faded(si) ? inactiveOpacity : 1 }}
            >
              {parts}
            </g>,
          );
        }
      }
      ticks.forEach((tick, ti) => {
        const raw = row[tick.key];
        if (!isFiniteNumber(raw)) return;
        const si = find(tick.series);
        const slot = g.slot(si);
        const fixed = fixedBarWidth(g.bands.size, barWidth);
        const center = g.bands.at(slotOf(ri)) + fixed.offset + slot.offset + slot.size / 2;
        const half = (slot.size * (tick.width ?? 1)) / 2;
        const value = g.posOf(si)(raw);
        nodes.push(
          <line
            className={FADE_CLASS}
            key={`t${ri}-${ti}`}
            stroke={tick.color ?? "var(--background)"}
            strokeDasharray={tick.dash}
            strokeWidth={tick.thickness ?? 2}
            style={{ opacity: faded(si) ? inactiveOpacity : 1 }}
            {...line([center - half, value], [center + half, value])}
          />,
        );
      });
    });
    const trends: BarTrend[] = trend
      ? Array.isArray(trend)
        ? trend
        : [trend === true ? {} : trend]
      : [];
    trends.forEach((spec, index) => {
      const si = find(spec.series);
      const entry = series[si];
      if (!entry) return;
      const fit = linearTrend(
        view.rows.map((_, ri) => ri),
        view.rows.map((row) => {
          const value = row[entry.key];
          return isFiniteNumber(value) ? value : null;
        }),
      );
      if (!fit || count < 2) return;
      const slot = g.slot(si);
      const fixed = fixedBarWidth(g.bands.size, barWidth);
      const centerOf = (ri: number) =>
        g.bands.at(slotOf(ri)) + fixed.offset + slot.offset + slot.size / 2;
      const first = placePoint(place, centerOf(0), g.posOf(si)(fit.intercept));
      const last = placePoint(
        place,
        centerOf(count - 1),
        g.posOf(si)(fit.intercept + fit.slope * (count - 1)),
      );
      const base = spec.color ?? colors[si]!;
      const style = spec.style ?? "dashed";
      const gradient = `${id}-trend-${index}`;
      const painted = style === "gradient" || spec.fade;
      nodes.push(
        <g data-slot="bar-chart-trend" key={`trend${index}`}>
          {painted ? (
            <defs>
              <linearGradient
                gradientUnits="userSpaceOnUse"
                id={gradient}
                x1={first.x}
                x2={last.x}
                y1={first.y}
                y2={last.y}
              >
                {(spec.fade ? ([0, 0.15, 0.85, 1] as const) : ([0, 1] as const)).map(
                  (offset, at, all) => (
                    <stop
                      key={offset}
                      offset={offset}
                      stopOpacity={spec.fade && (at === 0 || at === all.length - 1) ? 0 : 1}
                      style={{
                        stopColor:
                          style === "gradient" && at >= all.length / 2
                            ? "var(--chart-5, var(--foreground))"
                            : base,
                      }}
                    />
                  ),
                )}
              </linearGradient>
            </defs>
          ) : null}
          <m.line
            animate={{ opacity: 1, x1: first.x, x2: last.x, y1: first.y, y2: last.y }}
            initial={
              animate ? { opacity: 0, x1: first.x, x2: last.x, y1: first.y, y2: last.y } : false
            }
            stroke={painted ? `url(#${gradient})` : base}
            strokeDasharray={style === "dashed" ? "6 4" : undefined}
            strokeLinecap="round"
            strokeWidth={spec.width ?? 2}
            transition={{
              opacity: { duration: DURATION.modal, ease: EASE_OUT, delay: animate ? 0.5 : 0 },
              ...SPRING_PANEL,
            }}
          />
        </g>,
      );
    });
    return <g pointerEvents="none">{nodes}</g>;
  };

  const valueLabelNodes = (g: NonNullable<typeof geometry>) => {
    if (!labelsOn) return null;
    const outside = labelOptions.position === "outside";
    const chosen = labelOptions.position ?? "center";
    const position: LabelPosition = chosen === "outside" ? "end" : chosen;
    return g.items.map((item) => {
      // While a bar is on its way, its figure counts to the final one, in the final one's decimals.
      const text = labelFormat(
        Number(item.value.toFixed(Math.min(8, decimalsOf(Number(item.final))))),
      );
      const width = textWidth(text, 7.2);
      const faded = dimmed(item.row, item.series);
      if (outside) {
        const reach = 6 + (horizontal ? width / 2 : 7);
        const away = item.edge === "min" ? -1 : 1;
        const x = horizontal
          ? item.rect.x + item.rect.width / 2 + away * (item.rect.width / 2 + reach)
          : item.rect.x + item.rect.width / 2;
        const y = horizontal
          ? item.rect.y + item.rect.height / 2
          : item.rect.y + item.rect.height / 2 + away * (item.rect.height / 2 + reach);
        if (x < 0 || y < 0 || x > plotW || y > plotH) return null;
        return (
          <text
            aria-hidden="true"
            className={cn(
              "fill-foreground text-xs font-medium tabular-nums",
              FADE_CLASS,
              labelOptions.className,
            )}
            dominantBaseline="middle"
            key={`v${item.series}-${item.row}`}
            style={{ opacity: faded ? inactiveOpacity : 1 }}
            textAnchor="middle"
            x={x}
            y={y}
          >
            {text}
          </text>
        );
      }
      const layout = valueLabelLayout({
        rect: item.rect,
        textWidth: width,
        orientation,
        labelOrientation: labelOptions.orientation ?? "auto",
        position,
        valueAt: item.edge,
      });
      if (!layout.fits) return null;
      return (
        <text
          aria-hidden="true"
          className={cn("text-xs font-semibold tabular-nums", FADE_CLASS, labelOptions.className)}
          dominantBaseline="middle"
          fill={
            labelOptions.color ??
            (palette !== "monochrome" || item.series < 3 || series[item.series]?.color
              ? "var(--background)"
              : "var(--foreground)")
          }
          key={`v${item.series}-${item.row}`}
          style={{ opacity: faded ? inactiveOpacity : 1 }}
          textAnchor="middle"
          transform={layout.rotated ? `rotate(-90 ${layout.x} ${layout.y})` : undefined}
          x={layout.x}
          y={layout.y}
        >
          {text}
        </text>
      );
    });
  };

  const axesOptions: BarAxes = typeof axes === "object" ? axes : {};

  // The bands, stripes and lines that sit behind the bars: weekends, areas, the deadline and the
  // crosshair. All of them follow the bars as they move.
  const backNodes = (g: NonNullable<typeof geometry>) => {
    const nodes: React.ReactNode[] = [];
    const across: [number, number] = horizontal ? [0, plotW] : [plotH, 0];
    const cell = (first: number, last: number) =>
      placeRect(
        place,
        {
          offset: g.bands.at(first) - (g.bands.step - g.bands.size) / 2,
          size: g.bands.at(last) - g.bands.at(first) + g.bands.step,
        },
        { from: across[0], to: across[1] },
      );
    if (weekendOptions) {
      const stripes: React.ReactNode[] = [];
      weekendRows(
        data,
        weekendOptions.key ?? xKey,
        weekendOptions.days,
        weekendOptions.utc,
      ).forEach((row) => {
        const rect = cell(slotOf(row), slotOf(row));
        stripes.push(
          <rect
            data-slot="bar-chart-weekend"
            fill={weekendOptions.fill === "solid" ? "var(--foreground)" : `url(#${id}-weekend)`}
            fillOpacity={weekendOptions.fill === "solid" ? 0.05 : 1}
            height={rect.height}
            key={`we${row}`}
            width={rect.width}
            x={rect.x}
            y={rect.y}
          />,
        );
      });
      nodes.push(
        weekendOptions.fade ? (
          <g key="weekends" mask={`url(#${id}-weekend-fade)`}>
            <mask
              style={{ maskType: "alpha" }}
              height={plotH}
              id={`${id}-weekend-fade`}
              maskUnits="userSpaceOnUse"
              width={plotW}
              x={0}
              y={0}
            >
              <rect fill={`url(#${id}-weekend-ramp)`} height={plotH} width={plotW} />
            </mask>
            <linearGradient id={`${id}-weekend-ramp`} x1="0" x2="0" y1="0" y2="1">
              {(
                [
                  [0, 0],
                  [0.33, 1],
                  [0.67, 1],
                  [1, 0],
                ] as const
              ).map(([offset, opacity]) => (
                <stop key={offset} offset={offset} stopColor="currentColor" stopOpacity={opacity} />
              ))}
            </linearGradient>
            {stripes}
          </g>
        ) : (
          <g key="weekends">{stripes}</g>
        ),
      );
    }
    areas.forEach((area, index) => {
      const first = area.categories ? rowOfCategory(data, xKey, area.categories[0]) : 0;
      const last = area.categories ? rowOfCategory(data, xKey, area.categories[1]) : count - 1;
      if (first < 0 || last < 0) return;
      const from = Math.min(first, last);
      const to = Math.max(first, last);
      const low = area.values ? Math.min(...area.values) : model.domain[0];
      const high = area.values ? Math.max(...area.values) : model.domain[1];
      const rect = placeRect(
        place,
        {
          offset: g.bands.at(slotOf(from)) - (g.bands.step - g.bands.size) / 2,
          size: g.bands.at(slotOf(to)) - g.bands.at(slotOf(from)) + g.bands.step,
        },
        { from: g.pos(low), to: g.pos(high) },
      );
      nodes.push(
        <g data-slot="bar-chart-area" key={`ar${index}`}>
          {area.pattern ? (
            <PatternPreset
              color="var(--muted-foreground)"
              id={`${id}-area-${index}`}
              opacity={0.45}
              preset={area.pattern}
            />
          ) : null}
          <rect
            className={area.pattern ? undefined : "fill-foreground/[0.05]"}
            fill={area.pattern ? `url(#${id}-area-${index})` : undefined}
            height={rect.height}
            width={rect.width}
            x={rect.x}
            y={rect.y}
          />
          <rect
            className="stroke-foreground/25"
            fill="none"
            height={rect.height}
            strokeDasharray={area.dashed ? "4 4" : undefined}
            width={rect.width}
            x={rect.x}
            y={rect.y}
          />
          {area.label ? (
            <text
              aria-hidden="true"
              className={cn("fill-muted-foreground", LABEL_SIZE)}
              dominantBaseline="hanging"
              textAnchor={rtl ? "end" : "start"}
              x={rtl ? rect.x + rect.width - 6 : rect.x + 6}
              y={rect.y + 5}
            >
              {area.label}
            </text>
          ) : null}
        </g>,
      );
    });
    if (deadline) {
      const row = rowOfCategory(data, deadline.key ?? xKey, deadline.date, deadline.utc);
      if (row >= 0) {
        const offset = g.bands.at(slotOf(row)) - (g.bands.step - g.bands.size) / 2;
        const a = placePoint(place, offset, across[0]);
        const b = placePoint(place, offset, across[1]);
        nodes.push(
          <g data-slot="bar-chart-deadline" key="deadline">
            <line
              className="stroke-foreground/60"
              strokeDasharray="4 4"
              strokeWidth={1.5}
              x1={a.x}
              x2={b.x}
              y1={a.y}
              y2={b.y}
            />
            {deadline.label ? (
              <text
                aria-hidden="true"
                className={cn("fill-foreground font-medium", LABEL_SIZE)}
                dominantBaseline={horizontal ? "auto" : "hanging"}
                textAnchor={horizontal ? "start" : rtl ? "end" : "start"}
                x={horizontal ? 6 : rtl ? a.x - 6 : a.x + 6}
                y={horizontal ? a.y - 4 : 4}
              >
                {deadline.label}
              </text>
            ) : null}
          </g>,
        );
      }
    }
    if (crosshair && crossShown !== null) {
      const offset = g.bands.at(slotOf(crossShown)) + g.bands.size / 2;
      const a = placePoint(place, offset, across[0]);
      const b = placePoint(place, offset, across[1]);
      nodes.push(
        <m.line
          animate={{ opacity: active !== null ? 1 : 0, x1: a.x, x2: b.x, y1: a.y, y2: b.y }}
          className="stroke-foreground/25"
          data-slot="bar-chart-crosshair"
          initial={{ opacity: 0, x1: a.x, x2: b.x, y1: a.y, y2: b.y }}
          key="crosshair"
          strokeWidth={1}
          transition={{ ...SPRING_PANEL, opacity: { duration: DURATION.hover, ease: EASE_OUT } }}
        />,
      );
    }
    return nodes;
  };

  const axisNodes = (g: NonNullable<typeof geometry>) => {
    const valueTicks = yTicks(
      model.domain,
      axesOptions.ticks ?? tickCount(horizontal ? plotW : plotH, horizontal ? 80 : 44),
    );
    const startAnchor = rtl ? "start" : "end";
    const startX = rtl ? plotW + 8 : -8;
    const names2 = (() => {
      const room = horizontal ? plotH : plotW;
      const fits = horizontal
        ? Math.max(2, Math.floor(room / 16))
        : Math.max(2, Math.floor(room / Math.min(120, longestName * GLYPH + 12)));
      if (axesOptions.showAll) return dataTickIndexes(count, count);
      const cap = labelCountAt(axesOptions.maxLabels, width, fits);
      return dataTickIndexes(count, Math.max(1, Math.min(fits, cap)));
    })();
    const lineLook = (along: "h" | "v") =>
      gridLook?.fade !== false
        ? { stroke: `url(#${id}-fade-${along})` }
        : { style: { stroke: GRID_STROKE } };
    return (
      <>
        {gridLook && gridLook.values !== false
          ? valueTicks.map((tick) => {
              const at = g.pos(tick);
              const stroke = lineLook(horizontal ? "v" : "h");
              return horizontal ? (
                <line
                  {...stroke}
                  key={`g${tick}`}
                  strokeDasharray={gridLook.dashed !== false ? "4 4" : undefined}
                  strokeWidth={1}
                  x1={rtl ? plotW - at : at}
                  x2={rtl ? plotW - at : at}
                  y1={0}
                  y2={plotH}
                />
              ) : (
                <line
                  {...stroke}
                  key={`g${tick}`}
                  strokeDasharray={gridLook.dashed !== false ? "4 4" : undefined}
                  strokeWidth={1}
                  x1={0}
                  x2={plotW}
                  y1={at}
                  y2={at}
                />
              );
            })
          : null}
        {gridLook?.categories
          ? Array.from({ length: Math.max(0, count - 1) }, (_, index) => {
              const edge = g.bands.at(index + 1) - (g.bands.step - g.bands.size) / 2;
              const a = placePoint(place, edge, horizontal ? 0 : plotH);
              const b = placePoint(place, edge, horizontal ? plotW : 0);
              return (
                <line
                  {...lineLook(horizontal ? "h" : "v")}
                  key={`gc${index}`}
                  strokeDasharray={gridLook.dashed !== false ? "4 4" : undefined}
                  strokeWidth={1}
                  x1={a.x}
                  x2={b.x}
                  y1={a.y}
                  y2={b.y}
                />
              );
            })
          : null}
        {gridLook?.emphasis?.map((value) => {
          const at = g.pos(value);
          const along = horizontal ? (rtl ? plotW - at : at) : at;
          return (
            <line
              key={`ge${value}`}
              stroke={TOKEN.emphasis}
              strokeWidth={1}
              x1={horizontal ? along : 0}
              x2={horizontal ? along : plotW}
              y1={horizontal ? 0 : along}
              y2={horizontal ? plotH : along}
            />
          );
        })}
        {references.map((reference, index) => {
          const at = g.pos(reference.value);
          const along = horizontal ? (rtl ? plotW - at : at) : at;
          return (
            <g key={`r${index}`}>
              <line
                className="stroke-foreground/25"
                strokeDasharray={reference.dashed === false ? undefined : "4 4"}
                strokeWidth={1}
                x1={horizontal ? along : 0}
                x2={horizontal ? along : plotW}
                y1={horizontal ? 0 : along}
                y2={horizontal ? plotH : along}
              />
              {reference.label ? (
                <text
                  aria-hidden="true"
                  className={cn("fill-muted-foreground", LABEL_SIZE)}
                  textAnchor={rtl ? "start" : "end"}
                  x={horizontal ? along : rtl ? 4 : plotW - 4}
                  y={horizontal ? 10 : along - 4}
                >
                  {reference.label}
                </text>
              ) : null}
            </g>
          );
        })}
        {showValueFigures || showCategoryNames ? (
          <>
            {showValueFigures
              ? valueTicks.map((tick) => {
                  const at = g.pos(tick);
                  return horizontal ? (
                    <text
                      aria-hidden="true"
                      className={cn("tabular-nums", LABEL_SIZE)}
                      style={{ fill: TOKEN.label }}
                      key={`vt${tick}`}
                      textAnchor="middle"
                      x={rtl ? plotW - at : at}
                      y={plotH + 18}
                    >
                      {axisText(tick)}
                    </text>
                  ) : (
                    <text
                      aria-hidden="true"
                      className={cn("tabular-nums", LABEL_SIZE)}
                      style={{ fill: TOKEN.label }}
                      dominantBaseline="middle"
                      key={`vt${tick}`}
                      textAnchor={startAnchor}
                      x={startX}
                      y={at}
                    >
                      {axisText(tick)}
                    </text>
                  );
                })
              : null}
            {endFigures && g.endScale
              ? yTicks(
                  g.endScale.domain() as [number, number],
                  axesOptions.ticks ?? tickCount(horizontal ? plotW : plotH, horizontal ? 80 : 44),
                ).map((tick) => {
                  const at = g.endScale!(tick);
                  return (
                    <text
                      aria-hidden="true"
                      className={cn("tabular-nums", LABEL_SIZE)}
                      data-slot="bar-chart-end-axis"
                      dominantBaseline={horizontal ? "auto" : "middle"}
                      key={`vte${tick}`}
                      style={{ fill: TOKEN.label }}
                      textAnchor={horizontal ? "middle" : rtl ? "end" : "start"}
                      x={horizontal ? (rtl ? plotW - at : at) : rtl ? -8 : plotW + 8}
                      y={horizontal ? -8 : at}
                    >
                      {axisText(tick)}
                    </text>
                  );
                })
              : null}
            {showCategoryNames
              ? names2.map((index) => {
                  const center = g.bands.at(slotOf(index)) + g.bands.size / 2;
                  const p = placePoint(place, center, 0);
                  return horizontal ? (
                    <text
                      aria-hidden="true"
                      className={LABEL_SIZE}
                      dominantBaseline="middle"
                      key={`ct${index}`}
                      style={{ fill: TOKEN.label }}
                      textAnchor={startAnchor}
                      x={startX}
                      y={center}
                    >
                      {names[index]}
                    </text>
                  ) : (
                    <text
                      aria-hidden="true"
                      className={LABEL_SIZE}
                      dominantBaseline="central"
                      key={`ct${index}`}
                      style={{
                        fill: TOKEN.label,
                        opacity: nameOpacity(p.x),
                        transition: "opacity 0.4s ease-in-out",
                      }}
                      textAnchor="middle"
                      x={p.x}
                      y={plotH + 20}
                    >
                      {names[index]}
                    </text>
                  );
                })
              : null}
          </>
        ) : null}
      </>
    );
  };

  const plotOf = (g: NonNullable<typeof geometry>): BarChartPlot => ({
    width: plotW,
    height: plotH,
    activeIndex: active,
    bars: g.items.map((item) => ({
      dataKey: series[item.series]!.key,
      index: item.row,
      value: item.value,
      color: item.color,
      x: item.rect.x,
      y: item.rect.y,
      width: item.rect.width,
      height: item.rect.height,
    })),
  });

  // Bars of no value while there is nothing to draw yet, seen only where a band of light passes.
  const skeleton = ready ? (
    <LoadingBars
      count={count || LOADING_BARS}
      fill={colors[0] ?? "var(--foreground)"}
      height={plotH}
      id={id}
      reduced={reduced}
      rtl={rtl}
      width={plotW}
    />
  ) : null;

  // --- The label ------------------------------------------------------------------------------

  const tipContext = React.useMemo<BarTooltipContext | null>(() => {
    const row = active !== null ? data[active] : undefined;
    return active !== null && row
      ? { index: active, row, category: names[active] ?? "", items: itemsOf(active) }
      : null;
  }, [active, data, names, itemsOf]);
  const live =
    tooltip !== false && !loading && tipContext !== null && geometry !== null && anchor !== null;

  const tipContent = (context: BarTooltipContext) => {
    if (typeof tooltip === "function") return tooltip(context);
    const extra = detailsOf(context.row);
    const named = series.length > 1 || context.items.some((item) => item.label !== item.key);
    return (
      <div style={{ color: TOKEN.tipText }}>
        <div
          className={cn(
            CHART_FLOAT_TEXT,
            "border-b border-foreground/10 px-3.5 py-2.5 text-start font-medium text-sm",
          )}
        >
          {context.category}
        </div>
        {context.items.length > 0 || extra.length > 0 ? (
          <div className="space-y-2 px-3.5 py-3">
            {context.items.map((item) => (
              <div className="flex items-center justify-between gap-6" key={item.key}>
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="size-2 shrink-0 rounded-full"
                    style={{ background: item.color }}
                  />
                  {named ? (
                    <span
                      className={cn(CHART_FLOAT_TEXT, "truncate text-sm")}
                      style={{ color: TOKEN.tipMuted }}
                    >
                      {item.label}
                    </span>
                  ) : null}
                </div>
                <span
                  className={cn(CHART_FLOAT_VALUE, "text-end font-medium text-sm tabular-nums")}
                >
                  {item.text}
                </span>
              </div>
            ))}
            {extra.map((detail) => (
              <div className="flex items-center justify-between gap-6" key={detail.label}>
                <span className={cn(CHART_FLOAT_TEXT, "text-sm")} style={{ color: TOKEN.tipMuted }}>
                  {detail.label}
                </span>
                <span className={cn(CHART_FLOAT_VALUE, "text-end text-sm tabular-nums")}>
                  {detail.text}
                </span>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    );
  };

  // A soft pill behind the column of a lollipop under the pointer or focus.
  const stemPill =
    variant === "lollipop" && active !== null && geometry
      ? placeRect(
          place,
          {
            offset: geometry.bands.at(active) + geometry.bands.size / 2 - dotRadius * 2,
            size: dotRadius * 4,
          },
          { from: 0, to: horizontal ? plotW : plotH },
        )
      : null;

  // A soft band behind the whole category under the pointer or focus, with its gap on both sides.
  const band = React.useMemo(
    () =>
      highlight && variant !== "lollipop" && active !== null && geometry
        ? placeRect(
            place,
            {
              offset: geometry.bands.at(active) - (geometry.bands.step - geometry.bands.size) / 2,
              size: geometry.bands.step,
            },
            { from: horizontal ? 0 : plotH, to: horizontal ? plotW : 0 },
          )
        : null,
    [highlight, variant, active, geometry, place, horizontal, plotH, plotW],
  );

  // The band stays put, fading out, when the pointer leaves, and glides on a spring between bars.
  const [heldBand, setHeldBand] = React.useState<Rect | null>(null);
  if (
    band &&
    (heldBand?.x !== band.x ||
      heldBand?.y !== band.y ||
      heldBand?.width !== band.width ||
      heldBand?.height !== band.height)
  ) {
    setHeldBand(band);
  }
  const bandShown = band ?? heldBand;

  const hintId = `${id}-hint`;
  const summaryId = `${id}-summary`;
  const describedBy = `${summaryId} ${hintId}`;

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <div
          ref={root}
          data-slot="bar-chart"
          dir={dirProp === "auto" ? undefined : dirProp}
          className={cn(
            "ok-text relative flex w-full min-w-0 flex-col gap-3",
            surface
              ? cn(
                  "rounded-(--ok-radius-surface-lg) border p-4 text-card-foreground",
                  SURFACE_LOOK[look.variant],
                  look.depth && SURFACE_DEPTH[look.variant],
                )
              : "text-foreground",
            className,
          )}
        >
          <div
            ref={stage}
            role="group"
            tabIndex={loading || count === 0 ? undefined : 0}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledby}
            aria-describedby={describedBy}
            aria-roledescription={messages.chartRoleDescription}
            aria-busy={loading || undefined}
            data-orientation={orientation}
            className={cn(
              "ok-focus-ring relative w-full touch-pan-y outline-transparent select-none",
              "rounded-(--ok-radius-control)",
            )}
            style={{ ...stageStyle, width: widthProp }}
            onKeyDown={onKeyDown}
            onFocus={onFocus}
            onBlur={onBlur}
            onPointerMove={onPointer}
            onPointerDown={onPointer}
            onPointerLeave={onPointerLeave}
          >
            {ready ? (
              <svg
                aria-hidden="true"
                className="absolute inset-0 overflow-visible"
                data-slot="bar-chart-plot"
                focusable="false"
                height={height}
                style={{ direction: "ltr" }}
                width={width}
              >
                {barDefs}
                <g transform={`translate(${offsetX} ${margin.top})`}>
                  {loading ? (
                    skeleton
                  ) : geometry ? (
                    <>
                      {backNodes(geometry)}
                      {axisNodes(geometry)}
                      {bandShown ? (
                        <m.rect
                          animate={{
                            height: bandShown.height,
                            opacity: band ? 1 : 0,
                            width: bandShown.width,
                            x: bandShown.x,
                            y: bandShown.y,
                          }}
                          className="fill-foreground/[0.06]"
                          data-slot="bar-chart-highlight"
                          initial={{
                            height: bandShown.height,
                            opacity: 0,
                            width: bandShown.width,
                            x: bandShown.x,
                            y: bandShown.y,
                          }}
                          rx={themeRadius}
                          transition={{
                            ...SPRING_PANEL,
                            opacity: { duration: DURATION.hover, ease: EASE_OUT },
                          }}
                        />
                      ) : null}
                      {stemPill ? (
                        <rect
                          className="fill-foreground/[0.06]"
                          height={stemPill.height}
                          rx={dotRadius * 2}
                          width={stemPill.width}
                          x={stemPill.x}
                          y={stemPill.y}
                        />
                      ) : null}
                      {underlay?.(plotOf(geometry))}
                      {barNodes(geometry)}
                      {overlays(geometry)}
                      {valueLabelNodes(geometry)}
                      {overlay?.(plotOf(geometry))}
                      {dotsOn && live
                        ? geometry.items
                            .filter((item) => item.row === active)
                            .map((item) => (
                              <TipDot
                                color={item.color}
                                key={`dot${item.series}`}
                                x={item.rect.x + item.rect.width / 2}
                                y={
                                  item.edge === "min" ? item.rect.y : item.rect.y + item.rect.height
                                }
                              />
                            ))
                        : null}
                    </>
                  ) : null}
                </g>
              </svg>
            ) : null}
            {loading ? (
              <div role="status" className="sr-only">
                {messages.chartLoading}
              </div>
            ) : count === 0 ? (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">
                {messages.chartNoData}
              </div>
            ) : null}
            {tooltip !== false && ready && !loading ? (
              <>
                {pillOn && live && anchor ? (
                  <CategoryPill
                    index={active ?? 0}
                    labels={names}
                    reduced={reduced}
                    x={offsetX + anchor.x}
                  />
                ) : null}
                <AnimatePresence>
                  {live && tipContext && anchor ? (
                    <TipBox
                      className={cn(
                        CHART_FLOAT,
                        CHART_FLOAT_LOOK[look.variant],
                        look.depth && LIT_EDGE[look.variant],
                        "relative min-w-40 overflow-hidden",
                      )}
                      containerHeight={height}
                      containerWidth={width}
                      key="tip"
                      pinnedTop={horizontal ? undefined : margin.top}
                      reduced={reduced}
                      rtl={rtl}
                      x={offsetX + anchor.x}
                      y={margin.top + anchor.middle}
                    >
                      {tipContent(tipContext)}
                    </TipBox>
                  ) : null}
                </AnimatePresence>
              </>
            ) : null}
          </div>
          {showLegend ? (
            <div
              role="group"
              aria-label={messages.chartLegendLabel}
              className="flex flex-wrap items-center justify-center gap-x-1 gap-y-1 text-xs"
              data-slot="bar-chart-legend"
              onPointerLeave={() => setLegendFocus(null)}
            >
              {seriesProp.map((entry, si) => {
                const on = !hidden.has(entry.key);
                return (
                  <TogglePrimitive
                    key={entry.key}
                    // The last series shown stays on: a chart of nothing says nothing.
                    disabled={on && series.length === 1}
                    pressed={on}
                    onPressedChange={(next) =>
                      setHidden((was) => {
                        const set = new Set(was);
                        if (next) set.delete(entry.key);
                        else set.add(entry.key);
                        return set;
                      })
                    }
                    onPointerEnter={() => on && setLegendFocus(entry.key)}
                    onFocus={() => on && setLegendFocus(entry.key)}
                    onBlur={() => setLegendFocus(null)}
                    className={cn(
                      "ok-focus-ring inline-flex cursor-pointer items-center gap-1.5 rounded-(--ok-radius-control) px-2 py-1 text-xs text-foreground outline-transparent",
                      "transition-opacity duration-(--ok-dur-hover) motion-reduce:transition-none",
                      !on && "opacity-50",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className="size-2.5 shrink-0 rounded-(--ok-radius-control-xs)"
                      style={{ background: allColors[si] }}
                    />
                    <span className={cn(!on && "line-through")}>{allLabels[si]}</span>
                  </TogglePrimitive>
                );
              })}
            </div>
          ) : null}
          <p className="sr-only" id={summaryId}>
            {count > 0
              ? messages.chartSummary(
                  messages.barChartName,
                  series.length,
                  count,
                  names[0] ?? "",
                  names[count - 1] ?? "",
                )
              : messages.barChartName}
          </p>
          <p className="sr-only" id={hintId}>
            {messages.barChartHint}
          </p>
          <div aria-live="polite" aria-atomic="true" className="sr-only" role="status">
            {announcement}
          </div>
          {!loading && count > 0 ? (
            <div className="sr-only">
              <table>
                <caption>{messages.chartDataTableCaption}</caption>
                <thead>
                  <tr>
                    <th scope="col">{messages.barChartCategory}</th>
                    {seriesProp.map((entry, si) => (
                      <th key={entry.key} scope="col">
                        {allLabels[si]}
                      </th>
                    ))}
                    {stacked ? <th scope="col">{messages.barChartTotal}</th> : null}
                    {details.map((detail) => (
                      <th key={detail.label} scope="col">
                        {detail.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.map((row, ri) => (
                    <tr key={ri}>
                      <th scope="row">{names[ri]}</th>
                      {itemsOf(ri, true).map((item) => (
                        <td key={item.key}>
                          {item.value === null ? messages.chartNoValue : item.text}
                        </td>
                      ))}
                      {stacked ? (
                        <td>
                          {format(
                            seriesProp.reduce((sum, entry) => {
                              const value = row[entry.key];
                              return sum + (isFiniteNumber(value) ? value : 0);
                            }, 0),
                          )}
                        </td>
                      ) : null}
                      {details.map((detail) => {
                        const found = detailsOf(row).find((entry) => entry.label === detail.label);
                        return <td key={detail.label}>{found?.text ?? ""}</td>;
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </div>
      </LazyMotion>
    </MotionConfig>
  );
}

type BarChartLoadingProps = Omit<BarChartProps, "data" | "series" | "x" | "loading"> & {
  /** How many placeholder bars to draw. 12 by default. */
  bars?: number;
};

/** A placeholder to draw until the data arrives: the same as a `BarChart` with `loading` on and no data. */
function BarChartLoading({ bars = LOADING_BARS, ...props }: BarChartLoadingProps) {
  const data = React.useMemo(
    () => Array.from({ length: bars }, (_, index) => ({ n: index })),
    [bars],
  );
  return <BarChart data={data} loading series={[{ key: "n" }]} x="n" {...props} />;
}

export { BarChart, BarChartLoading };
export type {
  BarChartPlot,
  BarArea,
  BarAxes,
  BarChartLoadingProps,
  BarChartProps,
  BarDeadline,
  BarDepth,
  BarDetail,
  BarGrid,
  BarReference,
  BarSeries,
  BarTick,
  BarTooltipContext,
  BarTooltipItem,
  BarTrend,
  BarValueLabels,
  BarWeekends,
  BarWhisker,
};
