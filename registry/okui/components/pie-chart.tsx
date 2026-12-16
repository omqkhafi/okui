// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  LazyMotion,
  type MotionValue,
  type Transition,
  animate,
  domAnimation,
  motionValue,
  useMotionValue,
  useMotionValueEvent,
  useSpring,
  useTransform,
} from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";

import { useLocale, useMessages } from "@/hooks/okui/use-messages";
import {
  type ChartPalette,
  type DirProp,
  type Direction,
  chartLocale,
  createFormatters,
  keyMove,
  moveIndex,
  resolveColor,
  CHART_CENTER_CONTAINER_CLASS,
  CHART_CENTER_LABEL_CLASS,
  CHART_CENTER_VALUE_CLASS,
} from "@/lib/okui/chart-core";
import { usePrefersReducedMotion } from "@/lib/okui/chart-motion";
import { DURATION_MS, EASE_OUT } from "@/lib/okui/motion";
import {
  type PieArcData,
  type PieData,
  type PieStatFormat,
  type SliceTicks,
  DEFAULT_HOVER_OFFSET,
  DEFAULT_STAT_FORMAT,
  SWEEP_RAMP_TICKS,
  TICK_FALLOFF,
  TICK_WIDEN,
  arcPath,
  computeArcs,
  getSliceOffset,
  pieShare,
  polar,
  sliceTicks,
} from "@/lib/okui/pie-chart-core";
import { warnOnce } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";

const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

// --- Motion ----------------------------------------------------------------------------------------

/** Default clip-reveal easing for the enter of the charts. */
const DEFAULT_CHART_ENTER_TRANSITION: Transition = {
  type: "tween",
  duration: 1100 / 1000,
  ease: [0.85, 0, 0.15, 1],
};

/** The spring of a slice that lifts, grows or fades back. */
const SLICE_SPRING = { type: "spring", stiffness: 400, damping: 25 } as const;
/** Nothing moves for people who ask for less motion. */
const NO_MOTION = { duration: 0 } as const;

/** Drives 0 to 1 enter progress using the enter transition (spring or tween). */
function useMountProgress(
  enterTransition: Transition | undefined,
  delaySeconds: number,
  replayKey: number | string,
  reduced: boolean,
) {
  const progress = useMotionValue(0);
  const transitionRef = React.useRef(enterTransition);
  // The latest transition without restarting the enter tween on every new object identity. Declared
  // before the tween effect so it runs first.
  React.useEffect(() => {
    transitionRef.current = enterTransition;
  });

  // `replayKey` retriggers the enter when motion settings change.
  // oxlint-disable-next-line react-hooks/exhaustive-deps
  React.useEffect(() => {
    if (reduced) {
      progress.set(1);
      return;
    }
    progress.set(0);
    const controls = animate(progress, 1, {
      ...(transitionRef.current ?? DEFAULT_CHART_ENTER_TRANSITION),
      delay: delaySeconds,
    });
    return () => controls.stop();
  }, [delaySeconds, replayKey, progress, reduced]);

  return progress;
}

/**
 * True once a mount-progress motion value reaches 1. Use it to swap animated motion-value props for
 * static values after the enter completes: it drops the per-frame subscriptions during hover.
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

// --- Size ------------------------------------------------------------------------------------------

type ElementSize = { width: number; height: number };

const ZERO_SIZE: ElementSize = { width: 0, height: 0 };

const sameSize = (a: ElementSize, b: ElementSize) => a.width === b.width && a.height === b.height;

/**
 * The layout size of `element`, unaffected by CSS transforms. Fractional like a ResizeObserver's
 * `contentRect`, so the observer's first notification matches and does not trigger a second render.
 */
function readElementSize(element: HTMLElement): ElementSize {
  const style = getComputedStyle(element);
  const width = Number.parseFloat(style.width);
  const height = Number.parseFloat(style.height);
  return {
    width: Number.isFinite(width) ? width : element.clientWidth,
    height: Number.isFinite(height) ? height : element.clientHeight,
  };
}

/**
 * Tracks an element's size. The first measurement happens in a layout effect, so the sized render
 * commits before the browser paints its first frame. Later changes come from a ResizeObserver;
 * `debounceTime` coalesces bursts after an immediate leading update.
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

/**
 * Measures its parent and hands the size to its child, without an `overflow: hidden` layer, so
 * markers and strokes at the edge of the chart are not clipped.
 */
function ParentSize({
  children,
  className,
  debounceTime,
  style,
}: {
  children: (size: ElementSize) => React.ReactNode;
  className?: string;
  debounceTime?: number;
  style?: React.CSSProperties;
}) {
  const parentRef = React.useRef<HTMLDivElement>(null);
  const { width, height } = useElementSize(parentRef, debounceTime ?? 300);
  return (
    <div
      className={className}
      style={{ position: "relative", width: "100%", height: "100%", ...style }}
    >
      <div ref={parentRef} style={{ position: "absolute", inset: 0 }}>
        {children({ width, height })}
      </div>
    </div>
  );
}

// --- Rolling digits --------------------------------------------------------------------------------

// One character of a number that rolls when it changes: the old one slides up and out while the new
// one slides in from below, as the digits of a Countdown do. A character is known by its place from
// the end, so a value that gains a digit keeps the others where they are. Reduced motion replaces it
// at once.
const ROLL = {
  from: { transform: "translateY(70%)", opacity: 0 },
  to: { transform: "translateY(0%)", opacity: 1 },
  out: { transform: "translateY(-70%)", opacity: 0 },
} as const;

function RollCell({ char, reduced }: { char: string; reduced: boolean }) {
  const [shown, setShown] = React.useState<{ char: string; leaving: string | null; run: number }>({
    char,
    leaving: null,
    run: 0,
  });
  if (shown.char !== char) {
    setShown({
      char,
      leaving: reduced ? null : shown.char,
      run: shown.run + 1,
    });
  }
  const entering = React.useRef<HTMLSpanElement>(null);
  const leaving = React.useRef<HTMLSpanElement>(null);
  const run = shown.run;
  const away = shown.leaving !== null;
  React.useEffect(() => {
    if (run === 0 || reduced) return;
    const options = {
      duration: DURATION_MS.menu,
      easing: `cubic-bezier(${EASE_OUT.join(",")})`,
      fill: "both" as const,
    };
    entering.current?.animate?.([ROLL.from, ROLL.to], options);
    const out = leaving.current?.animate?.([ROLL.to, ROLL.out], options);
    if (out)
      out.onfinish = () =>
        setShown((state) => (state.run === run ? { ...state, leaving: null } : state));
    else setShown((state) => (state.run === run ? { ...state, leaving: null } : state));
  }, [run, away, reduced]);
  return (
    <span className="relative inline-grid overflow-hidden text-center">
      {shown.leaving !== null ? (
        <span
          ref={leaving}
          aria-hidden="true"
          className="col-start-1 row-start-1 block whitespace-pre"
        >
          {shown.leaving}
        </span>
      ) : null}
      <span ref={entering} className="col-start-1 row-start-1 block whitespace-pre">
        {char}
      </span>
    </span>
  );
}

// A number inside a text: its digits and the separators between them.
const NUMBER_RUN = /[0-9٠-٩][0-9٠-٩.,٫٬]*/g;

/**
 * A text whose numbers roll when they change: each digit and separator of a number slides out as the
 * next one slides in. The words around the numbers stay as they are, in the direction of the page,
 * so Arabic letters keep their shapes and their order. A number is read left to right in either
 * direction, and a digit is known by its place from the end of its number.
 */
function RollingText({ text, className }: { text: string; className?: string }) {
  const reduced = usePrefersReducedMotion();
  const parts: Array<{ text: string; number: boolean }> = [];
  let last = 0;
  for (const match of text.matchAll(NUMBER_RUN)) {
    if (match.index > last) parts.push({ text: text.slice(last, match.index), number: false });
    parts.push({ text: match[0], number: true });
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last), number: false });
  const numbers = parts.filter((part) => part.number).length;
  let seen = 0;
  return (
    <span data-slot="chart-roll" className={cn("inline-flex", className)}>
      {parts.map((part, index) => {
        if (!part.number) {
          return (
            <span key={`t${index}`} className="whitespace-pre">
              {part.text}
            </span>
          );
        }
        const fromEnd = numbers - 1 - seen;
        seen += 1;
        const chars = [...part.text];
        return (
          <bdi key={`n${fromEnd}`} dir="ltr" className="inline-flex">
            {chars.map((char, at) => (
              <RollCell key={chars.length - at} char={char} reduced={reduced} />
            ))}
          </bdi>
        );
      })}
    </span>
  );
}

// --- Context ---------------------------------------------------------------------------------------

type PieHoverContextValue = {
  hoveredIndex: number | null;
  setHoveredIndex: (index: number | null) => void;
};

type PieStableContextValue = {
  // Data
  data: PieData[];
  arcs: PieArcData[];

  // Dimensions
  size: number;
  center: number;
  outerRadius: number;
  innerRadius: number;
  padAngle: number;
  cornerRadius: number;

  // Hover effect
  hoverOffset: number;

  // Animation state
  animationKey: number;
  isLoaded: boolean;
  enterTransition?: Transition;
  enterStaggerScale: number;
  /** True when the person asked for less motion. */
  reduced: boolean;

  // Container ref for portals
  containerRef: React.RefObject<HTMLDivElement | null>;

  // Computed values
  totalValue: number;

  // Get color for a slice index
  getColor: (index: number) => string;

  // Get fill for a slice index (supports patterns and gradients)
  getFill: (index: number) => string;

  /** The language of the numbers: a BCP 47 tag. */
  locale: string;
  /** True when the chart runs in an RTL page: the slices sweep counterclockwise. */
  rtl: boolean;
};

type PieContextValue = PieStableContextValue & PieHoverContextValue;

const PieStableContext = React.createContext<PieStableContextValue | null>(null);
const PieHoverContext = React.createContext<PieHoverContextValue | null>(null);

function PieProvider({ children, value }: { children: React.ReactNode; value: PieContextValue }) {
  const stable = React.useMemo<PieStableContextValue>(
    () => ({
      data: value.data,
      arcs: value.arcs,
      size: value.size,
      center: value.center,
      outerRadius: value.outerRadius,
      innerRadius: value.innerRadius,
      padAngle: value.padAngle,
      cornerRadius: value.cornerRadius,
      hoverOffset: value.hoverOffset,
      animationKey: value.animationKey,
      isLoaded: value.isLoaded,
      enterTransition: value.enterTransition,
      enterStaggerScale: value.enterStaggerScale,
      reduced: value.reduced,
      containerRef: value.containerRef,
      totalValue: value.totalValue,
      getColor: value.getColor,
      getFill: value.getFill,
      locale: value.locale,
      rtl: value.rtl,
    }),
    [
      value.data,
      value.arcs,
      value.size,
      value.center,
      value.outerRadius,
      value.innerRadius,
      value.padAngle,
      value.cornerRadius,
      value.hoverOffset,
      value.animationKey,
      value.isLoaded,
      value.enterTransition,
      value.enterStaggerScale,
      value.reduced,
      value.containerRef,
      value.totalValue,
      value.getColor,
      value.getFill,
      value.locale,
      value.rtl,
    ],
  );

  const hover = React.useMemo<PieHoverContextValue>(
    () => ({
      hoveredIndex: value.hoveredIndex,
      setHoveredIndex: value.setHoveredIndex,
    }),
    [value.hoveredIndex, value.setHoveredIndex],
  );

  return (
    <PieStableContext.Provider value={stable}>
      <PieHoverContext.Provider value={hover}>{children}</PieHoverContext.Provider>
    </PieStableContext.Provider>
  );
}

function usePieStable(): PieStableContextValue {
  const context = React.useContext(PieStableContext);
  if (!context) {
    throw new Error(
      "usePieStable must be used within a PieProvider. Make sure your component is wrapped in <PieChart>.",
    );
  }
  return context;
}

function usePieHover(): PieHoverContextValue {
  const context = React.useContext(PieHoverContext);
  if (!context) {
    throw new Error(
      "usePieHover must be used within a PieProvider. Make sure your component is wrapped in <PieChart>.",
    );
  }
  return context;
}

function usePie(): PieContextValue {
  return { ...usePieStable(), ...usePieHover() };
}

/**
 * The geometry of a polar chart for children that paint relative to it, such as
 * `DitherPattern kind="radial"`. Coordinates are centred: the chart draws its arcs around (0, 0).
 */
type PolarFrame = {
  outerRadius: number;
  innerRadius: number;
  /** Where arcs start, radians (0 = 12 o'clock, clockwise). */
  startAngle: number;
};

const PolarFrameContext = React.createContext<PolarFrame | null>(null);

function usePolarFrame(): PolarFrame | null {
  return React.useContext(PolarFrameContext);
}

// --- PieChart --------------------------------------------------------------------------------------

type PieChartProps = {
  /** The data array. Each item is a slice. */
  data: PieData[];
  /** The chart size in pixels. Without it, the chart takes the size of its parent. */
  size?: number;
  /** The inner radius for donut charts. 0 for a solid pie. */
  innerRadius?: number;
  /** The padding angle between slices, in radians. 0 by default. */
  padAngle?: number;
  /** The corner radius for rounded slice edges. 0 by default. */
  cornerRadius?: number;
  /** The start angle in radians. -PI/2 (9 o'clock, the start edge) by default. In an RTL page the sweep is mirrored. */
  startAngle?: number;
  /** The end angle in radians. 3*PI/2 (a full circle from -PI/2) by default. */
  endAngle?: number;
  /** An additional class name for the container. */
  className?: string;
  /** Controlled hover state: the index of the hovered slice. */
  hoveredIndex?: number | null;
  /** Called when the hovered slice changes, by the pointer or by the keyboard. */
  onHoverChange?: (index: number | null) => void;
  /**
   * The hover offset in pixels for slice hover effects. It also sets the padding around the chart
   * that keeps a hovered slice from being clipped. 10 by default.
   */
  hoverOffset?: number;
  /** Child components: `PieSlice`, `PieCenter`, `PieTicks`, patterns, gradients and so on. */
  children: React.ReactNode;
  /** The transition of the slice enter animation. */
  enterTransition?: Transition;
  /** Scales the stagger delays of the slices. 1 by default. */
  enterStaggerScale?: number;
  /** The colors a slice takes when it has no `color`. `theme` is the theme's chart colors. */
  palette?: ChartPalette;
  /** Your own slice colors by place, any CSS color or `chart-1` to `chart-5`. They win over `palette`. */
  colors?: readonly string[];
  /** How a value is written in the table and in what is announced. A number by default. */
  format?: (value: number) => string;
  /** What the chart is called in the one-line summary a screen reader is given. "Pie chart" or "Donut chart" by default. */
  name?: string;
  /** `auto` follows the page. `ltr` and `rtl` force a direction. */
  dir?: DirProp;
  /** The language of the numbers. The page's by default. */
  locale?: string;
  /** The name of the chart. This or `aria-labelledby` is required. */
  "aria-label"?: string;
  "aria-labelledby"?: string;
};

type PieChartInnerProps = Required<
  Pick<
    PieChartProps,
    | "data"
    | "innerRadius"
    | "padAngle"
    | "cornerRadius"
    | "startAngle"
    | "endAngle"
    | "hoverOffset"
    | "children"
    | "enterStaggerScale"
  >
> &
  Pick<
    PieChartProps,
    | "hoveredIndex"
    | "onHoverChange"
    | "enterTransition"
    | "palette"
    | "colors"
    | "format"
    | "name"
    | "aria-label"
    | "aria-labelledby"
  > & {
    width: number;
    height: number;
    rtl: boolean;
    locale: string;
    containerRef: React.RefObject<HTMLDivElement | null>;
  };

// A helper to check if a child is a PieCenter component
function isPieCenter(child: React.ReactNode): boolean {
  return (
    React.isValidElement(child) &&
    typeof child.type === "function" &&
    ((child.type as { displayName?: string }).displayName === "PieCenter" ||
      (child.type as { name?: string }).name === "PieCenter")
  );
}

// A helper to check if a component is a gradient or pattern definition
function isDefsComponent(child: React.ReactElement): boolean {
  const displayName =
    (child.type as { displayName?: string })?.displayName ||
    (child.type as { name?: string })?.name ||
    "";
  return (
    displayName.includes("Gradient") ||
    displayName.includes("Pattern") ||
    displayName === "LinearGradient" ||
    displayName === "RadialGradient"
  );
}

// A dither of the polar kinds takes its radius, its inner radius and its start angle from the chart
// it is in, unless it is given its own. Names do not survive a minifier, so it is told by its props.
function withPolarFrame(child: React.ReactElement, frame: PolarFrame): React.ReactElement {
  const props = child.props as {
    kind?: string;
    radius?: number;
    innerRadius?: number;
    startAngle?: number;
  };
  if (typeof child.type !== "function") return child;
  if (props.kind !== "radial" && props.kind !== "angular") return child;
  return React.cloneElement(child as React.ReactElement<Record<string, unknown>>, {
    radius: props.radius ?? frame.outerRadius,
    innerRadius: props.innerRadius ?? frame.innerRadius,
    startAngle: props.startAngle ?? frame.startAngle,
  });
}

function isPolarPattern(child: React.ReactElement): boolean {
  const kind = (child.props as { kind?: string }).kind;
  return typeof child.type === "function" && (kind === "radial" || kind === "angular");
}

function PieChartInner(props: PieChartInnerProps & { width: number; height: number }) {
  const size = Math.min(props.width, props.height);

  if (size < 10) {
    return null;
  }

  return <PieChartCore {...props} />;
}

const PieChartCore = React.memo(function PieChartCore({
  width,
  height,
  data,
  innerRadius: innerRadiusProp,
  padAngle,
  cornerRadius,
  startAngle,
  endAngle,
  hoverOffset,
  children,
  containerRef,
  hoveredIndex: hoveredIndexProp,
  onHoverChange,
  enterTransition,
  enterStaggerScale,
  palette,
  colors,
  format: formatProp,
  name,
  rtl,
  locale,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
}: PieChartInnerProps) {
  const messages = useMessages();
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const summaryId = `${id}-summary`;
  const hintId = `${id}-hint`;
  const formatters = React.useMemo(() => createFormatters(locale), [locale]);
  const format = formatProp ?? formatters.number;

  const [internalHoveredIndex, setInternalHoveredIndex] = React.useState<number | null>(null);
  const [animationKey] = React.useState(0);
  const [isLoaded, setIsLoaded] = React.useState(false);
  // Who moved the active slice: only the keyboard is announced, the pointer shows it.
  const [source, setSource] = React.useState<"pointer" | "keyboard">("pointer");

  // Use controlled or uncontrolled hover state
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
  const setPointerIndex = React.useCallback(
    (index: number | null) => {
      setSource("pointer");
      setHoveredIndex(index);
    },
    [setHoveredIndex],
  );

  // Use the smaller dimension to ensure the chart fits
  const size = Math.min(width, height);
  const center = size / 2;

  // Calculate radii with padding based on hover offset to prevent clipping
  const padding = hoverOffset;
  const outerRadius = center - padding;
  const innerRadius = innerRadiusProp;

  // Calculate total value
  const totalValue = React.useMemo(() => data.reduce((sum, d) => sum + d.value, 0), [data]);

  // Get color for a slice index
  const getColor = React.useCallback(
    (index: number) => resolveColor(data[index]?.color, index, palette, colors),
    [data, palette, colors],
  );

  // Get fill for a slice index (supports patterns and gradients)
  const getFill = React.useCallback(
    (index: number) => {
      const item = data[index];
      // Check for explicit fill (pattern or gradient URL)
      if (item?.fill) {
        return item.fill;
      }
      // Fall back to color
      return getColor(index);
    },
    [data, getColor],
  );

  // Compute arcs using the d3-shape pie
  const arcs = React.useMemo(
    () => computeArcs(data, startAngle, endAngle, padAngle),
    [data, startAngle, endAngle, padAngle],
  );

  // Replay enter when motion settings change. The reset is adjusted during render ("store previous
  // props in state") instead of setState in an effect.
  const [enterKey, setEnterKey] = React.useState({
    enterTransition,
    enterStaggerScale,
  });
  if (
    enterKey.enterTransition !== enterTransition ||
    enterKey.enterStaggerScale !== enterStaggerScale
  ) {
    setEnterKey({ enterTransition, enterStaggerScale });
    setIsLoaded(false);
  }

  // oxlint-disable-next-line react-hooks/exhaustive-deps
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoaded(true);
    }, 100);
    return () => clearTimeout(timer);
  }, [enterTransition, enterStaggerScale]);

  // The frame a polar pattern reads, and the children split into categories.
  const polarFrame = React.useMemo<PolarFrame>(
    () => ({ outerRadius, innerRadius, startAngle }),
    [innerRadius, outerRadius, startAngle],
  );
  const { svgChildren, centerChildren, defsChildren } = React.useMemo(() => {
    const svgNodes: React.ReactNode[] = [];
    const centerNodes: React.ReactNode[] = [];
    const defsNodes: React.ReactElement[] = [];

    // `toArray` gives every child a key, so parts written one by one render as a list without a warning.
    React.Children.toArray(children).forEach((child) => {
      if (!React.isValidElement(child)) {
        svgNodes.push(child);
        return;
      }

      if (isPieCenter(child)) {
        centerNodes.push(child);
      } else if (isDefsComponent(child) || isPolarPattern(child)) {
        defsNodes.push(withPolarFrame(child, polarFrame));
      } else {
        svgNodes.push(child);
      }
    });

    return {
      svgChildren: svgNodes,
      centerChildren: centerNodes,
      defsChildren: defsNodes,
    };
  }, [children, polarFrame]);

  const contextValue: PieContextValue = React.useMemo(
    () => ({
      data,
      arcs,
      size,
      center,
      outerRadius,
      innerRadius,
      padAngle,
      cornerRadius,
      hoverOffset,
      hoveredIndex,
      setHoveredIndex: setPointerIndex,
      animationKey,
      isLoaded,
      enterTransition,
      enterStaggerScale,
      reduced,
      containerRef,
      totalValue,
      getColor,
      getFill,
      locale,
      rtl,
    }),
    [
      data,
      arcs,
      size,
      center,
      outerRadius,
      innerRadius,
      padAngle,
      cornerRadius,
      hoverOffset,
      hoveredIndex,
      setPointerIndex,
      animationKey,
      isLoaded,
      enterTransition,
      enterStaggerScale,
      reduced,
      containerRef,
      totalValue,
      getColor,
      getFill,
      locale,
      rtl,
    ],
  );

  // --- The keyboard and what a screen reader gets ---

  function onFocus(event: React.FocusEvent<HTMLDivElement>) {
    // Only a keyboard arrival lights a slice: a click focuses the box too, and the pointer does the rest.
    if (!event.currentTarget.matches(":focus-visible") || data.length === 0) return;
    setSource("keyboard");
    setHoveredIndex(hoveredIndex ?? 0);
  }
  function onBlur() {
    if (source === "keyboard" && hoveredIndex !== null) setHoveredIndex(null);
  }
  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      if (hoveredIndex !== null) {
        setSource("keyboard");
        setHoveredIndex(null);
      }
      return;
    }
    const move = keyMove(event.key, rtl ? "rtl" : "ltr");
    if (!move || data.length === 0) return;
    event.preventDefault();
    setSource("keyboard");
    setHoveredIndex(moveIndex(hoveredIndex, move, data.length));
  }

  const kindName = name ?? (innerRadius > 0 ? messages.donutChartName : messages.pieChartName);
  const summary = messages.pieChartSummary(kindName, data.length, format(totalValue));
  const active = source === "keyboard" && hoveredIndex !== null ? data[hoveredIndex] : undefined;
  const announcement =
    active && hoveredIndex !== null
      ? messages.chartPointAnnouncement(
          active.label,
          hoveredIndex + 1,
          data.length,
          formatters.list([
            format(active.value),
            formatters.percent(totalValue > 0 ? active.value / totalValue : 0),
          ]),
        )
      : "";

  React.useEffect(() => {
    if (!ariaLabel && !ariaLabelledby) warnOnce("pieChartNeedsName");
  }, [ariaLabel, ariaLabelledby]);

  // Use CSS Grid stacking to layer SVG and HTML content. This avoids Safari's foreignObject
  // rendering bugs.
  return (
    <PieProvider value={contextValue}>
      <PolarFrameContext.Provider value={polarFrame}>
        <div
          className="ok-focus-ring grid rounded-full outline-transparent"
          data-slot="pie-chart-plot"
          role="group"
          aria-roledescription={messages.chartRoleDescription}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledby}
          aria-describedby={`${summaryId} ${hintId}`}
          tabIndex={0}
          onFocus={onFocus}
          onBlur={onBlur}
          onKeyDown={onKeyDown}
          style={{
            gridTemplateColumns: "1fr",
            gridTemplateRows: "1fr",
            width: size,
            height: size,
          }}
        >
          {/* SVG layer with pie slices */}
          <svg
            aria-hidden="true"
            focusable="false"
            height={size}
            style={{
              gridArea: "1 / 1",
              // No `paint` containment: it clips hover glow at the svg box.
              contain: "layout style",
              overflow: "visible",
            }}
            width={size}
          >
            {/* Defs for patterns and gradients */}
            {defsChildren.length > 0 && <defs>{defsChildren}</defs>}

            {/* In an RTL page the whole drawing is mirrored: the slices start at the end
                of the page and sweep counterclockwise, the pop-out and the ticks follow. */}
            <g transform={`translate(${center}, ${center})${rtl ? " scale(-1, 1)" : ""}`}>
              {svgChildren}
            </g>
          </svg>

          {/* HTML layer with center content, stacked on top via grid */}
          {centerChildren.length > 0 && (
            <div
              aria-hidden="true"
              className="pointer-events-none flex items-center justify-center"
              style={{ gridArea: "1 / 1" }}
            >
              {centerChildren}
            </div>
          )}

          {/* The numbers of the pie as words, which a screen reader reaches without the pointer. */}
          <p id={summaryId} className="sr-only" suppressHydrationWarning>
            {summary}
          </p>
          <p id={hintId} className="sr-only">
            {messages.pieChartHint}
          </p>
          <div role="status" aria-live="polite" className="sr-only">
            {announcement}
          </div>
          <div className="sr-only">
            <table>
              <caption>{messages.chartDataTableCaption}</caption>
              <thead>
                <tr>
                  <th scope="col">{messages.pieChartSlice}</th>
                  <th scope="col">{messages.pieChartValue}</th>
                  <th scope="col">{messages.pieChartShare}</th>
                </tr>
              </thead>
              <tbody>
                {data.map((item, index) => (
                  <tr key={`${item.label}-${index}`}>
                    <th scope="row">{item.label}</th>
                    <td>{format(item.value)}</td>
                    <td>{formatters.percent(totalValue > 0 ? item.value / totalValue : 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </PolarFrameContext.Provider>
    </PieProvider>
  );
}, pieChartCorePropsEqual);

function pieChartCorePropsEqual(prev: PieChartInnerProps, next: PieChartInnerProps): boolean {
  return (
    prev.width === next.width &&
    prev.height === next.height &&
    prev.data === next.data &&
    prev.innerRadius === next.innerRadius &&
    prev.padAngle === next.padAngle &&
    prev.cornerRadius === next.cornerRadius &&
    prev.startAngle === next.startAngle &&
    prev.endAngle === next.endAngle &&
    prev.hoverOffset === next.hoverOffset &&
    prev.hoveredIndex === next.hoveredIndex &&
    prev.onHoverChange === next.onHoverChange &&
    prev.enterTransition === next.enterTransition &&
    prev.enterStaggerScale === next.enterStaggerScale &&
    prev.palette === next.palette &&
    prev.colors === next.colors &&
    prev.format === next.format &&
    prev.name === next.name &&
    prev.rtl === next.rtl &&
    prev.locale === next.locale &&
    prev["aria-label"] === next["aria-label"] &&
    prev["aria-labelledby"] === next["aria-labelledby"] &&
    prev.children === next.children
  );
}

/**
 * A pie or donut chart, composed of parts: `PieSlice` for each slice (or `PieTicks` for a ring of
 * ticks), `PieCenter` for the figure in the hole, patterns and gradients. Slices start at the start
 * edge and sweep clockwise, so an RTL page mirrors them and runs them counterclockwise. The chart is
 * one tab stop: the arrow keys move between slices and each one is read out, and a table of every
 * value stays in the page for a screen reader.
 */
function PieChart({
  data,
  size: fixedSize,
  innerRadius = 0,
  padAngle = 0,
  cornerRadius = 0,
  startAngle = -Math.PI / 2,
  endAngle = (3 * Math.PI) / 2,
  className = "",
  hoveredIndex,
  onHoverChange,
  hoverOffset = DEFAULT_HOVER_OFFSET,
  enterTransition,
  enterStaggerScale = 1,
  palette = "theme",
  colors,
  format,
  name,
  dir: dirProp = "auto",
  locale: localeProp,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  children,
}: PieChartProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const language = useLocale();
  const locale = localeProp ?? language;

  const [autoDir, setAutoDir] = React.useState<Direction>("ltr");
  useIsoLayoutEffect(() => {
    if (dirProp !== "auto" || !containerRef.current) return;
    setAutoDir(getComputedStyle(containerRef.current).direction === "rtl" ? "rtl" : "ltr");
  }, [dirProp]);
  const rtl = (dirProp === "auto" ? autoDir : dirProp) === "rtl";
  const dirAttribute = dirProp === "auto" ? undefined : dirProp;

  const inner = (width: number, height: number) => (
    <PieChartInner
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledby}
      colors={colors}
      containerRef={containerRef}
      cornerRadius={cornerRadius}
      data={data}
      endAngle={endAngle}
      enterStaggerScale={enterStaggerScale}
      enterTransition={enterTransition}
      format={format}
      height={height}
      hoveredIndex={hoveredIndex}
      hoverOffset={hoverOffset}
      innerRadius={innerRadius}
      locale={locale}
      name={name}
      onHoverChange={onHoverChange}
      padAngle={padAngle}
      palette={palette}
      rtl={rtl}
      startAngle={startAngle}
      width={width}
    >
      {children}
    </PieChartInner>
  );

  // If a fixed size is given, use it directly
  if (fixedSize) {
    return (
      <LazyMotion features={domAnimation}>
        <div
          className={cn("relative flex items-center justify-center", className)}
          data-slot="pie-chart"
          dir={dirAttribute}
          ref={containerRef}
          style={{ width: fixedSize, height: fixedSize }}
        >
          {inner(fixedSize, fixedSize)}
        </div>
      </LazyMotion>
    );
  }

  // Otherwise use ParentSize for responsive sizing
  return (
    <LazyMotion features={domAnimation}>
      <div
        className={cn("relative aspect-square w-full", className)}
        data-slot="pie-chart"
        dir={dirAttribute}
        ref={containerRef}
      >
        <ParentSize debounceTime={10}>{({ width, height }) => inner(width, height)}</ParentSize>
      </div>
    </LazyMotion>
  );
}

PieChart.displayName = "PieChart";

// --- PieSlice --------------------------------------------------------------------------------------

// Every `m.path` below uses `initial={false}`: Motion cannot read `opacity` or `d` back from an SVG
// path, so without it the first frame animates from `undefined` (a console warning and an invalid
// `d="undefined"` attribute).

/** Hover effect types. */
type PieSliceHoverEffect = "translate" | "grow" | "none";

type PieSliceProps = {
  /** The index of the slice in the data array. */
  index: number;
  /** Optional color override. It falls back to the data color or the palette. */
  color?: string;
  /** Optional fill override for patterns and gradients, such as `url(#patternId)`. */
  fill?: string;
  /** Animate the slice on mount. True by default. */
  animate?: boolean;
  /** Show a glow on hover. False by default. */
  showGlow?: boolean;
  /**
   * The hover effect. `translate` by default.
   * - `translate`: the slice moves outward along its radial axis.
   * - `grow`: the slice extends its outer radius.
   * - `none`: no hover animation.
   */
  hoverEffect?: PieSliceHoverEffect;
  /** The distance in pixels of the hover effect (the translation or the growth). The PieChart's `hoverOffset` by default. */
  hoverOffset?: number;
  /** An additional CSS class. */
  className?: string;
};

type AnimatedSliceProps = {
  index: number;
  innerRadius: number;
  outerRadius: number;
  startAngle: number;
  endAngle: number;
  cornerRadius: number;
  padAngle: number;
  fill: string;
  color: string;
  isHovered: boolean;
  isFaded: boolean;
  animationKey: number;
  showGlow: boolean;
  hoverOffset: number;
};

function AnimatedSliceTranslate({
  index,
  innerRadius,
  outerRadius,
  startAngle,
  endAngle,
  cornerRadius,
  padAngle,
  fill,
  color,
  isHovered,
  isFaded,
  animationKey,
  showGlow,
  hoverOffset,
}: AnimatedSliceProps) {
  const {
    enterTransition,
    enterStaggerScale,
    animationKey: pieAnimationKey,
    reduced,
  } = usePieStable();
  const animationDelay = (0.1 + index * 0.08) * enterStaggerScale;
  const mountProgress = useMountProgress(enterTransition, animationDelay, pieAnimationKey, reduced);
  const enterComplete = useEnterComplete(mountProgress);

  const animatedPath = useTransform(mountProgress, (mount) => {
    const currentEndAngle = startAngle + (endAngle - startAngle) * mount;
    if (currentEndAngle <= startAngle + 0.01) {
      return "";
    }
    return arcPath(innerRadius, outerRadius, startAngle, currentEndAngle, cornerRadius, padAngle);
  });

  const offset = getSliceOffset(startAngle, endAngle, hoverOffset);
  const glowColor = color;
  const hitboxPath = arcPath(
    innerRadius,
    outerRadius,
    startAngle,
    endAngle,
    cornerRadius,
    padAngle,
  );
  const transition = reduced
    ? NO_MOTION
    : {
        opacity: { duration: 0.15 },
        x: SLICE_SPRING,
        y: SLICE_SPRING,
      };

  if (enterComplete) {
    const shouldTranslate = isHovered;
    return (
      <m.path
        animate={{
          opacity: isFaded ? 0.4 : 1,
          x: shouldTranslate ? offset.x : 0,
          y: shouldTranslate ? offset.y : 0,
        }}
        d={hitboxPath}
        fill={fill}
        initial={false}
        pointerEvents="none"
        style={{
          filter:
            showGlow && isHovered ? `drop-shadow(0 0 var(--ok-chart-glow) ${glowColor})` : "none",
        }}
        transition={transition}
      />
    );
  }

  return (
    <m.path
      animate={{
        opacity: isFaded ? 0.4 : 1,
        x: isHovered ? offset.x : 0,
        y: isHovered ? offset.y : 0,
      }}
      d={animatedPath}
      fill={fill}
      initial={false}
      key={`slice-${animationKey}-${index}`}
      pointerEvents="none"
      style={{
        filter:
          showGlow && isHovered ? `drop-shadow(0 0 var(--ok-chart-glow) ${glowColor})` : "none",
      }}
      transition={transition}
    />
  );
}

function AnimatedSliceGrow({
  index,
  innerRadius,
  outerRadius,
  startAngle,
  endAngle,
  cornerRadius,
  padAngle,
  fill,
  color,
  isHovered,
  isFaded,
  animationKey,
  showGlow,
  hoverOffset,
}: AnimatedSliceProps) {
  const {
    enterTransition,
    enterStaggerScale,
    animationKey: pieAnimationKey,
    reduced,
  } = usePieStable();
  const animationDelay = (0.1 + index * 0.08) * enterStaggerScale;
  const mountProgress = useMountProgress(enterTransition, animationDelay, pieAnimationKey, reduced);
  const enterComplete = useEnterComplete(mountProgress);

  const growSpring = useSpring(outerRadius, {
    stiffness: SLICE_SPRING.stiffness,
    damping: SLICE_SPRING.damping,
  });

  React.useEffect(() => {
    const target = isHovered ? outerRadius + hoverOffset : outerRadius;
    if (reduced) growSpring.jump(target);
    else growSpring.set(target);
  }, [isHovered, hoverOffset, outerRadius, growSpring, reduced]);

  const animatedPath = useTransform([mountProgress, growSpring], ([mount, currentOuterRadius]) => {
    const currentEndAngle = startAngle + (endAngle - startAngle) * (mount as number);
    if (currentEndAngle <= startAngle + 0.01) {
      return "";
    }
    return arcPath(
      innerRadius,
      currentOuterRadius as number,
      startAngle,
      currentEndAngle,
      cornerRadius,
      padAngle,
    );
  });

  const glowColor = color;
  const grownOuterRadius = isHovered ? outerRadius + hoverOffset : outerRadius;
  const grownPath = arcPath(
    innerRadius,
    grownOuterRadius,
    startAngle,
    endAngle,
    cornerRadius,
    padAngle,
  );

  if (enterComplete) {
    return (
      <m.path
        animate={{
          opacity: isFaded ? 0.4 : 1,
          d: grownPath,
        }}
        d={grownPath}
        fill={fill}
        initial={false}
        pointerEvents="none"
        style={{
          filter:
            showGlow && isHovered ? `drop-shadow(0 0 var(--ok-chart-glow) ${glowColor})` : "none",
        }}
        transition={reduced ? NO_MOTION : { opacity: { duration: 0.15 }, d: SLICE_SPRING }}
      />
    );
  }

  return (
    <m.path
      animate={{
        opacity: isFaded ? 0.4 : 1,
      }}
      d={animatedPath}
      fill={fill}
      initial={false}
      key={`slice-${animationKey}-${index}`}
      pointerEvents="none"
      style={{
        filter:
          showGlow && isHovered ? `drop-shadow(0 0 var(--ok-chart-glow) ${glowColor})` : "none",
      }}
      transition={reduced ? NO_MOTION : { opacity: { duration: 0.15 } }}
    />
  );
}

const PieSlice = React.memo(function PieSlice({
  index,
  color: colorProp,
  fill: fillProp,
  animate: animateOnMount = true,
  showGlow = false,
  hoverEffect = "translate",
  hoverOffset: hoverOffsetProp,
}: PieSliceProps) {
  const {
    arcs,
    innerRadius,
    outerRadius,
    cornerRadius,
    hoverOffset: contextHoverOffset,
    animationKey,
    reduced,
    getColor,
    getFill,
  } = usePieStable();
  const { hoveredIndex, setHoveredIndex } = usePieHover();

  // Use the prop if provided, otherwise the context value
  const hoverOffset = hoverOffsetProp ?? contextHoverOffset;

  const arcData = arcs[index];
  if (!arcData) {
    return null;
  }

  const color = colorProp ? resolveColor(colorProp, index) : getColor(index);
  const fill = fillProp || getFill(index);

  const isHovered = hoveredIndex === index;
  const isFaded = hoveredIndex !== null && hoveredIndex !== index;

  // Values for the non-animated (static) paths
  const offset = getSliceOffset(arcData.startAngle, arcData.endAngle, hoverOffset);

  // The static hitbox path (always uses the base outer radius)
  const hitboxPath = arcPath(
    innerRadius,
    outerRadius,
    arcData.startAngle,
    arcData.endAngle,
    cornerRadius,
    arcData.padAngle,
  );

  // The visible path for the grow effect
  const grownOuterRadius = isHovered ? outerRadius + hoverOffset : outerRadius;
  const grownPath = arcPath(
    innerRadius,
    grownOuterRadius,
    arcData.startAngle,
    arcData.endAngle,
    cornerRadius,
    arcData.padAngle,
  );

  // Render the animated slice based on the effect type
  const renderAnimatedSlice = () => {
    if (hoverEffect === "grow") {
      return (
        <AnimatedSliceGrow
          animationKey={animationKey}
          color={color}
          cornerRadius={cornerRadius}
          endAngle={arcData.endAngle}
          fill={fill}
          hoverOffset={hoverOffset}
          index={index}
          innerRadius={innerRadius}
          isFaded={isFaded}
          isHovered={isHovered}
          outerRadius={outerRadius}
          padAngle={arcData.padAngle}
          showGlow={showGlow}
          startAngle={arcData.startAngle}
        />
      );
    }

    // Default: the translate effect (also covers "none" with hoverOffset=0)
    return (
      <AnimatedSliceTranslate
        animationKey={animationKey}
        color={color}
        cornerRadius={cornerRadius}
        endAngle={arcData.endAngle}
        fill={fill}
        hoverOffset={hoverEffect === "none" ? 0 : hoverOffset}
        index={index}
        innerRadius={innerRadius}
        isFaded={isFaded}
        isHovered={isHovered}
        outerRadius={outerRadius}
        padAngle={arcData.padAngle}
        showGlow={showGlow}
        startAngle={arcData.startAngle}
      />
    );
  };

  // Render the static (non-animated) slice
  const renderStaticSlice = () => {
    if (hoverEffect === "grow") {
      return (
        <m.path
          animate={{
            opacity: isFaded ? 0.4 : 1,
            d: grownPath,
          }}
          d={hitboxPath}
          fill={fill}
          initial={false}
          pointerEvents="none"
          style={{
            filter:
              showGlow && isHovered ? `drop-shadow(0 0 var(--ok-chart-glow) ${color})` : "none",
          }}
          transition={reduced ? NO_MOTION : { opacity: { duration: 0.15 }, d: SLICE_SPRING }}
        />
      );
    }

    // Default: the translate effect
    const shouldTranslate = hoverEffect !== "none" && isHovered;
    const translateX = shouldTranslate ? offset.x : 0;
    const translateY = shouldTranslate ? offset.y : 0;

    return (
      <m.path
        animate={{
          opacity: isFaded ? 0.4 : 1,
          x: translateX,
          y: translateY,
        }}
        d={hitboxPath}
        fill={fill}
        initial={false}
        pointerEvents="none"
        style={{
          filter: showGlow && isHovered ? `drop-shadow(0 0 var(--ok-chart-glow) ${color})` : "none",
        }}
        transition={
          reduced ? NO_MOTION : { opacity: { duration: 0.15 }, x: SLICE_SPRING, y: SLICE_SPRING }
        }
      />
    );
  };

  return (
    <g style={{ cursor: "pointer" }}>
      {/* An invisible hitbox: it stays in place and handles hover events. */}
      <path
        d={hitboxPath}
        fill="transparent"
        onMouseEnter={() => setHoveredIndex(index)}
        onMouseLeave={() => setHoveredIndex(null)}
      />

      {/* The visible slice: it animates by the hover effect and takes no pointer events. */}
      {animateOnMount ? renderAnimatedSlice() : renderStaticSlice()}
    </g>
  );
});

PieSlice.displayName = "PieSlice";

// --- The center ------------------------------------------------------------------------------------

type ChartStatFlowProps = {
  value: number;
  label: string;
  formatOptions?: PieStatFormat;
  prefix?: string;
  suffix?: string;
  valueClassName?: string;
  labelClassName?: string;
  icon?: React.ReactNode;
  /** The language of the number. The page's by default. */
  locale?: string;
};

/**
 * A value and a label in a stack, as the centers of a pie, a ring and a gauge write them. The value
 * rolls to a new figure, digit by digit. The parent gives the flex alignment and the size.
 */
function ChartStatFlow({
  value,
  label,
  formatOptions = DEFAULT_STAT_FORMAT,
  prefix,
  suffix,
  valueClassName = "text-2xl font-bold",
  labelClassName = "text-xs",
  icon,
  locale: localeProp,
}: ChartStatFlowProps) {
  const language = useLocale();
  const tag = localeProp ?? language;
  const formatter = React.useMemo(
    () => new Intl.NumberFormat(chartLocale(tag), formatOptions),
    [tag, formatOptions],
  );
  const text = `${prefix ?? ""}${formatter.format(value)}${suffix ?? ""}`;

  return (
    <>
      {icon ? (
        <div className="mb-2 flex size-(--ok-control-2xl) items-center justify-center rounded-full bg-(--ok-fill-1)">
          {icon}
        </div>
      ) : null}
      <span
        className={cn(
          "text-(color:--chart-foreground,var(--foreground)) tabular-nums",
          valueClassName,
        )}
      >
        <RollingText text={text} />
      </span>
      <span
        className={cn("mt-0.5 text-(color:--chart-label,var(--muted-foreground))", labelClassName)}
      >
        {label}
      </span>
    </>
  );
}

ChartStatFlow.displayName = "ChartStatFlow";

type PieCenterProps = {
  /** The label shown below the value. "Total" when not hovering. */
  defaultLabel?: string;
  /** Format options for the figure. Standard notation by default. */
  formatOptions?: PieStatFormat;
  /**
   * Custom render function for complete control over the center content. It is called both at rest
   * and while a slice is hovered: at rest `value` is the total, `label` is `defaultLabel`,
   * `isHovered` is false and `data` has no `color` or `fill`. Branch on `isHovered` to style the
   * two states.
   */
  children?: (props: {
    value: number;
    label: string;
    isHovered: boolean;
    data: { label: string; value: number; color?: string; fill?: string };
  }) => React.ReactNode;
  /** An additional class name for the container. */
  className?: string;
  /** A class name for the value text. It scales with the size of the center through container queries. */
  valueClassName?: string;
  /** A class name for the label text. It scales with the size of the center through container queries. */
  labelClassName?: string;
  /** A prefix to show before the number, such as `$`. */
  prefix?: string;
  /** A suffix to show after the number, such as `%`. `%` in percent mode by default. */
  suffix?: string;
  /**
   * `value` (the default) shows the raw value. `percent` shows the hovered slice's share of the
   * total, and 100 at rest: a gauge-style readout.
   */
  valueDisplay?: "value" | "percent";
};

/**
 * The content in the center of a donut chart. It is plain HTML, not a foreignObject inside the SVG,
 * which avoids a Safari bug that places HTML with transforms or opacity in the wrong spot. The
 * parent PieChart stacks it over the slices with a CSS grid.
 */
function PieCenter({
  defaultLabel: defaultLabelProp,
  formatOptions = DEFAULT_STAT_FORMAT,
  children,
  className = "",
  valueClassName = CHART_CENTER_VALUE_CLASS,
  labelClassName = CHART_CENTER_LABEL_CLASS,
  prefix,
  suffix: suffixProp,
  valueDisplay = "value",
}: PieCenterProps) {
  const messages = useMessages();
  const defaultLabel = defaultLabelProp ?? messages.pieChartTotal;
  const { data, totalValue, innerRadius, locale } = usePieStable();
  const { hoveredIndex } = usePieHover();

  const hoveredData = hoveredIndex === null ? null : data[hoveredIndex];
  const percentMode = valueDisplay === "percent";
  const suffix = suffixProp ?? (percentMode ? "%" : undefined);
  const rawValue = hoveredData ? hoveredData.value : totalValue;
  const share = pieShare(rawValue, totalValue);
  const displayValue = percentMode ? Math.round(share) : rawValue;
  const displayLabel = hoveredData ? hoveredData.label : defaultLabel;

  // The center area size follows the inner radius. Leave some padding so text does not touch the
  // inner edge.
  const centerSize = innerRadius * 2 - 16;

  // Do not render if there is no inner radius (a solid pie, not a donut)
  if (innerRadius <= 0) {
    return null;
  }

  // If a custom render function is provided, use it
  if (children) {
    return (
      <div
        className={cn(CHART_CENTER_CONTAINER_CLASS, "flex items-center justify-center", className)}
        style={{ width: centerSize, height: centerSize }}
      >
        {children({
          value: displayValue,
          label: displayLabel,
          isHovered: Boolean(hoveredData),
          data: hoveredData ?? { label: defaultLabel, value: totalValue },
        })}
      </div>
    );
  }

  // The default center content, with the figure rolling
  return (
    <div
      className={cn(
        CHART_CENTER_CONTAINER_CLASS,
        "flex flex-col items-center justify-center text-center",
        className,
      )}
      style={{ width: centerSize, height: centerSize }}
    >
      <ChartStatFlow
        formatOptions={formatOptions}
        label={displayLabel}
        labelClassName={labelClassName}
        locale={locale}
        prefix={prefix}
        suffix={suffix}
        value={displayValue}
        valueClassName={valueClassName}
      />
    </div>
  );
}

PieCenter.displayName = "PieCenter";

const SHELL_HOVER_OFFSET = 10;

type PieCenterShellProps = Omit<PieCenterProps, "children"> & {
  /** The value shown (the same role as the pie total when not hovering). */
  centerValue: number;
  /** The square reference size for the pie context (it matches the `size` of a `PieChart`). */
  contextSize: number;
  /** The inner radius in px. It must be above 0 so `PieCenter` renders. */
  innerRadiusPx: number;
  /**
   * When true (the default), the first paint uses `0` and then updates to `centerValue` on the next
   * frame so the figure can roll in. Later `centerValue` updates roll as usual.
   */
  animateEntrance?: boolean;
};

/**
 * Renders a {@link PieCenter} with a minimal provider so you can reuse the same center layout as a
 * donut pie without mounting slices or a full {@link PieChart}.
 */
function PieCenterShell({
  centerValue,
  contextSize,
  innerRadiusPx,
  animateEntrance = true,
  ...pieCenterProps
}: PieCenterShellProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const language = useLocale();
  // The value the entrance has counted up to. `null` until the intro frame has painted at 0, so the
  // figure rolls 0 to value; any change to `centerValue` replays the count-up from 0.
  const [introValue, setIntroValue] = React.useState<number | null>(null);

  React.useEffect(() => {
    if (!animateEntrance) {
      return;
    }
    let innerRaf = 0;
    const outerRaf = requestAnimationFrame(() => {
      innerRaf = requestAnimationFrame(() => setIntroValue(centerValue));
    });
    return () => {
      cancelAnimationFrame(outerRaf);
      cancelAnimationFrame(innerRaf);
      setIntroValue(null);
    };
  }, [animateEntrance, centerValue]);

  let flowTotal = centerValue;
  if (animateEntrance && introValue !== centerValue) {
    flowTotal = 0;
  }

  const data: PieData[] = React.useMemo(
    () => [{ label: "_pieCenterShell", value: Math.max(flowTotal, 0) }],
    [flowTotal],
  );

  const totalValue = flowTotal;

  const arcs = React.useMemo((): PieArcData[] => {
    const v = data[0]?.value ?? 0;
    if (v > 0) {
      return computeArcs(data, -Math.PI / 2, (3 * Math.PI) / 2, 0);
    }
    const d0 = data[0];
    if (!d0) {
      return [];
    }
    return [
      {
        data: d0,
        index: 0,
        startAngle: -Math.PI / 2,
        endAngle: (3 * Math.PI) / 2,
        padAngle: 0,
        value: 0,
      },
    ];
  }, [data]);

  const getColor = React.useCallback((index: number) => resolveColor(undefined, index), []);

  const getFill = React.useCallback(
    (index: number) => {
      const item = data[index];
      if (item?.fill) {
        return item.fill;
      }
      return getColor(index);
    },
    [data, getColor],
  );

  const center = contextSize / 2;
  const outerRadius = center - SHELL_HOVER_OFFSET;

  const contextValue: PieContextValue = React.useMemo(
    () => ({
      data,
      arcs,
      size: contextSize,
      center,
      outerRadius,
      innerRadius: innerRadiusPx,
      padAngle: 0,
      cornerRadius: 0,
      hoverOffset: SHELL_HOVER_OFFSET,
      hoveredIndex: null,
      setHoveredIndex: () => undefined,
      animationKey: 0,
      isLoaded: true,
      enterStaggerScale: 1,
      reduced: false,
      containerRef,
      totalValue,
      getColor,
      getFill,
      locale: language,
      rtl: false,
    }),
    [
      data,
      arcs,
      contextSize,
      center,
      outerRadius,
      innerRadiusPx,
      totalValue,
      getColor,
      getFill,
      language,
    ],
  );

  return (
    <PieProvider value={contextValue}>
      <PieCenter {...pieCenterProps} />
    </PieProvider>
  );
}

PieCenterShell.displayName = "PieCenterShell";

// --- PieTicks --------------------------------------------------------------------------------------

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Writes a motion value to the DOM on every change, with no React renders. */
function useMotionValueApply(value: MotionValue<number>, apply: (v: number) => void) {
  const applyRef = React.useRef(apply);
  useIsoLayoutEffect(() => {
    applyRef.current = apply;
    apply(value.get());
  });
  useMotionValueEvent(value, "change", (v) => applyRef.current(v));
}

/** The default ring sweep: it eases out so the last slices settle like a needle. */
const DEFAULT_PIE_TICKS_SWEEP_TRANSITION: Transition = {
  duration: 1.4,
  ease: [0.32, 0.72, 0, 1],
};

const HOVER_SPRING = { stiffness: 420, damping: 32 } as const;

/** Tick hover: snap up fast... */
const TICK_ATTACK: Transition = { type: "spring", stiffness: 700, damping: 28 };
/** ...and fall back slowly, so a sweeping pointer leaves a trail. */
const TICK_RELEASE: Transition = { duration: 0.75, ease: [0.22, 1, 0.36, 1] };

/**
 * - `slice`: hovering a slice extends all of its ticks.
 * - `tick`: the tick under the pointer grows on its own; the slice still drives the center readout
 *   and dims the rest.
 */
type PieTicksHoverEffect = "slice" | "tick";

type PieTicksProps = {
  /** Ticks around the full sweep, shared across slices. 96 by default. */
  count?: number;
  /** The tick stroke width in px. 2.5 by default. */
  strokeWidth?: number;
  /** The tick end caps. `round` by default. */
  lineCap?: "round" | "butt";
  /** Empty tick slots between slices. 1 by default. */
  sliceGap?: number;
  /** How far a hovered slice's ticks extend outward, in px. The PieChart's `hoverOffset` by default. */
  hoverOffset?: number;
  /** What grows on hover: the whole slice or the single tick. `slice` by default. */
  hoverEffect?: PieTicksHoverEffect;
  /** Tick mode: how far the hovered tick shoots outward, in px. 2.2 × `hoverOffset` by default. */
  tickHoverOffset?: number;
  /** The opacity of the other slices while one is hovered. 0.3 by default. */
  fadedOpacity?: number;
  /**
   * The ring sweep on mount: the ticks light one after another, like a gauge filling. It defaults to
   * the PieChart's `enterTransition`, else an ease-out tween.
   */
  enterTransition?: Transition;
  /** Animate on mount. True by default. */
  animate?: boolean;
  className?: string;
};

type PieTickSliceProps = {
  slice: SliceTicks;
  color: string;
  innerRadius: number;
  outerRadius: number;
  hoverOffset: number;
  tickReach: number;
  strokeWidth: number;
  lineCap: "round" | "butt";
  opacity: number;
  isHovered: boolean;
  hoverEffect: PieTicksHoverEffect;
  sweep: MotionValue<number>;
  reduced: boolean;
  onHover: (index: number | null) => void;
};

const PieTickSlice = React.memo(function PieTickSlice({
  slice,
  color,
  innerRadius,
  outerRadius,
  hoverOffset,
  tickReach,
  strokeWidth,
  lineCap,
  opacity,
  isHovered,
  hoverEffect,
  sweep,
  reduced,
  onHover,
}: PieTickSliceProps) {
  const refs = React.useRef<(SVGLineElement | null)[]>([]);
  const grow = useSpring(0, HOVER_SPRING);
  const tickMode = hoverEffect === "tick";
  // Per-tick grow values (tick mode). Plain motion values so the count can follow the data without
  // breaking hook order.
  const tickGrow = React.useRef<MotionValue<number>[]>([]);
  const tickGrowAt = (k: number) => {
    let mv = tickGrow.current[k];
    if (!mv) {
      mv = motionValue(0);
      tickGrow.current[k] = mv;
    }
    return mv;
  };

  React.useEffect(() => {
    const target = isHovered && !tickMode ? 1 : 0;
    if (reduced) grow.jump(target);
    else grow.set(target);
  }, [grow, isHovered, tickMode, reduced]);

  const depth = outerRadius - innerRadius;
  const applyTick = (k: number) => {
    const el = refs.current[k];
    const tick = slice.ticks[k];
    if (!(el && tick)) {
      return;
    }
    const t = clamp01((sweep.get() - tick.order) / SWEEP_RAMP_TICKS);
    const tickLift = tickGrow.current[k]?.get() ?? 0;
    const reach = grow.get() * hoverOffset + tickLift * tickReach;
    const end = polar(tick.angle, innerRadius + (depth + reach) * t);
    el.setAttribute("x2", String(end.x));
    el.setAttribute("y2", String(end.y));
    el.setAttribute("stroke-opacity", String(t));
    el.setAttribute("stroke-width", String(strokeWidth * (1 + TICK_WIDEN * tickLift)));
  };
  // One write pass per frame for this slice, with no React renders while sweeping.
  const apply = () => {
    for (let k = 0; k < slice.ticks.length; k++) {
      applyTick(k);
    }
  };
  useMotionValueApply(sweep, apply);
  useMotionValueApply(grow, apply);

  const applyTickRef = React.useRef(applyTick);
  useIsoLayoutEffect(() => {
    applyTickRef.current = applyTick;
  });
  React.useEffect(() => {
    if (!tickMode) {
      return;
    }
    const unsubscribers = slice.ticks.map((_, k) =>
      tickGrowAt(k).on("change", () => applyTickRef.current(k)),
    );
    return () => {
      for (const unsubscribe of unsubscribers) {
        unsubscribe();
      }
    };
  }, [tickMode, slice.ticks]);

  const setTickHover = (k: number, hovered: boolean) => {
    const reachTicks = TICK_FALLOFF.length - 1;
    for (let d = -reachTicks; d <= reachTicks; d++) {
      const j = k + d;
      if (j < 0 || j >= slice.ticks.length) {
        continue;
      }
      const mv = tickGrowAt(j);
      if (!hovered) {
        animate(mv, 0, reduced ? NO_MOTION : TICK_RELEASE);
        continue;
      }
      const target = TICK_FALLOFF[Math.abs(d)] ?? 0;
      // Never pull a tick down that is still decaying from a higher lift.
      if (mv.get() < target) {
        animate(mv, target, reduced ? NO_MOTION : TICK_ATTACK);
      }
    }
  };

  const hitOuter = outerRadius + Math.max(hoverOffset, tickMode ? tickReach : 0);
  const hitPath = arcPath(
    Math.max(0, innerRadius - strokeWidth),
    hitOuter,
    slice.startAngle,
    slice.endAngle,
  );

  return (
    <g
      onMouseEnter={() => onHover(slice.index)}
      onMouseLeave={() => onHover(null)}
      style={{
        cursor: "pointer",
        opacity,
        transition: reduced ? "none" : "opacity var(--ok-dur-hover) var(--ok-ease-out)",
      }}
    >
      <path d={hitPath} fill="transparent" />
      {tickMode
        ? slice.ticks.map((tick, k) => (
            <path
              d={arcPath(
                Math.max(0, innerRadius - strokeWidth),
                hitOuter,
                tick.angle - slice.step / 2,
                tick.angle + slice.step / 2,
              )}
              fill="transparent"
              key={`hit-${tick.order}`}
              onMouseEnter={() => setTickHover(k, true)}
              onMouseLeave={() => setTickHover(k, false)}
            />
          ))
        : null}
      {slice.ticks.map((tick, k) => {
        const start = polar(tick.angle, innerRadius);
        // The first paint matches the sweep so SSR and instant mode never flash.
        const t0 = clamp01((sweep.get() - tick.order) / SWEEP_RAMP_TICKS);
        const end = polar(tick.angle, innerRadius + depth * t0);
        return (
          <line
            key={tick.order}
            pointerEvents="none"
            ref={(el) => {
              refs.current[k] = el;
            }}
            stroke={color}
            strokeLinecap={lineCap}
            strokeOpacity={t0}
            strokeWidth={strokeWidth}
            x1={start.x}
            x2={end.x}
            y1={start.y}
            y2={end.y}
          />
        );
      })}
    </g>
  );
});

/**
 * Draws a PieChart as a ring of radial ticks. Each slice owns a share of the ticks; on mount they
 * light up one after another around the ring like a gauge filling, and hovering a slice extends its
 * ticks and dims the rest.
 *
 * Use it inside `<PieChart innerRadius={…}>` in place of `<PieSlice>`. Pair it with
 * `<PieCenter valueDisplay="percent" />` for a gauge-style readout.
 */
function PieTicks({
  count = 96,
  strokeWidth = 2.5,
  lineCap = "round",
  sliceGap = 1,
  hoverOffset: hoverOffsetProp,
  hoverEffect = "slice",
  tickHoverOffset,
  fadedOpacity = 0.3,
  enterTransition: enterTransitionProp,
  animate: animateOnMount = true,
  className,
}: PieTicksProps) {
  const {
    arcs,
    data,
    innerRadius: pieInnerRadius,
    outerRadius: pieOuterRadius,
    hoverOffset: pieHoverOffset,
    enterTransition: pieEnterTransition,
    enterStaggerScale,
    animationKey,
    reduced,
    getColor,
  } = usePieStable();
  const { hoveredIndex, setHoveredIndex } = usePieHover();

  const hoverOffset = hoverOffsetProp ?? pieHoverOffset;
  // Hovered ticks grow into the hover padding PieChart reserves.
  const outerRadius = pieOuterRadius;
  const innerRadius = pieInnerRadius > 0 ? pieInnerRadius : pieOuterRadius * 0.72;

  const slices = React.useMemo(
    () =>
      sliceTicks(
        arcs,
        data.map((d) => d.value),
        count,
        sliceGap,
      ),
    [arcs, data, count, sliceGap],
  );

  const sweepEnd = count + SWEEP_RAMP_TICKS;
  const instant = !animateOnMount || reduced;
  const sweep = useMotionValue(instant ? sweepEnd : 0);
  const transition =
    enterTransitionProp ?? pieEnterTransition ?? DEFAULT_PIE_TICKS_SWEEP_TRANSITION;
  const transitionKey = JSON.stringify(transition);
  const transitionRef = React.useRef(transition);
  useIsoLayoutEffect(() => {
    transitionRef.current = transition;
  });

  React.useEffect(() => {
    if (instant) {
      sweep.jump(sweepEnd);
      return;
    }
    sweep.jump(0);
    const controls = animate(sweep, sweepEnd, {
      ...transitionRef.current,
      delay: 0.1 * enterStaggerScale,
    });
    return () => controls.stop();
  }, [instant, sweep, sweepEnd, transitionKey, enterStaggerScale, animationKey]);

  const activeIndex = hoveredIndex;

  return (
    <g className={className}>
      {slices.map((slice) => (
        <PieTickSlice
          color={getColor(slice.index)}
          hoverEffect={hoverEffect}
          hoverOffset={hoverOffset}
          innerRadius={innerRadius}
          isHovered={activeIndex === slice.index}
          key={data[slice.index]?.label ?? slice.index}
          lineCap={lineCap}
          onHover={setHoveredIndex}
          opacity={activeIndex === null || activeIndex === slice.index ? 1 : fadedOpacity}
          outerRadius={outerRadius}
          reduced={reduced}
          slice={slice}
          strokeWidth={strokeWidth}
          sweep={sweep}
          tickReach={tickHoverOffset ?? hoverOffset * 2.2}
        />
      ))}
    </g>
  );
}

PieTicks.displayName = "PieTicks";

export {
  ChartStatFlow,
  DEFAULT_HOVER_OFFSET,
  DEFAULT_PIE_TICKS_SWEEP_TRANSITION,
  PieCenter,
  PieCenterShell,
  PieChart,
  PieProvider,
  PieSlice,
  PieTicks,
  RollingText,
  usePie,
  usePieHover,
  usePieStable,
  usePolarFrame,
};
export type {
  ChartStatFlowProps,
  PieArcData,
  PieCenterProps,
  PieCenterShellProps,
  PieChartProps,
  PieContextValue,
  PieData,
  PieSliceHoverEffect,
  PieSliceProps,
  PieStatFormat,
  PieTicksHoverEffect,
  PieTicksProps,
  PolarFrame,
};
