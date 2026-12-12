// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  domAnimation,
  LazyMotion,
  MotionConfig,
  type Transition,
  useTransform,
} from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";

import { useFieldLook, SURFACE_DEPTH } from "@/hooks/okui/use-field-look";
import { useLocale, useMessages } from "@/hooks/okui/use-messages";
import {
  type ChartPalette,
  createFormatters,
  type DirProp,
  type Direction,
  resolveColor,
} from "@/lib/okui/chart-core";
import { usePrefersReducedMotion } from "@/lib/okui/chart-motion";
import {
  funnelMove,
  funnelNorms,
  funnelRings,
  type FunnelOrientation,
  gridBands,
  gridLines,
  hSegmentPath,
  ringHoverScale,
  ringSpring,
  segmentLength,
  seriesSlot,
  vSegmentPath,
} from "@/lib/okui/funnel-chart-core";
import {
  useEnterComplete,
  useIsomorphicLayoutEffect,
  useMountProgress,
} from "@/lib/okui/polar-core";
import { warnOnce } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";

// A funnel chart: the stages of a flow, such as visits, sign-ups and purchases, as joined shapes whose
// width (height in a vertical funnel) is each stage's share of the first one. Each stage is drawn as a
// few concentric rings, grows in one after another, and grows outward while it is hovered. A horizontal
// funnel runs from the start edge of the page to the end edge, so in an Arabic page it runs right to left.

// --- Public types ----------------------------------------------------------------------------------

type FunnelGradientStop = {
  /** Where the stop sits: a share from 0 to 1, or a CSS percentage. */
  offset: string | number;
  color: string;
};

type FunnelStage = {
  label: string;
  value: number;
  /** What the stage says instead of the formatted value, such as `"12.4k"`. */
  displayValue?: string;
  /** Override the chart-level color for this stage. */
  color?: string;
  /**
   * A linear gradient along the funnel for the innermost ring of this stage. It wins over the colors;
   * the outer halo rings use the color of its first stop.
   */
  gradient?: FunnelGradientStop[];
};

type FunnelGridConfig = {
  /** Alternating background bands behind every other stage. On by default. */
  bands?: boolean;
  /** The color of the bands. `var(--muted)` by default. */
  bandColor?: string;
  /** A grid line in each gap between stages. On by default. */
  lines?: boolean;
  /** The color of the lines. `var(--chart-grid)` by default. */
  lineColor?: string;
  lineOpacity?: number;
  /** The width of the lines, in pixels. 1 by default. */
  lineWidth?: number;
};

type FunnelChartProps = {
  data: FunnelStage[];
  /** `horizontal` (the default) runs along the reading direction, `vertical` from top to bottom. */
  orientation?: FunnelOrientation;
  /**
   * One color for every stage: any CSS color. `chart-1` to `chart-5`, or `var(--chart-N)`, are the
   * series colors, set with `--ok-series-N` or `palette`. A stage's own `color` wins.
   */
  color?: string;
  /**
   * The colors stages take when they have no `color`. By default every stage takes the first theme
   * color; with a `palette` named, each stage takes the color of its place in it.
   */
  palette?: ChartPalette;
  /** Your own stage colors by place. They win over `palette`, and `color` wins over them. */
  colors?: string[];
  /** The number of concentric halo rings of a stage. 3 by default. */
  layers?: number;
  /** A class for the box the funnel is drawn in. */
  className?: string;
  /** Inline styles for that box. An `aspectRatio` here replaces the default one. */
  style?: React.CSSProperties;
  showPercentage?: boolean;
  showValues?: boolean;
  showLabels?: boolean;
  /** The hovered stage, for a chart you drive yourself. Pair it with `onHoverChange`. */
  hoveredIndex?: number | null;
  /** Called when the hovered stage changes, when `hoveredIndex` is set. */
  onHoverChange?: (index: number | null) => void;
  /** How a share is written; it gets 0 to 100. A percentage in the language of the page by default. */
  formatPercentage?: (pct: number) => string;
  /** How a value is written. A number in the language of the page by default. */
  formatValue?: (value: number) => string;
  /** The delay between the reveals of two stages, in seconds. 0.12 by default. */
  staggerDelay?: number;
  /** The transition of a stage's reveal. A 1100 ms tween that holds at both ends by default. */
  enterTransition?: Transition;
  /** The space between stages, in pixels. 4 by default. */
  gap?: number;
  /**
   * A pattern for the innermost ring of each stage: return a `<pattern>` (such as `PatternPreset` or
   * `DitherPattern`) with the given `id`. The outer rings stay solid.
   */
  renderPattern?: (id: string, color: string) => React.ReactNode;
  /** The edges of the stages. `curved` by default. */
  edges?: "curved" | "straight";
  /**
   * `spread` (the default) puts the value, share and name apart, at the top, middle and bottom of a
   * horizontal funnel or the start, middle and end of a vertical one. `grouped` keeps them together.
   */
  labelLayout?: "spread" | "grouped";
  /** How a grouped label stacks. `vertical` in a horizontal funnel and `horizontal` in a vertical one by default. */
  labelOrientation?: "vertical" | "horizontal";
  /** Where a grouped label sits in its stage: top, middle or bottom in a horizontal funnel, start to end in a vertical one. */
  labelAlign?: "center" | "start" | "end";
  /** Background bands and grid lines. Off by default; `true` draws both. */
  grid?: boolean | FunnelGridConfig;
  /** Plays the reveal. On by default; it does not run for people who ask for less motion. */
  animate?: boolean;
  /** Puts the chart on a surface like a Card. Off by default, so the chart is transparent. */
  surface?: boolean;
  /** `auto` reads the direction of the page. */
  dir?: DirProp;
  /** The language of the numbers. It is the language of the page by default. */
  locale?: string;
} & (
  | { "aria-label": string; "aria-labelledby"?: string }
  | { "aria-labelledby": string; "aria-label"?: string }
);

// What the surface wears in each look of the page's fields, as a Card does.
const SURFACE_LOOK = {
  outline: "border-border bg-card",
  soft: "border-transparent bg-card",
  bare: "border-transparent bg-transparent shadow-none",
} as const;

const stopOffset = (offset: string | number) =>
  typeof offset === "number" ? `${offset * 100}%` : offset;

// --- Animated stage --------------------------------------------------------------------------------

type RingProps = {
  d: string;
  color: string;
  fill?: string;
  opacity: number;
  hovered: boolean;
  ringIndex: number;
  totalRings: number;
  reduced: boolean;
};

function HRing({ d, color, fill, opacity, hovered, ringIndex, totalRings, reduced }: RingProps) {
  const extraScale = ringHoverScale(ringIndex, totalRings);

  return (
    <m.path
      animate={{ scaleY: hovered ? extraScale : 1 }}
      d={d}
      fill={fill ?? color}
      opacity={opacity}
      style={{ transformOrigin: "center center" }}
      transition={reduced ? { duration: 0 } : ringSpring(ringIndex)}
    />
  );
}

function VRing({ d, color, fill, opacity, hovered, ringIndex, totalRings, reduced }: RingProps) {
  const extraScale = ringHoverScale(ringIndex, totalRings);

  return (
    <m.path
      animate={{ scaleX: hovered ? extraScale : 1 }}
      d={d}
      fill={fill ?? color}
      opacity={opacity}
      style={{ transformOrigin: "center center" }}
      transition={reduced ? { duration: 0 } : ringSpring(ringIndex)}
    />
  );
}

type SegmentProps = {
  index: number;
  normStart: number;
  normEnd: number;
  color: string;
  layers: number;
  staggerDelay: number;
  enterTransition?: Transition;
  hovered: boolean;
  dimmed: boolean;
  renderPattern?: (id: string, color: string) => React.ReactNode;
  straight: boolean;
  gradientStops?: FunnelGradientStop[];
  /** A prefix that keeps the ids of this chart apart from those of another on the page. */
  idPrefix: string;
  /** Whether the reveal plays. */
  play: boolean;
  reduced: boolean;
};

/** The enter of a stage: a 0 to 1 progress, `index * staggerDelay` seconds late. */
function useSegmentEnter({
  enterTransition,
  index,
  staggerDelay,
  play,
}: Pick<SegmentProps, "enterTransition" | "index" | "staggerDelay" | "play">) {
  const mountProgress = useMountProgress(
    play ? enterTransition : { duration: 0 },
    play ? index * staggerDelay : 0,
    index,
  );
  const enterComplete = useEnterComplete(mountProgress) || !play;
  const scale = useTransform(mountProgress, [0, 1], [0, 1]);
  return { enterComplete, scale };
}

function HSegment({
  index,
  normStart,
  normEnd,
  segW,
  fullH,
  color,
  layers,
  staggerDelay,
  enterTransition,
  hovered,
  dimmed,
  renderPattern,
  straight,
  gradientStops,
  idPrefix,
  play,
  reduced,
  rtl,
}: SegmentProps & { segW: number; fullH: number; rtl: boolean }) {
  const patternId = `${idPrefix}-funnel-h-pattern-${index}`;
  const gradientId = `${idPrefix}-funnel-h-grad-${index}`;
  const { enterComplete, scale } = useSegmentEnter({
    enterTransition,
    index,
    staggerDelay,
    play,
  });

  const rings = funnelRings(layers).map((ring) => ({
    d: hSegmentPath(normStart, normEnd, segW, fullH, ring.scale, straight, rtl),
    opacity: ring.opacity,
  }));

  const art = (
    <svg
      aria-hidden="true"
      className="absolute inset-0 h-full w-full overflow-visible"
      preserveAspectRatio="none"
      role="presentation"
      viewBox={`0 0 ${segW} ${fullH}`}
    >
      <defs>
        {gradientStops && (
          <linearGradient id={gradientId} x1={rtl ? "1" : "0"} x2={rtl ? "0" : "1"} y1="0" y2="0">
            {gradientStops.map((stop) => (
              <stop
                key={`${stop.offset}-${stop.color}`}
                offset={stopOffset(stop.offset)}
                style={{ stopColor: stop.color }}
              />
            ))}
          </linearGradient>
        )}
        {renderPattern?.(patternId, color)}
      </defs>
      {rings.map((r, i) => {
        const isInnermost = i === rings.length - 1;
        let ringFill: string | undefined;
        if (isInnermost && renderPattern) {
          ringFill = `url(#${patternId})`;
        } else if (isInnermost && gradientStops) {
          ringFill = `url(#${gradientId})`;
        }
        const ringKey = `h-ring-${r.opacity.toFixed(2)}`;
        return (
          <HRing
            color={color}
            d={r.d}
            fill={ringFill}
            hovered={hovered}
            key={ringKey}
            opacity={r.opacity}
            reduced={reduced}
            ringIndex={i}
            totalRings={layers}
          />
        );
      })}
    </svg>
  );

  return (
    <m.div
      animate={{ opacity: dimmed ? 0.4 : 1 }}
      className="pointer-events-none relative shrink-0 overflow-visible"
      data-slot="funnel-chart-segment"
      initial={false}
      style={{
        width: segW,
        height: fullH,
        zIndex: hovered ? 10 : 1,
      }}
      transition={{ opacity: { duration: 0.15 } }}
    >
      {enterComplete ? (
        <div className="absolute inset-0 overflow-visible">{art}</div>
      ) : (
        <m.div
          className="absolute inset-0 overflow-visible"
          style={{
            scaleX: scale,
            scaleY: scale,
            transformOrigin: rtl ? "right center" : "left center",
          }}
        >
          {art}
        </m.div>
      )}
    </m.div>
  );
}

function VSegment({
  index,
  normStart,
  normEnd,
  segH,
  fullW,
  color,
  layers,
  staggerDelay,
  enterTransition,
  hovered,
  dimmed,
  renderPattern,
  straight,
  gradientStops,
  idPrefix,
  play,
  reduced,
}: SegmentProps & { segH: number; fullW: number }) {
  const patternId = `${idPrefix}-funnel-v-pattern-${index}`;
  const gradientId = `${idPrefix}-funnel-v-grad-${index}`;
  const { enterComplete, scale } = useSegmentEnter({
    enterTransition,
    index,
    staggerDelay,
    play,
  });

  const rings = funnelRings(layers).map((ring) => ({
    d: vSegmentPath(normStart, normEnd, segH, fullW, ring.scale, straight),
    opacity: ring.opacity,
  }));

  const art = (
    <svg
      aria-hidden="true"
      className="absolute inset-0 h-full w-full overflow-visible"
      preserveAspectRatio="none"
      role="presentation"
      viewBox={`0 0 ${fullW} ${segH}`}
    >
      <defs>
        {gradientStops && (
          <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
            {gradientStops.map((stop) => (
              <stop
                key={`${stop.offset}-${stop.color}`}
                offset={stopOffset(stop.offset)}
                style={{ stopColor: stop.color }}
              />
            ))}
          </linearGradient>
        )}
        {renderPattern?.(patternId, color)}
      </defs>
      {rings.map((r, i) => {
        const isInnermost = i === rings.length - 1;
        let ringFill: string | undefined;
        if (isInnermost && renderPattern) {
          ringFill = `url(#${patternId})`;
        } else if (isInnermost && gradientStops) {
          ringFill = `url(#${gradientId})`;
        }
        const ringKey = `v-ring-${r.opacity.toFixed(2)}`;
        return (
          <VRing
            color={color}
            d={r.d}
            fill={ringFill}
            hovered={hovered}
            key={ringKey}
            opacity={r.opacity}
            reduced={reduced}
            ringIndex={i}
            totalRings={layers}
          />
        );
      })}
    </svg>
  );

  return (
    <m.div
      animate={{ opacity: dimmed ? 0.4 : 1 }}
      className="pointer-events-none relative shrink-0 overflow-visible"
      data-slot="funnel-chart-segment"
      initial={false}
      style={{
        width: fullW,
        height: segH,
        zIndex: hovered ? 10 : 1,
      }}
      transition={{ opacity: { duration: 0.15 } }}
    >
      {enterComplete ? (
        <div className="absolute inset-0 overflow-visible">{art}</div>
      ) : (
        <m.div
          className="absolute inset-0 overflow-visible"
          style={{
            scaleY: scale,
            scaleX: scale,
            transformOrigin: "center top",
          }}
        >
          {art}
        </m.div>
      )}
    </m.div>
  );
}

// --- Label overlay ---------------------------------------------------------------------------------

function SegmentLabel({
  stage,
  pct,
  isHorizontal,
  showValues,
  showPercentage,
  showLabels,
  formatPercentage,
  formatValue,
  index,
  staggerDelay,
  layout = "spread",
  orientation,
  align = "center",
  play,
}: {
  stage: FunnelStage;
  pct: number;
  isHorizontal: boolean;
  showValues: boolean;
  showPercentage: boolean;
  showLabels: boolean;
  formatPercentage: (p: number) => string;
  formatValue: (v: number) => string;
  index: number;
  staggerDelay: number;
  layout?: "spread" | "grouped";
  orientation?: "vertical" | "horizontal";
  align?: "center" | "start" | "end";
  play: boolean;
}) {
  const display = stage.displayValue ?? formatValue(stage.value);

  const valueEl = showValues && (
    <span className="text-sm font-semibold whitespace-nowrap text-foreground">{display}</span>
  );
  const pctEl = showPercentage && (
    <span className="rounded-full bg-foreground px-3 py-1 text-xs font-bold text-background shadow-sm">
      {formatPercentage(pct)}
    </span>
  );
  const labelEl = showLabels && (
    <span className="text-xs font-medium whitespace-nowrap text-muted-foreground">
      {stage.label}
    </span>
  );

  const enter = {
    animate: { opacity: 1 },
    initial: play ? { opacity: 0 } : false,
    transition: {
      delay: index * staggerDelay + 0.25,
      duration: 0.35,
      ease: "easeOut",
    },
  } as const;

  // Spread layout (default): items pushed to the edges with the share in the middle.
  if (layout === "spread") {
    return (
      <m.div
        {...enter}
        className={cn(
          "absolute inset-0 flex",
          isHorizontal ? "flex-col items-center" : "flex-row items-center",
        )}
      >
        {isHorizontal ? (
          <>
            <div className="flex h-[16%] items-end justify-center pb-1">{valueEl}</div>
            <div className="flex flex-1 items-center justify-center">{pctEl}</div>
            <div className="flex h-[16%] items-start justify-center pt-1">{labelEl}</div>
          </>
        ) : (
          <>
            <div className="flex w-[16%] items-center justify-end pe-2">{valueEl}</div>
            <div className="flex flex-1 items-center justify-center">{pctEl}</div>
            <div className="flex w-[16%] items-center justify-start ps-2">{labelEl}</div>
          </>
        )}
      </m.div>
    );
  }

  // Grouped layout: items stacked tightly together.
  const resolvedOrientation = orientation ?? (isHorizontal ? "vertical" : "horizontal");
  const isVerticalStack = resolvedOrientation === "vertical";

  // Map align to flexbox alignment on the cross axes.
  const justifyMap = {
    start: "justify-start",
    center: "justify-center",
    end: "justify-end",
  } as const;
  const itemsMap = {
    start: "items-start",
    center: "items-center",
    end: "items-end",
  } as const;

  // The outer container uses the chart orientation to position the group,
  // and the inner group uses the label orientation for stacking.
  return (
    <m.div
      {...enter}
      className={cn(
        "absolute inset-0 flex",
        // For a horizontal funnel, align controls the vertical placement,
        // for a vertical funnel the horizontal one.
        isHorizontal
          ? cn("flex-col items-center", justifyMap[align])
          : cn("flex-row items-center", justifyMap[align]),
      )}
      style={{
        padding: isHorizontal ? "8% 0" : "0 8%",
      }}
    >
      <div
        className={cn(
          "flex gap-1.5",
          isVerticalStack
            ? cn("flex-col", itemsMap[isHorizontal ? "center" : align])
            : cn("flex-row", itemsMap.center),
        )}
      >
        {valueEl}
        {pctEl}
        {labelEl}
      </div>
    </m.div>
  );
}

// --- Main component --------------------------------------------------------------------------------

function FunnelChart({
  data,
  orientation = "horizontal",
  color,
  palette,
  colors,
  layers = 3,
  className,
  style,
  showPercentage = true,
  showValues = true,
  showLabels = true,
  hoveredIndex: hoveredIndexProp,
  onHoverChange,
  formatPercentage: formatPercentageProp,
  formatValue: formatValueProp,
  staggerDelay = 0.12,
  enterTransition,
  gap = 4,
  renderPattern,
  edges = "curved",
  labelLayout = "spread",
  labelOrientation,
  labelAlign = "center",
  grid: gridProp = false,
  animate: animateProp = true,
  surface = false,
  dir: dirProp = "auto",
  locale,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
}: FunnelChartProps) {
  const messages = useMessages();
  const { variant: look, depth } = useFieldLook({});
  const language = useLocale();
  const tag = locale ?? language;
  const formatters = React.useMemo(() => createFormatters(tag), [tag]);
  const reduced = usePrefersReducedMotion();
  const play = animateProp && !reduced;
  const id = React.useId();
  const root = React.useRef<HTMLDivElement | null>(null);
  const ref = React.useRef<HTMLDivElement>(null);
  const [sz, setSz] = React.useState({ w: 0, h: 0 });
  const [internalHoveredIndex, setInternalHoveredIndex] = React.useState<number | null>(null);
  // The stage the keyboard is on, held while the pointer goes by.
  const [focusIndex, setFocusIndex] = React.useState<number | null>(null);
  const [announcement, setAnnouncement] = React.useState("");

  const [autoDir, setAutoDir] = React.useState<Direction>("ltr");
  useIsomorphicLayoutEffect(() => {
    if (dirProp !== "auto" || !root.current) return;
    setAutoDir(getComputedStyle(root.current).direction === "rtl" ? "rtl" : "ltr");
  }, [dirProp]);
  const dir: Direction = dirProp === "auto" ? autoDir : dirProp;
  const rtl = dir === "rtl";

  const isControlled = hoveredIndexProp !== undefined;
  const hoveredIndex = isControlled ? hoveredIndexProp : internalHoveredIndex;
  const setHoveredIndex = React.useCallback(
    (index: number | null) => {
      if (isControlled) {
        onHoverChange?.(index);
      } else {
        setInternalHoveredIndex(index);
      }
    },
    [isControlled, onHoverChange],
  );

  const measure = React.useCallback(() => {
    if (!ref.current) {
      return;
    }
    // Layout size, not `getBoundingClientRect`: a CSS-scaled ancestor (a dialog
    // that opens, a zoomed preview) would inflate the drawing past the box.
    const { offsetWidth: w, offsetHeight: h } = ref.current;
    if (w > 0 && h > 0) {
      setSz({ w, h });
    }
  }, []);

  React.useEffect(() => {
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    if (ref.current) {
      ro.observe(ref.current);
    }
    return () => ro.disconnect();
  }, [measure]);

  React.useEffect(() => {
    if (!ariaLabel && !ariaLabelledby) warnOnce("funnelChartNeedsName");
  }, [ariaLabel, ariaLabelledby]);

  const formatPercentage = formatPercentageProp ?? ((pct: number) => formatters.percent(pct / 100));
  const formatValue = formatValueProp ?? formatters.number;

  const n = data.length;
  const norms = funnelNorms(data.map((d) => d.value));
  const horiz = orientation === "horizontal";
  const { w: W, h: H } = sz;

  const segW = segmentLength(W, horiz ? n : 1, gap) || W;
  const segH = segmentLength(H, horiz ? 1 : n, gap) || H;

  // Resolve the grid config.
  const gridEnabled = gridProp !== false;
  const gridCfg = typeof gridProp === "object" ? gridProp : {};
  const showBands = gridEnabled && (gridCfg.bands ?? true);
  const bandColor = gridCfg.bandColor ?? "var(--muted)";
  const showGridLines = gridEnabled && (gridCfg.lines ?? true);
  const gridLineColor = gridCfg.lineColor ?? "var(--chart-grid, var(--border))";
  const gridLineOpacity = gridCfg.lineOpacity ?? 1;
  const gridLineWidth = gridCfg.lineWidth ?? 1;
  const gridInput = { count: n, width: W, height: H, gap, orientation, dir };

  // One color for every stage, unless a `palette` or `colors` gives each its own.
  const byPlace = palette !== undefined || colors !== undefined;
  // A chart token is drawn as the series color of its place; any other color is drawn as it is.
  const paint = (value: string | undefined, index: number) => {
    const slot = value === undefined ? null : seriesSlot(value);
    return slot === null
      ? resolveColor(value, index, palette)
      : resolveColor(undefined, slot, palette);
  };
  const colorOf = (stage: FunnelStage, index: number) => {
    const place = byPlace ? index : 0;
    const own = stage.gradient?.[0]?.color ?? stage.color ?? color;
    return paint(own ?? (colors?.length ? colors[place % colors.length] : undefined), place);
  };
  const gradientOf = (stage: FunnelStage) =>
    stage.gradient?.map((stop) => ({ offset: stop.offset, color: paint(stop.color, 0) }));

  const percentOf = (index: number) => (norms[index] ?? 0) * 100;
  const displayOf = (stage: FunnelStage) => stage.displayValue ?? formatValue(stage.value);

  // --- The keyboard: a focus on a stage, which lights it as the pointer does ---

  const showFocus = (next: number | null) => {
    setFocusIndex(next);
    setHoveredIndex(next);
    const stage = next === null ? undefined : data[next];
    setAnnouncement(
      stage && next !== null
        ? messages.chartPointAnnouncement(
            stage.label,
            next + 1,
            n,
            formatters.list([displayOf(stage), formatPercentage(percentOf(next))]),
          )
        : "",
    );
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      if (focusIndex === null) return;
      event.preventDefault();
      event.stopPropagation();
      showFocus(null);
      return;
    }
    const next = funnelMove(event.key, focusIndex, n, orientation, dir);
    if (next === null) return;
    event.preventDefault();
    showFocus(next);
  };

  const onFocus = (event: React.FocusEvent<HTMLDivElement>) => {
    // Only a keyboard arrival lights a stage: a click focuses the box too, and the pointer does the rest.
    if (n === 0 || focusIndex !== null) return;
    if (!event.currentTarget.matches(":focus-visible")) return;
    showFocus(0);
  };

  const onBlur = () => {
    if (focusIndex !== null) showFocus(null);
  };

  const summaryId = `${id}-summary`;
  const hintId = `${id}-hint`;

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <div
          ref={root}
          data-slot="funnel-chart"
          dir={dirProp === "auto" ? undefined : dirProp}
          className={cn(
            "ok-text relative w-full min-w-0",
            surface
              ? cn(
                  "rounded-(--ok-radius-surface-lg) border p-4 text-card-foreground",
                  SURFACE_LOOK[look],
                  depth && SURFACE_DEPTH[look],
                )
              : "text-foreground",
          )}
        >
          <div
            ref={ref}
            role="group"
            tabIndex={0}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledby}
            aria-describedby={`${summaryId} ${hintId}`}
            aria-roledescription={messages.chartRoleDescription}
            data-slot="funnel-chart-plot"
            data-orientation={orientation}
            className={cn(
              "ok-focus-ring relative w-full overflow-visible rounded-(--ok-radius-control) outline-transparent select-none",
              className,
            )}
            style={{
              aspectRatio: horiz ? "2.2 / 1" : "1 / 1.8",
              ...style,
            }}
            onKeyDown={onKeyDown}
            onFocus={onFocus}
            onBlur={onBlur}
          >
            {n === 0 ? (
              <div className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">
                {messages.chartNoData}
              </div>
            ) : null}
            {n > 0 && W > 0 && H > 0 ? (
              <div aria-hidden="true">
                {/* Grid layer: background bands */}
                {showBands && (
                  <svg
                    className="pointer-events-none absolute inset-0 h-full w-full"
                    preserveAspectRatio="none"
                    role="presentation"
                    viewBox={`0 0 ${W} ${H}`}
                  >
                    {gridBands(gridInput).map((band) => (
                      <rect
                        data-slot="funnel-chart-band"
                        fill={bandColor}
                        key={`band-${band.x}-${band.y}`}
                        {...band}
                      />
                    ))}
                  </svg>
                )}

                {/* Stages. Overflow stays visible so the hover growth is not clipped. */}
                <div
                  className={cn(
                    "absolute inset-0 flex overflow-visible",
                    horiz ? "flex-row" : "flex-col",
                  )}
                  style={{ gap }}
                >
                  {data.map((stage, i) => {
                    const normStart = norms[i] ?? 0;
                    const normEnd = norms[Math.min(i + 1, n - 1)] ?? 0;
                    const shared = {
                      color: colorOf(stage, i),
                      dimmed: hoveredIndex !== null && hoveredIndex !== i,
                      enterTransition,
                      gradientStops: gradientOf(stage),
                      hovered: hoveredIndex === i,
                      idPrefix: id,
                      index: i,
                      layers,
                      normEnd,
                      normStart,
                      play,
                      reduced,
                      renderPattern,
                      staggerDelay,
                      straight: edges === "straight",
                    };
                    return horiz ? (
                      <HSegment {...shared} fullH={H} key={stage.label} rtl={rtl} segW={segW} />
                    ) : (
                      <VSegment {...shared} fullW={W} key={stage.label} segH={segH} />
                    );
                  })}
                </div>

                {/* Grid lines, above the stages so they show */}
                {showGridLines && (
                  <svg
                    className="pointer-events-none absolute inset-0 h-full w-full"
                    preserveAspectRatio="none"
                    role="presentation"
                    viewBox={`0 0 ${W} ${H}`}
                  >
                    {gridLines(gridInput).map((line) => (
                      <line
                        data-slot="funnel-chart-grid-line"
                        key={`grid-${line.x1}-${line.y1}`}
                        stroke={gridLineColor}
                        strokeOpacity={gridLineOpacity}
                        strokeWidth={gridLineWidth}
                        {...line}
                      />
                    ))}
                  </svg>
                )}

                {/* Label overlays, one over each stage. They are the hover targets. */}
                {data.map((stage, i) => {
                  const posStyle: React.CSSProperties = horiz
                    ? {
                        insetInlineStart: (segW + gap) * i,
                        width: segW,
                        top: 0,
                        height: H,
                      }
                    : {
                        top: (segH + gap) * i,
                        height: segH,
                        insetInlineStart: 0,
                        width: W,
                      };

                  const isDimmed = hoveredIndex !== null && hoveredIndex !== i;

                  return (
                    <m.div
                      animate={{ opacity: isDimmed ? 0.4 : 1 }}
                      className="absolute cursor-pointer"
                      data-slot="funnel-chart-stage"
                      initial={false}
                      key={`lbl-${stage.label}`}
                      onMouseEnter={() => setHoveredIndex(i)}
                      onMouseLeave={() => setHoveredIndex(focusIndex)}
                      style={{ ...posStyle, zIndex: 20 }}
                      transition={{ type: "spring", stiffness: 300, damping: 24 }}
                    >
                      <SegmentLabel
                        align={labelAlign}
                        formatPercentage={formatPercentage}
                        formatValue={formatValue}
                        index={i}
                        isHorizontal={horiz}
                        layout={labelLayout}
                        orientation={labelOrientation}
                        pct={percentOf(i)}
                        play={play}
                        showLabels={showLabels}
                        showPercentage={showPercentage}
                        showValues={showValues}
                        stage={stage}
                        staggerDelay={staggerDelay}
                      />
                    </m.div>
                  );
                })}
              </div>
            ) : null}
            <div aria-atomic="true" aria-live="polite" className="sr-only" role="status">
              {announcement}
            </div>
          </div>
          <p className="sr-only" id={summaryId} suppressHydrationWarning>
            {messages.funnelChartSummary(n)}
          </p>
          <p className="sr-only" id={hintId}>
            {messages.funnelChartHint}
          </p>
          {n > 0 ? (
            <div className="sr-only">
              <table>
                <caption>{messages.chartDataTableCaption}</caption>
                <thead>
                  <tr>
                    <th scope="col">{messages.funnelChartStage}</th>
                    <th scope="col">{messages.funnelChartValue}</th>
                    <th scope="col">{messages.funnelChartShare}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map((stage, i) => (
                    <tr key={stage.label}>
                      <th scope="row">{stage.label}</th>
                      <td suppressHydrationWarning>{displayOf(stage)}</td>
                      <td suppressHydrationWarning>{formatPercentage(percentOf(i))}</td>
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

FunnelChart.displayName = "FunnelChart";

export { FunnelChart };
export type {
  FunnelChartProps,
  FunnelGradientStop,
  FunnelGridConfig,
  FunnelOrientation,
  FunnelStage,
};
