// SPDX-License-Identifier: Apache-2.0
"use client";

import type { Transition } from "motion/react";
import * as React from "react";

import { useMessages } from "@/hooks/okui/use-messages";
import { createFormatters, type Direction, type Margin } from "@/lib/okui/chart-core";
import {
  type HeatmapBin,
  type HeatmapCellAt,
  type HeatmapColumn,
  type HeatmapDisplayRange,
  type HeatmapLevelStyle,
  type HeatmapLevelStyles,
  type HeatmapSeparatorLayout,
  type HeatmapWeekStartDay,
  isHeatmapGhostBin,
} from "@/lib/okui/heatmap-chart-core";
import { cn } from "@/lib/utils";

// What the parts of a Heatmap chart share: the size and colors of the grid, what is pointed at, and
// how a date and a count are written. `heatmap-chart.tsx` exports the parts of it a page uses.

/** How far a grid that scrolls has moved, which only a tooltip reads. */
const HeatmapScrollContext = React.createContext(0);

type HeatmapShape = "square" | "rounded" | "circle";

/** How strong the rows are: one number, a number for each row from the top, or a rule by weekday (0 is Sunday). */
type HeatmapRowOpacity = number | readonly number[] | ((weekday: number) => number);

/** The corner radius of a cell or a swatch in a shape. `rounded` is the theme's own small radius. */
function heatmapShapeRadius(shape: HeatmapShape | undefined, size: number, fallback = 2) {
  if (shape === "square") return 0;
  if (shape === "circle") return Math.max(size / 2, 0);
  if (shape === "rounded") return "calc(var(--ok-radius-check) * 1.5)";
  return fallback;
}

/** The `<pattern>` of a level's mark. */
function HeatmapMarkPattern({
  id,
  style,
  level,
  levels,
  empty,
}: {
  id: string;
  style: HeatmapLevelStyle;
  level: number;
  levels: number;
  /** The fill of the empty level, which a dither is drawn over. */
  empty: string;
}) {
  if (style.mark === "dither") {
    const density = level / (levels - 1);
    const dots = density >= 0.875 ? 4 : density >= 0.625 ? 3 : density >= 0.375 ? 2 : 1;
    return (
      <pattern height={4} id={id} patternUnits="userSpaceOnUse" width={4}>
        <rect height={4} style={{ fill: empty }} width={4} />
        {(
          [
            [0, 0],
            [2, 2],
            [2, 0],
            [0, 2],
          ] as const
        )
          .slice(0, dots)
          .map(([x, y]) => (
            <rect
              height={2}
              key={`${x}-${y}`}
              style={{ fill: style.color }}
              width={2}
              x={x}
              y={y}
            />
          ))}
      </pattern>
    );
  }
  const step = Math.max(2.5, 8 - level * 1.25);
  const ink = "color-mix(in oklab, var(--foreground) 45%, transparent)";
  return (
    <pattern
      height={step}
      id={id}
      patternTransform={style.mark === "stripes" ? "rotate(45)" : undefined}
      patternUnits="userSpaceOnUse"
      width={step}
    >
      <rect height={step} style={{ fill: style.color }} width={step} />
      {style.mark === "stripes" ? (
        <rect height={step} style={{ fill: ink }} width={0.75} />
      ) : (
        <circle cx={step / 2} cy={step / 2} r={0.75} style={{ fill: ink }} />
      )}
    </pattern>
  );
}

/** The box a part writes HTML in, once it is in the page. */
function useSurface(ref: React.RefObject<HTMLDivElement | null>) {
  const [surface, setSurface] = React.useState<HTMLDivElement | null>(null);
  React.useEffect(() => {
    setSurface(ref.current);
  }, [ref]);
  return surface;
}

// --- Interaction -----------------------------------------------------------------------------------

type HeatmapTooltipData = {
  column: number;
  row: number;
  count: number;
  date: Date;
  /** The day's level, 0 for the empty one. */
  level: number;
  /** The day has no value in the data. */
  missing?: boolean;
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
  /** The first row of the grid, 0 for Sunday. */
  weekStartsOn: HeatmapWeekStartDay;
  /** How many shades there are, the empty one included. */
  levels: number;
  /** The level of a value, from 0 to `levels - 1`. */
  levelOf: (value: number) => number;
  /** The styles below zero, on a diverging scale. */
  belowStyles: HeatmapLevelStyles | null;
  /** A day's value in words, as the tooltip, the announcement and the table write it. */
  valueText: (bin: Pick<HeatmapBin, "count" | "missing">) => string;
  shape?: HeatmapShape;
  /** The size of the cell pointed at, unless `HeatmapCells` sets its own. */
  activeScale?: number;
  /** The opacity of the other cells, unless `HeatmapCells` sets its own. */
  inactiveOpacity?: number;
  rowOpacity?: HeatmapRowOpacity;
  /** Which days have their value written in them: those at or above this size. */
  showFrom: number;
  cellText: (value: number) => string;
  /** The days are buttons, and `chosen` is the one pressed. */
  selectable: boolean;
  chosen: string | null;
  choose: (day: string | null) => void;
  /** A fixed cell size, which the grid keeps and scrolls. 0 sizes cells to fit. */
  cellSize: number;
  /** The box round the scrolled grid, which a tooltip is placed in. */
  hostRef: React.RefObject<HTMLDivElement | null>;
  /** Where the weekday names go when the grid scrolls, so they stay in view. */
  gutter: HTMLElement | null;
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

export {
  HeatmapContext,
  HeatmapFocusContext,
  HeatmapInteractionBoundary,
  HeatmapInteractionProvider,
  HeatmapInteractionRoot,
  HeatmapMarkPattern,
  HeatmapScrollContext,
  heatmapShapeRadius,
  isDrawn,
  useHeatmap,
  useHeatmapInteraction,
  useHeatmapInteractionOptional,
  useHeatmapWords,
  useSurface,
};
export type {
  HeatmapContextValue,
  HeatmapInteractionContextValue,
  HeatmapLayout,
  HeatmapPhase,
  HeatmapRevealMode,
  HeatmapRowOpacity,
  HeatmapShape,
  HeatmapStatus,
  HeatmapTooltipData,
};
