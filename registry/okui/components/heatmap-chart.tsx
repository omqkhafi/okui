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
import { useLocale, useMessages } from "@/hooks/okui/use-messages";
import { createFormatters, type DirProp, type Direction, type Margin } from "@/lib/okui/chart-core";
import { usePrefersReducedMotion } from "@/lib/okui/chart-motion";
import {
  buildHeatmapColorScaleFromStyles,
  buildHeatmapFillScale,
  buildHeatmapSeparatorGradientStops,
  filterHeatmapColumns,
  generateHeatmapSkeletonFromTarget,
  getHeatmapColumnMonthAnchor,
  getHeatmapColumnXOffset,
  getHeatmapContributionLevel,
  getHeatmapDayLabels,
  getHeatmapPlotInnerWidth,
  getHeatmapSeparatorCount,
  getHeatmapSeparatorLineY,
  getHeatmapSeparatorX,
  HEATMAP_DEFAULT_ENTER_DURATION_MS,
  HEATMAP_DEFAULT_LOADING_CELL_MAX_OPACITY,
  HEATMAP_DEFAULT_LOADING_CELL_RANDOMNESS,
  HEATMAP_LOADING_BASE_CELL_OPACITY,
  HEATMAP_LOADING_CHART_OPACITY,
  HEATMAP_LOADING_CONCEAL_MS,
  type HeatmapBin,
  type HeatmapCellAt,
  type HeatmapColumn,
  type HeatmapDisplayRange,
  type HeatmapLevelColors,
  type HeatmapLevelStyles,
  type HeatmapRectCell,
  type HeatmapSeparatorGradient,
  type HeatmapSeparatorGroupBy,
  type HeatmapSeparatorLayout,
  type HeatmapSeparatorParsedConfig,
  type HeatmapSeparatorStrokeStyle,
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
  isHeatmapGhostBin,
  isHeatmapHoverEffectEnabled,
  isHeatmapLevelPattern,
  regroupHeatmapWeeks,
  resolveHeatmapDisplayRange,
  resolveHeatmapHoverStyle,
  resolveHeatmapLevelStyles,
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

// A heatmap chart: a column for each week, a row for each weekday, and each day shaded by one of five
// levels. It is built from a root, `HeatmapChart`, and parts that read it: `HeatmapCells`,
// `HeatmapXAxis`, `HeatmapYAxis`, `HeatmapSeparator`, and `HeatmapTooltip` and `HeatmapLegend` from
// their own files. The weeks run from the start edge to the end edge, so in an Arabic page the first
// week is at the right.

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
      const width = Number.parseFloat(style.width);
      const height = Number.parseFloat(style.height);
      const next = {
        width: Number.isFinite(width) ? width : element.clientWidth,
        height: Number.isFinite(height) ? height : element.clientHeight,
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

// --- Interaction -----------------------------------------------------------------------------------

type HeatmapTooltipData = {
  column: number;
  row: number;
  count: number;
  date: Date;
  /** The middle of the cell, from the start edge of the chart. */
  x: number;
  y: number;
};

type HeatmapInteractionContextValue = {
  hoveredCell: HeatmapCellAt | null;
  hoveredLegendLevel: number | null;
  tooltipData: HeatmapTooltipData | null;
  setHoveredCell: (cell: HeatmapCellAt | null) => void;
  setHoveredLegendLevel: (level: number | null) => void;
  setTooltipData: React.Dispatch<React.SetStateAction<HeatmapTooltipData | null>>;
  clearInteraction: () => void;
};

const HeatmapInteractionContext = React.createContext<HeatmapInteractionContextValue | null>(null);

/** Shares what is pointed at between a chart and a legend beside it. */
function HeatmapInteractionProvider({ children }: { children: React.ReactNode }) {
  const [hoveredCell, setHoveredCell] = React.useState<HeatmapCellAt | null>(null);
  const [hoveredLegendLevel, setHoveredLegendLevel] = React.useState<number | null>(null);
  const [tooltipData, setTooltipData] = React.useState<HeatmapTooltipData | null>(null);

  const clearInteraction = React.useCallback(() => {
    setHoveredCell(null);
    setHoveredLegendLevel(null);
    setTooltipData(null);
  }, []);

  const value = React.useMemo<HeatmapInteractionContextValue>(
    () => ({
      hoveredCell,
      hoveredLegendLevel,
      tooltipData,
      setHoveredCell,
      setHoveredLegendLevel,
      setTooltipData,
      clearInteraction,
    }),
    [clearInteraction, hoveredCell, hoveredLegendLevel, tooltipData],
  );

  return (
    <HeatmapInteractionContext.Provider value={value}>
      {children}
    </HeatmapInteractionContext.Provider>
  );
}

function useHeatmapInteraction(): HeatmapInteractionContextValue {
  const context = React.useContext(HeatmapInteractionContext);
  if (!context) {
    throw new Error("useHeatmapInteraction must be used within a HeatmapInteractionProvider");
  }
  return context;
}

function useHeatmapInteractionOptional(): HeatmapInteractionContextValue | null {
  return React.useContext(HeatmapInteractionContext);
}

/** Clears what is pointed at when the pointer leaves the chart and the legend. */
function HeatmapInteractionBoundary({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { clearInteraction } = useHeatmapInteraction();
  return (
    <div className={cn("size-full min-h-0 min-w-0", className)} onPointerLeave={clearInteraction}>
      {children}
    </div>
  );
}

/** Adds a provider only when the chart is not already inside one. */
function HeatmapInteractionRoot({ children }: { children: React.ReactNode }) {
  const existing = React.useContext(HeatmapInteractionContext);
  if (existing) return <>{children}</>;
  return <HeatmapInteractionProvider>{children}</HeatmapInteractionProvider>;
}

// --- Context ---------------------------------------------------------------------------------------

type HeatmapLayout = "fluid" | "fill";

/** How cells come into view, on first mount or after loading. */
type HeatmapRevealMode = "enter" | "fromLoading" | null;

type HeatmapStatus = "loading" | "ready";

type HeatmapPhase = "loading" | "exitingReady" | "revealing" | "ready";

type HeatmapContextValue = {
  /** The columns as drawn: filtered, and rotated or regrouped to the week start. */
  data: HeatmapColumn[];
  width: number;
  height: number;
  /** The width of the box the chart sits in, which is what a tooltip is placed in. */
  surfaceWidth: number;
  innerWidth: number;
  innerHeight: number;
  /** The space round the plot, in logical sides. */
  margin: Margin;
  /** The physical left of the plot. */
  plotLeft: number;
  binWidth: number;
  binHeight: number;
  gap: number;
  weekStartDay: HeatmapWeekStartDay;
  /** Where a column starts, from the start edge of the plot. */
  xScale: (columnIndex: number) => number;
  yScale: (rowIndex: number) => number;
  separatorLayout: HeatmapSeparatorLayout | null;
  /** The days outside it are not drawn. */
  displayRange: HeatmapDisplayRange;
  isReady: boolean;
  dir: Direction;
  rtl: boolean;
  /** The language of the names and numbers. */
  locale: string;
  colorScale: (count: number | null | undefined) => string;
  fillScale: (count: number | null | undefined) => string;
  levelStyles: HeatmapLevelStyles;
  /** A prefix for the ids the parts define in the document. */
  idPrefix: string;
  containerRef: React.RefObject<HTMLDivElement | null>;
  chartStatus: HeatmapStatus;
  chartPhase: HeatmapPhase;
  isLoaded: boolean;
  revealEpoch: number;
  animationDuration: number;
  enterTransition?: Transition;
  enterStaggerScale: number;
  animateCells: boolean;
  loadingOpacity: number;
  showLoadingCells: boolean;
  loadingCellMaxOpacity: number;
  loadingCellRandomness: number;
  revealMode: HeatmapRevealMode;
  loadingLabel?: string;
  showLoadingLabel: boolean;
};

const HeatmapContext = React.createContext<HeatmapContextValue | null>(null);
// The cell the keyboard is on changes apart from the layout, so only the cells read it.
const HeatmapFocusContext = React.createContext<HeatmapCellAt | null>(null);

function useHeatmap(): HeatmapContextValue {
  const context = React.useContext(HeatmapContext);
  if (!context) throw new Error("useHeatmap must be used within a HeatmapChart");
  return context;
}

// --- Words -----------------------------------------------------------------------------------------

/** How a date and a count are written in a language, on the Gregorian calendar with 0 to 9. */
function useHeatmapWords(tag: string) {
  const messages = useMessages();
  return React.useMemo(() => {
    const month = new Intl.DateTimeFormat(tag, { month: "long", calendar: "gregory" });
    const weekday = new Intl.DateTimeFormat(tag, { weekday: "long", calendar: "gregory" });
    const formatters = createFormatters(tag);
    return {
      number: formatters.number,
      date: (date: Date) =>
        messages.heatmapChartDate(month.format(date), date.getDate(), date.getFullYear()),
      weekday: (date: Date) => weekday.format(date),
      contributions: (count: number) =>
        messages.heatmapChartContributions(formatters.number(count), count),
    };
  }, [messages, tag]);
}

/** A bin that is drawn: a day, inside the display window. */
const isDrawn = (bin: HeatmapBin | undefined, range: HeatmapDisplayRange): bin is HeatmapBin =>
  bin !== undefined && !bin.ghost && !isHeatmapGhostBin(bin, range);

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
  /** One entry for each week, or category, with its row bins inside. */
  data: HeatmapColumn[];
  /** The visible time range: the week columns that overlap it are drawn. */
  xDomain?: [Date, Date];
  /** The number of columns cells are sized for when `xDomain` is set, so a cell keeps its size while you scrub. */
  sizingColumnCount?: number;
  /** `fluid`: the width sets square cells and the height hugs the grid. `fill`: cells fill the parent. */
  layout?: HeatmapLayout;
  /** The space round the plot, in logical sides: 28 above, 16 at the end, and 40 at the start, or 60 in Arabic. */
  margin?: Partial<Margin>;
  /** A fixed cell size in pixels. 0, the default, sizes square cells to fit. */
  binSize?: number;
  /** The space between cells in pixels. 2 by default. */
  gap?: number;
  /** Your own color for a count. */
  colorScale?: (count: number | null | undefined) => string;
  /** A color for each of the five levels. The theme's `--chart-scale-01` to `05` by default. */
  levelColors?: HeatmapLevelColors;
  /** A color and an optional pattern for each level. It wins over `levelColors`. */
  levelStyles?: HeatmapLevelStyles;
  /** Width over height of the box, as in CSS. */
  aspectRatio?: string;
  className?: string;
  /** `loading` shows a placeholder grid. */
  status?: HeatmapStatus;
  /** Words over the grid while loading. */
  loadingLabel?: string;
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
  /** Gaps between groups of columns. A `HeatmapSeparator` child wins over it. */
  columnSeparators?: HeatmapSeparatorParsedConfig;
  /**
   * The first row of the grid, 0 for Sunday. Given, it rotates the rows of each column. Left out, the
   * grid starts on the first day of the page's language, and its weeks are regrouped to match.
   */
  weekStartDay?: HeatmapWeekStartDay;
  /** `auto` reads the direction of the page. */
  dir?: DirProp;
  /** The language of the names and numbers. It is the language of the page by default. */
  locale?: string;
  /** The parts: `HeatmapCells`, `HeatmapXAxis`, `HeatmapYAxis`, `HeatmapSeparator` and `HeatmapTooltip`. */
  children: React.ReactNode;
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

/** The config of the first `HeatmapSeparator` child, or else of the `columnSeparators` prop. */
function resolveSeparatorConfig(
  children: React.ReactNode,
  fallback?: HeatmapSeparatorParsedConfig | null,
): HeatmapSeparatorParsedConfig | null {
  let found: HeatmapSeparatorParsedConfig | null = null;
  const read = (props: {
    every?: number;
    groupBy?: HeatmapSeparatorGroupBy;
    spacing?: number;
  }): HeatmapSeparatorParsedConfig | null => {
    if (props.groupBy === "quarter") return { groupBy: "quarter", spacing: props.spacing ?? 0 };
    if (props.every == null || props.every <= 0) return null;
    return { groupBy: "every", every: props.every, spacing: props.spacing ?? 0 };
  };
  const visit = (node: React.ReactNode) => {
    React.Children.forEach(node, (child) => {
      if (found || !React.isValidElement(child)) return;
      const props = child.props as Parameters<typeof read>[0] & { children?: React.ReactNode };
      if (isSeparatorElement(child)) found = read(props);
      else if (props.children) visit(props.children);
    });
  };
  visit(children);
  return found ?? (fallback ? read(fallback) : null);
}

type InnerProps = {
  surfaceWidth: number;
  parentHeight: number;
  data: HeatmapColumn[];
  xDomain?: [Date, Date];
  sizingColumnCount?: number;
  margin: Margin;
  binSize: number;
  gap: number;
  layout: HeatmapLayout;
  colorScale: (count: number | null | undefined) => string;
  fillScale: (count: number | null | undefined) => string;
  levelStyles: HeatmapLevelStyles;
  idPrefix: string;
  dir: Direction;
  locale: string;
  chartStatus: HeatmapStatus;
  chartPhase: HeatmapPhase;
  isLoaded: boolean;
  revealEpoch: number;
  animationDuration: number;
  enterTransition?: Transition;
  enterStaggerScale: number;
  animateCells: boolean;
  loadingOpacity: number;
  showLoadingCells: boolean;
  loadingCellMaxOpacity: number;
  loadingCellRandomness: number;
  revealMode: HeatmapRevealMode;
  loadingLabel?: string;
  showLoadingLabel: boolean;
  columnSeparators?: HeatmapSeparatorParsedConfig;
  weekStartDayProp?: HeatmapWeekStartDay;
  label?: string;
  labelledby?: string;
  describedby: string;
  children: React.ReactNode;
};

/** The drawn columns, and what the grid hides. */
function useHeatmapColumns(
  data: HeatmapColumn[],
  xDomain: [Date, Date] | undefined,
  weekStartDayProp: HeatmapWeekStartDay | undefined,
  locale: string,
) {
  const weekStartDay = weekStartDayProp ?? heatmapLocaleWeekStart(locale);
  return React.useMemo(() => {
    const filtered = filterHeatmapColumns(data, xDomain);
    // A chosen week start rotates the rows. The language's own start regroups real weeks.
    const regroup = weekStartDayProp === undefined;
    const visible = regroup
      ? regroupHeatmapWeeks(filtered, weekStartDay)
      : rotateHeatmapColumnBins(filtered, weekStartDay);
    // The window is read from the source when the days were regrouped, as the new first column no
    // longer begins where a calendar grid does.
    const regrouped = regroup && weekStartDay !== 0 && isHeatmapCalendar(filtered);
    const displayRange = resolveHeatmapDisplayRange(regrouped ? filtered : visible);
    const dataStart = regrouped ? (filtered[0]?.bins[0]?.date ?? null) : null;
    return { visible, weekStartDay, displayRange, dataStart };
  }, [data, xDomain, weekStartDay, weekStartDayProp]);
}

function HeatmapChartInner({
  surfaceWidth,
  parentHeight,
  data,
  xDomain,
  sizingColumnCount,
  margin,
  binSize,
  gap,
  layout,
  columnSeparators,
  weekStartDayProp,
  dir,
  locale,
  label,
  labelledby,
  describedby,
  children,
  colorScale,
  fillScale,
  levelStyles,
  idPrefix,
  chartStatus,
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
}: InnerProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const rtl = dir === "rtl";
  const { visible, weekStartDay, displayRange, dataStart } = useHeatmapColumns(
    data,
    xDomain,
    weekStartDayProp,
    locale,
  );

  const visibleColumnCount = Math.max(visible.length, 1);
  const columnCount =
    xDomain && sizingColumnCount != null ? Math.max(sizingColumnCount, 1) : visibleColumnCount;
  const rowCount = Math.max(visible[0]?.bins.length ?? 7, 1);

  const separatorLayout = React.useMemo(
    () =>
      resolveHeatmapSeparatorLayout(
        resolveSeparatorConfig(children, columnSeparators),
        visible,
        dataStart,
      ),
    [children, columnSeparators, visible, dataStart],
  );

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
    binSize,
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

  // The same object while nothing in it changes, so a parent that re-renders does not stop the wave.
  const value = React.useMemo<HeatmapContextValue>(
    () => ({
      colorScale,
      fillScale,
      levelStyles,
      idPrefix,
      chartStatus,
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
      data: visible,
      width: chartWidth,
      height,
      surfaceWidth,
      innerWidth,
      innerHeight,
      margin,
      plotLeft,
      binWidth,
      binHeight,
      gap,
      weekStartDay,
      xScale,
      yScale,
      separatorLayout,
      displayRange,
      isReady: chartWidth >= 10 && height >= 10,
      dir,
      rtl,
      locale,
      containerRef,
    }),
    [
      colorScale,
      fillScale,
      levelStyles,
      idPrefix,
      chartStatus,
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
      visible,
      chartWidth,
      height,
      surfaceWidth,
      innerWidth,
      innerHeight,
      margin,
      plotLeft,
      binWidth,
      binHeight,
      gap,
      weekStartDay,
      xScale,
      yScale,
      separatorLayout,
      displayRange,
      dir,
      rtl,
      locale,
    ],
  );

  if (chartWidth < 10 || height < 10) return null;

  return (
    <HeatmapContext.Provider value={value}>
      <HeatmapInteractionRoot>
        <HeatmapChartSurface
          describedby={describedby}
          label={label}
          labelledby={labelledby}
          layout={layout}
        >
          {children}
        </HeatmapChartSurface>
      </HeatmapInteractionRoot>
    </HeatmapContext.Provider>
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
    levelStyles,
    idPrefix,
    rtl,
    locale,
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
      x: margin.start + xScale(cell.column) + binWidth / 2,
      y: margin.top + yScale(cell.row) + gap + binHeight / 2,
    });
    setAnnouncement(
      messages.heatmapChartAnnouncement(
        words.weekday(bin.date),
        words.date(bin.date),
        words.contributions(bin.count),
        messages.heatmapChartLevel(getHeatmapContributionLevel(bin.count)),
      ),
    );
  }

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
    if (!ready) return;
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
    if (!ready || focus || event.target !== event.currentTarget) return;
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
      tabIndex={ready ? 0 : -1}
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
      style={{ opacity: reducedOpacity }}
    >
      <svg
        aria-hidden="true"
        className="overflow-visible"
        focusable="false"
        height={height}
        style={{ direction: "ltr" }}
        width={width}
      >
        <HeatmapPatternDefs idPrefix={idPrefix} levelStyles={levelStyles} />
        <g transform={`translate(${plotLeft},${margin.top})`}>
          <HeatmapFocusContext.Provider value={focus}>{children}</HeatmapFocusContext.Provider>
        </g>
      </svg>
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

function HeatmapPatternDefs({
  levelStyles,
  idPrefix,
}: {
  levelStyles: HeatmapLevelStyles;
  idPrefix: string;
}) {
  const nodes = levelStyles.flatMap((style, level) => {
    if (!isHeatmapLevelPattern(style) || !style.pattern) return [];
    const id = `${idPrefix}-level-${level}`;
    const node = renderPatternPreset(style.pattern, id, heatmapLevelPatternRenderOptions(style));
    return node ? [<React.Fragment key={id}>{node}</React.Fragment>] : [];
  });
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

function HeatmapChart({
  data,
  xDomain,
  sizingColumnCount,
  layout = "fluid",
  margin: marginProp,
  binSize = 0,
  gap = 2,
  colorScale: colorScaleProp,
  levelColors,
  levelStyles: levelStylesProp,
  aspectRatio,
  className,
  status = "ready",
  loadingLabel,
  animationDuration = HEATMAP_DEFAULT_ENTER_DURATION_MS,
  enterTransition,
  revealSignature = "",
  enterStaggerScale = 1,
  animate: animateProp = true,
  loadingOpacity = HEATMAP_LOADING_CHART_OPACITY,
  showLoadingCells = true,
  loadingCellMaxOpacity = HEATMAP_DEFAULT_LOADING_CELL_MAX_OPACITY,
  loadingCellRandomness = HEATMAP_DEFAULT_LOADING_CELL_RANDOMNESS,
  columnSeparators,
  weekStartDay,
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
  const rootRef = React.useRef<HTMLDivElement>(null);
  const { width, height } = useElementSize(rootRef);

  const [autoDir, setAutoDir] = React.useState<Direction>("ltr");
  useIsoLayoutEffect(() => {
    if (dirProp !== "auto" || !rootRef.current) return;
    setAutoDir(getComputedStyle(rootRef.current).direction === "rtl" ? "rtl" : "ltr");
  }, [dirProp]);
  const dir: Direction = dirProp === "auto" ? autoDir : dirProp;

  React.useEffect(() => {
    if (!ariaLabel && !ariaLabelledby) warnOnce("heatmapChartNeedsName");
  }, [ariaLabel, ariaLabelledby]);

  // The same object while the sides are the same, so a re-render does not stop the wave.
  const top = marginProp?.top ?? DEFAULT_MARGIN.top;
  const end = marginProp?.end ?? DEFAULT_MARGIN.end;
  const bottom = marginProp?.bottom ?? DEFAULT_MARGIN.bottom;
  const start =
    marginProp?.start ?? (locale.startsWith("ar") ? ARABIC_MARGIN_START : DEFAULT_MARGIN.start);
  const margin = React.useMemo(() => ({ top, end, bottom, start }), [top, end, bottom, start]);

  const levelStyles = React.useMemo(
    () => resolveHeatmapLevelStyles(levelColors, levelStylesProp),
    [levelColors, levelStylesProp],
  );
  const colorScale = React.useMemo(
    () => colorScaleProp ?? buildHeatmapColorScaleFromStyles(levelStyles),
    [colorScaleProp, levelStyles],
  );
  const fillScale = React.useMemo(
    () => buildHeatmapFillScale(levelStyles, (level) => `${id}-level-${level}`),
    [levelStyles, id],
  );

  const revealDurationMs = resolveHeatmapWaveTiming({
    animationDurationMs: animationDuration,
    enterTransition,
    enterStaggerScale,
    columnCount: data.length,
    rowCount: data[0]?.bins.length ?? 7,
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

  // Every drawn day, for the table and the summary.
  const { visible, displayRange } = useHeatmapColumns(data, xDomain, weekStartDay, locale);
  const days = React.useMemo(
    () =>
      visible
        .flatMap((column) => column.bins)
        .filter((bin) => isDrawn(bin, displayRange))
        .sort((a, b) => a.date.getTime() - b.date.getTime()),
    [visible, displayRange],
  );
  const total = days.reduce((sum, bin) => sum + bin.count, 0);
  const summaryId = `${id}-summary`;
  const hintId = `${id}-hint`;

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <div
          ref={rootRef}
          data-slot="heatmap-chart"
          dir={dirProp === "auto" ? undefined : dirProp}
          className={cn(
            "ok-text relative w-full min-w-0 text-foreground",
            layout === "fill" && "h-full min-h-0",
            className,
          )}
          style={aspectRatio ? { aspectRatio } : undefined}
        >
          <HeatmapChartInner
            animateCells={animateCells}
            animationDuration={animationDuration}
            binSize={binSize}
            chartPhase={chartPhase}
            chartStatus={status}
            colorScale={colorScale}
            columnSeparators={columnSeparators}
            data={data}
            describedby={`${summaryId} ${hintId}`}
            dir={dir}
            enterStaggerScale={enterStaggerScale}
            enterTransition={enterTransition}
            fillScale={fillScale}
            gap={gap}
            idPrefix={id}
            isLoaded={isLoaded}
            label={ariaLabel}
            labelledby={ariaLabelledby}
            layout={layout}
            levelStyles={levelStyles}
            loadingCellMaxOpacity={loadingCellMaxOpacity}
            loadingCellRandomness={loadingCellRandomness}
            loadingLabel={loadingLabel}
            loadingOpacity={loadingOpacity}
            locale={locale}
            margin={margin}
            parentHeight={height}
            revealEpoch={revealEpoch}
            revealMode={revealMode}
            showLoadingCells={showLoadingCells}
            showLoadingLabel={showLoadingLabel}
            sizingColumnCount={sizingColumnCount}
            surfaceWidth={width}
            weekStartDayProp={weekStartDay}
            xDomain={xDomain}
          >
            {children}
          </HeatmapChartInner>
          <p className="sr-only" id={summaryId} suppressHydrationWarning>
            {status === "loading"
              ? messages.heatmapLoading
              : messages.heatmapChartSummary(days.length, words.contributions(total))}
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
                    <th scope="col">{messages.heatmapChartCountColumn}</th>
                  </tr>
                </thead>
                <tbody>
                  {days.map((bin) => (
                    <tr key={bin.date.getTime()}>
                      <th scope="row" suppressHydrationWarning>
                        {words.date(bin.date)}
                      </th>
                      <td>{words.number(bin.count)}</td>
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
  count: number,
): { isHighlighted: boolean; isDimmed: boolean } {
  if (isCellHovering && hoveredCell) {
    const isHighlighted = hoveredCell.column === cell.column && hoveredCell.row === cell.row;
    return { isHighlighted, isDimmed: !isHighlighted };
  }
  if (isLevelHovering && hoveredLegendLevel !== null) {
    const isHighlighted = getHeatmapContributionLevel(count) === hoveredLegendLevel;
    return { isHighlighted, isDimmed: !isHighlighted };
  }
  return { isHighlighted: false, isDimmed: false };
}

type HeatmapCellsProps = {
  /** The radius of a cell's corners. 2 by default. */
  cornerRadius?: number;
  /** Your own color for a count. */
  colorScale?: (count: number | null | undefined) => string;
  /** The opacity of the other cells while one is pointed at. 0.3 by default. */
  inactiveOpacity?: number;
  /** The size of the other cells while one is pointed at. 1 by default. */
  inactiveScale?: number;
  /** The size of the cell pointed at. 1 by default. */
  activeScale?: number;
  /** The opacity of each row, 0 being the top one. */
  rowOpacity?: number | readonly number[];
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
  cornerRadius: number;
  fill: string;
  interactive: boolean;
  inactiveOpacity: number;
  inactiveScale: number;
  activeScale: number;
  rowOpacity: number | readonly number[] | undefined;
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
  interactive,
  inactiveOpacity,
  inactiveScale,
  activeScale,
  rowOpacity,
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
    fillScale,
  } = useHeatmap();

  const level = getHeatmapContributionLevel(bin.count ?? 0);
  const levelStyle = levelStyles[level] ?? levelStyles[0];
  const emptyFill = fillScale(0);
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
  const rowMultiplier = resolveHeatmapRowOpacity(cell.row, rowOpacity);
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

  const rectProps = {
    height: cell.height,
    rx: cornerRadius,
    ry: cornerRadius,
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
        fill={fill}
        fillOpacity={patternFillOpacity * rowMultiplier}
        onPointerEnter={() => onEnter(cell, bin)}
        onPointerLeave={onLeave}
        ref={dataRectRef}
        // The centre in user space, not `transform-box: fill-box`, which makes Chrome measure the
        // box again on every frame of the enter.
        style={{ cursor: interactive ? "pointer" : undefined, transformOrigin }}
      />
      <rect {...rectProps} fill={emptyFill} pointerEvents="none" ref={shimmerRectRef} />
    </g>
  );
});

const HeatmapCells = React.memo(function HeatmapCells({
  cornerRadius = 2,
  colorScale: colorScaleProp,
  inactiveOpacity = HEATMAP_INACTIVE_OPACITY,
  inactiveScale = 1,
  activeScale = 1,
  rowOpacity,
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
  } = useHeatmap();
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
        x: margin.start + cell.x + binWidth / 2,
        y: margin.top + cell.y + binHeight / 2,
      });
    },
    [
      binHeight,
      binWidth,
      cellsInteractive,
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
  const isLevelHovering = cellsInteractive && hoveredLegendLevel !== null && hoverEnabled;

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
          const hover = computeHeatmapCellFaded(
            isCellHovering,
            isLevelHovering,
            hoveredCell,
            hoveredLegendLevel,
            cell,
            bin.count,
          );
          return (
            <HeatmapMotionCell
              activeScale={activeScale}
              bin={bin}
              cell={cell}
              cornerRadius={cornerRadius}
              enterDelayMs={heatmapWaveDelayMs(cell.column, cell.row, wave)}
              enterFadeEasing={wave.fadeEasing}
              enterFadeMs={wave.fadeMs}
              fill={fillScale(bin.count)}
              inactiveOpacity={inactiveOpacity}
              inactiveScale={inactiveScale}
              interactive={cellsInteractive}
              isDimmed={hover.isDimmed}
              isHighlighted={hover.isHighlighted}
              key={`${cell.column}-${cell.row}`}
              left={leftOf(cell)}
              onEnter={handleCellEnter}
              onLeave={handleCellLeave}
              rowOpacity={rowOpacity}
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
          rx={cornerRadius + 1}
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

/** The chart's box, once it is in the page: labels are HTML drawn over the plot. */
function useSurface(ref: React.RefObject<HTMLDivElement | null>) {
  const [surface, setSurface] = React.useState<HTMLDivElement | null>(null);
  React.useEffect(() => {
    setSurface(ref.current);
  }, [ref]);
  return surface;
}

type HeatmapXAxisProps = {
  /** A class for the labels. */
  className?: string;
};

/** The month names along the top, each at the column where its month starts. */
const HeatmapXAxis = React.memo(function HeatmapXAxis({ className }: HeatmapXAxisProps) {
  const { containerRef, data, margin, xScale, locale } = useHeatmap();
  const surface = useSurface(containerRef);

  const labels = React.useMemo(() => {
    const format = new Intl.DateTimeFormat(locale, { month: "short", calendar: "gregory" });
    const ticks: { label: string; x: number; key: string }[] = [];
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
      });
      lastMonthKey = monthKey;
    }
    return ticks;
  }, [data, margin.start, xScale, locale]);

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
  /** Which rows are named. `odd`, the default, names the second, fourth and sixth. */
  tickFilter?: HeatmapYAxisTickFilter;
  /** `initial` writes the shortest name of a weekday. */
  labelFormat?: HeatmapYAxisLabelFormat;
  /** The opacity of each row's name, as given to `HeatmapCells`. */
  rowOpacity?: number | readonly number[];
};

/** The weekday names at the start of the rows. */
const HeatmapYAxis = React.memo(function HeatmapYAxis({
  className,
  tickFilter = "odd",
  labelFormat = "full",
  rowOpacity,
}: HeatmapYAxisProps) {
  const { containerRef, margin, binHeight, gap, yScale, weekStartDay, locale } = useHeatmap();
  const surface = useSurface(containerRef);

  if (!surface) return null;
  const labels = getHeatmapDayLabels(locale, weekStartDay, labelFormat)
    .map((label, row) => ({ row, label, y: margin.top + yScale(row) + (binHeight - gap) / 2 }))
    .filter((tick) => shouldShowHeatmapYAxisTick(tick.row, tickFilter));

  return createPortal(
    labels.map((tick) => (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute start-1 flex -translate-y-1/2 items-center justify-end"
        data-slot="heatmap-chart-y-label"
        key={tick.row}
        style={{ top: tick.y, width: Math.max(margin.start - 12, 0) }}
      >
        <span
          className={cn(AXIS_TEXT, className)}
          style={{ opacity: resolveHeatmapRowOpacity(tick.row, rowOpacity) }}
        >
          {tick.label}
        </span>
      </div>
    )),
    surface,
  );
});

HeatmapYAxis.displayName = "HeatmapYAxis";

// --- Separator -------------------------------------------------------------------------------------

type HeatmapSeparatorProps = {
  /** A line before every Nth column, with `groupBy="every"`. */
  every?: number;
  /** Group columns by a fixed number (`every`) or by calendar quarter. `every` by default. */
  groupBy?: "every" | "quarter";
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
  const { gap, innerHeight, innerWidth, margin, separatorLayout, xScale, containerRef, rtl } =
    useHeatmap();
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
  const name = labelFormat ?? ((quarter: number) => messages.heatmapQuarter(quarter));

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
      {lines.map((line) => (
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
  HeatmapSeparatorProps,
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
  HeatmapLevelStyle,
  HeatmapLevelStyles,
  HeatmapWeekStartDay,
} from "@/lib/okui/heatmap-chart-core";
