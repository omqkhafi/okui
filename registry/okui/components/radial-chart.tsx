// SPDX-License-Identifier: Apache-2.0
"use client";

import { scaleUtc } from "d3-scale";
import {
  areaRadial,
  arc as d3Arc,
  type CurveFactory,
  curveBasis,
  curveBasisClosed,
  curveCatmullRom,
  curveCatmullRomClosed,
  curveLinear,
  curveLinearClosed,
  lineRadial,
} from "d3-shape";
import {
  animate as animateValue,
  domAnimation,
  LazyMotion,
  m,
  type MotionValue,
  type SpringOptions,
  type Transition,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import {
  Children,
  createContext,
  isValidElement,
  memo,
  type ReactNode,
  type FocusEvent as ReactFocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type SVGProps,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { useFieldLook, SURFACE_DEPTH } from "@/hooks/okui/use-field-look";
import { useLocale, useMessages } from "@/hooks/okui/use-messages";
import {
  type ChartPalette,
  type Direction,
  type DirProp,
  chartLocale,
  createFormatters,
  keyMove,
  moveIndex,
} from "@/lib/okui/chart-core";
import { type PatternPresetId, patternPresetTileSize } from "@/lib/okui/chart-fills";
import {
  type RadialAngleType,
  type RadialDotLayout,
  type RadialDotSlot,
  type RadialEdgeLookup,
  type RadialLayout,
  type RadialMaxValue,
  type RadialOrientation,
  type RadialRingBand,
  type RadialSeries,
  RADIAL_CROSSHAIR_SPRING,
  RADIAL_DOT_SPRING,
  cartesianToAngle,
  computeRadialDotGrid,
  computeValueDomain,
  createRadialEdgeLookup,
  createRadialRowScale,
  createRadialScale,
  defaultRadialLayout,
  degreesToRadians,
  radialArcBounds,
  radialArcFraction,
  radialDotRowRadius,
  radialNumberAt,
  radialSeriesColor,
  radialTimeOf,
  radialValueTicks,
  radialWedgePath,
  stackRadialRows,
} from "@/lib/okui/radial-chart-core";
import {
  DEFAULT_CHART_ENTER_TRANSITION,
  GRID_ANGLE_LABEL_FADE_S,
  GRID_ANGLE_LABEL_STAGGER_S,
  GRID_RING_SPRING,
  GRID_RING_STAGGER_S,
  GRID_SPOKE_SPRING,
  GRID_SPOKE_STAGGER_S,
  GRID_VALUE_LABEL_STAGGER_S,
  TAU,
  arcStartLabelLayout,
  gridLabelDelay,
  isFullArc,
  polarToCartesian,
  radialArcPath,
  useElementSize,
  useEnterComplete,
  useIsomorphicLayoutEffect,
} from "@/lib/okui/polar-core";
import { warnOnce } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";
import { renderPatternPreset } from "@/components/okui/chart-patterns";
import {
  CHART_CENTER_CONTAINER_CLASS as chartCenterContainerClassName,
  CHART_CENTER_LABEL_CLASS as chartCenterLabelClassName,
  CHART_CENTER_VALUE_CLASS as chartCenterValueClassName,
} from "@/lib/okui/polar-core";
import { ChartStatFlow, type ChartStatFlowFormat } from "@/components/okui/polar-stat";

export interface RadialChartContextValue {
  data: Record<string, unknown>[];
  xDataKey: string;
  series: RadialSeries[];
  binCount: number;
  /** Stage diameter in px (twice `radius`; 0 until measured) */
  size: number;
  /** Chart radius — every layout fraction is relative to this */
  radius: number;
  layout: RadialLayout;
  /** Center circle radius in px */
  centerRadius: number;
  /** Value band base (min value) in px */
  innerRadius: number;
  /** Value band top (max value) in px */
  outerRadius: number;
  /**
   * Bins where no series has a value — e.g. the rest of today. Layers can
   * draw comparison ("ghost") data there. All false unless `trackNow`.
   */
  futureBins: boolean[];
  /** Last bin with data (or the `nowIndex` prop) */
  nowIndex: number;
  /** True when the chart tracks "now" / future bins (clock charts) */
  trackNow: boolean;
  /** Per-series sums over every non-future bin */
  totals: Record<string, number>;
  hoveredIndex: number | null;
  setHoveredIndex: (index: number | null) => void;
  /**
   * Animated crosshair angle in radians: the mounted `RadialScrubber`'s
   * spring, else a chart-owned spring with the same config. Hover dots
   * locked to the crosshair follow it. May run past one turn (it takes the
   * short way round), so treat it as periodic.
   */
  crosshairAngle: MotionValue<number>;
  /** `RadialScrubber` registers its spring as the crosshair; returns the cleanup */
  registerCrosshair: (angle: MotionValue<number>) => () => void;
  /** Legend-hovered series index (dim the others) */
  hoveredSeries: number | null;
  setHoveredSeries: (index: number | null) => void;
  /** False until the first frame after mount — flip to run enter transitions */
  revealed: boolean;
  /** Enter animations on (false under prefers-reduced-motion) */
  animate: boolean;
  reducedMotion: boolean;

  // Angle ---------------------------------------------------------------------
  angleType: RadialAngleType;
  orientation: RadialOrientation;
  /** Arc start in radians (0 = 12 o'clock, clockwise) */
  startAngle: number;
  /** Arc end in radians */
  endAngle: number;
  /** True when the arc is the full turn */
  isFullCircle: boolean;
  /** Signed angular width of one bin (radial orientation) */
  binWidth: number;
  /** Center angle of bin `index` */
  binAngle: (index: number) => number;
  /** Start angle of bin `index` (`binStartAngle(binCount)` is the arc end) */
  binStartAngle: (index: number) => number;
  /** Bin under an angle, or null in the gap of a partial arc */
  angleToBin: (angle: number) => number | null;
  /** Fraction (0–1) along the arc → angle */
  fractionToAngle: (fraction: number) => number;
  /**
   * `time` charts: timestamp (ms) / Date → angle, or null outside the data's
   * time span. Bin `i` starts at `datum[i][xDataKey]`.
   */
  timeToAngle: (time: Date | number) => number | null;
  /** `time` charts: [first bin start, last bin end] in ms, else null */
  timeDomain: [number, number] | null;

  // Value ---------------------------------------------------------------------
  /** Value domain mapped to [innerRadius, outerRadius] (or the arc when angular) */
  valueDomain: [number, number];
  /** Shorthand for `valueDomain[1]` */
  maxValue: number;
  /**
   * True when `RadialChart` got `maxValue` — layers without their own
   * `maxValue` then share `valueScale`. False keeps each layer's own scale.
   */
  sharedValueScale: boolean;
  /** Value → radius (`scaleRadial` over `valueDomain`, clamped) */
  valueScale: (value: number) => number;
  /** `angular` orientation: value → angle (linear over `valueDomain`, clamped) */
  valueToAngle: (value: number) => number;
  /** `angular` orientation: radii of bin `index`'s ring */
  ringBand: (index: number) => RadialRingBand;

  // Direction and language ----------------------------------------------------
  /** Reading direction of the chart */
  dir: Direction;
  /** True in a RTL chart, which mirrors every angle (see `sign`) */
  rtl: boolean;
  /**
   * -1 in a RTL chart, else 1. Every angle in this context is already multiplied by it, so
   * a layer that adds an angle of its own (in degrees from a prop) multiplies that by it too.
   */
  sign: 1 | -1;
  /** Color of a series by its place: its `color`, then the chart's `colors`, then its `palette` */
  seriesColor: (series: Pick<RadialSeries, "color"> | undefined, index: number) => string;
  /** The number and date formats of the chart's language */
  formatters: ReturnType<typeof createFormatters>;
  /** The language tag the chart writes numbers in */
  locale: string;
}

export interface RadialChartProps {
  /** One datum per angular bin, clockwise from the start angle (e.g. 96 × 15 min) */
  data: Record<string, unknown>[];
  /** Datum key with the bin label / category / time. Default: "time" */
  xDataKey?: string;
  /** Series, innermost / first stacked first */
  series: RadialSeries[];
  /** Override ring radii (fractions of the chart radius) */
  layout?: Partial<RadialLayout>;
  /** What the angle encodes. Default: "clock" */
  angleType?: RadialAngleType;
  /** Bins along the angle (default) or as concentric rings. Default: "radial" */
  orientation?: RadialOrientation;
  /** Arc start in degrees, 0 = 12 o'clock, clockwise. Default: 0 */
  startAngle?: number;
  /** Arc end in degrees. Default: `startAngle + 360` (full circle) */
  endAngle?: number;
  /**
   * Crop the stage to the arc's bounding box for partial arcs (e.g. a
   * semicircle is about twice as wide as tall). Default: true
   */
  fitArc?: boolean;
  /**
   * Track "now": bins after the last bin with data are future bins (ghost
   * data, scrubber rests at now). Default: true for `clock` charts
   */
  trackNow?: boolean;
  /** Bin the resting scrubber points at. Default: last bin with data */
  nowIndex?: number;
  /**
   * Shared value scale for every layer without its own `maxValue` (also
   * drives `RadialAxis` value rings). Default: unset — each layer scales
   * itself (`angular` charts default to "stacked").
   */
  maxValue?: RadialMaxValue;
  /** Value mapped to the band base. "auto" = smallest value. Default: 0 */
  minValue?: number | "auto";
  /** Extra datum keys (not series) included in the auto domain, e.g. "yesterday" */
  valueKeys?: string[];
  /** Round an automatic domain to nice tick values. Default: true */
  niceValues?: boolean;
  /** `angular` orientation: gap between rings as a fraction of a ring step. Default: 0.3 */
  ringGap?: number;
  /** Enter animations. Default: true (skipped for prefers-reduced-motion) */
  animate?: boolean;
  /** Controlled hovered bin */
  hoveredIndex?: number | null;
  onHoverChange?: (index: number | null) => void;
  /** Max chart width in px. Default: 640 */
  maxWidth?: number;
  className?: string;
  /**
   * Reading direction. `auto` (default) follows the page. In a RTL chart the whole disc
   * mirrors: arcs sweep counter-clockwise from the start angle, so time and bins run in the reading
   * direction. Labels stay upright and keep their own direction.
   */
  dir?: DirProp;
  /** Colors by place, for series without a `color`. Any CSS color, or `chart-1` to `chart-5`. */
  colors?: readonly string[];
  /** The palette of series without a `color` or `colors`. The theme's chart colors by default. */
  palette?: ChartPalette;
  /** The language numbers and dates are written in. The language of the page by default. */
  locale?: string;
  /** Draw the chart on a card: a border, a fill and room around it. Transparent by default. */
  surface?: boolean;
  /** The accessible name of the chart. It needs this or `aria-labelledby`. */
  "aria-label"?: string;
  "aria-labelledby"?: string;
  /**
   * SVG layers (`RadialAxis`, `RadialDotBar`, `RadialScrubber`, …) are drawn
   * in a group centred on the chart. `RadialCenter` is drawn as HTML in the
   * hole and `RadialLegend` below the chart.
   */
  children?: ReactNode;
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

const RadialChartContext = createContext<RadialChartContextValue | null>(null);

export function useRadialChart(): RadialChartContextValue {
  const context = useContext(RadialChartContext);
  if (!context) {
    throw new Error("useRadialChart must be used within a <RadialChart> component.");
  }
  return context;
}

// ---------------------------------------------------------------------------
// Crosshair + hover dots
// ---------------------------------------------------------------------------

/**
 * How a hover dot (`RadialLine` marker, `RadialArea` active dot) follows the
 * pointer. It always rides the curve: its radius is the edge's radius at the
 * dot's current angle.
 * - `crosshair`: locked to the crosshair — the same animated angle as
 *   `RadialScrubber` (or the chart's matching spring when there is none)
 * - `spring`: its own spring toward the hovered bin (see the `*Spring` prop)
 * - `none`: snaps to the hovered bin
 */
export type RadialDotMotion = "crosshair" | "spring" | "none";

/**
 * Angle that springs toward `angle`, taking the short way round on full
 * circles. While `hidden` it holds still; leaving hidden jumps straight to
 * the target. `snap` (e.g. reduced motion) jumps on every change.
 */
export function useRadialAngleSpring({
  angle,
  hidden,
  isFullCircle,
  snap,
  spring: springOptions = RADIAL_CROSSHAIR_SPRING,
}: {
  angle: number;
  hidden: boolean;
  isFullCircle: boolean;
  snap: boolean;
  spring?: SpringOptions;
}): MotionValue<number> {
  const spring = useSpring(angle, springOptions);
  const targetRef = useRef(angle);
  const wasHiddenRef = useRef(hidden);

  // Layout effect: hover dots read the jump before the first paint.
  useLayoutEffect(() => {
    const wasHidden = wasHiddenRef.current;
    wasHiddenRef.current = hidden;
    if (hidden) {
      return;
    }
    if (wasHidden) {
      targetRef.current = angle;
      spring.jump(angle);
      return;
    }
    const previous = targetRef.current;
    let next = angle;
    if (isFullCircle) {
      let delta = (angle - previous) % TAU;
      if (delta > Math.PI) {
        delta -= TAU;
      } else if (delta < -Math.PI) {
        delta += TAU;
      }
      next = previous + delta;
    }
    targetRef.current = next;
    if (snap) {
      spring.jump(next);
    } else {
      spring.set(next);
    }
  }, [spring, angle, snap, isFullCircle, hidden]);

  return spring;
}

/**
 * Animated angle for a hover dot. `crosshair` returns the chart's crosshair;
 * `spring` / `none` run the dot's own spring (`none` and reduced motion snap).
 */
export function useRadialDotAngle(
  motion: RadialDotMotion,
  spring: SpringOptions = RADIAL_DOT_SPRING,
): MotionValue<number> {
  const { crosshairAngle, hoveredIndex, binAngle, isFullCircle, reducedMotion } = useRadialChart();
  const own = useRadialAngleSpring({
    angle: binAngle(hoveredIndex ?? 0),
    hidden: hoveredIndex === null || motion === "crosshair",
    isFullCircle,
    snap: motion === "none" || reducedMotion,
    spring,
  });
  return motion === "crosshair" ? crosshairAngle : own;
}

/**
 * Hover dot that rides an edge at an animated angle. Position is written to
 * the DOM from the motion value (no React render per frame); the dot hides
 * where the edge has no point (gaps, partial runs).
 */
export function RadialHoverDot({
  angle,
  lookup,
  ...props
}: {
  angle: MotionValue<number>;
  lookup: RadialEdgeLookup;
} & Omit<SVGProps<SVGCircleElement>, "cx" | "cy" | "ref" | "visibility">) {
  const ref = useRef<SVGCircleElement>(null);
  const place = useCallback(
    (a: number) => {
      const r = lookup(a);
      return r === null ? null : polarToCartesian(a, r);
    },
    [lookup],
  );

  useLayoutEffect(() => {
    const apply = (a: number) => {
      const el = ref.current;
      if (!el) {
        return;
      }
      const p = place(a);
      if (!p) {
        el.setAttribute("visibility", "hidden");
        return;
      }
      el.removeAttribute("visibility");
      el.setAttribute("cx", String(p.x));
      el.setAttribute("cy", String(p.y));
    };
    apply(angle.get());
    return angle.on("change", apply);
  }, [angle, place]);

  const initial = place(angle.get());
  return (
    <circle
      {...props}
      cx={initial?.x ?? 0}
      cy={initial?.y ?? 0}
      ref={ref}
      visibility={initial ? undefined : "hidden"}
    />
  );
}

// What the surface wears in each look of the page's fields, as a Card does. Written out in full:
// Tailwind finds classes by reading the source.
const SURFACE_LOOK = {
  outline: "border-border bg-card",
  soft: "border-transparent bg-card",
  bare: "border-transparent bg-transparent shadow-none",
} as const;

/** What a bin is called to a screen reader: its label, or its date written out for a time chart. */
function radialBinName(
  raw: unknown,
  angleType: RadialAngleType,
  formatters: ReturnType<typeof createFormatters>,
): string {
  if (angleType === "time") {
    const time = radialTimeOf(raw);
    if (time !== null) {
      return formatters.long(new Date(time));
    }
  }
  return String(raw ?? "");
}

/** Children with these display names are drawn as HTML over the hole. */
const CENTER_CHILDREN = new Set(["RadialCenter"]);
/** Children with these display names are drawn below the chart. */
const BELOW_CHILDREN = new Set(["RadialLegend"]);

function childDisplayName(child: ReactNode): string {
  if (!isValidElement(child)) {
    return "";
  }
  return (child.type as { displayName?: string }).displayName ?? "";
}

// ---------------------------------------------------------------------------
// Chart shell
// ---------------------------------------------------------------------------

/**
 * Square, responsive shell for radial charts: measures itself, owns the
 * shared geometry (start angle at the top, clockwise; full circle or a
 * partial arc), the shared value scale, hover-by-angle (or by ring), legend
 * hover and the enter flag, and exposes them through {@link useRadialChart}.
 */
export function RadialChart({
  data,
  xDataKey = "time",
  series,
  layout: layoutProp,
  angleType = "clock",
  orientation = "radial",
  startAngle: startAngleDeg = 0,
  endAngle: endAngleDeg,
  fitArc = true,
  trackNow: trackNowProp,
  nowIndex: nowIndexProp,
  maxValue: maxValueProp,
  minValue = 0,
  valueKeys,
  niceValues = true,
  ringGap = 0.3,
  animate = true,
  hoveredIndex: hoveredIndexProp,
  onHoverChange,
  maxWidth = 640,
  className,
  dir: dirProp = "auto",
  colors,
  palette = "theme",
  locale,
  surface = false,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  children,
}: RadialChartProps) {
  const messages = useMessages();
  const look = useFieldLook({});
  const language = useLocale();
  const tag = locale ?? language;
  const formatters = useMemo(() => createFormatters(tag), [tag]);
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const { width } = useElementSize(stageRef, 100);

  // Direction ------------------------------------------------------------------
  const [autoDir, setAutoDir] = useState<Direction>("ltr");
  useIsomorphicLayoutEffect(() => {
    if (dirProp !== "auto" || !rootRef.current) {
      return;
    }
    setAutoDir(getComputedStyle(rootRef.current).direction === "rtl" ? "rtl" : "ltr");
  }, [dirProp]);
  const dir: Direction = dirProp === "auto" ? autoDir : dirProp;
  const rtl = dir === "rtl";
  const sign: 1 | -1 = rtl ? -1 : 1;

  useEffect(() => {
    if (!(ariaLabel || ariaLabelledby)) {
      warnOnce("radialChartNeedsName");
    }
  }, [ariaLabel, ariaLabelledby]);

  const seriesColor = useCallback(
    (item: Pick<RadialSeries, "color"> | undefined, index: number) =>
      radialSeriesColor(item, index, palette, colors),
    [palette, colors],
  );
  const layout = useMemo(() => ({ ...defaultRadialLayout, ...layoutProp }), [layoutProp]);

  // Arc -----------------------------------------------------------------------
  // A RTL chart is the mirror image: its angles are negated, so every layer sweeps the
  // other way round with no other change.
  const startAngle = sign * degreesToRadians(startAngleDeg);
  const endAngle = sign * degreesToRadians(endAngleDeg ?? startAngleDeg + 360);
  const isFullCircle = isFullArc(startAngle, endAngle);
  const span = endAngle - startAngle;

  const bounds = useMemo(
    () =>
      isFullCircle || !fitArc
        ? { minX: -1, maxX: 1, minY: -1, maxY: 1 }
        : (() => {
            const b = radialArcBounds(startAngle, endAngle);
            // Room around the centre for the hole / center content.
            const pad = 0.12;
            return {
              minX: Math.min(b.minX, -pad),
              maxX: Math.max(b.maxX, pad),
              minY: Math.min(b.minY, -pad),
              maxY: Math.max(b.maxY, pad),
            };
          })(),
    [isFullCircle, fitArc, startAngle, endAngle],
  );
  const boundsWidth = bounds.maxX - bounds.minX;
  const boundsHeight = bounds.maxY - bounds.minY;
  const stageWidth = Math.max(0, width);
  const radius = stageWidth / boundsWidth;
  const stageHeight = radius * boundsHeight;
  const cx = -bounds.minX * radius;
  const cy = -bounds.minY * radius;
  const size = radius * 2;

  const reducedMotion = useReducedMotion() === true;
  const shouldAnimate = animate && !reducedMotion;

  // Hover ------------------------------------------------------------------
  const [internalHovered, setInternalHovered] = useState<number | null>(null);
  const isControlled = hoveredIndexProp !== undefined;
  const hoveredIndex = isControlled ? hoveredIndexProp : internalHovered;
  const setHoveredIndex = useCallback(
    (index: number | null) => {
      if (!isControlled) {
        setInternalHovered(index);
      }
      onHoverChange?.(index);
    },
    [isControlled, onHoverChange],
  );
  const [hoveredSeries, setHoveredSeries] = useState<number | null>(null);

  // Data -------------------------------------------------------------------
  const binCount = data.length;
  const trackNow = trackNowProp ?? angleType === "clock";

  const futureBins = useMemo(
    () => data.map((d) => trackNow && series.every((s) => radialNumberAt(d, s.dataKey) === null)),
    [data, series, trackNow],
  );

  const nowIndex = useMemo(() => {
    if (nowIndexProp !== undefined) {
      return nowIndexProp;
    }
    const last = data.findLastIndex((d) =>
      series.some((s) => radialNumberAt(d, s.dataKey) !== null),
    );
    return last >= 0 ? last : binCount - 1;
  }, [nowIndexProp, data, series, binCount]);

  const totals = useMemo(() => {
    const result: Record<string, number> = {};
    for (const s of series) {
      result[s.dataKey] = 0;
    }
    data.forEach((d, i) => {
      if (futureBins[i]) {
        return;
      }
      for (const s of series) {
        result[s.dataKey] = (result[s.dataKey] ?? 0) + (radialNumberAt(d, s.dataKey) ?? 0);
      }
    });
    return result;
  }, [data, series, futureBins]);

  // Value scale ----------------------------------------------------------------
  const sharedValueScale = maxValueProp !== undefined || orientation === "angular";
  const valueKeysKey = valueKeys?.join("\u0000") ?? "";
  const valueKeyList = useMemo(
    () => (valueKeysKey ? valueKeysKey.split("\u0000") : []),
    [valueKeysKey],
  );
  const valueDomain = useMemo(
    () =>
      computeValueDomain({
        data,
        series,
        valueKeys: valueKeyList,
        maxValue: maxValueProp ?? "stacked",
        minValue,
        nice: niceValues,
      }),
    [data, series, valueKeyList, maxValueProp, minValue, niceValues],
  );

  const innerRadius = radius * layout.bandInner;
  const outerRadius = radius * layout.bandOuter;

  const valueScale = useMemo(() => {
    const scale = createRadialScale({
      minValue: valueDomain[0],
      maxValue: valueDomain[1],
      innerRadius,
      outerRadius,
    });
    return (value: number) => scale(value) ?? innerRadius;
  }, [valueDomain, innerRadius, outerRadius]);

  const valueToAngle = useCallback(
    (value: number) => {
      const [lo, hi] = valueDomain;
      const t = hi > lo ? (value - lo) / (hi - lo) : 0;
      return startAngle + Math.min(1, Math.max(0, t)) * span;
    },
    [valueDomain, startAngle, span],
  );

  const ringBand = useCallback(
    (index: number): RadialRingBand => {
      const step = (outerRadius - innerRadius) / Math.max(1, binCount);
      const gap = step * Math.min(0.95, Math.max(0, ringGap));
      const inner = innerRadius + index * step + gap / 2;
      const outer = innerRadius + (index + 1) * step - gap / 2;
      return { inner, outer, center: (inner + outer) / 2 };
    },
    [innerRadius, outerRadius, binCount, ringGap],
  );

  // Time --------------------------------------------------------------------
  const timeDomain = useMemo((): [number, number] | null => {
    if (angleType !== "time" || binCount === 0) {
      return null;
    }
    const first = radialTimeOf(data[0]?.[xDataKey]);
    const last = radialTimeOf(data[binCount - 1]?.[xDataKey]);
    if (first === null || last === null) {
      return null;
    }
    const step = binCount > 1 ? (last - first) / (binCount - 1) : 1;
    return [first, first + step * binCount];
  }, [angleType, binCount, data, xDataKey]);

  const timeToAngle = useCallback(
    (time: Date | number) => {
      if (!timeDomain) {
        return null;
      }
      const t = typeof time === "number" ? time : time.getTime();
      const [t0, t1] = timeDomain;
      if (t < t0 || t > t1 || t1 <= t0) {
        return null;
      }
      return startAngle + ((t - t0) / (t1 - t0)) * span;
    },
    [timeDomain, startAngle, span],
  );

  // Enter flag ---------------------------------------------------------------
  const [revealedAfterFrames, setRevealed] = useState(false);
  const hasSize = stageWidth > 0;
  // Without motion the chart is revealed as soon as it has a size; with motion it waits two frames.
  const revealed = revealedAfterFrames || (hasSize && !shouldAnimate);
  useEffect(() => {
    if (!hasSize || !shouldAnimate) {
      return;
    }
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setRevealed(true));
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [hasSize, shouldAnimate]);

  // Angle helpers ------------------------------------------------------------
  const centerRadius = radius * layout.center;
  const binWidth = binCount > 0 ? span / binCount : 0;

  const binStartAngle = useCallback(
    (index: number) => startAngle + (index / Math.max(1, binCount)) * span,
    [startAngle, span, binCount],
  );
  const binAngle = useCallback(
    (index: number) => startAngle + ((index + 0.5) / Math.max(1, binCount)) * span,
    [startAngle, span, binCount],
  );
  const fractionToAngle = useCallback(
    (fraction: number) => startAngle + fraction * span,
    [startAngle, span],
  );
  const angleToBin = useCallback(
    (angle: number) => {
      const fraction = radialArcFraction(angle, startAngle, endAngle);
      if (fraction === null || binCount === 0) {
        return null;
      }
      return Math.min(binCount - 1, Math.floor(fraction * binCount));
    },
    [startAngle, endAngle, binCount],
  );

  // Crosshair ------------------------------------------------------------------
  // Fallback for charts without a RadialScrubber, so locked hover dots move
  // the same way either way.
  const fallbackCrosshair = useRadialAngleSpring({
    angle: binAngle(hoveredIndex ?? 0),
    hidden: hoveredIndex === null,
    isFullCircle,
    snap: reducedMotion,
  });
  const [scrubberCrosshair, setScrubberCrosshair] = useState<MotionValue<number> | null>(null);
  const registerCrosshair = useCallback((angle: MotionValue<number>) => {
    setScrubberCrosshair(angle);
    return () => setScrubberCrosshair((current) => (current === angle ? null : current));
  }, []);
  const crosshairAngle = scrubberCrosshair ?? fallbackCrosshair;

  // Pointer ----------------------------------------------------------------
  const keyboardRef = useRef(false);
  const handlePointerMove = useCallback(
    (event: ReactPointerEvent<SVGSVGElement>) => {
      if (binCount === 0) {
        return;
      }
      const rect = event.currentTarget.getBoundingClientRect();
      const dx = event.clientX - rect.left - cx;
      const dy = event.clientY - rect.top - cy;
      const distance = Math.hypot(dx, dy);
      let next: number | null = null;
      if (orientation === "angular") {
        const step = (outerRadius - innerRadius) / binCount;
        const ring = Math.floor((distance - innerRadius) / step);
        next = ring >= 0 && ring < binCount ? ring : null;
      } else if (distance >= centerRadius * 0.5) {
        next = angleToBin(cartesianToAngle(dx, dy));
      }
      keyboardRef.current = false;
      if (next !== hoveredIndex) {
        setHoveredIndex(next);
      }
    },
    [
      binCount,
      cx,
      cy,
      orientation,
      outerRadius,
      innerRadius,
      centerRadius,
      angleToBin,
      hoveredIndex,
      setHoveredIndex,
    ],
  );

  const handlePointerLeave = useCallback(() => {
    // A bin picked with the keyboard stays while the pointer passes over the chart.
    if (keyboardRef.current) {
      return;
    }
    setHoveredIndex(null);
  }, [setHoveredIndex]);

  // Keyboard ---------------------------------------------------------------------
  const names = useMemo(
    () => data.map((d) => radialBinName(d[xDataKey], angleType, formatters)),
    [data, xDataKey, angleType, formatters],
  );
  const [announcement, setAnnouncement] = useState("");
  const announce = useCallback(
    (index: number) => {
      const datum = data[index];
      if (!datum) {
        return "";
      }
      const parts = series.map((s) => {
        const value = radialNumberAt(datum, s.dataKey);
        return `${s.label ?? s.dataKey} ${
          value === null ? messages.chartNoValue : formatters.number(value)
        }`;
      });
      return messages.chartPointAnnouncement(
        names[index] ?? "",
        index + 1,
        binCount,
        formatters.list(parts),
      );
    },
    [data, series, names, binCount, formatters, messages],
  );

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (binCount === 0) {
      return;
    }
    if (event.key === "Escape") {
      if (hoveredIndex === null) {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      keyboardRef.current = false;
      setHoveredIndex(null);
      setAnnouncement("");
      return;
    }
    const move = keyMove(event.key, dir);
    if (!move) {
      return;
    }
    event.preventDefault();
    keyboardRef.current = true;
    const next = moveIndex(hoveredIndex, move, binCount);
    setHoveredIndex(next);
    setAnnouncement(announce(next));
  };

  const handleFocus = (event: ReactFocusEvent<HTMLDivElement>) => {
    if (binCount === 0 || hoveredIndex !== null) {
      return;
    }
    if (!event.currentTarget.matches(":focus-visible")) {
      return;
    }
    keyboardRef.current = true;
    const first = orientation === "angular" ? 0 : nowIndex;
    setHoveredIndex(first);
    setAnnouncement(announce(first));
  };

  const handleBlur = () => {
    if (!keyboardRef.current) {
      return;
    }
    keyboardRef.current = false;
    setHoveredIndex(null);
    setAnnouncement("");
  };

  // Context ----------------------------------------------------------------
  const contextValue = useMemo(
    (): RadialChartContextValue => ({
      data,
      xDataKey,
      series,
      binCount,
      size,
      radius,
      layout,
      centerRadius,
      innerRadius,
      outerRadius,
      futureBins,
      nowIndex,
      trackNow,
      totals,
      hoveredIndex,
      setHoveredIndex,
      crosshairAngle,
      registerCrosshair,
      hoveredSeries,
      setHoveredSeries,
      revealed,
      animate: shouldAnimate,
      reducedMotion,
      angleType,
      orientation,
      startAngle,
      endAngle,
      isFullCircle,
      binWidth,
      binAngle,
      binStartAngle,
      angleToBin,
      fractionToAngle,
      timeToAngle,
      timeDomain,
      valueDomain,
      maxValue: valueDomain[1],
      sharedValueScale,
      valueScale,
      valueToAngle,
      ringBand,
      dir,
      rtl,
      sign,
      seriesColor,
      formatters,
      locale: tag,
    }),
    [
      data,
      xDataKey,
      series,
      binCount,
      size,
      radius,
      layout,
      centerRadius,
      innerRadius,
      outerRadius,
      futureBins,
      nowIndex,
      trackNow,
      totals,
      hoveredIndex,
      setHoveredIndex,
      crosshairAngle,
      registerCrosshair,
      hoveredSeries,
      revealed,
      shouldAnimate,
      reducedMotion,
      angleType,
      orientation,
      startAngle,
      endAngle,
      isFullCircle,
      binWidth,
      binAngle,
      binStartAngle,
      angleToBin,
      fractionToAngle,
      timeToAngle,
      timeDomain,
      valueDomain,
      sharedValueScale,
      valueScale,
      valueToAngle,
      ringBand,
      dir,
      rtl,
      sign,
      seriesColor,
      formatters,
      tag,
    ],
  );

  // Children -------------------------------------------------------------------
  const svgChildren: ReactNode[] = [];
  const centerChildren: ReactNode[] = [];
  const belowChildren: ReactNode[] = [];
  Children.forEach(children, (child) => {
    const name = childDisplayName(child);
    if (CENTER_CHILDREN.has(name)) {
      centerChildren.push(child);
    } else if (BELOW_CHILDREN.has(name)) {
      belowChildren.push(child);
    } else if (child !== null && child !== undefined && child !== false) {
      svgChildren.push(child);
    }
  });

  const centerSize = Math.max(0, centerRadius * 2 - 16);

  const id = useId();
  const summaryId = `${id}-summary`;
  const hintId = `${id}-hint`;

  return (
    <LazyMotion features={domAnimation}>
      <RadialChartContext.Provider value={contextValue}>
        <div
          className={cn(
            "ok-text mx-auto flex w-full flex-col items-center",
            surface
              ? cn(
                  "rounded-(--ok-radius-surface-lg) border p-4 text-card-foreground",
                  SURFACE_LOOK[look.variant],
                  look.depth && SURFACE_DEPTH[look.variant],
                )
              : "text-foreground",
            className,
          )}
          data-slot="radial-chart"
          dir={dirProp === "auto" ? undefined : dirProp}
          ref={rootRef}
          style={{ maxWidth }}
        >
          <div
            aria-describedby={`${summaryId} ${hintId}`}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledby}
            aria-roledescription={messages.chartRoleDescription}
            className="ok-focus-ring relative w-full rounded-(--ok-radius-control) outline-transparent"
            onBlur={handleBlur}
            onFocus={handleFocus}
            onKeyDown={handleKeyDown}
            ref={stageRef}
            role="group"
            style={{ aspectRatio: `${boundsWidth} / ${boundsHeight}` }}
            tabIndex={binCount === 0 ? undefined : 0}
          >
            {hasSize ? (
              <>
                <svg
                  aria-hidden="true"
                  className="absolute inset-0 touch-pan-y select-none"
                  data-slot="radial-chart-plot"
                  focusable="false"
                  height={stageHeight}
                  onPointerLeave={handlePointerLeave}
                  onPointerMove={handlePointerMove}
                  style={{ overflow: "visible", direction: "ltr" }}
                  width={stageWidth}
                >
                  <g transform={`translate(${cx},${cy})`}>
                    {/* Hit area so the whole disc tracks the pointer */}
                    {isFullCircle ? (
                      <circle fill="transparent" r={radius} />
                    ) : (
                      <path d={radialWedgePath(radius, startAngle, endAngle)} fill="transparent" />
                    )}
                    {svgChildren}
                  </g>
                </svg>

                {centerChildren.length > 0 ? (
                  <div
                    className="pointer-events-none absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center"
                    style={{
                      left: cx,
                      top: cy,
                      width: centerSize,
                      height: centerSize,
                    }}
                  >
                    {centerChildren}
                  </div>
                ) : null}
              </>
            ) : null}
          </div>
          {belowChildren}
          <p className="sr-only" id={summaryId}>
            {binCount > 0
              ? messages.chartSummary(
                  messages.radialChartName,
                  series.length,
                  binCount,
                  names[0] ?? "",
                  names[binCount - 1] ?? "",
                )
              : messages.radialChartName}
          </p>
          <p className="sr-only" id={hintId}>
            {messages.radialChartHint}
          </p>
          <div aria-atomic="true" aria-live="polite" className="sr-only" role="status">
            {announcement}
          </div>
          {binCount > 0 ? (
            <div className="sr-only">
              <table>
                <caption>{messages.chartDataTableCaption}</caption>
                <thead>
                  <tr>
                    <th scope="col">{messages.radialChartCategory}</th>
                    {series.map((s) => (
                      <th key={s.dataKey} scope="col">
                        {s.label ?? s.dataKey}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.map((d, i) => (
                    <tr key={names[i] ?? i}>
                      <th scope="row">{names[i]}</th>
                      {series.map((s) => {
                        const value = radialNumberAt(d, s.dataKey);
                        return (
                          <td key={s.dataKey}>
                            {value === null ? messages.chartNoValue : formatters.number(value)}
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
      </RadialChartContext.Provider>
    </LazyMotion>
  );
}

RadialChart.displayName = "RadialChart";

// ---------------------------------------------------------------------------------------------
// RadialAxis
// ---------------------------------------------------------------------------------------------

/**
 * How angle labels sit on the circle.
 * - `horizontal`: upright text centred on its angle (clock / month labels)
 * - `radial`: text runs outward along the radius, flipped on the left half
 *   so it never reads upside down (dense category labels)
 * - `tangential`: text follows the circle, flipped on the bottom half
 */
export type RadialLabelOrientation = "horizontal" | "radial" | "tangential";

export interface RadialAxisProps {
  /** Center circle with a thin stroke. Default: true */
  showCircle?: boolean;
  /** Faint radial-gradient fill inside the center circle. Default: false */
  centerGradient?: boolean;
  /** Tick marks just outside the center circle. Default: 24 for clock charts, else 0 */
  tickCount?: number;
  /** Every n-th tick is long. Default: 6 (00 / 06 / 12 / 18) */
  majorTickEvery?: number;
  /**
   * Labels spaced evenly along the arc from the start angle, or false to hide.
   * Default: 00 / 06 / 12 / 18 (clock), every category (band), time ticks
   * (time), value ticks (angular)
   */
  labels?: string[] | false;
  /** Label color. Default: var(--muted-foreground) */
  labelColor?: string;
  /** Circle / tick / grid color. Default: var(--foreground) */
  stroke?: string;
  /** Label orientation. Default: "radial" for band charts, else "horizontal" */
  labelOrientation?: RadialLabelOrientation;
  /**
   * Label radius as a fraction of the chart radius. Default:
   * `layout.axisLabel` (rotated band labels start just outside the band)
   */
  labelRadius?: number;
  /** Band charts: label every n-th category. Default: 1 */
  labelEvery?: number;
  /** Band charts: format `datum[xDataKey]`. Default: String(value) */
  labelFormat?: (value: unknown, index: number) => string;
  /** Time charts: tick count hint or explicit tick times. Default: 12 */
  timeTicks?: number | (Date | number)[];
  /** Time charts: tick label format. Default: short month (UTC) for spans over 60 days */
  timeTickFormat?: (date: Date) => string;
  /**
   * Time charts: label at the tick, or centred between ticks (month names in
   * the middle of their month). Default: "between"
   */
  timeLabelPosition?: "tick" | "between";
  /**
   * Spokes across the value band at every angle tick (time ticks, or value
   * ticks for angular charts). Default: true for time and angular charts
   */
  angleGrid?: boolean;
  /**
   * Value grid: tick count hint or explicit values. Radial charts draw a
   * ring (an arc on partial charts) per value; angular charts use them as
   * the angle ticks. Default: none for radial charts, 5 for angular charts
   */
  valueTicks?: number | number[];
  /** Value tick label format. Default: en-US number */
  valueTickFormat?: (value: number) => string;
  /** Show value tick labels. Default: true */
  showValueLabels?: boolean;
  /** Radial charts: angle (degrees) the value labels sit at. Default: the start angle */
  valueLabelAngle?: number;
  /** Angular charts: category labels at the start of each ring. Default: true */
  showRingLabels?: boolean;
  /** Grid ring / spoke opacity. Default: 0.12 */
  gridOpacity?: number;
}

const DEFAULT_LABELS = ["00", "06", "12", "18"];
const DAY_MS = 86_400_000;

/** Font size for radial labels — scales with the chart, 10–18px. */
export function radialLabelFontSize(radius: number): number {
  return Math.min(18, Math.max(10, radius * 0.045));
}

/*
 * Grid enter — the radar chart standard (see `RadarGrid`): rings scale and
 * fade in from the center one after another, spokes extend outward, then
 * labels fade in. Waits for the chart's `revealed` flag; skipped entirely
 * when `animate` is false (prop or prefers-reduced-motion).
 */

interface GridEnter {
  animate: boolean;
  revealed: boolean;
}

/** Cap on the total angle-label stagger so dense band labels don't trail. */
const ANGLE_LABEL_MAX_STAGGER_S = 0.6;

const RING_HIDDEN = { scale: 0, opacity: 0 };
const RING_SHOWN = { scale: 1, opacity: 1 };
const ORIGIN_STYLE = { transformOrigin: "0px 0px" };

/** One grid ring (or ring-like layer) growing out of the chart center. */
function GridRingEnter({
  enter,
  index,
  children,
}: {
  enter: GridEnter;
  index: number;
  children: ReactNode;
}) {
  if (!enter.animate) {
    return <g>{children}</g>;
  }
  return (
    <m.g
      animate={enter.revealed ? RING_SHOWN : RING_HIDDEN}
      initial={RING_HIDDEN}
      style={ORIGIN_STYLE}
      transition={{
        ...GRID_RING_SPRING,
        delay: index * GRID_RING_STAGGER_S,
      }}
    >
      {children}
    </m.g>
  );
}

/** Value / ring labels: a plain fade (RadarGrid level labels). */
function GridLabelFade({
  enter,
  delay,
  children,
}: {
  enter: GridEnter;
  delay: number;
  children: ReactNode;
}) {
  if (!enter.animate) {
    return <>{children}</>;
  }
  const transition: Transition = { ...DEFAULT_CHART_ENTER_TRANSITION, delay };
  return (
    <m.g
      animate={{ opacity: enter.revealed ? 1 : 0 }}
      initial={{ opacity: 0 }}
      transition={transition}
    >
      {children}
    </m.g>
  );
}

interface AngleLabel {
  key: string;
  angle: number;
  text: string;
}

function normalizeAngle(angle: number): number {
  return ((angle % TAU) + TAU) % TAU;
}

/** SVG transform + anchor for a label at `angle`. */
function labelPlacement(
  orientation: RadialLabelOrientation,
  angle: number,
  r: number,
): { transform: string; anchor: "start" | "middle" | "end" } {
  const p = polarToCartesian(angle, r);
  const a = normalizeAngle(angle);
  const deg = (a * 180) / Math.PI;
  if (orientation === "radial") {
    const flip = a > Math.PI;
    return {
      transform: `translate(${p.x},${p.y}) rotate(${deg - 90 + (flip ? 180 : 0)})`,
      anchor: flip ? "end" : "start",
    };
  }
  if (orientation === "tangential") {
    const flip = a > Math.PI / 2 && a < (3 * Math.PI) / 2;
    return {
      transform: `translate(${p.x},${p.y}) rotate(${deg + (flip ? 180 : 0)})`,
      anchor: "middle",
    };
  }
  return { transform: `translate(${p.x},${p.y})`, anchor: "middle" };
}

interface TextProps {
  className: string;
  dominantBaseline: "central";
  fill: string;
  fontSize: number;
  stroke: string;
  style: { fill: string };
}

interface TimeTick {
  time: number;
  angle: number;
  labelAngle: number | null;
  text: string;
}

function bandLabel(
  raw: unknown,
  index: number,
  labelFormat: RadialAxisProps["labelFormat"],
): string {
  return labelFormat ? labelFormat(raw, index) : String(raw ?? "");
}

/** Labels spread evenly from the start angle (ending on the end angle for partial arcs). */
function evenLabels(
  texts: string[],
  isFullCircle: boolean,
  fractionToAngle: (fraction: number) => number,
): AngleLabel[] {
  const steps = isFullCircle ? texts.length : Math.max(1, texts.length - 1);
  return texts.map((text, i) => ({
    key: `label-${i}-${text}`,
    angle: fractionToAngle(i / steps),
    text,
  }));
}

function computeTimeTicks({
  timeDomain,
  timeTicks,
  timeTickFormat,
  timeLabelPosition,
  timeToAngle,
  monthFormat,
  tickFormat,
}: {
  timeDomain: [number, number];
  timeTicks: number | (Date | number)[];
  timeTickFormat?: (date: Date) => string;
  timeLabelPosition: "tick" | "between";
  timeToAngle: (time: number) => number | null;
  monthFormat: Intl.DateTimeFormat;
  tickFormat: (date: Date, span: number) => string;
}): TimeTick[] {
  const [t0, t1] = timeDomain;
  const scale = scaleUtc().domain([t0, t1]);
  const times =
    typeof timeTicks === "number"
      ? scale.ticks(timeTicks).map((d) => d.getTime())
      : timeTicks.map((t) => (typeof t === "number" ? t : t.getTime()));
  const longSpan = t1 - t0 > 60 * DAY_MS;
  const format =
    timeTickFormat ??
    (longSpan ? (d: Date) => monthFormat.format(d) : (d: Date) => tickFormat(d, t1 - t0));
  const result: TimeTick[] = [];
  times.forEach((time, i) => {
    const angle = timeToAngle(time);
    if (angle === null) {
      return;
    }
    let labelAngle: number | null = angle;
    if (timeLabelPosition === "between") {
      const nextAngle = timeToAngle(Math.min(times[i + 1] ?? t1, t1));
      labelAngle = nextAngle === null || nextAngle === angle ? null : (angle + nextAngle) / 2;
    }
    result.push({ time, angle, labelAngle, text: format(new Date(time)) });
  });
  return result;
}

function AxisCenterCircle({
  r,
  stroke,
  gradient,
}: {
  r: number;
  stroke: string;
  gradient: boolean;
}) {
  const gradientId = `radial-axis-center-${useId().replace(/:/g, "")}`;
  return (
    <>
      {gradient ? (
        <defs>
          <radialGradient id={gradientId}>
            <stop offset="0%" stopColor={stroke} stopOpacity={0.06} />
            <stop offset="100%" stopColor={stroke} stopOpacity={0} />
          </radialGradient>
        </defs>
      ) : null}
      <circle
        fill={gradient ? `url(#${gradientId})` : "none"}
        r={r}
        stroke={stroke}
        strokeOpacity={0.1}
        strokeWidth={1}
      />
    </>
  );
}

function AxisTickRing({
  tickCount,
  majorTickEvery,
  stroke,
}: {
  tickCount: number;
  majorTickEvery: number;
  stroke: string;
}) {
  const { radius, layout, startAngle, endAngle, isFullCircle } = useRadialChart();
  const span = endAngle - startAngle;
  return (
    <g stroke={stroke} strokeLinecap="round">
      {Array.from({ length: isFullCircle ? tickCount : tickCount + 1 }, (_, i) => {
        const angle = startAngle + (i / tickCount) * span;
        const major = majorTickEvery > 0 && i % majorTickEvery === 0;
        const a = polarToCartesian(angle, radius * layout.tickInner);
        const b = polarToCartesian(
          angle,
          radius * (major ? layout.tickMajorOuter : layout.tickMinorOuter),
        );
        return (
          <line
            key={`tick-${angle}`}
            strokeOpacity={major ? 0.4 : 0.22}
            strokeWidth={major ? 1.25 : 1}
            x1={a.x}
            x2={b.x}
            y1={a.y}
            y2={b.y}
          />
        );
      })}
    </g>
  );
}

function AxisSpokes({
  angles,
  stroke,
  opacity,
  enter,
}: {
  angles: number[];
  stroke: string;
  opacity: number;
  enter: GridEnter;
}) {
  const { innerRadius, outerRadius } = useRadialChart();
  return (
    <g stroke={stroke} strokeOpacity={opacity}>
      {angles.map((angle, i) => {
        const a = polarToCartesian(angle, innerRadius);
        const b = polarToCartesian(angle, outerRadius);
        if (!enter.animate) {
          return <line key={`spoke-${angle}`} x1={a.x} x2={b.x} y1={a.y} y2={b.y} />;
        }
        // RadarAxis: each spoke extends from its inner end outward.
        const end = enter.revealed ? b : a;
        return (
          <m.line
            animate={{ x2: end.x, y2: end.y }}
            initial={{ x2: a.x, y2: a.y }}
            key={`spoke-${angle}`}
            transition={{
              ...GRID_SPOKE_SPRING,
              delay: i * GRID_SPOKE_STAGGER_S,
            }}
            x1={a.x}
            y1={a.y}
          />
        );
      })}
    </g>
  );
}

function AxisValueRings({
  ticks,
  format,
  showLabels,
  labelAngle,
  stroke,
  opacity,
  textProps,
  enter,
  firstRing,
  labelDelay,
}: {
  ticks: number[];
  format: (value: number) => string;
  showLabels: boolean;
  labelAngle: number;
  stroke: string;
  opacity: number;
  textProps: TextProps;
  enter: GridEnter;
  /** Enter index of the innermost value ring */
  firstRing: number;
  labelDelay: number;
}) {
  const { valueScale, startAngle, endAngle } = useRadialChart();
  // Innermost ring first, whatever order the ticks came in.
  const order = [...ticks].sort((a, b) => Math.abs(valueScale(a)) - Math.abs(valueScale(b)));
  return (
    <g>
      <g fill="none" stroke={stroke} strokeOpacity={opacity}>
        {ticks.map((v) => (
          <GridRingEnter enter={enter} index={firstRing + order.indexOf(v)} key={`ring-${v}`}>
            <path d={radialArcPath(valueScale(v), startAngle, endAngle)} />
          </GridRingEnter>
        ))}
      </g>
      {showLabels
        ? ticks.map((v) => {
            const p = polarToCartesian(labelAngle, valueScale(v));
            return (
              <GridLabelFade
                delay={labelDelay + order.indexOf(v) * GRID_VALUE_LABEL_STAGGER_S}
                enter={enter}
                key={`ring-label-${v}`}
              >
                <text
                  {...textProps}
                  fontSize={textProps.fontSize * 0.85}
                  paintOrder="stroke"
                  stroke="var(--background)"
                  strokeLinejoin="round"
                  strokeWidth={4}
                  textAnchor="middle"
                  x={p.x}
                  y={p.y}
                >
                  {format(v)}
                </text>
              </GridLabelFade>
            );
          })
        : null}
    </g>
  );
}

/** Angular charts: category label just before each ring's start. */
function AxisRingLabels({
  labelFormat,
  textProps,
  enter,
  labelDelay,
}: {
  labelFormat: RadialAxisProps["labelFormat"];
  textProps: TextProps;
  enter: GridEnter;
  labelDelay: number;
}) {
  const { data, xDataKey, startAngle, endAngle, ringBand } = useRadialChart();
  // Steps back along the start tangent; rotated upright for 3 / 9 o'clock starts.
  const layout = arcStartLabelLayout(startAngle, endAngle, textProps.fontSize * 0.6);
  return (
    <>
      {data.map((d, i) => {
        const { x, y, transform } = layout.position(ringBand(i).center);
        return (
          <GridLabelFade
            delay={labelDelay + i * GRID_VALUE_LABEL_STAGGER_S}
            enter={enter}
            key={`ring-label-${i}`}
          >
            <text
              {...textProps}
              fontSize={textProps.fontSize * 0.8}
              textAnchor={layout.anchor}
              transform={transform}
              x={x}
              y={y}
            >
              {bandLabel(d[xDataKey], i, labelFormat)}
            </text>
          </GridLabelFade>
        );
      })}
    </>
  );
}

/** Enter index of each ring-like layer, and when the labels start. */
function gridEnterOrder({
  showCircle,
  tickRing,
  valueRings,
  outerArc,
}: {
  showCircle: boolean;
  tickRing: boolean;
  valueRings: number;
  outerArc: boolean;
}) {
  const tickRingIndex = Number(showCircle);
  const firstValueRing = tickRingIndex + Number(tickRing);
  const outerArcIndex = firstValueRing + valueRings;
  return {
    tickRingIndex,
    firstValueRing,
    outerArcIndex,
    labelDelay: gridLabelDelay(outerArcIndex + Number(outerArc)),
  };
}

/** Angle labels — fade in while sliding out from the center (RadarLabels). */
function AxisAngleLabels({
  labels,
  orientation,
  labelRadius,
  fontSize,
  rotated,
  textProps,
  enter,
  labelDelay,
}: {
  labels: AngleLabel[];
  rotated: boolean;
  orientation: RadialLabelOrientation;
  labelRadius: number;
  fontSize: number;
  textProps: TextProps;
  enter: GridEnter;
  labelDelay: number;
}) {
  const stagger = Math.min(
    GRID_ANGLE_LABEL_STAGGER_S,
    ANGLE_LABEL_MAX_STAGGER_S / Math.max(1, labels.length),
  );
  return (
    <>
      {labels.map((label, i) => {
        const { transform, anchor } = labelPlacement(orientation, label.angle, labelRadius);
        const text = (
          <text
            {...textProps}
            fontSize={rotated ? fontSize * 0.8 : fontSize}
            textAnchor={anchor}
            transform={transform}
          >
            {label.text}
          </text>
        );
        if (!enter.animate) {
          return <g key={label.key}>{text}</g>;
        }
        const from = polarToCartesian(label.angle, -labelRadius);
        const shown = { opacity: 1, x: 0, y: 0 };
        const hidden = { opacity: 0, x: from.x, y: from.y };
        return (
          <m.g
            animate={enter.revealed ? shown : hidden}
            initial={hidden}
            key={label.key}
            transition={{
              opacity: {
                duration: GRID_ANGLE_LABEL_FADE_S,
                delay: labelDelay + i * stagger,
              },
              x: GRID_SPOKE_SPRING,
              y: GRID_SPOKE_SPRING,
            }}
          >
            {text}
          </m.g>
        );
      })}
    </>
  );
}

function useAngleLabels({
  labels,
  valueTicks,
  valueTickFormat,
  labelEvery,
  labelFormat,
  timeTicks,
}: {
  labels: string[] | false | undefined;
  valueTicks: number[];
  valueTickFormat: (value: number) => string;
  labelEvery: number;
  labelFormat: RadialAxisProps["labelFormat"];
  timeTicks: TimeTick[];
}): AngleLabel[] {
  const {
    data,
    xDataKey,
    binCount,
    angleType,
    orientation,
    isFullCircle,
    binAngle,
    fractionToAngle,
    valueToAngle,
  } = useRadialChart();
  return useMemo((): AngleLabel[] => {
    if (labels === false) {
      return [];
    }
    if (labels) {
      return evenLabels(labels, isFullCircle, fractionToAngle);
    }
    if (orientation === "angular") {
      return valueTicks.map((v) => ({
        key: `value-${v}`,
        angle: valueToAngle(v),
        text: valueTickFormat(v),
      }));
    }
    if (angleType === "band") {
      const every = Math.max(1, Math.round(labelEvery));
      const result: AngleLabel[] = [];
      for (let i = 0; i < binCount; i += every) {
        result.push({
          key: `band-${i}`,
          angle: binAngle(i),
          text: bandLabel(data[i]?.[xDataKey], i, labelFormat),
        });
      }
      return result;
    }
    if (angleType === "time") {
      return timeTicks.flatMap((t) =>
        t.labelAngle === null ? [] : [{ key: `time-${t.time}`, angle: t.labelAngle, text: t.text }],
      );
    }
    return evenLabels(DEFAULT_LABELS, isFullCircle, fractionToAngle);
  }, [
    labels,
    isFullCircle,
    fractionToAngle,
    orientation,
    valueTicks,
    valueToAngle,
    valueTickFormat,
    angleType,
    labelEvery,
    binCount,
    data,
    xDataKey,
    binAngle,
    labelFormat,
    timeTicks,
  ]);
}

function resolveValueTicks(
  spec: number | number[] | undefined,
  domain: [number, number],
): number[] {
  if (spec === undefined) {
    return [];
  }
  return typeof spec === "number" ? radialValueTicks(domain, spec) : spec;
}

/**
 * Axis chrome for {@link RadialChart}: the center circle, the tick ring,
 * angle labels (clock hours, rotated category labels or time ticks),
 * optional value grid rings with labels, and — for `angular` charts — value
 * ticks along the arc with category labels at each ring's start.
 */
export function RadialAxis({
  showCircle = true,
  centerGradient = false,
  tickCount: tickCountProp,
  majorTickEvery = 6,
  labels,
  labelColor = "var(--muted-foreground)",
  stroke = "var(--foreground)",
  labelOrientation: labelOrientationProp,
  labelRadius: labelRadiusProp,
  labelEvery = 1,
  labelFormat,
  timeTicks = 12,
  timeTickFormat,
  timeLabelPosition = "between",
  angleGrid: angleGridProp,
  valueTicks: valueTicksProp,
  valueTickFormat: valueTickFormatProp,
  showValueLabels = true,
  valueLabelAngle,
  showRingLabels = true,
  gridOpacity = 0.12,
}: RadialAxisProps) {
  const {
    radius,
    layout,
    centerRadius,
    outerRadius,
    angleType,
    orientation,
    startAngle,
    endAngle,
    timeDomain,
    timeToAngle,
    valueDomain,
    valueToAngle,
    animate,
    revealed,
    formatters,
    locale,
    sign,
  } = useRadialChart();
  const valueTickFormat = valueTickFormatProp ?? formatters.number;
  const monthFormat = useMemo(
    () => new Intl.DateTimeFormat(chartLocale(locale), { month: "short", timeZone: "UTC" }),
    [locale],
  );
  const enter = useMemo<GridEnter>(() => ({ animate, revealed }), [animate, revealed]);
  const fontSize = radialLabelFontSize(radius);
  const angular = orientation === "angular";
  const isClock = angleType === "clock" && !angular;
  const isBand = angleType === "band" && !angular;

  const tickCount = tickCountProp ?? (isClock ? 24 : 0);
  const labelOrientation = labelOrientationProp ?? (isBand ? "radial" : "horizontal");
  const rotated = labelOrientation !== "horizontal";
  const defaultLabelRadius = rotated ? layout.bandOuter + 0.03 : layout.axisLabel;
  const labelRadius = radius * (labelRadiusProp ?? defaultLabelRadius);
  const angleGrid = angleGridProp ?? (angleType === "time" || angular);

  const valueTicks = useMemo(
    () => resolveValueTicks(valueTicksProp ?? (angular ? 5 : undefined), valueDomain),
    [valueTicksProp, angular, valueDomain],
  );

  const timeTickList = useMemo(
    () =>
      !angular && angleType === "time" && timeDomain
        ? computeTimeTicks({
            timeDomain,
            timeTicks,
            timeTickFormat,
            timeLabelPosition,
            timeToAngle,
            monthFormat,
            tickFormat: formatters.tick,
          })
        : [],
    [
      angular,
      angleType,
      timeDomain,
      timeTicks,
      timeTickFormat,
      timeLabelPosition,
      timeToAngle,
      monthFormat,
      formatters,
    ],
  );

  const angleLabels = useAngleLabels({
    labels,
    valueTicks,
    valueTickFormat,
    labelEvery,
    labelFormat,
    timeTicks: timeTickList,
  });

  const spokeAngles = useMemo(() => {
    if (!angleGrid) {
      return [];
    }
    return angular ? valueTicks.map(valueToAngle) : timeTickList.map((t) => t.angle);
  }, [angleGrid, angular, valueTicks, valueToAngle, timeTickList]);

  // Enter order: center circle, tick ring, value rings (inside out), outer arc.
  const valueRingCount = angular ? 0 : valueTicks.length;
  const { tickRingIndex, firstValueRing, outerArcIndex, labelDelay } = gridEnterOrder({
    showCircle,
    tickRing: tickCount > 0,
    valueRings: valueRingCount,
    outerArc: angular,
  });

  const textProps: TextProps = {
    className: "font-mono",
    dominantBaseline: "central",
    fill: labelColor,
    fontSize,
    stroke: "none",
    style: { fill: labelColor },
  };

  return (
    <g pointerEvents="none">
      {showCircle ? (
        <GridRingEnter enter={enter} index={0}>
          <AxisCenterCircle gradient={centerGradient} r={centerRadius} stroke={stroke} />
        </GridRingEnter>
      ) : null}

      {tickCount > 0 ? (
        <GridRingEnter enter={enter} index={tickRingIndex}>
          <AxisTickRing majorTickEvery={majorTickEvery} stroke={stroke} tickCount={tickCount} />
        </GridRingEnter>
      ) : null}

      {spokeAngles.length > 0 ? (
        <AxisSpokes angles={spokeAngles} enter={enter} opacity={gridOpacity} stroke={stroke} />
      ) : null}

      {valueRingCount > 0 ? (
        <AxisValueRings
          enter={enter}
          firstRing={firstValueRing}
          format={valueTickFormat}
          labelAngle={
            valueLabelAngle === undefined ? startAngle : (sign * valueLabelAngle * Math.PI) / 180
          }
          labelDelay={labelDelay}
          opacity={gridOpacity}
          showLabels={showValueLabels}
          stroke={stroke}
          textProps={textProps}
          ticks={valueTicks}
        />
      ) : null}

      {angular ? (
        <GridRingEnter enter={enter} index={outerArcIndex}>
          <path
            d={radialArcPath(outerRadius, startAngle, endAngle)}
            fill="none"
            stroke={stroke}
            strokeOpacity={gridOpacity}
          />
        </GridRingEnter>
      ) : null}

      <AxisAngleLabels
        enter={enter}
        fontSize={fontSize}
        labelDelay={labelDelay}
        labelRadius={labelRadius}
        labels={angleLabels}
        orientation={labelOrientation}
        rotated={rotated}
        textProps={textProps}
      />

      {angular && showRingLabels ? (
        <AxisRingLabels
          enter={enter}
          labelDelay={labelDelay}
          labelFormat={labelFormat}
          textProps={textProps}
        />
      ) : null}
    </g>
  );
}

RadialAxis.displayName = "RadialAxis";

// ---------------------------------------------------------------------------------------------
// RadialBar
// ---------------------------------------------------------------------------------------------

export interface RadialBarProps {
  /**
   * Datum key of a comparison value (e.g. yesterday's total), drawn as a dim
   * "ghost" bar in bins where no series has a value (the rest of the day).
   */
  ghostDataKey?: string;
  /** Ghost bar color. Default: var(--foreground) */
  ghostColor?: string;
  /** Ghost bar opacity. Default: 0.12 */
  ghostOpacity?: number;
  /**
   * Value mapped to the band top. Default: the chart's shared scale when
   * `RadialChart` has `maxValue`, else the largest stack / ghost value
   */
  maxValue?: number;
  /**
   * Angular gap between neighbouring bars in radians, held at a constant
   * width from the band base outward (d3 `padAngle` + `padRadius`).
   * Default: 18% of one bin's angle
   */
  padAngle?: number;
  /** Corner radius in px (d3 `arc.cornerRadius`). Default: 0 */
  cornerRadius?: number;
  /**
   * Radial gap in px between stacked segments. 0 (default) draws each bin as
   * one solid column whose outline carries `cornerRadius`; above 0 every
   * segment is rounded on its own.
   */
  stackGap?: number;
  /** Fraction of the band over which `rampFrom` series reach full opacity. Default: 0.6 */
  rampExtent?: number;
  /** Opacity of other bins while a bin is hovered. Default: 0.35 */
  fadedOpacity?: number;
  /** Opacity of other series while a legend item is hovered. Default: 0.2 */
  seriesFadedOpacity?: number;
}

const BAR_ENTER_SPREAD_S = 0.6;
const BAR_ENTER_DURATION_S = 0.6;
const BAR_ENTER_EASE = [0.2, 0.8, 0.2, 1] as const;

type ArcPath = (radii: {
  inner: number;
  outer: number;
  start: number;
  end: number;
  corner: number;
}) => string;

interface SegmentSpec {
  key: string;
  /** Series index, or -1 for the ghost */
  seriesIndex: number;
  fill: string;
  opacity: number;
  /** Stack bounds in value space */
  y0: number;
  y1: number;
}

interface ColumnSpec {
  index: number;
  start: number;
  end: number;
  segments: SegmentSpec[];
  delay: number;
}

const RadialBarSegment = memo(function RadialBarSegment({
  segment,
  column,
  progress,
  toRadius,
  arcPath,
  cornerRadius,
  stackGap,
  isTop,
  clipPath,
  dimmed,
  seriesFadedOpacity,
}: {
  segment: SegmentSpec;
  column: ColumnSpec;
  progress: MotionValue<number>;
  toRadius: (value: number) => number;
  arcPath: ArcPath;
  cornerRadius: number;
  stackGap: number;
  isTop: boolean;
  clipPath: string | undefined;
  dimmed: boolean;
  seriesFadedOpacity: number;
}) {
  const d = useTransform(progress, (p) => {
    const inner = toRadius(segment.y0 * p);
    const outer = Math.max(inner, toRadius(segment.y1 * p) - (isTop ? 0 : stackGap));
    return arcPath({
      inner,
      outer,
      start: column.start,
      end: column.end,
      corner: stackGap > 0 ? cornerRadius : 0,
    });
  });
  return (
    // Opacity lives on a plain group: m.path doesn't re-apply a changed
    // static `style.opacity`, which would break legend dimming.
    <g
      style={{
        opacity: segment.opacity * (dimmed ? seriesFadedOpacity : 1),
        transition: "opacity 0.15s ease-out",
      }}
    >
      <m.path clipPath={clipPath} d={d} fill={segment.fill} />
    </g>
  );
});

const RadialBarColumn = memo(function RadialBarColumn({
  column,
  toRadius,
  arcPath,
  cornerRadius,
  stackGap,
  revealed,
  animate,
  faded,
  fadedOpacity,
  hoveredSeries,
  seriesFadedOpacity,
}: {
  column: ColumnSpec;
  toRadius: (value: number) => number;
  arcPath: ArcPath;
  cornerRadius: number;
  stackGap: number;
  revealed: boolean;
  animate: boolean;
  faded: boolean;
  fadedOpacity: number;
  hoveredSeries: number | null;
  seriesFadedOpacity: number;
}) {
  const progress = useMotionValue(animate ? 0 : 1);
  useEffect(() => {
    if (!animate) {
      progress.jump(1);
      return;
    }
    if (!revealed) {
      return;
    }
    const controls = animateValue(progress, 1, {
      duration: BAR_ENTER_DURATION_S,
      delay: column.delay,
      ease: BAR_ENTER_EASE,
    });
    return () => controls.stop();
  }, [animate, revealed, progress, column.delay]);

  const top = column.segments.at(-1)?.y1 ?? 0;
  const clipId = `radial-bar-clip-${useId().replace(/:/g, "")}`;
  const useClip = cornerRadius > 0 && stackGap <= 0;
  const outline = useTransform(progress, (p) =>
    arcPath({
      inner: toRadius(0),
      outer: toRadius(top * p),
      start: column.start,
      end: column.end,
      corner: cornerRadius,
    }),
  );

  if (column.segments.length === 0) {
    return null;
  }

  return (
    <g
      style={{
        opacity: faded ? fadedOpacity : 1,
        transition: "opacity 0.15s ease-out",
      }}
    >
      {useClip ? (
        <clipPath id={clipId}>
          <m.path d={outline} />
        </clipPath>
      ) : null}
      {column.segments.map((segment, i) => (
        <RadialBarSegment
          arcPath={arcPath}
          clipPath={useClip ? `url(#${clipId})` : undefined}
          column={column}
          cornerRadius={cornerRadius}
          dimmed={hoveredSeries !== null && hoveredSeries !== segment.seriesIndex}
          isTop={i === column.segments.length - 1}
          key={segment.key}
          progress={progress}
          segment={segment}
          seriesFadedOpacity={seriesFadedOpacity}
          stackGap={stackGap}
          toRadius={toRadius}
        />
      ))}
    </g>
  );
});

/**
 * Radial stacked bars for {@link RadialChart} (after d3's radial stacked bar
 * chart): every bin is an arc column with one segment per series, innermost
 * series first, on a `scaleRadial` so segment *area* tracks the value. Bars
 * grow outward on enter, staggered clockwise from 12 o'clock.
 */
export function RadialBar({
  ghostDataKey,
  ghostColor = "var(--foreground)",
  ghostOpacity = 0.12,
  maxValue: maxValueProp,
  padAngle: padAngleProp,
  cornerRadius = 0,
  stackGap = 0,
  rampExtent = 0.6,
  fadedOpacity = 0.35,
  seriesFadedOpacity = 0.2,
}: RadialBarProps) {
  const {
    data,
    series,
    binCount,
    innerRadius,
    outerRadius,
    futureBins,
    hoveredIndex,
    hoveredSeries,
    revealed,
    animate,
    binStartAngle,
    binWidth,
    sharedValueScale,
    valueScale,
    seriesColor,
  } = useRadialChart();
  const gradientPrefix = `radial-bar-ramp-${useId().replace(/:/g, "")}`;

  const maxValue = useMemo(() => {
    if (maxValueProp !== undefined) {
      return maxValueProp;
    }
    let max = 0;
    data.forEach((d, i) => {
      const value = futureBins[i]
        ? ((ghostDataKey ? radialNumberAt(d, ghostDataKey) : 0) ?? 0)
        : series.reduce((sum, s) => sum + Math.max(0, radialNumberAt(d, s.dataKey) ?? 0), 0);
      max = Math.max(max, value);
    });
    return max;
  }, [maxValueProp, data, series, futureBins, ghostDataKey]);

  const toRadius = useMemo(() => {
    if (maxValueProp === undefined && sharedValueScale) {
      return (value: number) => valueScale(Math.max(0, value));
    }
    const scale = createRadialScale({ maxValue, innerRadius, outerRadius });
    return (value: number) => scale(Math.max(0, value)) ?? innerRadius;
  }, [maxValueProp, sharedValueScale, valueScale, maxValue, innerRadius, outerRadius]);

  const padAngle = padAngleProp ?? Math.abs(binWidth) * 0.18;

  const arcPath = useMemo((): ArcPath => {
    const generator = d3Arc<{
      inner: number;
      outer: number;
      start: number;
      end: number;
      corner: number;
    }>()
      .innerRadius((a) => a.inner)
      .outerRadius((a) => a.outer)
      .startAngle((a) => a.start)
      .endAngle((a) => a.end)
      .cornerRadius((a) => a.corner)
      .padAngle(padAngle)
      .padRadius(innerRadius);
    return (radii) => generator(radii) ?? "";
  }, [padAngle, innerRadius]);

  const rampFills = useMemo(
    () => series.map((s, i) => ((s.rampFrom ?? 1) < 1 ? `url(#${gradientPrefix}-${i})` : null)),
    [series, gradientPrefix],
  );

  const columns = useMemo(
    (): ColumnSpec[] =>
      data.map((d, index) => {
        const start = binStartAngle(index);
        const delay = (index / Math.max(1, binCount)) * BAR_ENTER_SPREAD_S;
        const column = { index, start, end: start + binWidth, delay };
        if (futureBins[index]) {
          const ghost = ghostDataKey ? (radialNumberAt(d, ghostDataKey) ?? 0) : 0;
          return {
            ...column,
            segments:
              ghost > 0
                ? [
                    {
                      key: "ghost",
                      seriesIndex: -1,
                      fill: ghostColor,
                      opacity: ghostOpacity,
                      y0: 0,
                      y1: ghost,
                    },
                  ]
                : [],
          };
        }
        const segments: SegmentSpec[] = [];
        let y0 = 0;
        series.forEach((s, seriesIndex) => {
          const value = Math.max(0, radialNumberAt(d, s.dataKey) ?? 0);
          if (value <= 0) {
            return;
          }
          segments.push({
            key: s.dataKey,
            seriesIndex,
            fill: rampFills[seriesIndex] ?? seriesColor(s, seriesIndex),
            opacity: s.opacity ?? 1,
            y0,
            y1: y0 + value,
          });
          y0 += value;
        });
        return { ...column, segments };
      }),
    [
      data,
      binCount,
      binStartAngle,
      binWidth,
      futureBins,
      ghostDataKey,
      ghostColor,
      ghostOpacity,
      series,
      rampFills,
      seriesColor,
    ],
  );

  if (binCount === 0 || outerRadius <= innerRadius) {
    return null;
  }

  const rampStart = innerRadius / outerRadius;
  const rampEnd = (innerRadius + (outerRadius - innerRadius) * rampExtent) / outerRadius;

  return (
    <g pointerEvents="none">
      <defs>
        {series.map((s, i) =>
          rampFills[i] ? (
            <radialGradient
              cx={0}
              cy={0}
              gradientUnits="userSpaceOnUse"
              id={`${gradientPrefix}-${i}`}
              key={s.dataKey}
              r={outerRadius}
            >
              <stop
                offset={rampStart}
                stopColor={seriesColor(s, i)}
                stopOpacity={s.rampFrom ?? 1}
              />
              <stop offset={rampEnd} stopColor={seriesColor(s, i)} stopOpacity={1} />
            </radialGradient>
          ) : null,
        )}
      </defs>
      {columns.map((column) => (
        <RadialBarColumn
          animate={animate}
          arcPath={arcPath}
          column={column}
          cornerRadius={cornerRadius}
          faded={hoveredIndex !== null && hoveredIndex !== column.index}
          fadedOpacity={fadedOpacity}
          hoveredSeries={hoveredSeries}
          key={column.index}
          revealed={revealed}
          seriesFadedOpacity={seriesFadedOpacity}
          stackGap={stackGap}
          toRadius={toRadius}
        />
      ))}
    </g>
  );
}

RadialBar.displayName = "RadialBar";

// ---------------------------------------------------------------------------------------------
// RadialRingBar
// ---------------------------------------------------------------------------------------------

export interface RadialRingBarProps {
  /**
   * Value mapped to the arc end. Default: the chart's value domain
   * (`RadialChart maxValue`, else the largest per-ring stack)
   */
  maxValue?: number;
  /** Corner radius in px, or "round" for fully rounded ends. Default: 0 */
  cornerRadius?: number | "round";
  /**
   * Gap between stacked segments in px — constant across the ring's
   * thickness (parallel edges), whatever the ring's radius. Default: 0
   */
  segmentGap?: number;
  /** Faint full-arc track behind every ring. Default: true */
  track?: boolean;
  /** Track color. Default: var(--foreground) */
  trackColor?: string;
  /** Track opacity. Default: 0.06 */
  trackOpacity?: number;
  /** Opacity of other rings while a ring is hovered. Default: 0.35 */
  fadedOpacity?: number;
  /** Opacity of other series while a legend item is hovered. Default: 0.2 */
  seriesFadedOpacity?: number;
}

/*
 * Enter timing — matches RingChart's `Ring`: each ring's track scales out of
 * the center (staggered 80ms), then its value sweeps along the arc from the
 * start angle (0.6s in, staggered 100ms), both on the default chart enter
 * tween.
 */
const EXPAND_STAGGER_S = 0.08;
const SWEEP_DELAY_S = 0.6;
const SWEEP_STAGGER_S = 0.1;

interface RingSegment {
  key: string;
  seriesIndex: number;
  fill: string;
  opacity: number;
  y0: number;
  y1: number;
  /** Extend the start / end by half a pad so the outer edges stay flush */
  padStart: boolean;
  padEnd: boolean;
}

interface ArcDatum {
  inner: number;
  outer: number;
  start: number;
  end: number;
  pad: number;
}

/** 0 → 1 enter progress on the chart enter tween, once the chart is revealed. */
function useEnterProgress(animate: boolean, revealed: boolean, delay: number): MotionValue<number> {
  const progress = useMotionValue(animate ? 0 : 1);
  useEffect(() => {
    if (!animate) {
      progress.jump(1);
      return;
    }
    if (!revealed) {
      return;
    }
    const controls = animateValue(progress, 1, {
      ...DEFAULT_CHART_ENTER_TRANSITION,
      delay,
    });
    return () => controls.stop();
  }, [animate, revealed, progress, delay]);
  return progress;
}

function segmentArc(
  segment: RingSegment,
  p: number,
  inner: number,
  outer: number,
  pad: number,
  direction: number,
  toAngle: (value: number) => number,
): ArcDatum {
  const half = (pad / 2) * direction;
  return {
    inner,
    outer,
    start: toAngle(segment.y0 * p) - (segment.padStart ? half : 0),
    end: toAngle(segment.y1 * p) + (segment.padEnd ? half : 0),
    pad,
  };
}

const RingSegmentPath = memo(function RingSegmentPath({
  segment,
  progress,
  static: isStatic,
  arcPath,
  inner,
  outer,
  pad,
  direction,
  toAngle,
  dimmed,
  seriesFadedOpacity,
}: {
  segment: RingSegment;
  progress: MotionValue<number>;
  static: boolean;
  arcPath: (d: ArcDatum) => string;
  inner: number;
  outer: number;
  pad: number;
  direction: number;
  toAngle: (value: number) => number;
  dimmed: boolean;
  seriesFadedOpacity: number;
}) {
  const d = useTransform(progress, (p) =>
    arcPath(segmentArc(segment, p, inner, outer, pad, direction, toAngle)),
  );
  return (
    <g
      style={{
        opacity: segment.opacity * (dimmed ? seriesFadedOpacity : 1),
        transition: "opacity 0.15s ease-out",
      }}
    >
      {isStatic ? (
        <path
          d={arcPath(segmentArc(segment, 1, inner, outer, pad, direction, toAngle))}
          fill={segment.fill}
        />
      ) : (
        <m.path d={d} fill={segment.fill} />
      )}
    </g>
  );
});

const RingRow = memo(function RingRow({
  index,
  segments,
  inner,
  outer,
  pad,
  direction,
  arcPath,
  toAngle,
  trackPath,
  trackColor,
  trackOpacity,
  revealed,
  animate,
  faded,
  fadedOpacity,
  hoveredSeries,
  seriesFadedOpacity,
}: {
  index: number;
  segments: RingSegment[];
  inner: number;
  outer: number;
  pad: number;
  direction: number;
  arcPath: (d: ArcDatum) => string;
  toAngle: (value: number) => number;
  trackPath: string | null;
  trackColor: string;
  trackOpacity: number;
  revealed: boolean;
  animate: boolean;
  faded: boolean;
  fadedOpacity: number;
  hoveredSeries: number | null;
  seriesFadedOpacity: number;
}) {
  const expand = useEnterProgress(animate, revealed, index * EXPAND_STAGGER_S);
  const sweep = useEnterProgress(animate, revealed, SWEEP_DELAY_S + index * SWEEP_STAGGER_S);
  const expandDone = useEnterComplete(expand);
  const sweepDone = useEnterComplete(sweep);

  const content = (
    <>
      {trackPath ? <path d={trackPath} fill={trackColor} fillOpacity={trackOpacity} /> : null}
      {segments.map((segment) => (
        <RingSegmentPath
          arcPath={arcPath}
          dimmed={hoveredSeries !== null && hoveredSeries !== segment.seriesIndex}
          direction={direction}
          inner={inner}
          key={segment.key}
          outer={outer}
          pad={pad}
          progress={sweep}
          segment={segment}
          seriesFadedOpacity={seriesFadedOpacity}
          static={!animate || sweepDone}
          toAngle={toAngle}
        />
      ))}
    </>
  );

  return (
    <g
      style={{
        opacity: faded ? fadedOpacity : 1,
        transition: "opacity 0.15s ease-out",
      }}
    >
      {!animate || expandDone ? (
        content
      ) : (
        <m.g style={{ scale: expand, transformOrigin: "0px 0px" }}>{content}</m.g>
      )}
    </g>
  );
});

/**
 * Concentric ring bars for an `orientation="angular"` {@link RadialChart}
 * (MUI-style "horizontal" radial bars / progress rings): every bin is a
 * ring, first bin innermost, and each series' value sweeps along the arc
 * from the start angle, stacked end to end. Works on full circles and
 * partial arcs (e.g. `startAngle={-90} endAngle={90}`). Enters like
 * `RingChart`: tracks grow out of the center, then values sweep in. For
 * single-value progress rings with hover glow, `RingChart` is the simpler
 * choice.
 */
export function RadialRingBar({
  maxValue: maxValueProp,
  cornerRadius = 0,
  segmentGap = 0,
  track = true,
  trackColor = "var(--foreground)",
  trackOpacity = 0.06,
  fadedOpacity = 0.35,
  seriesFadedOpacity = 0.2,
}: RadialRingBarProps) {
  const {
    data,
    series,
    binCount,
    startAngle,
    endAngle,
    isFullCircle,
    valueDomain,
    valueToAngle,
    ringBand,
    hoveredIndex,
    hoveredSeries,
    revealed,
    animate,
    seriesColor,
  } = useRadialChart();

  const direction = endAngle >= startAngle ? 1 : -1;

  const toAngle = useMemo(() => {
    if (maxValueProp === undefined) {
      return valueToAngle;
    }
    const lo = valueDomain[0];
    const span = endAngle - startAngle;
    return (value: number) => {
      const t = maxValueProp > lo ? (value - lo) / (maxValueProp - lo) : 0;
      return startAngle + Math.min(1, Math.max(0, t)) * span;
    };
  }, [maxValueProp, valueToAngle, valueDomain, startAngle, endAngle]);

  const arcPath = useMemo(() => {
    // d3 pads by a constant linear width (padRadius × padAngle) on both
    // edges, so segment gaps stay parallel and rounded corners stay intact.
    const generator = d3Arc<ArcDatum>()
      .innerRadius((d) => d.inner)
      .outerRadius((d) => d.outer)
      .startAngle((d) => d.start)
      .endAngle((d) => d.end)
      .padAngle((d) => d.pad)
      .cornerRadius((d) => (cornerRadius === "round" ? (d.outer - d.inner) / 2 : cornerRadius));
    return (d: ArcDatum) => (Math.abs(d.end - d.start) <= d.pad + 1e-4 ? "" : (generator(d) ?? ""));
  }, [cornerRadius]);

  const rings = useMemo(
    () =>
      data.map((d, index) => {
        const band = ringBand(index);
        const segments: RingSegment[] = [];
        let y0 = 0;
        series.forEach((s, seriesIndex) => {
          const value = Math.max(0, radialNumberAt(d, s.dataKey) ?? 0);
          if (value <= 0) {
            return;
          }
          segments.push({
            key: s.dataKey,
            seriesIndex,
            fill: seriesColor(s, seriesIndex),
            opacity: s.opacity ?? 1,
            y0,
            y1: y0 + value,
            padStart: false,
            padEnd: false,
          });
          y0 += value;
        });
        // Gaps only between segments: the first segment keeps its start on
        // the start angle and the last its true end (full circles keep a
        // gap at the seam too).
        const first = segments[0];
        const last = segments.at(-1);
        if (first && last && !isFullCircle) {
          first.padStart = true;
          last.padEnd = true;
        }
        // d3's default pad radius: √(inner² + outer²)
        const padRadius = Math.sqrt(band.inner ** 2 + band.outer ** 2);
        const pad =
          segmentGap > 0 && segments.length > 0 && padRadius > 0 ? segmentGap / padRadius : 0;
        return { index, band, segments, pad };
      }),
    [data, series, ringBand, segmentGap, isFullCircle, seriesColor],
  );

  if (binCount === 0) {
    return null;
  }

  return (
    <g pointerEvents="none">
      {rings.map((ring) => (
        <RingRow
          animate={animate}
          arcPath={arcPath}
          direction={direction}
          faded={hoveredIndex !== null && hoveredIndex !== ring.index}
          fadedOpacity={fadedOpacity}
          hoveredSeries={hoveredSeries}
          index={ring.index}
          inner={ring.band.inner}
          key={ring.index}
          outer={ring.band.outer}
          pad={ring.pad}
          revealed={revealed}
          segments={ring.segments}
          seriesFadedOpacity={seriesFadedOpacity}
          toAngle={toAngle}
          trackColor={trackColor}
          trackOpacity={trackOpacity}
          trackPath={
            track
              ? arcPath({
                  inner: ring.band.inner,
                  outer: ring.band.outer,
                  start: startAngle,
                  end: endAngle,
                  pad: 0,
                })
              : null
          }
        />
      ))}
    </g>
  );
}

RadialRingBar.displayName = "RadialRingBar";

// ---------------------------------------------------------------------------------------------
// RadialDotBar
// ---------------------------------------------------------------------------------------------

/**
 * Pattern fill for a series' (or the ghost layer's) dots, built from the
 * shared pattern presets (`renderPatternPreset`).
 */
export interface RadialDotPattern {
  /** Pattern preset. Default: "diagonal-up" */
  preset?: PatternPresetId;
  /**
   * Custom fill instead of a preset — e.g. `url(#my-pattern)` for a pattern
   * you render yourself. Ignores `preset`, `color`, `scale` and `units`.
   */
  fill?: string;
  /** Stripe / dot color. Default: the series color */
  color?: string;
  /** Pattern tile scale (1 = preset size). Default: 1 */
  scale?: number;
  /** Stripe stroke width in px. Default: preset width × scale */
  strokeWidth?: number;
  /** Tile background behind the stripes. Default: none (transparent) */
  background?: string;
  /** Ring around each dot so patterned dots read as circles. Default: `color`; "none" hides it */
  stroke?: string;
  /** Ring width in px. Default: 1 */
  ringWidth?: number;
  /**
   * - `dot`: the tile is fitted to each dot so every dot shows the same,
   *   centred stripes.
   * - `chart`: one continuous texture across the chart, seen through the dots.
   * Default: "dot"
   */
  units?: "dot" | "chart";
}

export interface RadialDotBarAnnotation {
  /** Bin index the label points at */
  index: number;
  label: string;
  /**
   * Text color. Default: the first `emphasize` series' color, else the
   * color of the series at the bin's tip
   */
  color?: string;
}

export interface RadialDotBarProps {
  /**
   * Datum key of a comparison value (e.g. yesterday's total), drawn as dim
   * "ghost" dots in bins where no series has a value (the rest of the day).
   */
  ghostDataKey?: string;
  /** Ghost dot color. Default: var(--foreground) */
  ghostColor?: string;
  /** Ghost dot opacity. Default: 0.22 */
  ghostOpacity?: number;
  /** Value mapped to the outermost row. Default: largest stack / ghost value */
  maxValue?: number;
  /** Concentric rows across the value band. Default: 14 */
  rows?: number;
  /** Dot placement on each row. Default: "grid" (even density) */
  layout?: RadialDotLayout;
  /** Dot diameter as a fraction of the row spacing. Default: 0.44 */
  dotSize?: number;
  /** Ghost dot diameter as a fraction of the row spacing. Default: 0.26 */
  ghostDotSize?: number;
  /** Fraction of the rows over which `rampFrom` series reach full opacity. Default: 0.5 */
  rampExtent?: number;
  /** Callout labels outside a bin's tip */
  annotations?: RadialDotBarAnnotation[];
  /** Opacity of other series while a legend item is hovered. Default: 0.2 */
  fadedOpacity?: number;
  /**
   * Pattern fills keyed by series `dataKey` (use `"ghost"` for the ghost
   * layer). Pass a preset id (e.g. `"diagonal-up"`) or a {@link RadialDotPattern}.
   * Series without an entry stay solid.
   */
  patterns?: Record<string, PatternPresetId | RadialDotPattern>;
}

const DOT_ENTER_SPREAD_S = 0.75;
const DOT_ENTER_ROW_STEP_S = 0.03;
const DOT_ENTER_DURATION_S = 0.36;

interface DotSpec {
  key: string;
  x: number;
  y: number;
  r: number;
  opacity: number;
  delay: number;
}

interface DotGroup {
  key: string;
  /** Series index, or -1 for the ghost layer */
  seriesIndex: number;
  fill: string;
  stroke?: string;
  strokeWidth?: number;
  dots: DotSpec[];
}

interface ResolvedDotFill {
  fill: string;
  stroke?: string;
  strokeWidth?: number;
  /** Ring inset so the outer edge of the ring matches the dot size */
  inset: number;
  defs: ReactNode;
}

/** Largest tile count ≥ 1 that keeps the tile near the preset size. */
function fitTileCount(diameter: number, tile: number): number {
  return Math.max(1, Math.round(diameter / Math.max(0.5, tile)));
}

function resolveDotFill({
  pattern,
  color,
  id,
  diameter,
}: {
  pattern: PatternPresetId | RadialDotPattern | undefined;
  color: string;
  id: string;
  diameter: number;
}): ResolvedDotFill {
  if (pattern === undefined || pattern === "none") {
    return { fill: color, inset: 0, defs: null };
  }
  const spec: RadialDotPattern = typeof pattern === "string" ? { preset: pattern } : pattern;
  const patternColor = spec.color ?? color;
  const stroke = spec.stroke ?? patternColor;
  const ringWidth = stroke === "none" ? 0 : (spec.ringWidth ?? 1);
  const ring = {
    stroke: ringWidth > 0 ? stroke : undefined,
    strokeWidth: ringWidth > 0 ? ringWidth : undefined,
    inset: ringWidth / 2,
  };
  if (spec.fill) {
    return { fill: spec.fill, defs: null, ...ring };
  }
  const preset = spec.preset ?? "diagonal-up";
  if (preset === "none") {
    return { fill: patternColor, defs: null, ...ring };
  }
  const baseScale = spec.scale ?? 1;
  const options = {
    color: patternColor,
    strokeWidth: spec.strokeWidth,
    tileBackground: spec.background,
  };
  if ((spec.units ?? "dot") === "chart" || diameter <= 0) {
    return {
      fill: `url(#${id})`,
      defs: renderPatternPreset(preset, id, { ...options, scale: baseScale }),
      ...ring,
    };
  }
  // Fit a whole number of tiles across the dot, then re-anchor the tile to
  // each dot's bounding box so every dot shows identical, centred stripes.
  const tile = patternPresetTileSize(preset, baseScale);
  const count = fitTileCount(diameter, tile);
  const scale = (baseScale * diameter) / (count * tile);
  const baseId = `${id}-base`;
  return {
    fill: `url(#${id})`,
    defs: (
      <>
        {renderPatternPreset(preset, baseId, { ...options, scale })}
        <defs>
          <pattern
            height={1 / count}
            href={`#${baseId}`}
            id={id}
            patternUnits="objectBoundingBox"
            width={1 / count}
            x={0}
            y={0}
          />
        </defs>
      </>
    ),
    ...ring,
  };
}

const DotGroups = memo(function DotGroups({
  groups,
  revealed,
  animate,
  hoveredSeries,
  fadedOpacity,
}: {
  groups: DotGroup[];
  revealed: boolean;
  animate: boolean;
  hoveredSeries: number | null;
  fadedOpacity: number;
}) {
  return (
    <g pointerEvents="none">
      {groups.map((group) => {
        const dimmed = hoveredSeries !== null && hoveredSeries !== group.seriesIndex;
        return (
          <g
            fill={group.fill}
            key={group.key}
            stroke={group.stroke}
            strokeWidth={group.strokeWidth}
            style={{
              opacity: dimmed ? fadedOpacity : 1,
              transition: "opacity 0.15s ease-out",
            }}
          >
            {group.dots.map((dot) => (
              <circle
                cx={dot.x}
                cy={dot.y}
                key={dot.key}
                r={dot.r}
                style={{
                  opacity: revealed ? dot.opacity : 0,
                  transform: revealed ? undefined : "scale(0)",
                  transformBox: "fill-box",
                  transformOrigin: "center",
                  transition: animate
                    ? `opacity ${DOT_ENTER_DURATION_S}s ease-out ${dot.delay}s, transform ${DOT_ENTER_DURATION_S}s cubic-bezier(0.2, 0.8, 0.2, 1) ${dot.delay}s`
                    : undefined,
                }}
              />
            ))}
          </g>
        );
      })}
    </g>
  );
});

/**
 * Default annotation color: the first `emphasize` series, else the topmost
 * series with dots in the annotated bin.
 */
function annotationSeriesColor(
  series: RadialSeries[],
  ends: number[] | undefined,
  seriesColor: RadialChartContextValue["seriesColor"],
): string {
  let index = series.findIndex((s) => s.emphasize);
  if (index < 0 && ends) {
    for (let i = ends.length - 1; i >= 0; i--) {
      if ((ends[i] ?? 0) > (i > 0 ? (ends[i - 1] ?? 0) : 0)) {
        index = i;
        break;
      }
    }
  }
  return seriesColor(series[index], Math.max(0, index));
}

/**
 * Radial dot bars for {@link RadialChart}: every bin is a stacked column of
 * dots on concentric rows (innermost series first), cascading outward on
 * enter like `BarSquares`. A radial scale keeps the dot count proportional to
 * the value with the default `grid` layout.
 */
export function RadialDotBar({
  ghostDataKey,
  ghostColor = "var(--foreground)",
  ghostOpacity = 0.22,
  maxValue: maxValueProp,
  rows = 14,
  layout = "grid",
  dotSize = 0.44,
  ghostDotSize = 0.26,
  rampExtent = 0.5,
  annotations,
  fadedOpacity = 0.2,
  patterns,
}: RadialDotBarProps) {
  const patternIdBase = `radial-dot-pattern-${useId().replace(/:/g, "")}`;
  const {
    data,
    series,
    binCount,
    radius,
    layout: ringLayout,
    innerRadius,
    outerRadius,
    futureBins,
    hoveredSeries,
    revealed,
    animate,
    binAngle,
    seriesColor,
    sign,
  } = useRadialChart();

  const maxValue = useMemo(() => {
    if (maxValueProp !== undefined) {
      return maxValueProp;
    }
    let max = 0;
    data.forEach((d, i) => {
      const value = futureBins[i]
        ? ((ghostDataKey ? radialNumberAt(d, ghostDataKey) : 0) ?? 0)
        : series.reduce((sum, s) => sum + Math.max(0, radialNumberAt(d, s.dataKey) ?? 0), 0);
      max = Math.max(max, value);
    });
    return max;
  }, [maxValueProp, data, series, futureBins, ghostDataKey]);

  const spacing = rows > 0 ? (outerRadius - innerRadius) / rows : 0;

  const grid = useMemo(
    () =>
      computeRadialDotGrid({
        binCount,
        baseRadius: innerRadius,
        spacing,
        rows,
        layout,
        direction: sign,
      }),
    [binCount, innerRadius, spacing, rows, layout, sign],
  );

  const toRows = useMemo(
    () =>
      createRadialRowScale({
        maxValue,
        baseRadius: innerRadius,
        spacing,
        rows,
      }),
    [maxValue, innerRadius, spacing, rows],
  );

  /** Exclusive end row of each series per bin (future bins: the ghost). */
  const stackEnds = useMemo(
    () =>
      data.map((d, i) => {
        if (futureBins[i]) {
          const ghost = ghostDataKey ? (radialNumberAt(d, ghostDataKey) ?? 0) : 0;
          return stackRadialRows([ghost], toRows, rows);
        }
        return stackRadialRows(
          series.map((s) => radialNumberAt(d, s.dataKey) ?? 0),
          toRows,
          rows,
        );
      }),
    [data, futureBins, ghostDataKey, series, toRows, rows],
  );

  const fills = useMemo(() => {
    const dotDiameter = spacing * dotSize;
    const seriesFills = series.map((s, seriesIndex) =>
      resolveDotFill({
        pattern: patterns?.[s.dataKey],
        color: seriesColor(s, seriesIndex),
        id: `${patternIdBase}-${seriesIndex}`,
        diameter: dotDiameter,
      }),
    );
    const ghostFill = resolveDotFill({
      pattern: patterns?.ghost,
      color: ghostColor,
      id: `${patternIdBase}-ghost`,
      diameter: spacing * ghostDotSize,
    });
    return { series: seriesFills, ghost: ghostFill };
  }, [spacing, dotSize, ghostDotSize, series, patterns, ghostColor, patternIdBase, seriesColor]);

  const groups = useMemo((): DotGroup[] => {
    if (spacing <= 0) {
      return [];
    }
    const seriesGroups: DotGroup[] = series.map((s, seriesIndex) => {
      const f = fills.series[seriesIndex];
      return {
        key: `series-${s.dataKey}`,
        seriesIndex,
        fill: f?.fill ?? seriesColor(s, seriesIndex),
        stroke: f?.stroke,
        strokeWidth: f?.strokeWidth,
        dots: [],
      };
    });
    const ghostGroup: DotGroup = {
      key: "ghost",
      seriesIndex: -1,
      fill: fills.ghost.fill,
      stroke: fills.ghost.stroke,
      strokeWidth: fills.ghost.strokeWidth,
      dots: [],
    };
    const seriesR = series.map((_, i) =>
      Math.max(0, (spacing * dotSize) / 2 - (fills.series[i]?.inset ?? 0)),
    );
    const ghostR = Math.max(0, (spacing * ghostDotSize) / 2 - fills.ghost.inset);
    const rampRows = Math.max(1, rows * rampExtent);

    const seriesDot = (slot: RadialDotSlot, ends: number[]) => {
      const seriesIndex = ends.findIndex((end) => slot.row < end);
      const s = series[seriesIndex];
      const group = seriesGroups[seriesIndex];
      if (!(s && group)) {
        return null;
      }
      const rampFrom = s.rampFrom ?? 1;
      const ramp = rampFrom + (1 - rampFrom) * Math.min(1, slot.row / rampRows);
      return {
        group,
        r: seriesR[seriesIndex] ?? 0,
        opacity: (s.opacity ?? 1) * ramp,
      };
    };

    grid.forEach((slots, bin) => {
      const ends = stackEnds[bin] ?? [];
      const binDelay = (bin / Math.max(1, binCount)) * DOT_ENTER_SPREAD_S;
      for (const slot of slots) {
        let target: { group: DotGroup; r: number; opacity: number } | null = null;
        if (futureBins[bin]) {
          target =
            (ends[0] ?? 0) > slot.row
              ? { group: ghostGroup, r: ghostR, opacity: ghostOpacity }
              : null;
        } else {
          target = seriesDot(slot, ends);
        }
        target?.group.dots.push({
          key: `${bin}-${slot.row}-${slot.angle.toFixed(4)}`,
          x: slot.x,
          y: slot.y,
          r: target.r,
          opacity: target.opacity,
          delay: binDelay + slot.row * DOT_ENTER_ROW_STEP_S,
        });
      }
    });

    return [ghostGroup, ...seriesGroups];
  }, [
    spacing,
    series,
    seriesColor,
    dotSize,
    ghostDotSize,
    rows,
    rampExtent,
    grid,
    stackEnds,
    binCount,
    futureBins,
    ghostOpacity,
    fills,
  ]);

  const fontSize = radialLabelFontSize(radius);

  return (
    <g>
      {fills.ghost.defs}
      {fills.series.map((f, i) => (
        <g key={series[i]?.dataKey ?? i}>{f.defs}</g>
      ))}
      <DotGroups
        animate={animate}
        fadedOpacity={fadedOpacity}
        groups={groups}
        hoveredSeries={hoveredSeries}
        revealed={revealed}
      />
      {annotations?.map((annotation) => {
        const ends = stackEnds[annotation.index];
        const annotationColor =
          annotation.color ?? annotationSeriesColor(series, ends, seriesColor);
        const tipRow = Math.max(0, (ends?.at(-1) ?? 1) - 1);
        const tipRadius = radialDotRowRadius(innerRadius, spacing, tipRow);
        const angle = binAngle(annotation.index);
        const p = polarToCartesian(
          angle,
          Math.max(tipRadius + spacing * 2.5, radius * ringLayout.axisLabel * 1.02),
        );
        const sin = Math.sin(angle);
        let anchor: "start" | "middle" | "end" = "middle";
        if (sin > 0.25) {
          anchor = "start";
        } else if (sin < -0.25) {
          anchor = "end";
        }
        return (
          <text
            className="font-mono"
            dominantBaseline="central"
            fill={annotationColor}
            fontSize={fontSize}
            key={`annotation-${annotation.index}-${annotation.label}`}
            pointerEvents="none"
            style={{
              opacity: revealed ? 1 : 0,
              transition: animate ? `opacity 0.4s ease-out ${DOT_ENTER_SPREAD_S}s` : undefined,
            }}
            textAnchor={anchor}
            x={p.x}
            y={p.y}
          >
            {annotation.label}
          </text>
        );
      })}
    </g>
  );
}

RadialDotBar.displayName = "RadialDotBar";

// ---------------------------------------------------------------------------------------------
// RadialLine
// ---------------------------------------------------------------------------------------------

export interface RadialLineProps {
  /**
   * Datum key plotted by this line. When it matches a `RadialChart` series the
   * line inherits its color / opacity and dims with the legend; any other key
   * (e.g. `"yesterday"`) is drawn as a comparison line.
   */
  dataKey: string;
  /** Stroke color. Default: the series color (else its palette slot), else var(--foreground) */
  stroke?: string;
  /** Stroke width in px. Default: 2 */
  strokeWidth?: number;
  /** Stroke opacity. Default: the series opacity, else 1 */
  strokeOpacity?: number;
  /**
   * Dash pattern — `true` for `strokeWidth` dashes with 3× gaps,
   * or any SVG `stroke-dasharray`. Default: solid
   */
  dash?: boolean | string;
  /**
   * d3 curve. Default: `curveCatmullRomClosed` for a closed loop, else
   * `curveCatmullRom` (smooth without overshooting the data)
   */
  curve?: CurveFactory;
  /** Join the last bin back to the first. Default: true when every bin has a value on a full circle */
  closed?: boolean;
  /**
   * Value mapped to the band top. Default: the chart's shared scale when
   * `RadialChart` has `maxValue`, else the largest value across every series
   * and this line
   */
  maxValue?: number;
  /** Point marker on the hovered bin, riding the line. Default: true */
  showMarkers?: boolean;
  /**
   * How the hover marker follows the pointer: locked to the crosshair (the
   * `RadialScrubber` spring), its own spring (`markerSpring`) or snapping to
   * the bin. Reduced motion always snaps. Default: "crosshair"
   */
  markerMotion?: RadialDotMotion;
  /** `markerMotion="spring"`: the marker's spring. Default: `{ stiffness: 240, damping: 24 }` */
  markerSpring?: SpringOptions;
  /** Marker at the line's last value ("now"). Default: true for open lines */
  showNowMarker?: boolean;
  /** Soft pulse around the "now" marker (off under reduced motion). Default: true */
  pulse?: boolean;
  /** Marker radius in px. Default: scales with the chart */
  markerRadius?: number;
  /** Opacity while another series is hovered in the legend. Default: 0.2 */
  fadedOpacity?: number;
  /** Delay before the clockwise draw starts, in seconds. Default: 0 */
  enterDelay?: number;
}

const DRAW_DURATION_S = 1.2;
const DRAW_EASE = "cubic-bezier(0.65, 0, 0.35, 1)";

interface Point {
  x: number;
  y: number;
}

const NowMarker = memo(function NowMarker({
  point,
  color,
  r,
  pulse,
  visible,
  animate,
  delay,
}: {
  point: Point;
  color: string;
  r: number;
  pulse: boolean;
  visible: boolean;
  animate: boolean;
  delay: number;
}) {
  return (
    <g
      style={{
        opacity: visible ? 1 : 0,
        transition: animate ? `opacity 0.3s ease-out ${delay}s` : undefined,
      }}
      transform={`translate(${point.x},${point.y})`}
    >
      {pulse ? (
        <m.circle
          animate={{ scale: [1, 2.6], opacity: [0.35, 0] }}
          fill={color}
          r={r}
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
          transition={{
            duration: 2,
            ease: "easeOut",
            repeat: Number.POSITIVE_INFINITY,
            repeatDelay: 0.4,
          }}
        />
      ) : null}
      <circle fill={color} fillOpacity={0.16} r={r * 2} />
      <circle fill={color} r={r} stroke="var(--background)" strokeWidth={Math.max(1.5, r * 0.5)} />
    </g>
  );
});

function isClosedLoop(isFullCircle: boolean, values: (number | null)[]) {
  return isFullCircle && values.every((v) => v !== null);
}

function ownRadialScale(
  maxValue: number,
  innerRadius: number,
  outerRadius: number,
): (value: number) => number {
  const scale = createRadialScale({ maxValue, innerRadius, outerRadius });
  return (value) => scale(value) ?? innerRadius;
}

/** Edge lookup for the hover marker — the same curve as the drawn line. */
function lineEdgeLookup(
  values: (number | null)[],
  binAngle: (index: number) => number,
  scale: (value: number) => number,
  curve: CurveFactory,
) {
  const indices = values.map((_, i) => i);
  return createRadialEdgeLookup((context) =>
    lineRadial<number>()
      .angle((i) => binAngle(i))
      .radius((i) => scale(values[i] ?? 0))
      .defined((i) => values[i] !== null)
      .curve(curve)
      .context(context)(indices),
  );
}

function resolveDashArray(
  dash: boolean | string | undefined,
  strokeWidth: number,
): string | undefined {
  if (dash === true) {
    return `${strokeWidth} ${strokeWidth * 3}`;
  }
  return typeof dash === "string" ? dash : undefined;
}

/**
 * Smooth radial line for {@link RadialChart}: one value per bin plotted
 * around the 24h clock (00 at the top, clockwise) with `d3.lineRadial`.
 * Draws itself clockwise on enter, ends in a "now" marker and marks the
 * hovered bin with a dot that rides the line, locked to the crosshair by
 * default (`markerMotion`). Dash it and give it a non-series `dataKey` for a comparison line
 * (e.g. yesterday).
 */
export function RadialLine({
  dataKey,
  stroke: strokeProp,
  strokeWidth = 2,
  strokeOpacity: strokeOpacityProp,
  dash,
  curve: curveProp,
  closed: closedProp,
  maxValue: maxValueProp,
  showMarkers = true,
  markerMotion = "crosshair",
  markerSpring,
  showNowMarker: showNowMarkerProp,
  pulse = true,
  markerRadius: markerRadiusProp,
  fadedOpacity = 0.2,
  enterDelay = 0,
}: RadialLineProps) {
  const {
    data,
    series,
    binCount,
    radius,
    innerRadius,
    outerRadius,
    hoveredIndex,
    hoveredSeries,
    revealed,
    animate,
    reducedMotion,
    binAngle,
    isFullCircle,
    sharedValueScale,
    valueScale,
    seriesColor,
  } = useRadialChart();
  const maskId = `radial-line-mask-${useId().replace(/:/g, "")}`;

  const seriesIndex = series.findIndex((s) => s.dataKey === dataKey);
  const seriesConfig = seriesIndex >= 0 ? series[seriesIndex] : undefined;
  const stroke = strokeProp ?? seriesColor(seriesConfig, seriesIndex);
  const strokeOpacity = strokeOpacityProp ?? seriesConfig?.opacity ?? 1;

  const values = useMemo(() => data.map((d) => radialNumberAt(d, dataKey)), [data, dataKey]);

  const maxValue = useMemo(() => {
    if (maxValueProp !== undefined) {
      return maxValueProp;
    }
    let max = 0;
    for (const d of data) {
      for (const key of [dataKey, ...series.map((s) => s.dataKey)]) {
        max = Math.max(max, radialNumberAt(d, key) ?? 0);
      }
    }
    return max;
  }, [maxValueProp, data, dataKey, series]);

  const scale = useMemo(
    () =>
      maxValueProp === undefined && sharedValueScale
        ? valueScale
        : ownRadialScale(maxValue, innerRadius, outerRadius),
    [maxValueProp, sharedValueScale, valueScale, maxValue, innerRadius, outerRadius],
  );

  const closed = closedProp ?? isClosedLoop(isFullCircle, values);
  const curve = curveProp ?? (closed ? curveCatmullRomClosed : curveCatmullRom);

  const pathD = useMemo(() => {
    if (binCount === 0 || outerRadius <= 0) {
      return null;
    }
    const indices = values.map((_, i) => i);
    const generator = lineRadial<number>()
      .angle((i) => binAngle(i))
      .radius((i) => scale(values[i] ?? 0))
      .defined((i) => values[i] !== null)
      .curve(curve);
    return generator(indices);
  }, [binCount, outerRadius, values, binAngle, scale, curve]);

  const edge = useMemo(
    () => (showMarkers && pathD ? lineEdgeLookup(values, binAngle, scale, curve) : null),
    [showMarkers, pathD, values, binAngle, scale, curve],
  );
  const markerAngle = useRadialDotAngle(markerMotion, markerSpring);

  const pointAt = (index: number | null): Point | null => {
    if (index === null) {
      return null;
    }
    const value = values[index];
    if (value === null || value === undefined) {
      return null;
    }
    return polarToCartesian(binAngle(index), scale(value));
  };

  const lastIndex = useMemo(() => {
    for (let i = values.length - 1; i >= 0; i--) {
      if (values[i] !== null) {
        return i;
      }
    }
    return null;
  }, [values]);

  const showNowMarker = showNowMarkerProp ?? !closed;
  const markerRadius = markerRadiusProp ?? Math.max(3.5, radius * 0.016);
  const nowPoint = showNowMarker ? pointAt(lastIndex) : null;
  // Only while the hovered bin has a value on this line.
  const markerLookup = pointAt(hoveredIndex) ? edge : null;

  const dashArray = resolveDashArray(dash, strokeWidth);

  const dimmed = hoveredSeries !== null && hoveredSeries !== seriesIndex;
  const drawEnd = enterDelay + DRAW_DURATION_S;

  if (!pathD) {
    return null;
  }

  return (
    <g
      pointerEvents="none"
      style={{
        opacity: dimmed ? fadedOpacity : 1,
        transition: "opacity 0.15s ease-out",
      }}
    >
      {animate ? (
        <defs>
          <mask
            height={radius * 2}
            id={maskId}
            maskUnits="userSpaceOnUse"
            width={radius * 2}
            x={-radius}
            y={-radius}
          >
            <path
              d={pathD}
              fill="none"
              pathLength={1}
              stroke="white"
              strokeDasharray="1 1"
              strokeLinecap="butt"
              strokeWidth={strokeWidth + 6}
              style={{
                strokeDashoffset: revealed ? 0 : 1,
                transition: `stroke-dashoffset ${DRAW_DURATION_S}s ${DRAW_EASE} ${enterDelay}s`,
              }}
            />
          </mask>
        </defs>
      ) : null}

      <path
        d={pathD}
        fill="none"
        mask={animate ? `url(#${maskId})` : undefined}
        stroke={stroke}
        strokeDasharray={dashArray}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeOpacity={strokeOpacity}
        strokeWidth={strokeWidth}
      />

      {nowPoint ? (
        <NowMarker
          animate={animate}
          color={stroke}
          delay={drawEnd}
          point={nowPoint}
          pulse={pulse && !reducedMotion}
          r={markerRadius}
          visible={revealed}
        />
      ) : null}

      {markerLookup ? (
        <RadialHoverDot
          angle={markerAngle}
          fill={stroke}
          fillOpacity={Math.max(strokeOpacity, 0.5)}
          lookup={markerLookup}
          r={markerRadius}
          stroke="var(--background)"
          strokeWidth={Math.max(1.5, markerRadius * 0.5)}
        />
      ) : null}
    </g>
  );
}

RadialLine.displayName = "RadialLine";

// ---------------------------------------------------------------------------------------------
// RadialArea
// ---------------------------------------------------------------------------------------------

export type RadialAreaCurve = "catmullRom" | "basis" | "linear";

export type RadialAreaStroke = "outer" | "both" | "none";

export interface RadialAreaProps {
  /**
   * Draw a single area for this datum key (it need not be a chart series;
   * a matching series supplies color, opacity and legend dimming). Omit to
   * draw every chart series.
   */
  dataKey?: string;
  /** Inner edge of a single area — e.g. a min/max band. Default: the band base (0) */
  baseDataKey?: string;
  /** Series mode: stack series outward (true) or overlay them from the base. Default: true */
  stacked?: boolean;
  /** Fill / stroke color for a single area. Default: the series color (else its palette slot), else var(--foreground) */
  color?: string;
  /** Draw the fill. Default: true (false gives an outline-only line) */
  fill?: boolean;
  /** Fill opacity at the outer edge. Default: 0.32 */
  fillOpacity?: number;
  /**
   * Radial gradient: fraction of `fillOpacity` at the band base, rising to
   * the full value at the outer radius. Default: the series' `rampFrom`, else 0.25
   */
  rampFrom?: number;
  /** Which edges get a stroke. Default: "outer" */
  stroke?: RadialAreaStroke;
  /** Stroke width in px. Default: 1.5 */
  strokeWidth?: number;
  /** Stroke opacity. Default: 1 */
  strokeOpacity?: number;
  /** e.g. "4 4" for a dashed line */
  strokeDasharray?: string;
  /** Curve through the bin centers (closed when every bin has a value). Default: "catmullRom" */
  curve?: RadialAreaCurve;
  /**
   * Datum key of a comparison value (e.g. yesterday's total), drawn as a dim
   * "ghost" area with a dashed edge in bins where no series has a value.
   */
  ghostDataKey?: string;
  /** Ghost color. Default: var(--foreground) */
  ghostColor?: string;
  /** Ghost fill opacity (its stroke is twice this). Default: 0.1 */
  ghostOpacity?: number;
  /**
   * Value mapped to the outer radius. Default: the chart's shared scale when
   * `RadialChart` has `maxValue`, else the largest drawn value
   */
  maxValue?: number;
  /** Dot on the outer edge of the hovered bin, riding the edge. Default: true */
  activeDot?: boolean;
  /**
   * How the active dot follows the pointer: locked to the crosshair (the
   * `RadialScrubber` spring), its own spring (`activeDotSpring`) or snapping
   * to the bin. Reduced motion always snaps. Default: "crosshair"
   */
  activeDotMotion?: RadialDotMotion;
  /** `activeDotMotion="spring"`: the dot's spring. Default: `{ stiffness: 240, damping: 24 }` */
  activeDotSpring?: SpringOptions;
  /** Opacity of other series while a legend item is hovered. Default: 0.2 */
  fadedOpacity?: number;
}

const CURVES: Record<RadialAreaCurve, { open: CurveFactory; closed: CurveFactory }> = {
  catmullRom: { open: curveCatmullRom, closed: curveCatmullRomClosed },
  basis: { open: curveBasis, closed: curveBasisClosed },
  linear: { open: curveLinear, closed: curveLinearClosed },
};

/** Clockwise sweep — matches `RadialDotBar`'s cascade. */
const AREA_ENTER_SPREAD_S = 0.75;
/** Rise time of each bin from the band base. */
const AREA_ENTER_DURATION_S = 0.5;
const AREA_ENTER_TOTAL_S = AREA_ENTER_SPREAD_S + AREA_ENTER_DURATION_S;

interface AreaPoint {
  angle: number;
  /** Bin index (drives the enter delay) */
  index: number;
  inner: number;
  outer: number;
}

interface AreaLayer {
  key: string;
  /** Series index, -1 when not a series, -2 for the ghost */
  seriesIndex: number;
  color: string;
  fill: boolean;
  fillOpacity: number;
  rampFrom: number;
  stroke: RadialAreaStroke;
  strokeOpacity: number;
  strokeDasharray?: string;
  /** Contiguous runs of points; `closed` runs wrap the full turn */
  runs: { points: AreaPoint[]; closed: boolean }[];
  /** Runs the edge strokes follow (stacked series skip zero-height bins) */
  strokeRuns: { points: AreaPoint[]; closed: boolean }[];
  /** Stroked point per bin (null where there is no edge) for the active dot */
  byBin: (AreaPoint | null)[];
}

interface RawLayer {
  key: string;
  seriesIndex: number;
  values: ({ lo: number; hi: number } | null)[];
}

function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3;
}

/** Split per-bin points into runs; extend open runs to their bin edges. */
function toRuns(
  points: (AreaPoint | null)[],
  binStartAngle: (index: number) => number,
  isFullCircle: boolean,
): AreaLayer["runs"] {
  if (isFullCircle && points.length > 0 && points.every((p) => p !== null)) {
    return [{ points: points as AreaPoint[], closed: true }];
  }
  const runs: AreaLayer["runs"] = [];
  let current: AreaPoint[] = [];
  const flush = () => {
    const first = current[0];
    const last = current.at(-1);
    if (first && last) {
      runs.push({
        closed: false,
        points: [
          { ...first, angle: binStartAngle(first.index) },
          ...current,
          { ...last, angle: binStartAngle(last.index + 1) },
        ],
      });
    }
    current = [];
  };
  for (const p of points) {
    if (p) {
      current.push(p);
    } else {
      flush();
    }
  }
  flush();
  return runs;
}

/** Points at enter progress `p` (0–1): each bin rises from the base after a clockwise delay. */
function grow(points: AreaPoint[], p: number, base: number, binCount: number): AreaPoint[] {
  if (p >= 1) {
    return points;
  }
  const t = p * AREA_ENTER_TOTAL_S;
  return points.map((point) => {
    const delay = (point.index / Math.max(1, binCount)) * AREA_ENTER_SPREAD_S;
    const e = easeOutCubic(Math.min(1, Math.max(0, (t - delay) / AREA_ENTER_DURATION_S)));
    return {
      ...point,
      inner: base + (point.inner - base) * e,
      outer: base + (point.outer - base) * e,
    };
  });
}

/** Enter clip: a wedge sweeping from the start angle to the end angle. */
function wedgePath(p: number, r: number, startAngle: number, endAngle: number): string {
  const t = Math.min(1, (p * AREA_ENTER_TOTAL_S) / AREA_ENTER_SPREAD_S);
  if (t >= 1 - 1e-4) {
    // Whole disc once the sweep is done (also covers partial arcs).
    return `M0,${-r}A${r},${r},0,1,1,0,${r}A${r},${r},0,1,1,0,${-r}Z`;
  }
  return radialWedgePath(r, startAngle, startAngle + (endAngle - startAngle) * t);
}

/** Keep an attribute in sync with the enter progress without re-rendering. */
function useProgressAttribute<T extends SVGElement>(
  progress: MotionValue<number>,
  attribute: string,
  compute: (p: number) => string,
) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const apply = (p: number) => ref.current?.setAttribute(attribute, compute(p));
    apply(progress.get());
    return progress.on("change", apply);
  }, [progress, attribute, compute]);
  return ref;
}

const AreaLayerPaths = memo(function AreaLayerPaths({
  layer,
  progress,
  curve,
  base,
  binCount,
  gradientId,
}: {
  layer: AreaLayer;
  progress: MotionValue<number>;
  curve: RadialAreaCurve;
  base: number;
  binCount: number;
  gradientId: string;
}) {
  const paths = useMemo(() => {
    const factories = CURVES[curve];
    const build = (kind: "area" | "outer" | "inner", p: number): string =>
      (kind === "area" ? layer.runs : layer.strokeRuns)
        .map(({ points, closed }) => {
          const factory = closed ? factories.closed : factories.open;
          const grown = grow(points, p, base, binCount);
          if (kind === "area") {
            return (
              areaRadial<AreaPoint>()
                .angle((d) => d.angle)
                .innerRadius((d) => d.inner)
                .outerRadius((d) => d.outer)
                .curve(factory)(grown) ?? ""
            );
          }
          return (
            lineRadial<AreaPoint>()
              .angle((d) => d.angle)
              .radius((d) => (kind === "outer" ? d.outer : d.inner))
              .curve(factory)(grown) ?? ""
          );
        })
        .join("");
    return {
      area: (p: number) => build("area", p),
      outer: (p: number) => build("outer", p),
      inner: (p: number) => build("inner", p),
    };
  }, [layer, curve, base, binCount]);

  const areaRef = useProgressAttribute<SVGPathElement>(progress, "d", paths.area);
  const outerRef = useProgressAttribute<SVGPathElement>(progress, "d", paths.outer);
  const innerRef = useProgressAttribute<SVGPathElement>(progress, "d", paths.inner);
  const p = progress.get();

  return (
    <>
      {layer.fill ? (
        <path d={paths.area(p)} fill={`url(#${gradientId})`} fillRule="evenodd" ref={areaRef} />
      ) : null}
      {layer.stroke === "none" ? null : (
        <g
          fill="none"
          stroke={layer.color}
          strokeDasharray={layer.strokeDasharray}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity={layer.strokeOpacity}
        >
          <path d={paths.outer(p)} ref={outerRef} />
          {layer.stroke === "both" ? <path d={paths.inner(p)} ref={innerRef} /> : null}
        </g>
      )}
    </>
  );
});

function EnterClip({
  id,
  progress,
  radius,
  startAngle,
  endAngle,
}: {
  id: string;
  progress: MotionValue<number>;
  radius: number;
  startAngle: number;
  endAngle: number;
}) {
  const r = radius * 1.2;
  const compute = useMemo(
    () => (p: number) => wedgePath(p, r, startAngle, endAngle),
    [r, startAngle, endAngle],
  );
  const ref = useProgressAttribute<SVGPathElement>(progress, "d", compute);
  return (
    <clipPath id={id}>
      <path d={compute(progress.get())} ref={ref} />
    </clipPath>
  );
}

/**
 * Radial areas for {@link RadialChart} (d3 `areaRadial`): every chart series
 * stacked or overlaid from the band base, or a single `dataKey` area —
 * optionally a band between `baseDataKey` and `dataKey`. A smooth curve runs
 * through the bin centers and closes on itself when every bin has a value.
 * On enter the areas sweep in clockwise, each bin rising from the base.
 * The active dot rides each outer edge, locked to the crosshair by default
 * (`activeDotMotion`).
 */
export function RadialArea({
  dataKey,
  baseDataKey,
  stacked = true,
  color,
  fill = true,
  fillOpacity = 0.32,
  rampFrom,
  stroke = "outer",
  strokeWidth = 1.5,
  strokeOpacity = 1,
  strokeDasharray,
  curve = "catmullRom",
  ghostDataKey,
  ghostColor = "var(--foreground)",
  ghostOpacity = 0.1,
  maxValue: maxValueProp,
  activeDot = true,
  activeDotMotion = "crosshair",
  activeDotSpring,
  fadedOpacity = 0.2,
}: RadialAreaProps) {
  const {
    data,
    series,
    binCount,
    radius,
    innerRadius,
    outerRadius,
    futureBins,
    hoveredIndex,
    hoveredSeries,
    revealed,
    animate,
    binAngle,
    binStartAngle,
    isFullCircle,
    startAngle,
    endAngle,
    sharedValueScale,
    valueScale,
    seriesColor,
  } = useRadialChart();

  const uid = useId().replace(/:/g, "");
  const clipId = `radial-area-clip-${uid}`;

  // Raw values per layer (before scaling) ------------------------------------
  const raw = useMemo(() => {
    const layers: RawLayer[] = [];
    if (dataKey) {
      layers.push({
        key: `area-${dataKey}`,
        seriesIndex: series.findIndex((s) => s.dataKey === dataKey),
        values: data.map((d) => {
          const hi = radialNumberAt(d, dataKey);
          if (hi === null) {
            return null;
          }
          const lo = baseDataKey ? (radialNumberAt(d, baseDataKey) ?? 0) : 0;
          return { lo: Math.max(0, lo), hi: Math.max(0, hi) };
        }),
      });
    } else {
      const cumulative = data.map(() => 0);
      series.forEach((s, seriesIndex) => {
        layers.push({
          key: `series-${s.dataKey}`,
          seriesIndex,
          values: data.map((d, i) => {
            const v = radialNumberAt(d, s.dataKey);
            if (v === null) {
              return null;
            }
            const lo = stacked ? (cumulative[i] ?? 0) : 0;
            const hi = lo + Math.max(0, v);
            if (stacked) {
              cumulative[i] = hi;
            }
            return { lo, hi };
          }),
        });
      });
    }
    const ghost = ghostDataKey
      ? data.map((d, i) =>
          futureBins[i]
            ? (() => {
                const v = radialNumberAt(d, ghostDataKey);
                return v === null ? null : { lo: 0, hi: Math.max(0, v) };
              })()
            : null,
        )
      : null;
    return { layers, ghost };
  }, [dataKey, baseDataKey, stacked, series, data, ghostDataKey, futureBins]);

  const maxValue = useMemo(() => {
    if (maxValueProp !== undefined) {
      return maxValueProp;
    }
    let max = 0;
    for (const layer of raw.layers) {
      for (const v of layer.values) {
        max = Math.max(max, v?.hi ?? 0);
      }
    }
    for (const v of raw.ghost ?? []) {
      max = Math.max(max, v?.hi ?? 0);
    }
    return max;
  }, [maxValueProp, raw]);

  const layers = useMemo((): AreaLayer[] => {
    if (outerRadius <= innerRadius) {
      return [];
    }
    const own = createRadialScale({ maxValue, innerRadius, outerRadius });
    const scale =
      maxValueProp === undefined && sharedValueScale
        ? valueScale
        : (value: number) => own(value) ?? innerRadius;
    const toPoints = (values: ({ lo: number; hi: number } | null)[]) =>
      values.map((v, index): AreaPoint | null =>
        v
          ? {
              index,
              angle: binAngle(index),
              inner: scale(v.lo),
              outer: scale(v.hi),
            }
          : null,
      );

    const result: AreaLayer[] = [];
    if (raw.ghost) {
      const byBin = toPoints(raw.ghost);
      result.push({
        key: "ghost",
        seriesIndex: -2,
        color: ghostColor,
        fill: true,
        fillOpacity: ghostOpacity,
        rampFrom: 0.4,
        stroke: "outer",
        strokeOpacity: Math.min(1, ghostOpacity * 2.5),
        strokeDasharray: "3 4",
        runs: toRuns(byBin, binStartAngle, isFullCircle),
        strokeRuns: toRuns(byBin, binStartAngle, isFullCircle),
        byBin,
      });
    }
    for (const layer of raw.layers) {
      const s = series[layer.seriesIndex];
      const points = toPoints(layer.values);
      // A zero-height stacked series would trace the stack top it sits on.
      const byBin =
        dataKey || !stacked ? points : points.map((p) => (p && p.outer > p.inner ? p : null));
      result.push({
        key: layer.key,
        seriesIndex: layer.seriesIndex,
        color: (dataKey ? color : undefined) ?? seriesColor(s, layer.seriesIndex),
        fill,
        fillOpacity: fillOpacity * (s?.opacity ?? 1),
        rampFrom: rampFrom ?? s?.rampFrom ?? 0.25,
        stroke,
        strokeOpacity: strokeOpacity * (s?.opacity ?? 1),
        strokeDasharray,
        runs: toRuns(points, binStartAngle, isFullCircle),
        strokeRuns: toRuns(byBin, binStartAngle, isFullCircle),
        byBin,
      });
    }
    return result;
  }, [
    raw,
    series,
    maxValue,
    maxValueProp,
    sharedValueScale,
    valueScale,
    innerRadius,
    outerRadius,
    binAngle,
    binStartAngle,
    isFullCircle,
    dataKey,
    stacked,
    color,
    fill,
    fillOpacity,
    rampFrom,
    stroke,
    strokeOpacity,
    strokeDasharray,
    ghostColor,
    ghostOpacity,
    seriesColor,
  ]);

  // Enter progress -----------------------------------------------------------
  const progress = useMotionValue(animate ? 0 : 1);
  useEffect(() => {
    if (!animate) {
      progress.jump(1);
      return;
    }
    if (!revealed) {
      return;
    }
    const controls = animateValue(progress, 1, {
      duration: AREA_ENTER_TOTAL_S,
      ease: "linear",
    });
    return () => controls.stop();
  }, [animate, revealed, progress]);

  // Outer edge per layer, for the active dot to ride.
  const edges = useMemo(() => {
    const result = new Map<string, RadialEdgeLookup>();
    if (!activeDot) {
      return result;
    }
    const factories = CURVES[curve];
    for (const layer of layers) {
      if (layer.stroke === "none") {
        continue;
      }
      result.set(
        layer.key,
        createRadialEdgeLookup((context) => {
          for (const { points, closed } of layer.strokeRuns) {
            lineRadial<AreaPoint>()
              .angle((d) => d.angle)
              .radius((d) => d.outer)
              .curve(closed ? factories.closed : factories.open)
              .context(context)(points);
          }
        }),
      );
    }
    return result;
  }, [activeDot, layers, curve]);
  const dotAngle = useRadialDotAngle(activeDotMotion, activeDotSpring);

  const dotR = Math.max(2.5, radius * 0.009);

  return (
    <g pointerEvents="none">
      <defs>
        <EnterClip
          endAngle={endAngle}
          id={clipId}
          progress={progress}
          radius={radius}
          startAngle={startAngle}
        />
        {layers.map((layer) => (
          <radialGradient
            cx={0}
            cy={0}
            gradientUnits="userSpaceOnUse"
            id={`radial-area-fill-${uid}-${layer.key}`}
            key={layer.key}
            r={outerRadius}
          >
            <stop
              offset={innerRadius / outerRadius}
              stopColor={layer.color}
              stopOpacity={layer.fillOpacity * layer.rampFrom}
            />
            <stop offset={1} stopColor={layer.color} stopOpacity={layer.fillOpacity} />
          </radialGradient>
        ))}
      </defs>
      <g clipPath={`url(#${clipId})`} strokeWidth={strokeWidth}>
        {layers.map((layer) => {
          const dimmed = hoveredSeries !== null && hoveredSeries !== layer.seriesIndex;
          return (
            <g
              key={layer.key}
              style={{
                opacity: dimmed ? fadedOpacity : 1,
                transition: "opacity 0.15s ease-out",
              }}
            >
              <AreaLayerPaths
                base={innerRadius}
                binCount={binCount}
                curve={curve}
                gradientId={`radial-area-fill-${uid}-${layer.key}`}
                layer={layer}
                progress={progress}
              />
            </g>
          );
        })}
      </g>
      {activeDot && hoveredIndex !== null
        ? layers.map((layer) => {
            const lookup = edges.get(layer.key);
            if (!(lookup && layer.byBin[hoveredIndex])) {
              return null;
            }
            const dimmed = hoveredSeries !== null && hoveredSeries !== layer.seriesIndex;
            return (
              <RadialHoverDot
                angle={dotAngle}
                fill={layer.color}
                key={`dot-${layer.key}`}
                lookup={lookup}
                opacity={dimmed ? fadedOpacity : 1}
                r={dotR}
                stroke="var(--background)"
                strokeWidth={1.5}
              />
            );
          })
        : null}
    </g>
  );
}

RadialArea.displayName = "RadialArea";

// ---------------------------------------------------------------------------------------------
// RadialScrubber
// ---------------------------------------------------------------------------------------------

/**
 * Scrubber line style.
 * - `solid`: a plain line
 * - `dashed`: a dashed line (see `dashArray`)
 * - `gradient`: fades in along its length, transparent at the center circle
 *   and full strength at the outer end
 */
export type RadialScrubberVariant = "solid" | "dashed" | "gradient";

export interface RadialScrubberProps {
  /** Line style. Default: "solid" */
  variant?: RadialScrubberVariant;
  /** `dashed` variant: SVG stroke-dasharray. Default: "4 4" */
  dashArray?: string;
  /** End dot. Default: true for solid and dashed, false for gradient */
  showDot?: boolean;
  /** Line + dot color. Default: var(--foreground) */
  color?: string;
  /** Line opacity. Default: 0.7 */
  lineOpacity?: number;
  /** Line width. Default: 1.5 */
  strokeWidth?: number;
  /** End dot radius in px. Default: scales with the chart */
  dotRadius?: number;
  /**
   * Where the scrubber rests when nothing is hovered: at "now" (the trailing
   * edge of `nowIndex`) or hidden. Default: "now" when the chart tracks now
   * (clock charts), else "hidden"
   */
  rest?: "now" | "hidden";
  /**
   * Spring toward the hovered bin. Hover dots locked to the crosshair
   * (`RadialLine` / `RadialArea` default) follow it too.
   * Default: `{ stiffness: 420, damping: 42 }`
   */
  spring?: SpringOptions;
}

/**
 * Line from the center circle outward ending in a solid dot (solid / dashed
 * lines) or fading in toward the outer end (gradient). At rest it marks
 * "now" (the trailing edge of `nowIndex`) on clock charts and is hidden
 * otherwise; while hovering it springs to the hovered bin, taking the short
 * way round across the start angle on full circles. Its spring is the
 * chart's crosshair: `RadialLine` / `RadialArea` hover dots ride along it.
 */
export function RadialScrubber({
  variant = "solid",
  dashArray = "4 4",
  showDot: showDotProp,
  color = "var(--foreground)",
  lineOpacity = 0.7,
  strokeWidth = 1.5,
  dotRadius,
  rest: restProp,
  spring: springOptions = RADIAL_CROSSHAIR_SPRING,
}: RadialScrubberProps) {
  const {
    binCount,
    nowIndex,
    trackNow,
    hoveredIndex,
    binAngle,
    binStartAngle,
    isFullCircle,
    orientation,
    centerRadius,
    radius,
    layout,
    reducedMotion,
    registerCrosshair,
  } = useRadialChart();

  const gradientId = `radial-scrubber-${useId().replace(/:/g, "")}`;
  const rest = restProp ?? (trackNow ? "now" : "hidden");
  const hidden = hoveredIndex === null && rest === "hidden";
  const angle = hoveredIndex === null ? binStartAngle(nowIndex + 1) : binAngle(hoveredIndex);

  const spring = useRadialAngleSpring({
    angle,
    hidden,
    isFullCircle,
    snap: reducedMotion,
    spring: springOptions,
  });

  // Hover dots locked to the crosshair follow this spring.
  const drawn = binCount > 0 && orientation !== "angular";
  useLayoutEffect(
    () => (drawn ? registerCrosshair(spring) : undefined),
    [drawn, registerCrosshair, spring],
  );

  const inner = centerRadius + 2;
  const outer = radius * layout.scrubberOuter;
  const x1 = useTransform(spring, (a) => inner * Math.sin(a));
  const y1 = useTransform(spring, (a) => -inner * Math.cos(a));
  const x2 = useTransform(spring, (a) => outer * Math.sin(a));
  const y2 = useTransform(spring, (a) => -outer * Math.cos(a));

  if (binCount === 0 || orientation === "angular") {
    return null;
  }

  const gradient = variant === "gradient";
  const dashed = variant === "dashed";
  const showDot = showDotProp ?? !gradient;

  return (
    <g
      pointerEvents="none"
      style={{
        opacity: hidden ? 0 : 1,
        transition: "opacity 0.15s ease-out",
      }}
    >
      {gradient ? (
        <defs>
          {/* User space, following the line, so it rotates with the angle */}
          <m.linearGradient
            gradientUnits="userSpaceOnUse"
            id={gradientId}
            x1={x1}
            x2={x2}
            y1={y1}
            y2={y2}
          >
            <stop offset="0%" stopColor={color} stopOpacity={0} />
            <stop offset="100%" stopColor={color} stopOpacity={1} />
          </m.linearGradient>
        </defs>
      ) : null}
      <m.line
        stroke={gradient ? `url(#${gradientId})` : color}
        strokeDasharray={dashed ? dashArray : undefined}
        strokeLinecap={dashed ? "butt" : "round"}
        strokeOpacity={lineOpacity}
        strokeWidth={strokeWidth}
        x1={x1}
        x2={x2}
        y1={y1}
        y2={y2}
      />
      {showDot ? (
        <m.circle cx={x2} cy={y2} fill={color} r={dotRadius ?? Math.max(2.5, radius * 0.011)} />
      ) : null}
    </g>
  );
}

RadialScrubber.displayName = "RadialScrubber";

// ---------------------------------------------------------------------------------------------
// RadialCenter
// ---------------------------------------------------------------------------------------------

export interface RadialCenterState {
  /** Hovered bin, or null at rest */
  index: number | null;
  /** Hovered datum, or null at rest */
  datum: Record<string, unknown> | null;
  /** Hovered bin's x label (e.g. "09:15"), or null at rest */
  label: string | null;
  /** True when the hovered bin has no series values (future / ghost bin) */
  isFuture: boolean;
  /** Per-series totals over every non-future bin */
  totals: Record<string, number>;
  /** Per-series values of the hovered bin (0 when missing / at rest) */
  values: Record<string, number>;
}

export interface RadialCenterProps {
  /** Label under the value at rest. Default: "Total" */
  defaultLabel?: string;
  formatOptions?: ChartStatFlowFormat;
  prefix?: string;
  suffix?: string;
  className?: string;
  valueClassName?: string;
  labelClassName?: string;
  /** Full control over the center content (at rest and while hovering) */
  children?: (state: RadialCenterState) => ReactNode;
}

/**
 * Center content of {@link RadialChart}, drawn as HTML over the SVG hole
 * (same approach as `PieCenter`). Shows the sum of every series' total at
 * rest and the hovered bin's sum while scrubbing; pass `children` for custom
 * content.
 */
export function RadialCenter({
  defaultLabel: defaultLabelProp,
  formatOptions,
  prefix,
  suffix,
  className,
  valueClassName = chartCenterValueClassName,
  labelClassName = chartCenterLabelClassName,
  children,
}: RadialCenterProps) {
  const { data, series, xDataKey, hoveredIndex, futureBins, totals, locale } = useRadialChart();
  const messages = useMessages();
  const defaultLabel = defaultLabelProp ?? messages.radialChartTotal;

  const state = useMemo((): RadialCenterState => {
    const datum = hoveredIndex === null ? null : (data[hoveredIndex] ?? null);
    const values: Record<string, number> = {};
    for (const s of series) {
      values[s.dataKey] = radialNumberAt(datum, s.dataKey) ?? 0;
    }
    const rawLabel = datum?.[xDataKey];
    return {
      index: hoveredIndex,
      datum,
      label: rawLabel === undefined ? null : String(rawLabel),
      isFuture: hoveredIndex === null ? false : Boolean(futureBins[hoveredIndex]),
      totals,
      values,
    };
  }, [data, series, xDataKey, hoveredIndex, futureBins, totals]);

  const containerClassName = cn(
    chartCenterContainerClassName,
    "flex flex-col items-center justify-center text-center",
    className,
  );

  if (children) {
    return <div className={containerClassName}>{children(state)}</div>;
  }

  const source = state.datum ? state.values : state.totals;
  const value = Object.values(source).reduce((sum, v) => sum + v, 0);

  return (
    <div className={containerClassName}>
      <ChartStatFlow
        formatOptions={formatOptions}
        label={state.label ?? defaultLabel}
        labelClassName={labelClassName}
        locale={locale}
        prefix={prefix}
        suffix={suffix}
        value={value}
        valueClassName={valueClassName}
      />
    </div>
  );
}

RadialCenter.displayName = "RadialCenter";

// ---------------------------------------------------------------------------------------------
// RadialLegend
// ---------------------------------------------------------------------------------------------

export interface RadialLegendProps {
  className?: string;
  /** Format the per-series totals. Default: the number format of the language */
  formatValue?: (value: number) => string;
  /**
   * Show each series' total after its label. Turn off when totals are
   * meaningless (e.g. temperatures). Default: true
   */
  showValues?: boolean;
}

/**
 * Inline legend for {@link RadialChart}: dot, muted label and the series
 * total (tinted for `emphasize` series). Hovering an item sets
 * `hoveredSeries` so layers can dim the other series.
 */
export function RadialLegend({
  className,
  formatValue: formatValueProp,
  showValues = true,
}: RadialLegendProps) {
  const { series, totals, hoveredSeries, setHoveredSeries, seriesColor, formatters } =
    useRadialChart();
  const formatValue = formatValueProp ?? formatters.number;
  const items = useMemo(
    () =>
      series.map((s, i) => ({
        label: s.label ?? s.dataKey,
        value: totals[s.dataKey] ?? 0,
        color: seriesColor(s, i),
        emphasize: s.emphasize,
      })),
    [series, totals, seriesColor],
  );

  return (
    <ul
      className={cn(
        "legend-container mt-2 flex list-none flex-row flex-wrap items-center justify-center gap-x-3 gap-y-1 p-0",
        className,
      )}
      data-chart-legend=""
      data-slot="radial-legend"
    >
      {items.map((item, index) => {
        const isHovered = hoveredSeries === index;
        return (
          <li
            className={cn(
              "flex cursor-default items-center gap-2 rounded-(--ok-radius-control) px-2 py-1.5 transition-all duration-150 ease-out motion-reduce:transition-none",
              isHovered && "bg-(--chart-legend-muted,var(--muted))",
            )}
            data-hovered={isHovered ? "" : undefined}
            key={item.label}
            onPointerEnter={() => setHoveredSeries(index)}
            onPointerLeave={() => setHoveredSeries(null)}
          >
            <span
              aria-hidden="true"
              className="size-2 shrink-0 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-muted-foreground text-sm">{item.label}</span>
            {showValues ? (
              <span
                className="font-semibold text-foreground tabular-nums"
                style={
                  item.emphasize
                    ? { color: `color-mix(in oklab, ${item.color} 55%, var(--foreground))` }
                    : undefined
                }
              >
                {formatValue(item.value)}
              </span>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

RadialLegend.displayName = "RadialLegend";

// The helpers the docs name for building a layer of your own, and the figure of a center.
export {
  ChartStatFlow,
  createRadialScale,
  defaultRadialLayout,
  polarToCartesian,
  radialArcPath,
  radialNumberAt,
  radialSeriesColor,
  radialTimeOf,
  radialWedgePath,
};
export type {
  ChartStatFlowFormat,
  RadialAngleType,
  RadialDotLayout,
  RadialLayout,
  RadialMaxValue,
  RadialOrientation,
  RadialRingBand,
  RadialSeries,
};
