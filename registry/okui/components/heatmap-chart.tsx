// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  animate,
  domAnimation,
  LazyMotion,
  MotionConfig,
  type MotionValue,
  type Transition,
  useMotionValue,
  useMotionValueEvent,
} from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";
import { createPortal } from "react-dom";

import { renderPatternPreset } from "@/components/okui/chart-patterns";
import {
  HeatmapContext,
  type HeatmapContextValue,
  HeatmapFocusContext,
  HeatmapInteractionBoundary,
  HeatmapInteractionProvider,
  HeatmapInteractionRoot,
  type HeatmapLayout,
  HeatmapMarkPattern,
  type HeatmapPhase,
  type HeatmapInteractionContextValue,
  type HeatmapRevealMode,
  type HeatmapRowOpacity,
  HeatmapScrollContext,
  type HeatmapShape,
  heatmapShapeRadius,
  type HeatmapStatus,
  type HeatmapTooltipData,
  isDrawn,
  useHeatmap,
  useHeatmapInteraction,
  useHeatmapInteractionOptional,
  useHeatmapWords,
  useSurface,
} from "@/components/okui/heatmap-chart-context";
import { HeatmapDayButtons } from "@/components/okui/heatmap-chart-days";
import { HeatmapLegend } from "@/components/okui/heatmap-chart-legend";
import { HeatmapTooltip } from "@/components/okui/heatmap-chart-tooltip";
import { useLocale, useMessages } from "@/hooks/okui/use-messages";
import { type DirProp, type Direction, type Margin } from "@/lib/okui/chart-core";
import { usePrefersReducedMotion } from "@/lib/okui/chart-motion";
import { heatColor, type HeatTone } from "@/lib/okui/heat";
import {
  buildHeatmapDayColumns,
  buildHeatmapSeparatorGradientStops,
  filterHeatmapColumns,
  formatHeatmapDay,
  generateHeatmapSkeletonFromTarget,
  getHeatmapColumnMonthAnchor,
  getHeatmapColumnXOffset,
  getHeatmapDayLabels,
  getHeatmapLevel,
  getHeatmapPlotInnerWidth,
  getHeatmapSeparatorCount,
  getHeatmapSeparatorLineY,
  getHeatmapSeparatorX,
  getHeatmapShade,
  HEATMAP_DEFAULT_ENTER_DURATION_MS,
  HEATMAP_DEFAULT_LEVEL_STYLES,
  HEATMAP_DEFAULT_LOADING_CELL_MAX_OPACITY,
  HEATMAP_DEFAULT_LOADING_CELL_RANDOMNESS,
  HEATMAP_LOADING_BASE_CELL_OPACITY,
  HEATMAP_LOADING_CHART_OPACITY,
  HEATMAP_LOADING_CONCEAL_MS,
  type HeatmapBin,
  type HeatmapCellAt,
  type HeatmapColumn,
  type HeatmapDayData,
  type HeatmapDisplayRange,
  type HeatmapLevelStyles,
  type HeatmapMark,
  type HeatmapRectCell,
  type HeatmapSeparatorGradient,
  type HeatmapSeparatorParsedConfig,
  type HeatmapSeparatorGroupBy,
  type HeatmapSeparatorLayout,
  type HeatmapSeparatorStrokeStyle,
  type HeatmapSplit,
  type HeatmapWeekStartDay,
  type HeatmapYAxisLabelFormat,
  type HeatmapYAxisTickFilter,
  heatmapLevelCellFillOpacity,
  heatmapLevelPatternRenderOptions,
  heatmapLoadingCellParticipates,
  heatmapLocaleWeekStart,
  heatmapRectCells,
  heatmapWaveDelayMs,
  isHeatmapCalendar,
  isHeatmapDayData,
  isHeatmapGhostBin,
  isHeatmapHoverEffectEnabled,
  isHeatmapLevelPattern,
  levelStylesFromColors,
  regroupHeatmapWeeks,
  resolveHeatmapDisplayRange,
  resolveHeatmapHoverStyle,
  resolveHeatmapRowOpacity,
  resolveHeatmapSeparatorLayout,
  resolveHeatmapSeparatorStrokeDasharray,
  resolveHeatmapWaveTiming,
  rotateHeatmapColumnBins,
  shouldShowHeatmapYAxisTick,
  stepHeatmapCell,
} from "@/lib/okui/heatmap-chart-core";
import { warnOnce } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";

// A heatmap chart: a column for each week, a row for each weekday, and each day shaded by its level.
// Give it data alone and it draws a whole calendar; give it parts to compose one: `HeatmapCells`,
// `HeatmapXAxis`, `HeatmapYAxis`, `HeatmapSeparator`, and `HeatmapTooltip` and `HeatmapLegend` from
// their own files. The weeks run from the start edge to the end edge, so in an Arabic page the first
// week is at the right.

/** The fill of a day with nothing in it, on a scale that is not the theme's chart scale. */
const EMPTY_DAY = "color-mix(in oklab, var(--foreground) 7%, transparent)";
/** The size of a swatch in the key the chart draws itself. */
const LEGEND_SWATCH = 12;

const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

// --- Size ------------------------------------------------------------------------------------------

type Size = { width: number; height: number };

/**
 * The layout size of an element, unaffected by CSS transforms. Measured before the first paint, then
 * followed with a ResizeObserver: the first change applies at once, and a burst after it is coalesced
 * to one update `debounce` milliseconds later.
 */
function useElementSize(ref: React.RefObject<HTMLElement | null>, debounce = 300): Size {
  const [size, setSize] = React.useState<Size>({ width: 0, height: 0 });
  useIsoLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const apply = () => {
      const style = getComputedStyle(element);
      // A box that is not rendered reports its width as written, `100%`, which is not a size.
      const px = (value: string, fallback: number) =>
        value.endsWith("px") ? Number.parseFloat(value) : fallback;
      const next = {
        width: px(style.width, element.clientWidth),
        height: px(style.height, element.clientHeight),
      };
      setSize((was) => (was.width === next.width && was.height === next.height ? was : next));
    };
    apply();
    if (typeof ResizeObserver === "undefined") return;
    let timeout: ReturnType<typeof setTimeout> | null = null;
    let trailing = false;
    const observer = new ResizeObserver(() => {
      if (debounce <= 0) {
        apply();
        return;
      }
      if (timeout !== null) {
        trailing = true;
        return;
      }
      apply();
      const flush = () => {
        if (trailing) {
          trailing = false;
          apply();
          timeout = setTimeout(flush, debounce);
          return;
        }
        timeout = null;
      };
      timeout = setTimeout(flush, debounce);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      if (timeout !== null) clearTimeout(timeout);
    };
  }, [ref, debounce]);
  return size;
}

// --- Loading label ---------------------------------------------------------------------------------

const SHIMMER_GRADIENT =
  "linear-gradient(90deg, var(--muted-foreground) 0%, var(--muted-foreground) 40%, var(--foreground) 50%, var(--muted-foreground) 60%, var(--muted-foreground) 100%)";
const SHIMMER_DURATION = 1.5;
const LOADING_LABEL_EXIT_S = 0.45;
const LOADING_LABEL_EXIT_Y_PX = 30;

/** A highlight that sweeps across the text in the reading direction. */
function ShimmeringText({ text, rtl, still }: { text: string; rtl: boolean; still: boolean }) {
  const from = rtl ? "0% 0%" : "100% 0%";
  const to = rtl ? "100% 0%" : "0% 0%";
  return (
    <m.span
      animate={still ? { backgroundPosition: to } : { backgroundPosition: [from, to] }}
      className="inline-block leading-none font-medium whitespace-nowrap select-none"
      initial={{ backgroundPosition: from }}
      style={{
        backgroundImage: SHIMMER_GRADIENT,
        backgroundSize: "300% 100%",
        backgroundRepeat: "no-repeat",
        backgroundClip: "text",
        WebkitBackgroundClip: "text",
        color: "transparent",
        WebkitTextFillColor: "transparent",
      }}
      transition={
        still
          ? { duration: SHIMMER_DURATION * 0.5, ease: "easeOut" }
          : {
              duration: SHIMMER_DURATION,
              ease: "easeInOut",
              repeat: Number.POSITIVE_INFINITY,
              repeatType: "loop",
              repeatDelay: SHIMMER_DURATION * 0.4,
            }
      }
    >
      {text}
    </m.span>
  );
}

function LoadingLabel({ text, exiting, rtl }: { text: string; exiting: boolean; rtl: boolean }) {
  const reduced = usePrefersReducedMotion();
  return (
    <m.div
      animate={{
        y: exiting ? LOADING_LABEL_EXIT_Y_PX : 0,
        opacity: exiting ? 0 : 1,
        filter: exiting ? "blur(2px)" : "blur(0px)",
      }}
      className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm"
      initial={false}
      role="status"
      transition={{ duration: LOADING_LABEL_EXIT_S, ease: [0.85, 0, 0.15, 1] }}
    >
      <ShimmeringText rtl={rtl} still={reduced} text={text} />
    </m.div>
  );
}

// --- Root ------------------------------------------------------------------------------------------

type HeatmapChartProps = {
  /**
   * Week columns, one for each week or category with its row bins inside, or a value for each day
   * that has one: a list of `{ date, value }`, or an object by date.
   */
  data: HeatmapColumn[] | HeatmapDayData;
  /** With a day list, shows that whole year. Without it the days span the data. */
  year?: number;
  /** With a day list, the first day shown, `"2026-01-01"`. With `to` it wins over `year`. */
  from?: string;
  /** With a day list, the last day shown. */
  to?: string;
  /** The visible time range: the week columns that overlap it are drawn. */
  xDomain?: [Date, Date];
  /** The number of columns cells are sized for when `xDomain` is set, so a cell keeps its size while you scrub. */
  sizingColumnCount?: number;
  /** `fluid`: the width sets square cells and the height hugs the grid. `fill`: cells fill the parent. */
  layout?: HeatmapLayout;
  /** The space round the plot, in logical sides. */
  margin?: Partial<Margin>;
  /** A fixed cell size in pixels: the grid keeps it and scrolls sideways when it is wider than its box. 0, the default, sizes cells to fit. */
  cellSize?: number;
  /** The space between cells in pixels. 3 for a chart with no parts, 2 with parts. */
  gap?: number;
  /** The shape of a day: sharp, the theme's own small radius, or round. */
  shape?: HeatmapShape;
  /** How many shades there are, the empty one included, from 2 to 9. 5 by default; `colors` and `levelStyles` set it by their length. */
  levels?: number;
  /** The value that takes the darkest shade. The largest by default for a day list; week columns without it count levels. */
  max?: number;
  /** `diverging` colors a day above zero with `tone` and below it with `negativeTone`, as strong as its size from zero. */
  scale?: "sequential" | "diverging";
  /** A tone of the theme for the shades, in place of the chart scale. `teal` above zero when diverging. */
  tone?: HeatTone;
  /** With `diverging`, the color below zero. `rose` by default. */
  negativeTone?: HeatTone;
  /** Your own color for each shade after the empty one, any CSS color, light to dark. */
  colors?: string[];
  /** Your own color for a value. */
  colorScale?: (count: number | null | undefined) => string;
  /** A color and an optional pattern for each level, the empty one first. It wins over `colors` and `tone`. */
  levelStyles?: HeatmapLevelStyles;
  /** Marks each shade with a pattern as well as a color: one kind for all, or a list with one for each shade after the empty one. */
  pattern?: HeatmapMark | HeatmapMark[];
  /** Writes the value in its day: every day, or those at or above the size you give. Set `cellSize` for room. */
  showValues?: boolean | number;
  /** How a value is written in the tooltip, the announcement and the table. */
  format?: (value: number) => string;
  /** How a value is written inside a cell. `format` by default. */
  formatCell?: (value: number) => string;
  /** Splits the weeks at each month or quarter. */
  separators?: HeatmapSplit;
  /** What shows at a split: more space only, or a line, solid or dashed. */
  separator?: "gap" | "solid" | "dashed";
  /** The line at a split fades out at its ends. */
  separatorFade?: boolean;
  /** With no parts, the day names down the side: all seven, Monday, Wednesday and Friday, or none. */
  weekdays?: "all" | "alternate" | "none";
  /** With no parts, the month names across the top. */
  monthLabels?: boolean;
  /** The Less to More key under the chart. With no parts it is `steps`, or none on a diverging scale. */
  legend?: false | "steps" | "gradient";
  /** The words at the two ends of that key. */
  legendLabels?: [React.ReactNode, React.ReactNode];
  /** With no parts, the label over the day pointed at. Give a function to write what it says. */
  tooltip?: boolean | ((cell: { date: string; value: number | undefined }) => React.ReactNode);
  /** How large the day pointed at grows. 1.2 with no parts, 1 with parts. */
  activeScale?: number;
  /** How strong the other days stay while one is pointed at. 1 with no parts, 0.3 with parts. */
  inactiveOpacity?: number;
  /** How strong rows are: one number, a number for each row from the top, or a rule by weekday, 0 for Sunday. */
  rowOpacity?: HeatmapRowOpacity;
  /** Makes the days buttons, one of which can be chosen. */
  selectable?: boolean;
  /** The chosen day, `"2026-03-14"`. */
  value?: string | null;
  /** The day chosen at the start. */
  defaultValue?: string | null;
  /** Called with the chosen day, or `null` when it is pressed again. */
  onValueChange?: (value: string | null) => void;
  /** Width over height of the box, as in CSS. */
  aspectRatio?: string;
  className?: string;
  /** `loading` shows a placeholder grid. */
  status?: HeatmapStatus;
  /** Words over the grid while loading, and `false` for none. "Loading" for a chart with no parts. */
  loadingLabel?: string | false;
  /** The sweep of the column wave in milliseconds, when there is no `enterTransition`. 1100 by default. */
  animationDuration?: number;
  /** The timing of the sweep: a tween gives its duration and curve, a spring its duration. */
  enterTransition?: Transition;
  /** Plays the reveal again when it changes. */
  revealSignature?: string;
  /** Scales the sweep. */
  enterStaggerScale?: number;
  /** Plays the reveal and the loading pulse. On by default; neither runs for people who ask for less motion. */
  animate?: boolean;
  /** The chart's opacity while loading. 1 by default. */
  loadingOpacity?: number;
  /** Pulses the cells while loading. On by default. */
  showLoadingCells?: boolean;
  /** The strongest a loading cell pulses to. 0.85 by default. */
  loadingCellMaxOpacity?: number;
  /** The share of cells that pulse, 0 to 1. 1 by default. */
  loadingCellRandomness?: number;
  /**
   * The first row of the grid, 0 for Sunday. Given, it rotates the rows of each column. Left out, the
   * grid starts on the first day of the page's language, and its weeks are regrouped to match.
   */
  weekStartsOn?: HeatmapWeekStartDay;
  /** `auto` reads the direction of the page. */
  dir?: DirProp;
  /** The language of the names and numbers. It is the language of the page by default. */
  locale?: string;
  /** The parts. Without any, the chart draws a whole calendar. */
  children?: React.ReactNode;
} & (
  | { "aria-label": string; "aria-labelledby"?: string }
  | { "aria-labelledby": string; "aria-label"?: string }
);

const DEFAULT_MARGIN: Margin = { top: 28, end: 16, bottom: 0, start: 40 };
// Arabic writes weekday names in full, so the axis asks for more room.
const ARABIC_MARGIN_START = 60;

function computeHeatmapDimensions({
  width,
  parentHeight,
  margin,
  columnCount,
  rowCount,
  binSize,
  layout,
  separator,
}: {
  width: number;
  parentHeight: number;
  margin: Margin;
  columnCount: number;
  rowCount: number;
  binSize: number;
  layout: HeatmapLayout;
  separator: Pick<HeatmapSeparatorLayout, "spacing" | "atColumns"> | null;
}) {
  const innerWidth = Math.max(width - margin.start - margin.end, 0);
  const availableHeight = Math.max(parentHeight - margin.top - margin.bottom, 0);
  const totalSpacing = getHeatmapSeparatorCount(separator) * (separator?.spacing ?? 0);

  let binWidth: number;
  let binHeight: number;

  if (binSize > 0) {
    binWidth = binSize;
    binHeight = binSize;
  } else if (layout === "fluid") {
    const cellSize = Math.max((innerWidth - totalSpacing) / columnCount, 0);
    binWidth = cellSize;
    binHeight = cellSize;
  } else {
    const cellSize = Math.min(
      Math.max((innerWidth - totalSpacing) / columnCount, 0),
      availableHeight / rowCount,
    );
    binWidth = cellSize;
    binHeight = cellSize;
  }

  const plotInnerWidth = getHeatmapPlotInnerWidth(columnCount, binWidth, separator);
  const innerHeight = rowCount * binHeight;
  const height =
    layout === "fluid"
      ? margin.top + innerHeight + margin.bottom
      : Math.max(parentHeight, margin.top + innerHeight + margin.bottom);
  const chartWidth =
    binSize > 0 && layout === "fluid" ? margin.start + plotInnerWidth + margin.end : width;

  return {
    binWidth,
    binHeight,
    innerWidth: plotInnerWidth,
    innerHeight,
    height,
    width: chartWidth,
  };
}

const SEPARATOR_MARKER = "__isHeatmapSeparator";

const isSeparatorElement = (child: React.ReactElement) => {
  const type = child.type as { [SEPARATOR_MARKER]?: boolean; displayName?: string };
  return type[SEPARATOR_MARKER] === true || type.displayName === "HeatmapSeparator";
};

/** The first `HeatmapSeparator` among the parts, or `null`. */
function findSeparator(children: React.ReactNode): React.ReactElement | null {
  let found: React.ReactElement | null = null;
  React.Children.forEach(children, (child) => {
    if (found || !React.isValidElement(child)) return;
    if (isSeparatorElement(child)) found = child;
    else found = findSeparator((child.props as { children?: React.ReactNode }).children);
  });
  return found;
}

const hasSeparator = (children: React.ReactNode) => findSeparator(children) !== null;

/** The config of the first `HeatmapSeparator` child. */
function resolveSeparatorConfig(children: React.ReactNode): HeatmapSeparatorParsedConfig | null {
  const separator = findSeparator(children);
  if (!separator) return null;
  const props = separator.props as {
    every?: number;
    groupBy?: HeatmapSeparatorGroupBy;
    spacing?: number;
  };
  const spacing = props.spacing ?? 0;
  if (props.groupBy && props.groupBy !== "every") return { groupBy: props.groupBy, spacing };
  if (props.every == null || props.every <= 0) return null;
  return { groupBy: "every", every: props.every, spacing };
}

type ColumnsOptions = {
  data: HeatmapColumn[] | HeatmapDayData;
  xDomain: [Date, Date] | undefined;
  weekStartsOnProp: HeatmapWeekStartDay | undefined;
  locale: string;
  year: number | undefined;
  from: string | undefined;
  to: string | undefined;
  split: HeatmapSplit;
};

const subscribeNothing = () => () => undefined;

/** False on the server and while the page hydrates, then true. */
function useMounted() {
  return React.useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false,
  );
}

const NO_WINDOW: HeatmapDisplayRange = { start: null, end: null };

/** The drawn columns, and what the grid hides. */
function useHeatmapColumns({
  data,
  xDomain,
  weekStartsOnProp,
  locale,
  year,
  from,
  to,
  split,
}: ColumnsOptions) {
  const weekStartsOn = weekStartsOnProp ?? heatmapLocaleWeekStart(locale);
  // A window that ends today depends on the day, which the page was not built on: it is read only
  // once the page has hydrated, so the server and the browser first write the same days.
  const mounted = useMounted();
  return React.useMemo(() => {
    if (isHeatmapDayData(data)) {
      const { columns, groups } = buildHeatmapDayColumns({
        data,
        year,
        from,
        to,
        weekStartsOn,
        split,
      });
      return {
        visible: filterHeatmapColumns(columns, xDomain),
        weekStartsOn,
        displayRange: NO_WINDOW,
        dataStart: columns[0]?.bins.find((bin) => !bin.ghost)?.date ?? null,
        // A time window moves the columns, so the blocks of a split no longer start where they did.
        groups: xDomain ? [] : groups,
        dayList: true,
      };
    }
    const filtered = filterHeatmapColumns(data, xDomain);
    // A chosen week start rotates the rows. The language's own start regroups real weeks.
    const regroup = weekStartsOnProp === undefined;
    const visible = regroup
      ? regroupHeatmapWeeks(filtered, weekStartsOn)
      : rotateHeatmapColumnBins(filtered, weekStartsOn);
    // The window is read from the source when the days were regrouped, as the new first column no
    // longer begins where a calendar grid does.
    const regrouped = regroup && weekStartsOn !== 0 && isHeatmapCalendar(filtered);
    const displayRange = mounted
      ? resolveHeatmapDisplayRange(regrouped ? filtered : visible)
      : NO_WINDOW;
    const dataStart = regrouped ? (filtered[0]?.bins[0]?.date ?? null) : null;
    return { visible, weekStartsOn, displayRange, dataStart, groups: [], dayList: false };
  }, [data, xDomain, weekStartsOn, weekStartsOnProp, year, from, to, split, mounted]);
}

/** What the parts read that does not come from the size of the box. */
type HeatmapSettings = Pick<
  HeatmapContextValue,
  | "colorScale"
  | "fillScale"
  | "levelStyles"
  | "belowStyles"
  | "levels"
  | "levelOf"
  | "valueText"
  | "shape"
  | "activeScale"
  | "inactiveOpacity"
  | "rowOpacity"
  | "showFrom"
  | "cellText"
  | "selectable"
  | "chosen"
  | "choose"
  | "cellSize"
  | "idPrefix"
  | "dir"
  | "locale"
  | "chartStatus"
  | "chartPhase"
  | "isLoaded"
  | "revealEpoch"
  | "animationDuration"
  | "enterTransition"
  | "enterStaggerScale"
  | "animateCells"
  | "loadingOpacity"
  | "showLoadingCells"
  | "loadingCellMaxOpacity"
  | "loadingCellRandomness"
  | "revealMode"
  | "loadingLabel"
  | "showLoadingLabel"
>;

type InnerProps = {
  settings: HeatmapSettings;
  columns: ReturnType<typeof useHeatmapColumns>;
  surfaceWidth: number;
  parentHeight: number;
  xDomain?: [Date, Date];
  sizingColumnCount?: number;
  margin: Margin;
  gap: number;
  layout: HeatmapLayout;
  separators: HeatmapSplit;
  separatorSpacing: number;
  label?: string;
  labelledby?: string;
  describedby: string;
  /** The separator the `separators` prop draws, when no child is one. */
  separatorPart: React.ReactNode;
  children: React.ReactNode;
};

function HeatmapChartInner({
  settings,
  columns,
  surfaceWidth,
  parentHeight,
  xDomain,
  sizingColumnCount,
  margin: marginProp,
  gap,
  layout,
  separators,
  separatorSpacing,
  label,
  labelledby,
  describedby,
  separatorPart,
  children,
}: InnerProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const hostRef = React.useRef<HTMLDivElement>(null);
  const [gutter, setGutter] = React.useState<HTMLDivElement | null>(null);
  const { visible, weekStartsOn, displayRange, dataStart, groups } = columns;
  const { cellSize, dir } = settings;
  const rtl = dir === "rtl";
  const scrolling = cellSize > 0;
  // A grid that scrolls keeps the weekday names beside it, so the plot starts at its own edge.
  const margin = React.useMemo(
    () => (scrolling ? { ...marginProp, start: 0 } : marginProp),
    [marginProp, scrolling],
  );

  const visibleColumnCount = Math.max(visible.length, 1);
  const columnCount =
    xDomain && sizingColumnCount != null ? Math.max(sizingColumnCount, 1) : visibleColumnCount;
  const rowCount = Math.max(visible[0]?.bins.length ?? 7, 1);

  const separatorLayout = React.useMemo(() => {
    const fromChild = resolveSeparatorConfig(children);
    const spacing = fromChild?.spacing ?? separatorSpacing;
    // A split day list has its blocks already.
    if (groups.length > 0) {
      return {
        spacing,
        atColumns: groups.map((group) => group.startColumnIndex).filter((index) => index > 0),
        groups,
      };
    }
    const config =
      fromChild ??
      (separators === "none" ? null : { groupBy: separators, spacing: separatorSpacing });
    return resolveHeatmapSeparatorLayout(config, visible, dataStart);
  }, [children, separators, separatorSpacing, groups, visible, dataStart]);

  const {
    binWidth,
    binHeight,
    innerWidth,
    innerHeight,
    height,
    width: chartWidth,
  } = computeHeatmapDimensions({
    width: surfaceWidth,
    parentHeight,
    margin,
    columnCount,
    rowCount,
    binSize: cellSize,
    layout,
    separator: separatorLayout,
  });
  const plotLeft = rtl ? chartWidth - margin.start - innerWidth : margin.start;

  const xScale = React.useCallback(
    (columnIndex: number) =>
      columnIndex * binWidth + getHeatmapColumnXOffset(columnIndex, separatorLayout),
    [binWidth, separatorLayout],
  );
  const yScale = React.useCallback((rowIndex: number) => rowIndex * binHeight, [binHeight]);

  // The box cells are placed in: the whole grid when it scrolls.
  const boxWidth = scrolling ? chartWidth : surfaceWidth;
  // The same object while nothing in it changes, so a parent that re-renders does not stop the wave.
  const value = React.useMemo<HeatmapContextValue>(
    () => ({
      ...settings,
      data: visible,
      width: chartWidth,
      height,
      surfaceWidth: boxWidth,
      innerWidth,
      innerHeight,
      margin,
      plotLeft,
      binWidth,
      binHeight,
      gap,
      weekStartsOn,
      xScale,
      yScale,
      separatorLayout,
      displayRange,
      isReady: chartWidth >= 10 && height >= 10,
      rtl,
      containerRef,
      hostRef,
      gutter,
    }),
    [
      settings,
      visible,
      chartWidth,
      height,
      boxWidth,
      innerWidth,
      innerHeight,
      margin,
      plotLeft,
      binWidth,
      binHeight,
      gap,
      weekStartsOn,
      xScale,
      yScale,
      separatorLayout,
      displayRange,
      rtl,
      gutter,
    ],
  );

  // Nothing is drawn before the box is measured, so the server writes the same as the first paint.
  if (surfaceWidth < 10 || chartWidth < 10 || height < 10) return null;

  const surface = (
    <HeatmapChartSurface
      describedby={describedby}
      label={label}
      labelledby={labelledby}
      layout={layout}
    >
      {separatorPart}
      {children}
    </HeatmapChartSurface>
  );

  return (
    <HeatmapContext.Provider value={value}>
      {scrolling ? (
        <HeatmapScroller gutterRef={setGutter} gutterWidth={marginProp.start} hostRef={hostRef}>
          {surface}
        </HeatmapScroller>
      ) : (
        surface
      )}
    </HeatmapContext.Provider>
  );
}

const EDGE_FADE = 28;

/** The box a fixed cell size scrolls in, with the weekday names standing still at its start. */
function HeatmapScroller({
  gutterRef,
  gutterWidth,
  hostRef,
  children,
}: {
  gutterRef: (element: HTMLDivElement | null) => void;
  gutterWidth: number;
  hostRef: React.RefObject<HTMLDivElement | null>;
  children: React.ReactNode;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [scroll, setScroll] = React.useState({ moved: 0, start: 0, end: 0 });
  const { width, rtl } = useHeatmap();

  const measure = React.useCallback(() => {
    const box = ref.current;
    if (!box) return;
    const moved = Math.abs(box.scrollLeft);
    const rest = Math.max(0, box.scrollWidth - box.clientWidth - moved);
    // The mask is drawn from the screen edges, so start and end swap in an RTL page.
    const next = { moved, start: rtl ? rest : moved, end: rtl ? moved : rest };
    setScroll((was) =>
      was.moved === next.moved && was.start === next.start && was.end === next.end ? was : next,
    );
  }, [rtl]);

  React.useEffect(() => {
    measure();
    const box = ref.current;
    if (!box || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, [measure, width]);

  const edge = (hidden: number) => (hidden > 1 ? EDGE_FADE : 0);
  const mask =
    scroll.start > 1 || scroll.end > 1
      ? `linear-gradient(to right, transparent, var(--foreground) ${edge(scroll.start)}px, var(--foreground) calc(100% - ${edge(scroll.end)}px), transparent)`
      : undefined;

  return (
    <HeatmapScrollContext.Provider value={scroll.moved}>
      <div
        className="relative flex w-fit max-w-full"
        data-slot="heatmap-chart-scroll"
        ref={hostRef}
      >
        {gutterWidth > 0 ? (
          <div
            aria-hidden="true"
            className="relative mt-0.5 shrink-0"
            ref={gutterRef}
            style={{ width: gutterWidth }}
          />
        ) : null}
        <div
          className="min-w-0 overflow-x-auto p-0.5 pb-2"
          onScroll={measure}
          ref={ref}
          style={{ maskImage: mask, WebkitMaskImage: mask }}
        >
          {children}
        </div>
      </div>
    </HeatmapScrollContext.Provider>
  );
}

function HeatmapChartSurface({
  layout,
  label,
  labelledby,
  describedby,
  children,
}: {
  layout: HeatmapLayout;
  label?: string;
  labelledby?: string;
  describedby: string;
  children: React.ReactNode;
}) {
  const {
    containerRef,
    data,
    height,
    width,
    plotLeft,
    margin,
    binWidth,
    binHeight,
    xScale,
    yScale,
    gap,
    displayRange,
    idPrefix,
    rtl,
    locale,
    levels,
    levelOf,
    valueText,
    selectable,
    cellSize,
    chartStatus,
    chartPhase,
    loadingOpacity,
    loadingLabel,
    showLoadingLabel,
  } = useHeatmap();
  const { clearInteraction, setHoveredCell, setHoveredLegendLevel, setTooltipData } =
    useHeatmapInteraction();
  const messages = useMessages();
  const words = useHeatmapWords(locale);
  const [focus, setFocus] = React.useState<HeatmapCellAt | null>(null);
  const [announcement, setAnnouncement] = React.useState("");
  const ready = chartStatus === "ready";
  const reducedOpacity =
    chartPhase === "loading" || chartPhase === "exitingReady" ? loadingOpacity : 1;
  const rowCount = data[0]?.bins.length ?? 7;
  // Days that are buttons take the keyboard themselves.
  const cursor = ready && !selectable;

  const drawn = (cell: HeatmapCellAt) => isDrawn(data[cell.column]?.bins[cell.row], displayRange);

  function show(cell: HeatmapCellAt | null) {
    setFocus(cell);
    setHoveredLegendLevel(null);
    const bin = cell ? data[cell.column]?.bins[cell.row] : undefined;
    if (!cell || !bin) {
      setHoveredCell(null);
      setTooltipData(null);
      setAnnouncement("");
      return;
    }
    setHoveredCell(cell);
    setTooltipData({
      column: cell.column,
      row: cell.row,
      count: bin.count,
      date: bin.date,
      level: levelOf(bin.count),
      missing: bin.missing,
      x: margin.start + xScale(cell.column) + binWidth / 2,
      y: margin.top + yScale(cell.row) + gap + binHeight / 2,
    });
    setAnnouncement(
      messages.heatmapChartAnnouncement(
        words.weekday(bin.date),
        words.date(bin.date),
        valueText(bin),
        messages.heatmapChartLevel(levelOf(bin.count), levels - 1),
      ),
    );
  }

  // A grid that scrolls follows the day the keyboard is on.
  React.useEffect(() => {
    if (!focus || cellSize <= 0) return;
    containerRef.current
      ?.querySelector("[data-slot=heatmap-chart-focus]")
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [focus, cellSize, containerRef]);

  const edgeCell = (last: boolean): HeatmapCellAt | null => {
    const columns = data.map((_, column) => column);
    const rows = Array.from({ length: rowCount }, (_, row) => row);
    if (last) {
      columns.reverse();
      rows.reverse();
    }
    for (const column of columns) {
      for (const row of rows) if (drawn({ column, row })) return { column, row };
    }
    return null;
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!cursor) return;
    if (event.key === "Escape") {
      if (!focus) return;
      event.preventDefault();
      event.stopPropagation();
      show(null);
      return;
    }
    const moves = {
      ArrowUp: "up",
      ArrowDown: "down",
      ArrowLeft: rtl ? "next" : "previous",
      ArrowRight: rtl ? "previous" : "next",
    } as const;
    if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      show(edgeCell(event.key === "End"));
    } else if (event.key in moves) {
      event.preventDefault();
      if (!focus) show(edgeCell(false));
      else {
        const move = moves[event.key as keyof typeof moves];
        show(stepHeatmapCell(focus, move, data.length, rowCount, drawn));
      }
    }
  };

  const onFocus = (event: React.FocusEvent<HTMLDivElement>) => {
    // Only a keyboard arrival picks a day: a click focuses the box too, and the pointer does the rest.
    if (!cursor || focus || event.target !== event.currentTarget) return;
    if (!event.currentTarget.matches(":focus-visible")) return;
    show(edgeCell(false));
  };

  const onBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
    if (focus) show(null);
  };

  return (
    <div
      ref={containerRef}
      role="group"
      tabIndex={cursor ? 0 : -1}
      aria-label={label}
      aria-labelledby={labelledby}
      aria-describedby={describedby}
      aria-roledescription={messages.chartRoleDescription}
      aria-busy={!ready || undefined}
      data-slot="heatmap-chart-plot"
      className={cn(
        "ok-focus-ring relative w-full rounded-(--ok-radius-control) outline-transparent select-none",
        layout === "fill" && "h-full",
      )}
      // The keyboard holds its day while the pointer goes by.
      onPointerLeave={focus ? undefined : clearInteraction}
      onKeyDown={onKeyDown}
      onFocus={onFocus}
      onBlur={onBlur}
      style={{ opacity: reducedOpacity, width: cellSize > 0 ? width : undefined }}
    >
      <svg
        aria-hidden="true"
        className="overflow-visible"
        focusable="false"
        height={height}
        style={{ direction: "ltr" }}
        width={width}
      >
        <HeatmapPatternDefs idPrefix={idPrefix} />
        <g transform={`translate(${plotLeft},${margin.top})`}>
          <HeatmapFocusContext.Provider value={focus}>{children}</HeatmapFocusContext.Provider>
        </g>
      </svg>
      {selectable && ready ? <HeatmapDayButtons /> : null}
      {showLoadingLabel && loadingLabel?.trim() ? (
        <div
          className="pointer-events-none absolute"
          style={{
            top: margin.top,
            insetInlineStart: margin.start,
            width: Math.max(width - margin.start - margin.end, 0),
            height: Math.max(height - margin.top - margin.bottom, 0),
          }}
        >
          <LoadingLabel exiting={chartPhase !== "loading"} rtl={rtl} text={loadingLabel} />
        </div>
      ) : null}
      <div aria-live="polite" aria-atomic="true" className="sr-only" role="status">
        {announcement}
      </div>
    </div>
  );
}

/** The id of a level's pattern, above or below zero. */
const patternId = (prefix: string, level: number, below: boolean) =>
  `${prefix}-${below ? "below" : "level"}-${level}`;

function HeatmapPatternDefs({ idPrefix }: { idPrefix: string }) {
  const { levelStyles, belowStyles, levels } = useHeatmap();
  const nodes = [false, true].flatMap((below) =>
    (below ? (belowStyles ?? []) : levelStyles).flatMap((style, level) => {
      const id = patternId(idPrefix, level, below);
      if (style.mark && style.mark !== "none") {
        return [
          <HeatmapMarkPattern
            empty={levelStyles[0]!.color}
            id={id}
            key={id}
            level={level}
            levels={levels}
            style={style}
          />,
        ];
      }
      if (!isHeatmapLevelPattern(style) || !style.pattern) return [];
      const node = renderPatternPreset(style.pattern, id, heatmapLevelPatternRenderOptions(style));
      return node ? [<React.Fragment key={id}>{node}</React.Fragment>] : [];
    }),
  );
  return nodes.length === 0 ? null : <defs>{nodes}</defs>;
}

function useHeatmapLifecycle({
  chartStatus,
  animationDuration,
  revealSignature,
  animateCells,
  revealDurationMs,
}: {
  chartStatus: HeatmapStatus;
  animationDuration: number;
  revealSignature: string;
  animateCells: boolean;
  /** How long the reveal lasts: the whole column wave. */
  revealDurationMs: number;
}) {
  const animateEnter = animateCells && animationDuration > 0;
  const enters = animateEnter && chartStatus === "ready";

  // The mount state already holds the enter reveal.
  const [chartPhase, setChartPhase] = React.useState<HeatmapPhase>(() =>
    enters ? "revealing" : chartStatus,
  );
  const [isLoaded, setIsLoaded] = React.useState(() => !animateEnter);
  const [revealEpoch, setRevealEpoch] = React.useState(() => (enters ? 1 : 0));
  const [revealMode, setRevealMode] = React.useState<HeatmapRevealMode>(() =>
    enters ? "enter" : null,
  );

  // Changes of props are applied during render ("store previous props in state"), one render each.
  const [prev, setPrev] = React.useState({
    chartStatus,
    animateEnter,
    animationDuration,
    revealSignature,
  });

  if (
    prev.chartStatus !== chartStatus ||
    prev.animateEnter !== animateEnter ||
    prev.animationDuration !== animationDuration ||
    prev.revealSignature !== revealSignature
  ) {
    setPrev({ chartStatus, animateEnter, animationDuration, revealSignature });

    // Loading to ready, and ready to loading.
    if (prev.chartStatus !== chartStatus) {
      if (chartStatus === "ready" && prev.chartStatus === "loading") {
        setRevealMode("fromLoading");
        setIsLoaded(false);
        setChartPhase("revealing");
      } else if (chartStatus === "loading" && prev.chartStatus === "ready") {
        setRevealMode(null);
        setIsLoaded(false);
        setChartPhase("exitingReady");
      }
    }

    if (!animateEnter) {
      // Nothing to play: go to rest.
      setIsLoaded(true);
      setChartPhase(chartStatus);
    } else if (chartStatus === "ready" && chartPhase === "ready") {
      // A replay while at rest.
      setRevealMode("enter");
      setRevealEpoch((epoch) => epoch + 1);
      setIsLoaded(false);
      setChartPhase("revealing");
    }
  }

  React.useEffect(() => {
    if (chartPhase !== "exitingReady") return;
    const timer = window.setTimeout(() => setChartPhase("loading"), HEATMAP_LOADING_CONCEAL_MS);
    return () => window.clearTimeout(timer);
  }, [chartPhase]);

  React.useEffect(() => {
    if (!animateEnter || chartPhase !== "revealing") return;
    // A small buffer: cells mount a frame after the box is measured.
    const timer = window.setTimeout(() => {
      setIsLoaded(true);
      setChartPhase("ready");
      setRevealMode(null);
    }, revealDurationMs + 100);
    return () => window.clearTimeout(timer);
  }, [animateEnter, revealDurationMs, chartPhase, revealEpoch]);

  return { chartPhase, isLoaded, revealEpoch, revealMode };
}

/** The line a `separators` split draws, and the same line faded out at its ends. */
const SPLIT_LINE = "color-mix(in oklab, var(--border-strong) 70%, transparent)";
const SPLIT_FADE: HeatmapSeparatorGradient = {
  from: SPLIT_LINE,
  via: SPLIT_LINE,
  to: SPLIT_LINE,
  fromOpacity: 0,
  toOpacity: 0,
};
/** The height of a row of quarter names, under the month names. */
const QUARTER_ROW = 18;

function HeatmapChart({
  data,
  year,
  from,
  to,
  xDomain,
  sizingColumnCount,
  layout = "fluid",
  margin: marginProp,
  cellSize = 0,
  gap: gapProp,
  shape: shapeProp,
  levels: levelsProp = 5,
  max: maxProp,
  scale = "sequential",
  tone,
  negativeTone = "rose",
  colors,
  colorScale: colorScaleProp,
  levelStyles: levelStylesProp,
  pattern = "none",
  showValues = false,
  format,
  formatCell,
  separators = "none",
  separator = "gap",
  separatorFade = false,
  weekdays = "alternate",
  monthLabels = true,
  legend: legendProp,
  legendLabels,
  tooltip = true,
  activeScale: activeScaleProp,
  inactiveOpacity: inactiveOpacityProp,
  rowOpacity,
  selectable = false,
  value,
  defaultValue = null,
  onValueChange,
  aspectRatio,
  className,
  status = "ready",
  loadingLabel: loadingLabelProp,
  animationDuration = HEATMAP_DEFAULT_ENTER_DURATION_MS,
  enterTransition,
  revealSignature = "",
  enterStaggerScale = 1,
  animate: animateProp = true,
  loadingOpacity = HEATMAP_LOADING_CHART_OPACITY,
  showLoadingCells = true,
  loadingCellMaxOpacity = HEATMAP_DEFAULT_LOADING_CELL_MAX_OPACITY,
  loadingCellRandomness = HEATMAP_DEFAULT_LOADING_CELL_RANDOMNESS,
  weekStartsOn,
  dir: dirProp = "auto",
  locale: localeProp,
  children,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
}: HeatmapChartProps) {
  const messages = useMessages();
  const language = useLocale();
  const locale = localeProp ?? language;
  const words = useHeatmapWords(locale);
  const reduced = usePrefersReducedMotion();
  const animateCells = animateProp && !reduced;
  const id = React.useId();
  const measureRef = React.useRef<HTMLDivElement>(null);
  const { width, height } = useElementSize(measureRef);
  // With no parts given, the chart draws a whole calendar of its own.
  const builtIn = React.Children.count(children) === 0;
  const diverging = scale === "diverging";
  const gap = gapProp ?? (builtIn ? 3 : 2);
  const shape = shapeProp ?? (builtIn ? "rounded" : undefined);
  const legend = legendProp ?? (builtIn && !diverging ? "steps" : false);
  const loadingLabel =
    loadingLabelProp === false
      ? undefined
      : (loadingLabelProp ?? (builtIn ? messages.heatmapLoading : undefined));

  const [autoDir, setAutoDir] = React.useState<Direction>("ltr");
  useIsoLayoutEffect(() => {
    if (dirProp !== "auto" || !measureRef.current) return;
    setAutoDir(getComputedStyle(measureRef.current).direction === "rtl" ? "rtl" : "ltr");
  }, [dirProp]);
  const dir: Direction = dirProp === "auto" ? autoDir : dirProp;

  React.useEffect(() => {
    if (!ariaLabel && !ariaLabelledby) warnOnce("heatmapChartNeedsName");
  }, [ariaLabel, ariaLabelledby]);

  // The same object while the sides are the same, so a re-render does not stop the wave.
  const arabic = locale.startsWith("ar");
  const quarterRow = separators === "quarter" ? QUARTER_ROW : 0;
  const base: Margin = builtIn
    ? {
        top: (monthLabels ? 20 : 4) + quarterRow,
        end: 4,
        bottom: 4,
        // The shortest names take little room, and Arabic writes the others in full.
        start: weekdays === "none" ? 0 : weekdays === "all" ? 24 : arabic ? 60 : 36,
      }
    : {
        ...DEFAULT_MARGIN,
        top: DEFAULT_MARGIN.top + quarterRow,
        start: arabic ? ARABIC_MARGIN_START : DEFAULT_MARGIN.start,
      };
  const top = marginProp?.top ?? base.top;
  const end = marginProp?.end ?? base.end;
  const bottom = marginProp?.bottom ?? base.bottom;
  const start = marginProp?.start ?? base.start;
  const margin = React.useMemo(() => ({ top, end, bottom, start }), [top, end, bottom, start]);

  const columns = useHeatmapColumns({
    data,
    xDomain,
    weekStartsOnProp: weekStartsOn,
    locale,
    year,
    from,
    to,
    split: separators,
  });
  const { visible, displayRange, dayList } = columns;
  // Every drawn day, for the levels, the table and the summary.
  const days = React.useMemo(
    () =>
      visible
        .flatMap((column) => column.bins)
        .filter((bin) => isDrawn(bin, displayRange))
        .sort((a, b) => a.date.getTime() - b.date.getTime()),
    [visible, displayRange],
  );

  // A day list, or a scale that goes both ways, is shaded by each value's share of the largest.
  const max =
    maxProp ??
    (dayList || diverging
      ? days.reduce(
          (largest, bin) => Math.max(largest, diverging ? Math.abs(bin.count) : bin.count),
          0,
        )
      : undefined);
  const levels =
    levelStylesProp?.length ??
    (colors ? colors.length + 1 : Math.min(9, Math.max(2, Math.round(levelsProp))));
  const levelOf = React.useCallback(
    (amount: number) => getHeatmapLevel(diverging ? Math.abs(amount) : amount, levels, max),
    [diverging, levels, max],
  );

  const { levelStyles, belowStyles } = React.useMemo(() => {
    const marked = (styles: HeatmapLevelStyles): HeatmapLevelStyles =>
      styles.map((style, level) => {
        const mark = Array.isArray(pattern) ? (pattern[level - 1] ?? "none") : pattern;
        return level === 0 || mark === "none" ? style : { ...style, mark: mark as HeatmapMark };
      });
    // The theme's tone, from the page's background up.
    const ramp = (heat: HeatTone): HeatmapLevelStyles =>
      Array.from({ length: levels }, (_, level) => ({
        color: level === 0 ? EMPTY_DAY : heatColor(getHeatmapShade(level, levels), heat),
      }));
    const dither = Array.isArray(pattern) ? pattern.includes("dither") : pattern === "dither";
    const own =
      levelStylesProp ??
      (colors
        ? levelStylesFromColors([EMPTY_DAY, ...colors])
        : tone || diverging || dither || levels !== 5
          ? ramp(tone ?? (diverging ? "teal" : "accent"))
          : HEATMAP_DEFAULT_LEVEL_STYLES);
    return {
      levelStyles: marked(own),
      belowStyles: diverging ? marked(ramp(negativeTone)) : null,
    };
  }, [levelStylesProp, colors, tone, negativeTone, diverging, levels, pattern]);

  const styleOf = React.useCallback(
    (amount: number) => {
      const below = diverging && amount < 0;
      const level = levelOf(amount);
      const styles = below ? belowStyles! : levelStyles;
      return { style: styles[level] ?? styles[0]!, level, below };
    },
    [diverging, levelOf, belowStyles, levelStyles],
  );
  const colorScale = React.useCallback(
    (count: number | null | undefined) =>
      colorScaleProp ? colorScaleProp(count) : styleOf(count ?? 0).style.color,
    [colorScaleProp, styleOf],
  );
  const fillScale = React.useCallback(
    (count: number | null | undefined) => {
      if (colorScaleProp) return colorScaleProp(count);
      const { style, level, below } = styleOf(count ?? 0);
      const marked = style.mark && style.mark !== "none";
      return marked || isHeatmapLevelPattern(style)
        ? `url(#${patternId(id, level, below)})`
        : style.color;
    },
    [colorScaleProp, styleOf, id],
  );

  /** A number as the page writes it: the given `format`, or plain digits. */
  const write = React.useCallback(
    (amount: number) => (format ? format(amount) : words.number(amount)),
    [format, words],
  );
  const valueText = React.useCallback(
    (bin: Pick<HeatmapBin, "count" | "missing">) => {
      if (bin.missing) return messages.heatmapNoData;
      return format || dayList ? write(bin.count) : words.contributions(bin.count);
    },
    [messages, format, dayList, write, words],
  );

  const [ownValue, setOwnValue] = React.useState<string | null>(defaultValue);
  const chosen = value !== undefined ? value : ownValue;
  const choose = React.useCallback(
    (day: string | null) => {
      setOwnValue(day);
      onValueChange?.(day);
    },
    [onValueChange],
  );

  const revealDurationMs = resolveHeatmapWaveTiming({
    animationDurationMs: animationDuration,
    enterTransition,
    enterStaggerScale,
    columnCount: visible.length,
    rowCount: visible[0]?.bins.length ?? 7,
  }).totalMs;

  const { chartPhase, isLoaded, revealEpoch, revealMode } = useHeatmapLifecycle({
    chartStatus: status,
    animationDuration,
    revealSignature,
    animateCells,
    revealDurationMs,
  });

  const showLoadingLabel = Boolean(
    loadingLabel?.trim() &&
    status === "loading" &&
    (chartPhase === "loading" || chartPhase === "exitingReady"),
  );

  const settings = React.useMemo<HeatmapSettings>(
    () => ({
      colorScale,
      fillScale,
      levelStyles,
      belowStyles,
      levels,
      levelOf,
      valueText,
      shape,
      // A whole calendar grows the day pointed at, and leaves the others as strong.
      activeScale: activeScaleProp ?? (builtIn ? 1.2 : undefined),
      inactiveOpacity: inactiveOpacityProp ?? (builtIn ? 1 : undefined),
      rowOpacity,
      showFrom: showValues === true ? 0 : showValues === false ? Infinity : showValues,
      cellText: formatCell ?? write,
      selectable,
      chosen,
      choose,
      cellSize,
      idPrefix: id,
      dir,
      locale,
      chartStatus: status,
      chartPhase,
      isLoaded,
      revealEpoch,
      animationDuration,
      enterTransition,
      enterStaggerScale,
      animateCells,
      loadingOpacity,
      showLoadingCells,
      loadingCellMaxOpacity,
      loadingCellRandomness,
      revealMode,
      loadingLabel,
      showLoadingLabel,
    }),
    [
      colorScale,
      fillScale,
      levelStyles,
      belowStyles,
      levels,
      levelOf,
      valueText,
      shape,
      builtIn,
      activeScaleProp,
      inactiveOpacityProp,
      rowOpacity,
      showValues,
      formatCell,
      write,
      selectable,
      chosen,
      choose,
      cellSize,
      id,
      dir,
      locale,
      status,
      chartPhase,
      isLoaded,
      revealEpoch,
      animationDuration,
      enterTransition,
      enterStaggerScale,
      animateCells,
      loadingOpacity,
      showLoadingCells,
      loadingCellMaxOpacity,
      loadingCellRandomness,
      revealMode,
      loadingLabel,
      showLoadingLabel,
    ],
  );

  const parts = React.useMemo(
    () =>
      builtIn ? (
        <>
          <HeatmapCells />
          {monthLabels ? <HeatmapXAxis /> : null}
          {weekdays === "none" ? null : (
            <HeatmapYAxis
              labelFormat={weekdays === "all" ? "initial" : "full"}
              tickFilter={weekdays === "all" ? "all" : "alternate"}
            />
          )}
          {tooltip ? (
            <HeatmapTooltip content={typeof tooltip === "function" ? tooltip : undefined} />
          ) : null}
        </>
      ) : (
        children
      ),
    [builtIn, monthLabels, weekdays, tooltip, children],
  );

  // More space than between two cells, and more again when a line is drawn in it.
  const separatorSpacing = separators === "none" ? 0 : (separator === "gap" ? 4 : 12) + gap;
  const separatorPart = React.useMemo(
    () =>
      separators === "none" || hasSeparator(children) ? null : (
        <HeatmapSeparator
          gradient={separatorFade ? SPLIT_FADE : undefined}
          groupBy={separators}
          labelOffset={-QUARTER_ROW}
          showLabels={separators === "quarter"}
          spacing={separatorSpacing}
          stroke={SPLIT_LINE}
          strokeStyle={separator === "dashed" ? "dashed" : "solid"}
          strokeWidth={separator === "gap" ? 0 : 1}
        />
      ),
    [separators, separator, separatorFade, separatorSpacing, children],
  );

  const total = days.reduce((sum, bin) => sum + bin.count, 0);
  const summaryId = `${id}-summary`;
  const hintId = `${id}-hint`;
  const radius = heatmapShapeRadius(shape, LEGEND_SWATCH);

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <HeatmapInteractionRoot>
          <div
            data-slot="heatmap-chart"
            dir={dirProp === "auto" ? undefined : dirProp}
            className={cn(
              "ok-text relative w-full min-w-0 text-foreground",
              layout === "fill" && "flex h-full min-h-0 flex-col",
              className,
            )}
            style={aspectRatio ? { aspectRatio } : undefined}
          >
            {/* A calendar that keeps its cell size is only as wide as its grid, its key under it. It
                takes that width once the grid is drawn: before then there is nothing to fit, and a
                box of no width would never be measured. */}
            <div
              className={cn(
                cellSize > 0 && width >= 10 && "w-fit max-w-full",
                layout === "fill" && "contents",
              )}
            >
              <div
                className={cn("w-full min-w-0", layout === "fill" && "min-h-0 flex-1")}
                ref={measureRef}
              >
                <HeatmapChartInner
                  columns={columns}
                  describedby={`${summaryId} ${hintId}`}
                  gap={gap}
                  label={ariaLabel}
                  labelledby={ariaLabelledby}
                  layout={layout}
                  margin={margin}
                  parentHeight={height}
                  separatorPart={separatorPart}
                  separatorSpacing={separatorSpacing}
                  separators={separators}
                  settings={settings}
                  sizingColumnCount={sizingColumnCount}
                  surfaceWidth={width}
                  xDomain={xDomain}
                >
                  {parts}
                </HeatmapChartInner>
              </div>
              {legend && status === "ready" ? (
                <HeatmapLegend
                  align="center"
                  cellSize={LEGEND_SWATCH}
                  className="mt-3"
                  cornerRadius={radius}
                  gap={gap}
                  lessLabel={legendLabels?.[0]}
                  levelStyles={levelStyles}
                  moreLabel={legendLabels?.[1]}
                  variant={legend === "gradient" ? "gradient" : "swatches"}
                />
              ) : null}
            </div>
            <p className="sr-only" id={summaryId} suppressHydrationWarning>
              {status === "loading"
                ? messages.heatmapLoading
                : messages.heatmapChartSummary(
                    days.length,
                    format || dayList ? write(total) : words.contributions(total),
                  )}
            </p>
            <p className="sr-only" id={hintId}>
              {messages.heatmapChartHint}
            </p>
            {status === "ready" && days.length > 0 ? (
              // A table ignores a one pixel box, so the box around it is the one hidden.
              <div className="sr-only">
                <table>
                  <caption>{messages.chartDataTableCaption}</caption>
                  <thead>
                    <tr>
                      <th scope="col">{messages.heatmapChartDateColumn}</th>
                      <th scope="col">
                        {dayList
                          ? messages.heatmapChartValueColumn
                          : messages.heatmapChartCountColumn}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {days.map((bin) => (
                      <tr key={bin.date.getTime()}>
                        <th scope="row" suppressHydrationWarning>
                          {words.date(bin.date)}
                        </th>
                        <td suppressHydrationWarning>
                          {bin.missing ? messages.heatmapNoData : write(bin.count)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
          </div>
        </HeatmapInteractionRoot>
      </LazyMotion>
    </MotionConfig>
  );
}

HeatmapChart.displayName = "HeatmapChart";

// --- Cells -----------------------------------------------------------------------------------------

const HEATMAP_INACTIVE_OPACITY = 0.3;
/** Where a cell starts its enter: a little small and 3 pixels low, with no pop. */
const HEATMAP_ENTER_FROM_TRANSFORM = "translateY(3px) scale(0.86)";
/** The tween of the dimming and the scale on hover. */
const HEATMAP_INACTIVE_TRANSITION = { duration: 0.22, ease: [0.4, 0, 0.2, 1] as const };
const HEATMAP_CONCEAL_TRANSITION = {
  duration: HEATMAP_LOADING_CONCEAL_MS / 1000,
  ease: [0.85, 0, 0.15, 1] as const,
};

/** Writes a motion value to the DOM on every change, and on each render, without re-rendering. */
function useMotionValueApply(value: MotionValue<number>, apply: (v: number) => void) {
  const applyRef = React.useRef(apply);
  useIsoLayoutEffect(() => {
    applyRef.current = apply;
    apply(value.get());
  });
  useMotionValueEvent(value, "change", (v) => applyRef.current(v));
}

function computeHeatmapCellFaded(
  isCellHovering: boolean,
  isLevelHovering: boolean,
  hoveredCell: HeatmapCellAt | null,
  hoveredLegendLevel: number | null,
  cell: HeatmapCellAt,
  level: number,
): { isHighlighted: boolean; isDimmed: boolean } {
  if (isCellHovering && hoveredCell) {
    const isHighlighted = hoveredCell.column === cell.column && hoveredCell.row === cell.row;
    return { isHighlighted, isDimmed: !isHighlighted };
  }
  if (isLevelHovering && hoveredLegendLevel !== null) {
    const isHighlighted = level === hoveredLegendLevel;
    return { isHighlighted, isDimmed: !isHighlighted };
  }
  return { isHighlighted: false, isDimmed: false };
}

type HeatmapCellsProps = {
  /** The radius of a cell's corners, over the chart's `shape`. 2 with no shape. */
  cornerRadius?: number;
  /** Your own color for a count. */
  colorScale?: (count: number | null | undefined) => string;
  /** The opacity of the other cells while one is pointed at. 0.3 by default. */
  inactiveOpacity?: number;
  /** The size of the other cells while one is pointed at. 1 by default. */
  inactiveScale?: number;
  /** The size of the cell pointed at. 1 by default. */
  activeScale?: number;
  /** How strong rows are: one number, a number for each row from the top, or a rule by weekday. */
  rowOpacity?: HeatmapRowOpacity;
  /** Pointer hover and dimming. On by default. */
  interactive?: boolean;
  /** Hides days outside the display window of a calendar grid. On by default. */
  hideGhostCells?: boolean;
};

type MotionCellProps = {
  cell: HeatmapRectCell;
  /** The physical left of the cell in the plot. */
  left: number;
  bin: HeatmapBin;
  cornerRadius: number | string;
  fill: string;
  level: number;
  /** The value written in the day, if it has room for one. */
  text: string | null;
  interactive: boolean;
  inactiveOpacity: number;
  inactiveScale: number;
  activeScale: number;
  /** How strong its row is. */
  rowStrength: number;
  isHighlighted: boolean;
  isDimmed: boolean;
  onEnter: (cell: HeatmapRectCell, bin: HeatmapBin) => void;
  onLeave: () => void;
  enterDelayMs: number;
  enterFadeMs: number;
  enterFadeEasing: string;
};

const HeatmapMotionCell = React.memo(function HeatmapMotionCell({
  cell,
  left,
  bin,
  cornerRadius,
  fill,
  level,
  text,
  interactive,
  inactiveOpacity,
  inactiveScale,
  activeScale,
  rowStrength,
  isHighlighted,
  isDimmed,
  onEnter,
  onLeave,
  enterDelayMs,
  enterFadeMs,
  enterFadeEasing,
}: MotionCellProps) {
  const {
    chartStatus,
    chartPhase,
    isLoaded,
    revealMode,
    revealEpoch,
    animateCells,
    showLoadingCells,
    loadingCellMaxOpacity,
    loadingCellRandomness,
    levelStyles,
    belowStyles,
  } = useHeatmap();

  const styles = belowStyles && bin.count < 0 ? belowStyles : levelStyles;
  const levelStyle = styles[level] ?? styles[0]!;
  const emptyFill = levelStyles[0]!.color;
  const patternFillOpacity = heatmapLevelCellFillOpacity(levelStyle);
  const dataOpacity = useMotionValue(0);
  /** The loading base and the conceal. */
  const shimmerOpacity = useMotionValue(0);
  /** The pulse alone, kept apart so a tween does not break its next start. */
  const pulseOpacity = useMotionValue(0);
  const wasPulsingRef = React.useRef(false);

  const isLoadingResting = chartStatus === "loading" && chartPhase === "loading";
  const isAwaitingLoadingConceal = chartStatus === "loading" && chartPhase === "ready";
  const isExitingToLoading = chartPhase === "exitingReady";
  const isRevealActive =
    chartPhase === "revealing" &&
    !isLoaded &&
    (revealMode === "fromLoading" || revealMode === "enter");
  const isReadyResting = chartStatus === "ready" && chartPhase === "ready" && isLoaded;

  const participates = React.useMemo(
    () => heatmapLoadingCellParticipates(cell.column, cell.row, loadingCellRandomness),
    [cell.column, cell.row, loadingCellRandomness],
  );

  const showPulse = animateCells && showLoadingCells && participates && isLoadingResting;

  const dataRectRef = React.useRef<SVGRectElement>(null);
  const shimmerRectRef = React.useRef<SVGRectElement>(null);
  const groupRef = React.useRef<SVGGElement>(null);
  const scale = useMotionValue(1);
  const revealRef = React.useRef<Animation | null>(null);

  const hoverStyle = resolveHeatmapHoverStyle(isHighlighted, isDimmed, {
    inactiveOpacity,
    inactiveScale,
    activeScale,
  });
  const readyDataOpacity = hoverStyle.opacity;
  const readyScale = isReadyResting ? hoverStyle.scale : 1;
  const transformOrigin = `${left + cell.width / 2}px ${cell.y + cell.height / 2}px`;

  React.useEffect(() => {
    if (scale.get() === readyScale && !scale.isAnimating()) return;
    const controls = animate(scale, readyScale, HEATMAP_INACTIVE_TRANSITION);
    return () => controls.stop();
  }, [readyScale, scale]);

  React.useEffect(() => {
    if (!showPulse) {
      wasPulsingRef.current = false;
      pulseOpacity.set(0);
      return;
    }
    if (!wasPulsingRef.current) pulseOpacity.set(0);
    wasPulsingRef.current = true;

    let cancelled = false;
    let current: ReturnType<typeof animate> | undefined;
    const pulse = async () => {
      while (!cancelled) {
        const target = Math.random() * loadingCellMaxOpacity;
        const duration = 0.35 + Math.random() * 0.85;
        current = animate(pulseOpacity, target, { duration, ease: [0.45, 0, 0.55, 1] });
        await current;
        if (cancelled) break;
        await new Promise<void>((resolve) => {
          window.setTimeout(resolve, 80 + Math.random() * 420);
        });
      }
    };
    pulse().catch(() => undefined);
    return () => {
      cancelled = true;
      current?.stop();
    };
  }, [loadingCellMaxOpacity, pulseOpacity, showPulse]);

  React.useEffect(() => {
    if (!animateCells) {
      if (isReadyResting) {
        dataOpacity.set(readyDataOpacity);
        shimmerOpacity.set(0);
        pulseOpacity.set(0);
      } else if (chartStatus === "loading") {
        // With no pulse to see, every cell keeps the still placeholder.
        dataOpacity.set(0);
        pulseOpacity.set(0);
        shimmerOpacity.set(HEATMAP_LOADING_BASE_CELL_OPACITY);
      }
      return;
    }
    if (isLoadingResting) {
      animate(dataOpacity, 0, { duration: 0 });
      if (!showPulse) {
        animate(shimmerOpacity, HEATMAP_LOADING_BASE_CELL_OPACITY, { duration: 0 });
      }
      return;
    }
    if (isRevealActive) {
      // The wave is a browser animation on the rect (below); the value holds the resting target.
      pulseOpacity.set(0);
      shimmerOpacity.set(0);
      dataOpacity.jump(readyDataOpacity);
      return;
    }
    if (isAwaitingLoadingConceal || isExitingToLoading) {
      animate(dataOpacity, 0, HEATMAP_CONCEAL_TRANSITION);
      animate(shimmerOpacity, 0, { duration: 0 });
      return;
    }
    if (isReadyResting) {
      animate(dataOpacity, readyDataOpacity, HEATMAP_INACTIVE_TRANSITION);
      animate(shimmerOpacity, 0, { duration: 0 });
      pulseOpacity.set(0);
    }
  }, [
    animateCells,
    chartStatus,
    dataOpacity,
    isAwaitingLoadingConceal,
    isExitingToLoading,
    isLoadingResting,
    isReadyResting,
    isRevealActive,
    pulseOpacity,
    readyDataOpacity,
    shimmerOpacity,
    showPulse,
  ]);

  // The column wave: one browser animation per cell, delayed by its column's eased place. It starts
  // in a layout effect so `fill: "backwards"` hides the cell before the first paint. The implicit end
  // keyframe resolves to the live opacity and transform, so a hover during the enter carries through.
  useIsoLayoutEffect(() => {
    if (!(animateCells && isRevealActive)) {
      if (!animateCells || chartStatus === "loading") {
        revealRef.current?.cancel();
        revealRef.current = null;
      }
      return;
    }
    const rect = dataRectRef.current;
    if (!rect || typeof rect.animate !== "function") return;
    revealRef.current?.cancel();
    const animation = rect.animate(
      [{ offset: 0, opacity: 0, transform: HEATMAP_ENTER_FROM_TRANSFORM }],
      { delay: enterDelayMs, duration: enterFadeMs, easing: enterFadeEasing, fill: "backwards" },
    );
    animation.onfinish = () => {
      animation.cancel();
      if (revealRef.current === animation) revealRef.current = null;
    };
    revealRef.current = animation;
  }, [
    animateCells,
    chartStatus,
    enterDelayMs,
    enterFadeEasing,
    enterFadeMs,
    isRevealActive,
    revealEpoch,
  ]);

  // A radius of the theme is a CSS value, which the attribute cannot carry.
  const corner = typeof cornerRadius === "number" ? cornerRadius : 2;
  const cornerStyle =
    typeof cornerRadius === "number"
      ? undefined
      : ({ rx: cornerRadius, ry: cornerRadius } as React.CSSProperties);
  const rectProps = {
    height: cell.height,
    rx: corner,
    ry: corner,
    width: cell.width,
    x: left,
    y: cell.y,
  };

  // Plain SVG elements driven by direct style writes: no render for each cell and frame.
  useMotionValueApply(scale, (v) => {
    if (groupRef.current) groupRef.current.style.transform = v === 1 ? "" : `scale(${v})`;
  });
  useMotionValueApply(dataOpacity, (v) => {
    if (dataRectRef.current) dataRectRef.current.style.opacity = String(v);
  });
  useMotionValueApply(showPulse ? pulseOpacity : shimmerOpacity, (v) => {
    if (shimmerRectRef.current) shimmerRectRef.current.style.opacity = String(v);
  });

  return (
    <g ref={groupRef} style={{ transformOrigin }}>
      <rect
        {...rectProps}
        data-slot="heatmap-chart-cell"
        data-column={cell.column}
        data-row={cell.row}
        data-level={level}
        data-date={formatHeatmapDay(bin.date)}
        data-missing={bin.missing ? "" : undefined}
        fill={fill}
        fillOpacity={patternFillOpacity * rowStrength}
        onPointerEnter={() => onEnter(cell, bin)}
        onPointerLeave={onLeave}
        ref={dataRectRef}
        // The centre in user space, not `transform-box: fill-box`, which makes Chrome measure the
        // box again on every frame of the enter.
        style={{ cursor: interactive ? "pointer" : undefined, transformOrigin, ...cornerStyle }}
      />
      <rect
        {...rectProps}
        fill={emptyFill}
        pointerEvents="none"
        ref={shimmerRectRef}
        style={cornerStyle}
      />
      {text !== null && chartStatus === "ready" ? (
        <text
          // Outlined in the background, so it reads on the palest shade and on the darkest.
          className="fill-foreground stroke-background text-[0.6875rem] font-medium tabular-nums transition-opacity duration-(--ok-dur-hover) [paint-order:stroke] [stroke-width:3px] motion-reduce:transition-none"
          data-slot="heatmap-chart-value"
          dominantBaseline="central"
          pointerEvents="none"
          style={{ opacity: hoverStyle.opacity * rowStrength }}
          textAnchor="middle"
          x={left + cell.width / 2}
          y={cell.y + cell.height / 2}
        >
          {text}
        </text>
      ) : null}
    </g>
  );
});

const HeatmapCells = React.memo(function HeatmapCells({
  cornerRadius: cornerRadiusProp,
  colorScale: colorScaleProp,
  inactiveOpacity: inactiveOpacityProp,
  inactiveScale = 1,
  activeScale: activeScaleProp,
  rowOpacity: rowOpacityProp,
  interactive = true,
  hideGhostCells = true,
}: HeatmapCellsProps) {
  const {
    data,
    binWidth,
    binHeight,
    gap,
    margin,
    innerWidth,
    rtl,
    xScale,
    yScale,
    displayRange,
    chartStatus,
    fillScale: contextFillScale,
    animationDuration,
    enterTransition,
    enterStaggerScale,
    levelOf,
    shape,
    weekStartsOn,
    showFrom,
    cellText,
    selectable,
    activeScale: rootActiveScale,
    inactiveOpacity: rootInactiveOpacity,
    rowOpacity: rootRowOpacity,
  } = useHeatmap();
  const activeScale = activeScaleProp ?? rootActiveScale ?? 1;
  const inactiveOpacity = inactiveOpacityProp ?? rootInactiveOpacity ?? HEATMAP_INACTIVE_OPACITY;
  const rowOpacity = rowOpacityProp ?? rootRowOpacity;
  const cornerRadius =
    cornerRadiusProp ?? heatmapShapeRadius(shape, Math.min(binWidth, binHeight) - gap);
  const fillScale = colorScaleProp ?? contextFillScale;
  const cellsInteractive = interactive && chartStatus !== "loading";
  const { hoveredCell, hoveredLegendLevel, setHoveredCell, setHoveredLegendLevel, setTooltipData } =
    useHeatmapInteraction();
  const focus = React.useContext(HeatmapFocusContext);

  const handleCellEnter = React.useCallback(
    (cell: HeatmapRectCell, bin: HeatmapBin) => {
      if (!cellsInteractive) return;
      setHoveredLegendLevel(null);
      setHoveredCell({ column: cell.column, row: cell.row });
      setTooltipData({
        column: cell.column,
        row: cell.row,
        count: bin.count,
        date: bin.date,
        level: levelOf(bin.count),
        missing: bin.missing,
        x: margin.start + cell.x + binWidth / 2,
        y: margin.top + cell.y + binHeight / 2,
      });
    },
    [
      binHeight,
      binWidth,
      cellsInteractive,
      levelOf,
      margin.start,
      margin.top,
      setHoveredCell,
      setHoveredLegendLevel,
      setTooltipData,
    ],
  );

  const handleCellLeave = React.useCallback(() => {
    if (!cellsInteractive) return;
    setHoveredCell(null);
    setTooltipData(null);
  }, [cellsInteractive, setHoveredCell, setTooltipData]);

  const hoverEnabled = isHeatmapHoverEffectEnabled({
    inactiveOpacity,
    inactiveScale,
    activeScale,
  });
  const isCellHovering = cellsInteractive && hoveredCell !== null && hoverEnabled;
  // A level of the key dims the others even where pointing at a day does not.
  const isLevelHovering = cellsInteractive && !isCellHovering && hoveredLegendLevel !== null;
  const levelOpacity = inactiveOpacity < 1 ? inactiveOpacity : HEATMAP_INACTIVE_OPACITY;

  // They change only with the layout and the data, so a hover reuses them.
  const cells = React.useMemo(
    () => heatmapRectCells(data, binWidth, binHeight, gap, xScale, yScale),
    [binHeight, binWidth, data, gap, xScale, yScale],
  );

  const wave = React.useMemo(
    () =>
      resolveHeatmapWaveTiming({
        animationDurationMs: animationDuration,
        enterTransition,
        enterStaggerScale,
        columnCount: data.length,
        rowCount: data[0]?.bins.length ?? 7,
      }),
    [animationDuration, data, enterStaggerScale, enterTransition],
  );

  // Columns count from the start edge, so in an RTL page they are mirrored inside the plot.
  const leftOf = (cell: HeatmapRectCell) => (rtl ? innerWidth - cell.x - cell.width : cell.x);
  const focused = focus ? cells[focus.column]?.[focus.row] : undefined;

  return (
    <g data-slot="heatmap-chart-cells">
      {cells.flatMap((column) =>
        column.map((cell) => {
          const bin = data[cell.column]?.bins[cell.row];
          if (!bin || bin.ghost) return null;
          if (hideGhostCells && isHeatmapGhostBin(bin, displayRange)) return null;
          const level = levelOf(bin.count);
          const hover = computeHeatmapCellFaded(
            isCellHovering,
            isLevelHovering,
            hoveredCell,
            hoveredLegendLevel,
            cell,
            level,
          );
          const rowStrength =
            typeof rowOpacity === "function"
              ? rowOpacity((weekStartsOn + cell.row) % 7)
              : resolveHeatmapRowOpacity(cell.row, rowOpacity);
          const written = !bin.missing && Math.abs(bin.count) >= showFrom;
          return (
            <HeatmapMotionCell
              // A day grows when it is pointed at, not with every day of its level.
              activeScale={isLevelHovering ? (activeScaleProp ?? 1) : activeScale}
              bin={bin}
              cell={cell}
              cornerRadius={cornerRadius}
              enterDelayMs={heatmapWaveDelayMs(cell.column, cell.row, wave)}
              enterFadeEasing={wave.fadeEasing}
              enterFadeMs={wave.fadeMs}
              fill={fillScale(bin.count)}
              inactiveOpacity={isLevelHovering ? levelOpacity : inactiveOpacity}
              inactiveScale={inactiveScale}
              interactive={cellsInteractive && !selectable}
              isDimmed={hover.isDimmed}
              isHighlighted={hover.isHighlighted}
              key={`${cell.column}-${cell.row}`}
              left={leftOf(cell)}
              level={level}
              onEnter={handleCellEnter}
              onLeave={handleCellLeave}
              rowStrength={rowStrength}
              text={written ? cellText(bin.count) : null}
            />
          );
        }),
      )}
      {focused ? (
        <rect
          data-slot="heatmap-chart-focus"
          fill="none"
          height={focused.height + 2}
          pointerEvents="none"
          rx={typeof cornerRadius === "number" ? cornerRadius + 1 : 3}
          style={
            typeof cornerRadius === "number"
              ? undefined
              : ({ rx: cornerRadius } as React.CSSProperties)
          }
          stroke="var(--ring)"
          strokeWidth={2}
          width={focused.width + 2}
          x={leftOf(focused) - 1}
          y={focused.y - 1}
        />
      ) : null}
    </g>
  );
});

HeatmapCells.displayName = "HeatmapCells";

// --- Axes ------------------------------------------------------------------------------------------

// What the axes write in. A class given to a part wins over it.
const AXIS_TEXT = "text-xs whitespace-nowrap text-(color:--chart-label,var(--muted-foreground))";

type HeatmapXAxisProps = {
  /** A class for the labels. */
  className?: string;
};

/** The month names along the top, each at the column where its month starts. */
const HeatmapXAxis = React.memo(function HeatmapXAxis({ className }: HeatmapXAxisProps) {
  const { containerRef, data, margin, xScale, locale, rtl } = useHeatmap();
  const surface = useSurface(containerRef);

  const labels = React.useMemo(() => {
    const format = new Intl.DateTimeFormat(locale, { month: "short", calendar: "gregory" });
    const ticks: { label: string; x: number; key: string; column: number }[] = [];
    let lastMonthKey = "";
    for (let columnIndex = 0; columnIndex < data.length; columnIndex++) {
      const column = data[columnIndex];
      const anchor = column ? getHeatmapColumnMonthAnchor(column) : null;
      if (!anchor) continue;
      const monthKey = `${anchor.getFullYear()}-${anchor.getMonth()}`;
      if (monthKey === lastMonthKey) continue;
      ticks.push({
        label: format.format(anchor),
        x: margin.start + xScale(columnIndex),
        key: monthKey,
        column: columnIndex,
      });
      lastMonthKey = monthKey;
    }
    // A name that would sit on the next one, a short first month, is left out.
    return ticks.filter((tick, index) => {
      const next = ticks[index + 1];
      return !next || next.column - tick.column >= 3;
    });
  }, [data, margin.start, xScale, locale]);

  // A long name, as the Arabic months are, is moved along when it would run into the one before.
  useIsoLayoutEffect(() => {
    let edge = -Infinity;
    const names = surface?.querySelectorAll<HTMLElement>(
      "[data-slot=heatmap-chart-x-label] > span",
    );
    for (const name of names ?? []) {
      name.style.marginInlineStart = "";
      const box = name.getBoundingClientRect();
      const [start, end] = rtl ? [-box.right, -box.left] : [box.left, box.right];
      const push = Math.max(0, edge + 4 - start);
      if (push > 0) name.style.marginInlineStart = `${push}px`;
      edge = end + push;
    }
  }, [surface, labels, rtl]);

  if (!surface) return null;
  return createPortal(
    labels.map((tick) => (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 flex w-0 justify-start"
        data-slot="heatmap-chart-x-label"
        key={tick.key}
        style={{ insetInlineStart: tick.x }}
      >
        <span className={cn(AXIS_TEXT, className)}>{tick.label}</span>
      </div>
    )),
    surface,
  );
});

HeatmapXAxis.displayName = "HeatmapXAxis";

type HeatmapYAxisProps = {
  /** A class for the labels. */
  className?: string;
  /** Which rows are named. `odd`, the default, names the second, fourth and sixth; `alternate` names Monday, Wednesday and Friday. */
  tickFilter?: HeatmapYAxisTickFilter;
  /** `initial` writes the shortest name of a weekday. */
  labelFormat?: HeatmapYAxisLabelFormat;
  /** The opacity of each row's name, as given to `HeatmapCells`. */
  rowOpacity?: HeatmapRowOpacity;
};

/** The weekday names at the start of the rows. */
const HeatmapYAxis = React.memo(function HeatmapYAxis({
  className,
  tickFilter = "odd",
  labelFormat = "full",
  rowOpacity: rowOpacityProp,
}: HeatmapYAxisProps) {
  const {
    containerRef,
    margin,
    binHeight,
    gap,
    yScale,
    weekStartsOn,
    locale,
    gutter,
    cellSize,
    rowOpacity: rootRowOpacity,
  } = useHeatmap();
  const surface = useSurface(containerRef);
  // A grid that scrolls has the names in the column beside it.
  const target = cellSize > 0 ? gutter : surface;
  const rowOpacity = rowOpacityProp ?? rootRowOpacity;

  if (!target) return null;
  const labels = getHeatmapDayLabels(locale, weekStartsOn, labelFormat)
    .map((label, row) => ({ row, label, y: margin.top + yScale(row) + (binHeight - gap) / 2 }))
    .filter((tick) => shouldShowHeatmapYAxisTick(tick.row, tickFilter, weekStartsOn));

  return createPortal(
    labels.map((tick) => (
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute flex -translate-y-1/2 items-center justify-end",
          cellSize > 0 ? "start-0 end-2" : "start-1",
        )}
        data-slot="heatmap-chart-y-label"
        key={tick.row}
        style={{
          top: tick.y,
          width: cellSize > 0 ? undefined : Math.max(margin.start - 12, 0),
        }}
      >
        <span
          className={cn(AXIS_TEXT, className)}
          style={{
            opacity:
              typeof rowOpacity === "function"
                ? rowOpacity((weekStartsOn + tick.row) % 7)
                : resolveHeatmapRowOpacity(tick.row, rowOpacity),
          }}
        >
          {tick.label}
        </span>
      </div>
    )),
    target,
  );
});

HeatmapYAxis.displayName = "HeatmapYAxis";

// --- Separator -------------------------------------------------------------------------------------

type HeatmapSeparatorProps = {
  /** A line before every Nth column, with `groupBy="every"`. */
  every?: number;
  /** Group columns by a fixed number (`every`), by calendar month or by calendar quarter. `every` by default. */
  groupBy?: HeatmapSeparatorGroupBy;
  /** A class for each line's group. */
  className?: string;
  /** Extra space between groups in pixels, which moves the cells apart. 0 by default. */
  spacing?: number;
  /** Half the width of the band the line sits in. 0 by default. */
  paddingX?: number;
  /** Space left under the line. 0 by default. */
  paddingY?: number;
  /** Where the line starts, from the top of the chart, to line up with the month names. The top of the plot by default. */
  startOffset?: number;
  /** How far below the top of the line a quarter's name sits. 0 by default. */
  labelOffset?: number;
  /** Writes each quarter's name. Off by default. */
  showLabels?: boolean;
  /** A quarter's name. "Q1" in the language of the page by default. */
  labelFormat?: (quarter: number, startDate: Date) => string;
  /** A class for the quarter names. */
  labelClassName?: string;
  /** A solid or a dashed line. */
  strokeStyle?: HeatmapSeparatorStrokeStyle;
  /** The dashes of a dashed line. "4,4" by default. */
  strokeDasharray?: string;
  /** The color of the line without a `gradient`. The theme's border by default. */
  stroke?: string;
  /** A vertical gradient along each line, such as to fade its ends. */
  gradient?: HeatmapSeparatorGradient;
  /** The width of the line. 1 by default. */
  strokeWidth?: number;
  /** Multiplies the opacity of the line or of each gradient stop. 1 by default. */
  strokeOpacity?: number;
};

const HeatmapSeparator = React.memo(function HeatmapSeparator({
  groupBy,
  className,
  paddingX = 0,
  paddingY = 0,
  startOffset,
  labelOffset = 0,
  showLabels = false,
  labelFormat,
  labelClassName,
  strokeStyle = "solid",
  strokeDasharray,
  stroke = "var(--border)",
  gradient,
  strokeWidth = 1,
  strokeOpacity = 1,
}: HeatmapSeparatorProps) {
  const {
    gap,
    innerHeight,
    innerWidth,
    margin,
    separatorLayout,
    xScale,
    containerRef,
    rtl,
    locale,
  } = useHeatmap();
  const messages = useMessages();
  const surface = useSurface(containerRef);
  const gradientId = `${React.useId()}-separator`;

  if (!separatorLayout) return null;

  const { y1, y2 } = getHeatmapSeparatorLineY({
    innerHeight,
    marginTop: margin.top,
    startOffset,
    paddingY,
  });
  const lines = separatorLayout.atColumns.map((columnIndex) => {
    const x = getHeatmapSeparatorX(columnIndex, gap, separatorLayout, xScale);
    return { columnIndex, x: rtl ? innerWidth - x : x };
  });
  const labelTop = (startOffset ?? margin.top) + labelOffset;
  const stops = gradient ? buildHeatmapSeparatorGradientStops(gradient, strokeOpacity) : null;
  const month = new Intl.DateTimeFormat(locale, { month: "short", calendar: "gregory" });
  const name =
    labelFormat ??
    ((quarter: number, startDate: Date) =>
      groupBy === "month" ? month.format(startDate) : messages.heatmapQuarter(quarter));

  const labels =
    showLabels && surface && separatorLayout.groups.length > 0
      ? createPortal(
          separatorLayout.groups.map((group) => (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute flex w-0 justify-start"
              data-slot="heatmap-chart-quarter"
              key={`${group.year}-${group.quarter}-${group.startColumnIndex}`}
              style={{
                top: labelTop,
                insetInlineStart: margin.start + xScale(group.startColumnIndex),
              }}
            >
              <span className={cn(AXIS_TEXT, labelClassName)}>
                {name(group.quarter, group.startDate)}
              </span>
            </div>
          )),
          surface,
        )
      : null;

  return (
    <>
      {stops && lines.length > 0 ? (
        <defs>
          <linearGradient
            gradientUnits="userSpaceOnUse"
            id={gradientId}
            x1={0}
            x2={0}
            y1={y1}
            y2={y2}
          >
            {stops.map((stop) => (
              <stop
                key={stop.offset}
                offset={stop.offset}
                stopColor={stop.color}
                stopOpacity={stop.opacity}
              />
            ))}
          </linearGradient>
        </defs>
      ) : null}
      {(strokeWidth > 0 ? lines : []).map((line) => (
        <g
          className={className}
          data-slot="heatmap-chart-separator"
          key={line.columnIndex}
          transform={`translate(${line.x}, 0)`}
        >
          {paddingX > 0 ? (
            <rect fill="transparent" height={y2 - y1} width={paddingX * 2} x={-paddingX} y={y1} />
          ) : null}
          <line
            stroke={gradient ? `url(#${gradientId})` : stroke}
            strokeDasharray={resolveHeatmapSeparatorStrokeDasharray(strokeStyle, strokeDasharray)}
            strokeOpacity={gradient ? undefined : strokeOpacity}
            strokeWidth={strokeWidth}
            x1={0}
            x2={0}
            y1={y1}
            y2={y2}
          />
        </g>
      ))}
      {labels}
    </>
  );
});

HeatmapSeparator.displayName = "HeatmapSeparator";
(HeatmapSeparator as unknown as Record<string, boolean>)[SEPARATOR_MARKER] = true;

// --- Loading ---------------------------------------------------------------------------------------

type HeatmapChartLoadingProps = {
  /** The columns the data will have, which size the placeholder. */
  data: HeatmapColumn[];
  xDomain?: [Date, Date];
  margin?: Partial<Margin>;
  gap?: number;
  cornerRadius?: number;
  /** The words over the grid. "Loading" in the language of the page by default. */
  label?: string;
  className?: string;
  /** The name of the chart. The `label` by default. */
  "aria-label"?: string;
};

/** A placeholder grid with the weeks and days of the data to come. */
function HeatmapChartLoading({
  data,
  xDomain,
  margin,
  gap = 2,
  cornerRadius = 2,
  label: labelProp,
  className,
  "aria-label": ariaLabel,
}: HeatmapChartLoadingProps) {
  const messages = useMessages();
  const label = labelProp ?? messages.heatmapLoading;
  const skeleton = React.useMemo(() => generateHeatmapSkeletonFromTarget(data), [data]);

  return (
    <HeatmapChart
      aria-label={ariaLabel ?? label}
      className={className}
      data={skeleton}
      gap={gap}
      loadingLabel={label}
      margin={margin}
      status="loading"
      xDomain={xDomain}
    >
      <HeatmapCells cornerRadius={cornerRadius} interactive={false} />
      <HeatmapXAxis />
      <HeatmapYAxis />
    </HeatmapChart>
  );
}

export {
  HeatmapCells,
  HeatmapChart,
  HeatmapChartLoading,
  HeatmapInteractionBoundary,
  HeatmapInteractionProvider,
  HeatmapInteractionRoot,
  HeatmapSeparator,
  HeatmapXAxis,
  HeatmapYAxis,
  useHeatmap,
  useHeatmapInteraction,
  useHeatmapInteractionOptional,
};
export type {
  HeatmapCellsProps,
  HeatmapChartLoadingProps,
  HeatmapChartProps,
  HeatmapContextValue,
  HeatmapInteractionContextValue,
  HeatmapLayout,
  HeatmapRowOpacity,
  HeatmapSeparatorProps,
  HeatmapShape,
  HeatmapStatus,
  HeatmapTooltipData,
  HeatmapXAxisProps,
  HeatmapYAxisProps,
};
// The helpers and the shape of the data, so a page imports them from the chart.
export {
  buildHeatmapColorScale,
  buildHeatmapRowOpacity,
  filterHeatmapColumns,
  generateHeatmapSkeletonFromTarget,
  getHeatmapContributionLevel,
  HEATMAP_DEFAULT_LEVEL_COLORS,
  HEATMAP_DEFAULT_LEVEL_STYLES,
  resolveHeatmapWeekRange,
} from "@/lib/okui/heatmap-chart-core";
export type {
  HeatmapBin,
  HeatmapColumn,
  HeatmapDatum,
  HeatmapDayData,
  HeatmapLevelStyle,
  HeatmapLevelStyles,
  HeatmapMark,
  HeatmapSplit,
  HeatmapWeekStartDay,
} from "@/lib/okui/heatmap-chart-core";
