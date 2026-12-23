// SPDX-License-Identifier: Apache-2.0
"use client";

import { scaleLinear } from "d3-scale";
import {
  LazyMotion,
  MotionConfig,
  type MotionValue,
  type Transition,
  animate as runAnimation,
  domAnimation,
  useMotionValue,
  useTransform,
} from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";

import { useLocale, useMessages } from "@/hooks/okui/use-messages";
import { type ChartPalette, createFormatters, resolveColor } from "@/lib/okui/chart-core";
import { usePrefersReducedMotion } from "@/lib/okui/chart-motion";
import {
  AREA_BASE_DELAY_S,
  AREA_RING_STAGGER_S,
  AREA_STAGGER_S,
  DEFAULT_ANIMATION_DURATION_MS,
  DEFAULT_CHART_ENTER_TRANSITION,
  GRID_ANGLE_LABEL_FADE_S,
  GRID_ANGLE_LABEL_STAGGER_S,
  GRID_RING_SPRING,
  GRID_RING_STAGGER_S,
  GRID_SPOKE_SPRING,
  GRID_SPOKE_STAGGER_S,
  GRID_VALUE_LABEL_STAGGER_S,
  gridLabelDelay,
  gridRingPath,
  polarPoint,
  positionsToPath,
  radarAngle,
  stepSeries,
  transitionWithDelay,
} from "@/lib/okui/radar-chart-core";
import { warnOnce } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";

const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

// ---------------------------------------------------------------------------------------------------
// Context

/**
 * The colors of a radar chart, by the names the charts of the library share. Each falls back to a
 * token of the theme, so a base or an accent recolors the chart and nothing is a fixed color.
 */
export const radarCssVars = {
  background: "var(--chart-background, var(--background))",
  foreground: "var(--chart-foreground, var(--foreground))",
  foregroundMuted: "var(--chart-foreground-muted, var(--muted-foreground))",
  label: "var(--chart-label, var(--muted-foreground))",
  grid: "var(--chart-grid, var(--border))",
  border: "var(--border)",
};

export interface RadarMetric {
  /** Unique key for the metric */
  key: string;
  /** Display label for the metric */
  label: string;
}

export interface RadarData {
  /** Display label for this data series */
  label: string;
  /** Color for this data series. Any CSS color, or `chart-1` to `chart-5`. By default its place in the palette. */
  color?: string;
  /** Metric values (key -> value, normalized 0-100) */
  values: Record<string, number>;
}

export interface RadarHoverContextValue {
  hoveredIndex: number | null;
  setHoveredIndex: (index: number | null) => void;
}

export interface RadarStableContextValue {
  // Data
  data: RadarData[];
  metrics: RadarMetric[];

  // Dimensions
  size: number;
  radius: number;
  levels: number;

  /** True when the page runs right to left: the metrics run counterclockwise. */
  rtl: boolean;
  /** Writes a number in the language of the page. */
  formatNumber: (value: number) => string;

  // Animation
  animate: boolean;
  /** Total enter animation budget in ms */
  enterDurationMs: number;
  /** Scales stagger delays between grid / series / metrics */
  staggerScale: number;
  /** Motion enter transition (spring or cubic-bezier tween). */
  enterTransition?: Transition;
  /** Changes when motion settings change: replays enter animations. */
  motionReplayKey: string;

  // Computed helpers
  getColor: (index: number) => string;
  getAngle: (metricIndex: number) => number;
  getPointPosition: (metricIndex: number, value: number) => { x: number; y: number };
  yScale: (value: number) => number;
}

export type RadarContextValue = RadarStableContextValue & RadarHoverContextValue;

const RadarStableContext = React.createContext<RadarStableContextValue | null>(null);
const RadarHoverContext = React.createContext<RadarHoverContextValue | null>(null);

export function RadarProvider({
  children,
  value,
}: {
  children: React.ReactNode;
  value: RadarContextValue;
}) {
  const stable = React.useMemo<RadarStableContextValue>(
    () => ({
      data: value.data,
      metrics: value.metrics,
      size: value.size,
      radius: value.radius,
      levels: value.levels,
      rtl: value.rtl,
      formatNumber: value.formatNumber,
      animate: value.animate,
      enterDurationMs: value.enterDurationMs,
      staggerScale: value.staggerScale,
      enterTransition: value.enterTransition,
      motionReplayKey: value.motionReplayKey,
      getColor: value.getColor,
      getAngle: value.getAngle,
      getPointPosition: value.getPointPosition,
      yScale: value.yScale,
    }),
    [
      value.data,
      value.metrics,
      value.size,
      value.radius,
      value.levels,
      value.rtl,
      value.formatNumber,
      value.animate,
      value.enterDurationMs,
      value.staggerScale,
      value.enterTransition,
      value.motionReplayKey,
      value.getColor,
      value.getAngle,
      value.getPointPosition,
      value.yScale,
    ],
  );

  const hover = React.useMemo<RadarHoverContextValue>(
    () => ({
      hoveredIndex: value.hoveredIndex,
      setHoveredIndex: value.setHoveredIndex,
    }),
    [value.hoveredIndex, value.setHoveredIndex],
  );

  return (
    <RadarStableContext.Provider value={stable}>
      <RadarHoverContext.Provider value={hover}>{children}</RadarHoverContext.Provider>
    </RadarStableContext.Provider>
  );
}

export function useRadarStable(): RadarStableContextValue {
  const context = React.useContext(RadarStableContext);
  if (!context) {
    throw new Error(
      "useRadarStable must be used within a RadarProvider. " +
        "Make sure your component is wrapped in <RadarChart>.",
    );
  }
  return context;
}

export function useRadarHover(): RadarHoverContextValue {
  const context = React.useContext(RadarHoverContext);
  if (!context) {
    throw new Error(
      "useRadarHover must be used within a RadarProvider. " +
        "Make sure your component is wrapped in <RadarChart>.",
    );
  }
  return context;
}

export function useRadar(): RadarContextValue {
  return { ...useRadarStable(), ...useRadarHover() };
}

// ---------------------------------------------------------------------------------------------------
// Motion hooks

/**
 * Drives 0 to 1 enter progress with the enter transition (a spring or a tween). With `run` off, or
 * for a person who asked for less motion, it starts at 1 and stays there.
 */
function useMountProgress(
  enterTransition: Transition | undefined,
  delaySeconds: number,
  replayKey: number | string,
  run = true,
) {
  const progress = useMotionValue(run ? 0 : 1);
  const transitionRef = React.useRef(enterTransition);
  // The latest transition, without restarting the enter tween on every new object identity.
  // Declared before the tween effect so it runs first.
  React.useEffect(() => {
    transitionRef.current = enterTransition;
  });

  // replayKey intentionally retriggers enter when motion settings change
  // oxlint-disable-next-line react-hooks/exhaustive-deps
  React.useEffect(() => {
    if (!run) {
      progress.set(1);
      return;
    }
    progress.set(0);
    const controls = runAnimation(progress, 1, {
      ...(transitionRef.current ?? DEFAULT_CHART_ENTER_TRANSITION),
      delay: delaySeconds,
    });
    return () => controls.stop();
  }, [delaySeconds, replayKey, progress, run]);

  return progress;
}

/**
 * True once a mount-progress value reaches 1. Use it to swap animated props for static ones after the
 * enter completes, which drops the per-frame subscriptions during hover.
 */
function useEnterComplete(mountProgress: MotionValue<number>): boolean {
  const subscribe = React.useCallback(
    (onStoreChange: () => void) => mountProgress.on("change", onStoreChange),
    [mountProgress],
  );
  const getSnapshot = () => mountProgress.get() >= 1;
  // A boolean snapshot: re-renders only when progress crosses 1, not per frame.
  const reachedEnd = React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  // Latch: once the enter has completed, stay complete (a replay resetting progress to 0 must not
  // swap static paths back to animated ones).
  const [latched, setLatched] = React.useState(reachedEnd);
  if (reachedEnd && !latched) {
    setLatched(true);
  }

  return latched || reachedEnd;
}

// ---------------------------------------------------------------------------------------------------
// Size

interface ElementSize {
  width: number;
  height: number;
}

const ZERO_SIZE: ElementSize = { width: 0, height: 0 };

/** The layout size of an element, unaffected by CSS transforms. */
function readElementSize(element: HTMLElement): ElementSize {
  const style = getComputedStyle(element);
  const width = Number.parseFloat(style.width);
  const height = Number.parseFloat(style.height);
  return {
    width: Number.isFinite(width) ? width : element.clientWidth,
    height: Number.isFinite(height) ? height : element.clientHeight,
  };
}

const sameSize = (a: ElementSize, b: ElementSize) => a.width === b.width && a.height === b.height;

/**
 * Tracks an element's size. The first measurement happens in a layout effect, so the sized render
 * commits before the browser paints its first frame. Later changes come from a `ResizeObserver`,
 * throttled to one update per `debounceTime`.
 */
function useElementSize<T extends HTMLElement>(
  ref: React.RefObject<T | null>,
  debounceTime = 0,
): ElementSize {
  const [size, setSize] = React.useState<ElementSize>(ZERO_SIZE);

  useIsoLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const apply = () => {
      const next = readElementSize(element);
      setSize((prev) => (sameSize(prev, next) ? prev : next));
    };
    apply();

    if (typeof ResizeObserver === "undefined") return;
    let timeout: ReturnType<typeof setTimeout> | null = null;
    let trailing = false;
    const observer = new ResizeObserver(() => {
      if (debounceTime <= 0) {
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
          timeout = setTimeout(flush, debounceTime);
          return;
        }
        timeout = null;
      };
      timeout = setTimeout(flush, debounceTime);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      if (timeout !== null) clearTimeout(timeout);
    };
  }, [ref, debounceTime]);

  return size;
}

/** Measures the box it fills and hands its size to `children`, with no clipping layer. */
function ParentSize({
  children,
  debounceTime,
}: {
  children: (size: ElementSize) => React.ReactNode;
  debounceTime?: number;
}) {
  const parentRef = React.useRef<HTMLDivElement>(null);
  const { width, height } = useElementSize(parentRef, debounceTime ?? 300);
  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <div ref={parentRef} style={{ position: "absolute", inset: 0 }}>
        {children({ width, height })}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------
// RadarChart

export interface RadarChartProps {
  /** Data array: each item is a data series (a polygon). */
  data: RadarData[];
  /** Metrics to display on the radar. */
  metrics: RadarMetric[];
  /** Chart size in pixels. If not provided, uses the size of the box it is in. */
  size?: number;
  /** Number of concentric grid rings. Default: 5 */
  levels?: number;
  /** Margin around the chart, in pixels. Default: 60 */
  margin?: number;
  /** Enable animations. Default: true */
  animate?: boolean;
  /** Enter animation budget in ms. Default: 1100 */
  enterDurationMs?: number;
  /** Scales stagger timing (1 = default). */
  staggerScale?: number;
  /** Motion enter transition (spring or cubic-bezier tween). */
  enterTransition?: Transition;
  /** Changes when motion settings change: replays enter animations. */
  motionReplayKey?: string;
  /** Controlled hover state: the index of the hovered area. */
  hoveredIndex?: number | null;
  /** Called when the hovered area changes, by the pointer or the keyboard. */
  onHoverChange?: (index: number | null) => void;
  /** The colors a series takes when it has no `color`. `theme` is the theme's chart colors. */
  palette?: ChartPalette;
  /** Your own series colors by place. They win over `palette`. */
  colors?: string[];
  /** How a value is written in the table and in what is announced. A number in the language of the page by default. */
  format?: (value: number) => string;
  /** The direction. `auto` follows the page. */
  dir?: "auto" | "ltr" | "rtl";
  /** The language of the numbers. The page's by default. */
  locale?: string;
  /** Additional class name for the container */
  className?: string;
  /** The name of the chart for a screen reader. This or `aria-labelledby` is required. */
  "aria-label"?: string;
  "aria-labelledby"?: string;
  /** Child components (RadarGrid, RadarAxis, RadarLabels, RadarArea) */
  children: React.ReactNode;
}

interface RadarChartInnerProps {
  width: number;
  height: number;
  data: RadarData[];
  metrics: RadarMetric[];
  levels: number;
  margin: number;
  animate: boolean;
  enterDurationMs: number;
  staggerScale: number;
  enterTransition?: Transition;
  motionReplayKey: string;
  rtl: boolean;
  formatNumber: (value: number) => string;
  palette: ChartPalette;
  colors?: string[];
  hoveredIndex: number | null;
  setHoveredIndex: (index: number | null) => void;
  children: React.ReactNode;
}

function RadarChartInner({
  width,
  height,
  data,
  metrics,
  levels,
  margin,
  animate,
  enterDurationMs,
  staggerScale,
  enterTransition,
  motionReplayKey,
  rtl,
  formatNumber,
  palette,
  colors,
  hoveredIndex,
  setHoveredIndex,
  children,
}: RadarChartInnerProps) {
  // Use the smaller dimension
  const size = Math.min(width, height);
  const radius = (size - margin * 2) / 2;

  // Scale for converting values (0-100) to radius
  const yScale = React.useMemo(() => {
    const scale = scaleLinear<number>().domain([0, 100]).range([0, radius]);
    return (value: number) => scale(value) ?? 0;
  }, [radius]);

  // Get angle for a metric index (rotated so the first metric is at the top)
  const getAngle = React.useCallback(
    (metricIndex: number) => radarAngle(metricIndex, metrics.length, rtl),
    [metrics.length, rtl],
  );

  // Get x,y position for a metric at a given value
  const getPointPosition = React.useCallback(
    (metricIndex: number, value: number) => polarPoint(yScale(value), getAngle(metricIndex)),
    [getAngle, yScale],
  );

  // Get color for a data index
  const getColor = React.useCallback(
    (index: number) => resolveColor(data[index]?.color, index, palette, colors),
    [data, palette, colors],
  );

  // Early return if dimensions not ready
  if (size < 10 || metrics.length === 0) {
    return null;
  }

  const contextValue: RadarContextValue = {
    data,
    metrics,
    size,
    radius,
    levels,
    rtl,
    formatNumber,
    hoveredIndex,
    setHoveredIndex,
    animate,
    enterDurationMs,
    staggerScale,
    enterTransition,
    motionReplayKey,
    getColor,
    getAngle,
    getPointPosition,
    yScale,
  };

  return (
    <RadarProvider value={contextValue}>
      <svg
        aria-hidden="true"
        data-slot="radar-chart-plot"
        focusable="false"
        height={size}
        style={{ overflow: "visible", direction: "ltr" }}
        width={size}
      >
        <g transform={`translate(${size / 2}, ${size / 2})`}>{children}</g>
      </svg>
    </RadarProvider>
  );
}

/**
 * A radar chart: several metrics around a circle, one polygon for each series. It runs the metrics
 * clockwise from the top in an LTR page and counterclockwise in an RTL one, so the
 * whole circle mirrors. It is one tab stop: the arrow keys move between the series and each one is read
 * out, while the pointer highlights the series under it. A table of every value stays in the page for
 * a screen reader.
 */
export function RadarChart({
  data,
  metrics,
  size: fixedSize,
  levels = 5,
  margin = 60,
  animate = true,
  enterDurationMs = DEFAULT_ANIMATION_DURATION_MS,
  staggerScale = 1,
  enterTransition,
  motionReplayKey = "",
  className = "",
  hoveredIndex: hoveredIndexProp,
  onHoverChange,
  palette = "theme",
  colors,
  format: formatProp,
  dir: dirProp = "auto",
  locale,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  children,
}: RadarChartProps) {
  const messages = useMessages();
  const language = useLocale();
  const tag = locale ?? language;
  const formatters = React.useMemo(() => createFormatters(tag), [tag]);
  const formatNumber = formatters.number;
  const format = formatProp ?? formatNumber;
  const id = React.useId();
  const reduced = usePrefersReducedMotion();

  const root = React.useRef<HTMLDivElement | null>(null);
  const [autoDir, setAutoDir] = React.useState<"ltr" | "rtl">("ltr");
  useIsoLayoutEffect(() => {
    if (dirProp !== "auto" || !root.current) return;
    setAutoDir(getComputedStyle(root.current).direction === "rtl" ? "rtl" : "ltr");
  }, [dirProp]);
  const dir = dirProp === "auto" ? autoDir : dirProp;
  const rtl = dir === "rtl";

  React.useEffect(() => {
    if (!ariaLabel && !ariaLabelledby) warnOnce("radarChartNeedsName");
  }, [ariaLabel, ariaLabelledby]);

  // Use controlled or uncontrolled hover state
  const [internalHoveredIndex, setInternalHoveredIndex] = React.useState<number | null>(null);
  const isControlled = hoveredIndexProp !== undefined;
  const hoveredIndex = isControlled ? hoveredIndexProp : internalHoveredIndex;
  const change = React.useCallback(
    (index: number | null) => {
      if (isControlled) {
        onHoverChange?.(index);
      } else {
        setInternalHoveredIndex(index);
        onHoverChange?.(index);
      }
    },
    [isControlled, onHoverChange],
  );

  // The keyboard and the pointer share the highlight. While the keys hold it, the pointer leaving a
  // polygon does not take it away.
  const byKey = React.useRef(false);
  const setHoveredIndex = React.useCallback(
    (index: number | null) => {
      if (index === null && byKey.current) return;
      byKey.current = false;
      change(index);
    },
    [change],
  );

  const count = data.length;
  const [announcement, setAnnouncement] = React.useState("");
  const announce = (index: number) => {
    const row = data[index];
    if (!row) return "";
    const parts = metrics.map((metric) => {
      const value = row.values[metric.key];
      return `${metric.label} ${typeof value === "number" ? format(value) : messages.chartNoValue}`;
    });
    return messages.chartPointAnnouncement(row.label, index + 1, count, formatters.list(parts));
  };
  const focusable = count > 0 && metrics.length > 0;

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!focusable) return;
    if (event.key === "Escape") {
      if (hoveredIndex === null) return;
      event.preventDefault();
      event.stopPropagation();
      byKey.current = false;
      change(null);
      setAnnouncement("");
      return;
    }
    const next = stepSeries(event.key, hoveredIndex, count, rtl);
    if (next === null) return;
    event.preventDefault();
    byKey.current = true;
    change(next);
    setAnnouncement(announce(next));
  };
  const onFocus = (event: React.FocusEvent<HTMLDivElement>) => {
    if (!focusable || hoveredIndex !== null) return;
    if (!event.currentTarget.matches(":focus-visible")) return;
    byKey.current = true;
    change(0);
    setAnnouncement(announce(0));
  };
  const onBlur = () => {
    if (!byKey.current) return;
    byKey.current = false;
    change(null);
    setAnnouncement("");
  };

  const animated = animate && !reduced;
  const summaryId = `${id}-summary`;
  const hintId = `${id}-hint`;

  const inner = (width: number, height: number) => (
    <RadarChartInner
      animate={animated}
      colors={colors}
      data={data}
      enterDurationMs={enterDurationMs}
      enterTransition={enterTransition}
      formatNumber={formatNumber}
      height={height}
      hoveredIndex={hoveredIndex}
      levels={levels}
      margin={margin}
      metrics={metrics}
      motionReplayKey={motionReplayKey}
      palette={palette}
      rtl={rtl}
      setHoveredIndex={setHoveredIndex}
      staggerScale={staggerScale}
      width={width}
    >
      {children}
    </RadarChartInner>
  );

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <div
          ref={root}
          data-slot="radar-chart"
          dir={dirProp === "auto" ? undefined : dirProp}
          className={cn(
            "ok-text relative text-foreground",
            fixedSize ? "flex items-center justify-center" : "aspect-square w-full",
            className,
          )}
          style={fixedSize ? { width: fixedSize, height: fixedSize } : undefined}
        >
          <div
            role="group"
            tabIndex={focusable ? 0 : undefined}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledby}
            aria-describedby={`${summaryId} ${hintId}`}
            aria-roledescription={messages.chartRoleDescription}
            className={cn(
              "ok-focus-ring absolute inset-0 rounded-(--ok-radius-control) outline-transparent select-none",
              fixedSize && "flex items-center justify-center",
            )}
            onBlur={onBlur}
            onFocus={onFocus}
            onKeyDown={onKeyDown}
          >
            {fixedSize ? (
              inner(fixedSize, fixedSize)
            ) : (
              <ParentSize debounceTime={10}>
                {({ width, height }) => inner(width, height)}
              </ParentSize>
            )}
          </div>
          <p className="sr-only" id={summaryId}>
            {messages.radarChartSummary(count, metrics.length)}
          </p>
          <p className="sr-only" id={hintId}>
            {messages.radarChartHint}
          </p>
          <div aria-atomic="true" aria-live="polite" className="sr-only" role="status">
            {announcement}
          </div>
          {focusable ? (
            <div className="sr-only">
              <table>
                <caption>{messages.chartDataTableCaption}</caption>
                <thead>
                  <tr>
                    <th scope="col">{messages.chartLegendLabel}</th>
                    {metrics.map((metric) => (
                      <th key={metric.key} scope="col">
                        {metric.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.map((row, index) => (
                    <tr key={`${row.label}-${index}`}>
                      <th scope="row">{row.label}</th>
                      {metrics.map((metric) => {
                        const value = row.values[metric.key];
                        return (
                          <td key={metric.key}>
                            {typeof value === "number" ? format(value) : messages.chartNoValue}
                          </td>
                        );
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

// ---------------------------------------------------------------------------------------------------
// RadarGrid

export interface RadarGridProps {
  /** Show level value labels. Default: true */
  showLabels?: boolean;
  /** Grid line stroke color. Default: the border of the theme */
  stroke?: string;
  /** Grid line stroke opacity. Default: 0.6 */
  strokeOpacity?: number;
  /** How a level is written. A number in the language of the page by default. */
  format?: (value: number) => string;
  /** Additional class name */
  className?: string;
}

export interface RadarGridRingProps {
  /** How many corners the ring has: one for each metric */
  count: number;
  /** Ring radius (constant for every point) */
  radius: number;
  stroke: string;
  strokeOpacity: number;
}

/** One polygon ring of the grid, a corner on each spoke. */
export function RadarGridRing({ count, radius, stroke, strokeOpacity }: RadarGridRingProps) {
  return (
    <path
      d={gridRingPath(count, radius)}
      fill="none"
      stroke={stroke}
      strokeLinecap="round"
      strokeOpacity={strokeOpacity}
      strokeWidth={1}
    />
  );
}

export function RadarGrid({
  showLabels = true,
  stroke = radarCssVars.grid,
  strokeOpacity = 0.6,
  format,
  className = "",
}: RadarGridProps) {
  const {
    metrics,
    radius,
    levels,
    rtl,
    formatNumber,
    animate,
    enterTransition,
    staggerScale,
    enterDurationMs,
    motionReplayKey,
  } = useRadarStable();

  const writeLevel = format ?? formatNumber;
  const durationFactor = enterDurationMs / DEFAULT_ANIMATION_DURATION_MS;
  const gridStagger = GRID_RING_STAGGER_S * staggerScale * durationFactor;

  const labelDelay = gridLabelDelay(levels, gridStagger);

  // `animate` is part of each animated element's key below: the server render and hydration do not
  // know of reduced motion, and an enter already running does not stop when `animate` turns off,
  // so the element mounts again at its final place.
  return (
    <g className={className}>
      {/* Concentric grid rings */}
      {[...new Array(levels)].map((_, i) => {
        const targetRadius = ((i + 1) * radius) / levels;
        return (
          <m.g
            animate={{ scale: 1, opacity: 1 }}
            initial={animate ? { scale: 0, opacity: 0 } : { scale: 1, opacity: 1 }}
            key={`grid-${i}-${motionReplayKey}-${animate}`}
            style={{ transformOrigin: "0px 0px" }}
            transition={
              animate
                ? transitionWithDelay(enterTransition, i * gridStagger, GRID_RING_SPRING)
                : undefined
            }
          >
            <RadarGridRing
              count={metrics.length}
              radius={targetRadius}
              stroke={stroke}
              strokeOpacity={strokeOpacity}
            />
          </m.g>
        );
      })}

      {/* Grid level labels. They sit beside the first spoke, on the side the circle mirrors to. */}
      {showLabels &&
        [...new Array(levels)].map((_, i) => (
          <m.g
            animate={{ opacity: 1 }}
            initial={animate ? { opacity: 0 } : { opacity: 1 }}
            key={`level-label-${i}-${motionReplayKey}-${animate}`}
            transition={
              animate
                ? transitionWithDelay(
                    enterTransition,
                    labelDelay + i * GRID_VALUE_LABEL_STAGGER_S * durationFactor,
                  )
                : undefined
            }
          >
            <text
              dominantBaseline="middle"
              fill={radarCssVars.foregroundMuted}
              fontSize={9}
              textAnchor={rtl ? "end" : "start"}
              x={rtl ? -4 : 4}
              y={-((i + 1) * radius) / levels}
            >
              {writeLevel(((i + 1) * 100) / levels)}
            </text>
          </m.g>
        ))}
    </g>
  );
}

RadarGrid.displayName = "RadarGrid";

// ---------------------------------------------------------------------------------------------------
// RadarAxis

export interface RadarAxisProps {
  /** Axis line stroke color. Default: the border of the theme */
  stroke?: string;
  /** Axis line stroke opacity. Default: 0.6 */
  strokeOpacity?: number;
  /** Additional class name */
  className?: string;
}

export function RadarAxis({
  stroke = radarCssVars.grid,
  strokeOpacity = 0.6,
  className = "",
}: RadarAxisProps) {
  const { metrics, radius, getAngle, animate } = useRadarStable();

  // Animation delay base
  const axisBaseDelay = 0;

  return (
    <g className={className}>
      {metrics.map((metric, i) => {
        const angle = getAngle(i);
        const targetX = radius * Math.cos(angle);
        const targetY = radius * Math.sin(angle);

        return (
          <m.line
            animate={{ x2: targetX, y2: targetY }}
            initial={animate ? { x2: 0, y2: 0 } : { x2: targetX, y2: targetY }}
            key={`axis-${metric.key}-${animate}`}
            stroke={stroke}
            strokeOpacity={strokeOpacity}
            strokeWidth={1}
            transition={{
              ...GRID_SPOKE_SPRING,
              delay: animate ? axisBaseDelay + i * GRID_SPOKE_STAGGER_S : 0,
            }}
            x1={0}
            y1={0}
          />
        );
      })}
    </g>
  );
}

RadarAxis.displayName = "RadarAxis";

// ---------------------------------------------------------------------------------------------------
// RadarLabels

export interface RadarLabelsProps {
  /** Distance from the chart edge. Default: 24 */
  offset?: number;
  /** Font size for labels. Default: 11 */
  fontSize?: number;
  /** Enable interactive hover on labels. Default: false */
  interactive?: boolean;
  /** Additional class name */
  className?: string;
}

export function RadarLabels({
  offset = 24,
  fontSize = 11,
  interactive = false,
  className = "",
}: RadarLabelsProps) {
  const { metrics, radius, levels, getAngle, animate } = useRadarStable();

  // Label animation delay (starts after the grid begins)
  const labelDelay = gridLabelDelay(levels);

  const labelRadius = radius + offset;

  return (
    <g className={className}>
      {metrics.map((metric, i) => {
        const angle = getAngle(i);
        const x = labelRadius * Math.cos(angle);
        const y = labelRadius * Math.sin(angle);

        return (
          <m.g
            animate={{ opacity: 1, x, y }}
            initial={animate ? { opacity: 0, x: 0, y: 0 } : { opacity: 1, x, y }}
            key={`label-${metric.key}-${animate}`}
            transition={{
              opacity: {
                duration: GRID_ANGLE_LABEL_FADE_S,
                delay: animate ? labelDelay + i * GRID_ANGLE_LABEL_STAGGER_S : 0,
              },
              x: GRID_SPOKE_SPRING,
              y: GRID_SPOKE_SPRING,
            }}
          >
            <text
              className={
                interactive
                  ? "cursor-pointer transition-opacity duration-(--ok-dur-hover) hover:opacity-100"
                  : ""
              }
              dominantBaseline="middle"
              fontSize={fontSize}
              fontWeight={500}
              opacity={interactive ? 0.8 : 1}
              style={{ fill: radarCssVars.label }}
              textAnchor="middle"
              x={0}
              y={0}
            >
              {metric.label}
            </text>
          </m.g>
        );
      })}
    </g>
  );
}

RadarLabels.displayName = "RadarLabels";

// ---------------------------------------------------------------------------------------------------
// RadarArea

export interface RadarAreaProps {
  /** Index of this area in the data array */
  index: number;
  /** Optional color override */
  color?: string;
  /** Show data point circles. Default: true */
  showPoints?: boolean;
  /** Show stroke outline on the polygon. Default: true */
  showStroke?: boolean;
  /** Show glow effect on hover. Default: false */
  showGlow?: boolean;
  /** Additional class name */
  className?: string;
}

function getStrokeWidth(isHovered: boolean): number {
  return isHovered ? 3 : 2;
}

const RadarPoint = React.memo(function RadarPoint({
  mountProgress,
  target,
  color,
  isHovered,
  enterComplete,
}: {
  mountProgress: MotionValue<number>;
  target: { x: number; y: number };
  color: string;
  isHovered: boolean;
  enterComplete: boolean;
}) {
  const cx = useTransform(mountProgress, (t) => target.x * t);
  const cy = useTransform(mountProgress, (t) => target.y * t);

  if (enterComplete) {
    return (
      <circle
        cx={target.x}
        cy={target.y}
        fill={color}
        r={isHovered ? 6 : 4}
        stroke={radarCssVars.background}
        strokeWidth={2}
      />
    );
  }

  return (
    <m.circle
      cx={cx}
      cy={cy}
      fill={color}
      r={isHovered ? 6 : 4}
      stroke={radarCssVars.background}
      strokeWidth={2}
      transition={{
        r: { type: "spring", stiffness: 300, damping: 20 },
      }}
    />
  );
});

export const RadarArea = React.memo(function RadarArea({
  index,
  color: colorProp,
  showPoints = true,
  showStroke = true,
  showGlow = false,
  className = "",
}: RadarAreaProps) {
  const {
    data,
    metrics,
    levels,
    animate,
    enterDurationMs,
    staggerScale,
    enterTransition,
    motionReplayKey,
    getColor,
    getPointPosition,
  } = useRadarStable();
  const { hoveredIndex, setHoveredIndex } = useRadarHover();

  const durationFactor = enterDurationMs / DEFAULT_ANIMATION_DURATION_MS;
  const areaData = data[index];

  const targetPositions = React.useMemo(() => {
    if (!areaData) {
      return metrics.map(() => ({ x: 0, y: 0 }));
    }
    return metrics.map((metric, i) => {
      const value = areaData.values[metric.key] ?? 0;
      return getPointPosition(i, value);
    });
  }, [metrics, areaData, getPointPosition]);

  const staticPath = React.useMemo(() => positionsToPath(targetPositions), [targetPositions]);

  const gridStagger = AREA_RING_STAGGER_S * staggerScale * durationFactor;
  const campaignBaseDelay = (levels * gridStagger + AREA_BASE_DELAY_S) * durationFactor;
  const campaignStagger = AREA_STAGGER_S * staggerScale * durationFactor;
  const animationDelay = campaignBaseDelay + index * campaignStagger;

  const mountProgress = useMountProgress(
    enterTransition,
    animationDelay,
    `${motionReplayKey}-${index}`,
    animate,
  );
  const enterComplete = useEnterComplete(mountProgress);

  const animatedPositions = useTransform(mountProgress, (t) =>
    targetPositions.map((p) => ({ x: p.x * t, y: p.y * t })),
  );

  const pathD = useTransform(animatedPositions, positionsToPath);

  if (!areaData) {
    return null;
  }

  const color = colorProp || getColor(index);
  const isHovered = hoveredIndex === index;
  const isOtherHovered = hoveredIndex !== null && hoveredIndex !== index;

  return (
    <m.g
      animate={{
        opacity: isOtherHovered ? 0.3 : 1,
        scale: isHovered ? 1.05 : 1,
      }}
      className={className}
      data-index={index}
      data-slot="radar-area"
      initial={{ opacity: animate ? 0 : 1 }}
      onMouseEnter={() => setHoveredIndex(index)}
      onMouseLeave={() => setHoveredIndex(null)}
      style={{ transformOrigin: "0px 0px", cursor: "pointer" }}
      transition={{
        opacity: { duration: 0.15 },
        scale: { type: "spring", stiffness: 400, damping: 25 },
      }}
    >
      {enterComplete ? (
        <path
          d={staticPath}
          fill={color}
          fillOpacity={isHovered ? 0.35 : 0.15}
          stroke={showStroke ? color : "none"}
          strokeLinejoin="round"
          strokeWidth={showStroke ? getStrokeWidth(isHovered) : 0}
          style={{
            filter:
              showGlow && isHovered ? `drop-shadow(0 0 var(--ok-chart-glow) ${color})` : "none",
          }}
        />
      ) : (
        <m.path
          animate={{
            fillOpacity: isHovered ? 0.35 : 0.15,
            strokeWidth: showStroke ? getStrokeWidth(isHovered) : 0,
          }}
          d={pathD}
          fill={color}
          initial={false}
          stroke={showStroke ? color : "none"}
          strokeLinejoin="round"
          style={{
            filter:
              showGlow && isHovered ? `drop-shadow(0 0 var(--ok-chart-glow) ${color})` : "none",
          }}
          transition={{
            fillOpacity: { duration: 0.2 },
            strokeWidth: { duration: 0.2 },
          }}
        />
      )}

      {showPoints &&
        metrics.map((metric, i) => {
          const target = targetPositions[i];
          if (!target) {
            return null;
          }
          return (
            <RadarPoint
              color={color}
              enterComplete={enterComplete}
              isHovered={isHovered}
              key={metric.key}
              mountProgress={mountProgress}
              target={target}
            />
          );
        })}
    </m.g>
  );
});

RadarArea.displayName = "RadarArea";
