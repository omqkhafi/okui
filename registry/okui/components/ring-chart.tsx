// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  domAnimation,
  LazyMotion,
  m,
  type MotionValue,
  type Transition,
  useReducedMotion,
  useTransform,
} from "motion/react";
import {
  Children,
  createContext,
  isValidElement,
  memo,
  type FocusEvent as ReactFocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useId,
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
  createFormatters,
  keyMove,
  moveIndex,
  resolveColor,
} from "@/lib/okui/chart-core";
import {
  CHART_CENTER_CONTAINER_CLASS as chartCenterContainerClassName,
  CHART_CENTER_LABEL_CLASS as chartCenterLabelClassName,
  CHART_CENTER_VALUE_CLASS as chartCenterValueClassName,
  GRID_ANGLE_LABEL_FADE_S,
  GRID_ANGLE_LABEL_STAGGER_S,
  GRID_RING_STAGGER_S,
  GRID_SPOKE_SPRING,
  GRID_SPOKE_STAGGER_S,
  ParentSize,
  arcPath,
  arcStartLabelLayout,
  gridLabelDelay,
  isFullArc,
  outsideArcLabelPoint,
  polarToCartesian,
  transitionWithDelay,
  useEnterComplete,
  useIsomorphicLayoutEffect,
  useMountProgress,
} from "@/lib/okui/polar-core";
import { warnOnce } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";
import {
  ChartStatFlow,
  type ChartStatFlowFormat,
  defaultChartStatFlowFormat,
} from "@/components/okui/polar-stat";

/**
 * Geometry of a polar chart (pie, ring, …) for children that paint relative
 * to it, such as `DitherPattern kind="radial"`. Coordinates are centred: the
 * chart draws its arcs around (0, 0).
 */
export interface PolarFrame {
  outerRadius: number;
  innerRadius: number;
  /** Where arcs start, radians (0 = 12 o'clock, clockwise). */
  startAngle: number;
}

export const PolarFrameContext = createContext<PolarFrame | null>(null);

export function usePolarFrame(): PolarFrame | null {
  return useContext(PolarFrameContext);
}

// ---------------------------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------------------------

// CSS variable references for ring chart theming: the reference's token names, each falling back to
// a token of the OKUI theme, so a project that defines neither still gets the theme's colors.
export const ringCssVars = {
  background: "var(--chart-background, var(--background))",
  foreground: "var(--chart-foreground, var(--foreground))",
  foregroundMuted: "var(--chart-foreground-muted, var(--muted-foreground))",
  label: "var(--chart-label, var(--muted-foreground))",
  ringBackground: "var(--chart-grid, var(--border))",
};

export interface RingData {
  /** Display label for the ring */
  label: string;
  /** Current value */
  value: number;
  /** Maximum value (determines progress percentage) */
  maxValue: number;
  /** Optional color override - falls back to palette */
  color?: string;
  /**
   * Progress-arc fill override, e.g. `url(#id)` from a `DitherPattern` or
   * `PatternPreset`. `color` still drives the glow, labels, and tooltips.
   */
  fill?: string;
}

/**
 * Stable pointer hit area for ring `index`.
 *
 * The visible ring scales on hover, so using it as the hit target creates a
 * feedback loop at its edges (hover → grow → pointer leaves → shrink → hover).
 * The hit band is static and extends half the ring gap on each side, so
 * neighbouring bands share an edge: no overlap and no dead gap between rings.
 */
export function getRingHitRadii(
  index: number,
  baseInnerRadius: number,
  strokeWidth: number,
  ringGap: number,
): { innerRadius: number; outerRadius: number } {
  const halfGap = Math.max(0, ringGap) / 2;
  const bandInner = baseInnerRadius + index * (strokeWidth + ringGap);
  return {
    innerRadius: Math.max(0, bandInner - halfGap),
    outerRadius: bandInner + strokeWidth + halfGap,
  };
}

export interface RingHoverContextValue {
  hoveredIndex: number | null;
  setHoveredIndex: (index: number | null) => void;
}

export interface RingStableContextValue {
  // Data
  data: RingData[];

  // Dimensions
  size: number;
  center: number;
  strokeWidth: number;
  ringGap: number;
  baseInnerRadius: number;

  // Animation state
  animationKey: number;
  isLoaded: boolean;
  enterTransition?: Transition;
  enterStaggerScale: number;

  // Container ref for portals
  containerRef: RefObject<HTMLDivElement | null>;

  /** True in a RTL chart, whose angles are mirrored (negated) */
  rtl: boolean;
  /** -1 in a RTL chart, else 1 */
  sign: 1 | -1;
  /** The language tag the chart writes numbers in */
  locale: string;

  // Computed values
  totalValue: number;

  // Get color for a ring index
  getColor: (index: number) => string;

  // Get ring radii for an index
  getRingRadii: (index: number) => { innerRadius: number; outerRadius: number };

  // Arc angle range
  startAngle: number;
  endAngle: number;

  /**
   * Studio geometry scrub — skip Motion path morphing and use plain SVG paths.
   * @default false
   */
  geometryScrubbing: boolean;
}

export type RingContextValue = RingStableContextValue & RingHoverContextValue;

const RingStableContext = createContext<RingStableContextValue | null>(null);
const RingHoverContext = createContext<RingHoverContextValue | null>(null);

export function RingProvider({
  children,
  value,
}: {
  children: ReactNode;
  value: RingContextValue;
}) {
  const stable = useMemo<RingStableContextValue>(
    () => ({
      data: value.data,
      size: value.size,
      center: value.center,
      strokeWidth: value.strokeWidth,
      ringGap: value.ringGap,
      baseInnerRadius: value.baseInnerRadius,
      animationKey: value.animationKey,
      isLoaded: value.isLoaded,
      enterTransition: value.enterTransition,
      enterStaggerScale: value.enterStaggerScale,
      containerRef: value.containerRef,
      rtl: value.rtl,
      sign: value.sign,
      locale: value.locale,
      totalValue: value.totalValue,
      getColor: value.getColor,
      getRingRadii: value.getRingRadii,
      startAngle: value.startAngle,
      endAngle: value.endAngle,
      geometryScrubbing: value.geometryScrubbing,
    }),
    [
      value.data,
      value.size,
      value.center,
      value.strokeWidth,
      value.ringGap,
      value.baseInnerRadius,
      value.animationKey,
      value.isLoaded,
      value.enterTransition,
      value.enterStaggerScale,
      value.containerRef,
      value.rtl,
      value.sign,
      value.locale,
      value.totalValue,
      value.getColor,
      value.getRingRadii,
      value.startAngle,
      value.endAngle,
      value.geometryScrubbing,
    ],
  );

  const hover = useMemo<RingHoverContextValue>(
    () => ({
      hoveredIndex: value.hoveredIndex,
      setHoveredIndex: value.setHoveredIndex,
    }),
    [value.hoveredIndex, value.setHoveredIndex],
  );

  return (
    <RingStableContext.Provider value={stable}>
      <RingHoverContext.Provider value={hover}>{children}</RingHoverContext.Provider>
    </RingStableContext.Provider>
  );
}

export function useRingStable(): RingStableContextValue {
  const context = useContext(RingStableContext);
  if (!context) {
    throw new Error(
      "useRingStable must be used within a RingProvider. " +
        "Make sure your component is wrapped in <RingChart>.",
    );
  }
  return context;
}

export function useRingHover(): RingHoverContextValue {
  const context = useContext(RingHoverContext);
  if (!context) {
    throw new Error(
      "useRingHover must be used within a RingProvider. " +
        "Make sure your component is wrapped in <RingChart>.",
    );
  }
  return context;
}

export function useRing(): RingContextValue {
  return { ...useRingStable(), ...useRingHover() };
}

// ---------------------------------------------------------------------------------------------
// RingChart
// ---------------------------------------------------------------------------------------------

export interface RingChartProps {
  /** Data array - each item represents a ring */
  data: RingData[];
  /** Chart size in pixels. If not provided, uses parent container size */
  size?: number;
  /** Stroke width of each ring. Default: 12 */
  strokeWidth?: number;
  /** Gap between rings. Default: 6 */
  ringGap?: number;
  /** Inner radius of the innermost ring. Default: 60 */
  baseInnerRadius?: number;
  /**
   * Space kept clear between the outermost ring and the chart edge, px.
   * Default: 8, or 32 when a `RingGrid` child is present (room for its labels)
   */
  padding?: number;
  /** Additional class name for the container */
  className?: string;
  /** Controlled hover state - index of hovered ring */
  hoveredIndex?: number | null;
  /** Callback when hover state changes */
  onHoverChange?: (index: number | null) => void;
  /** Start angle in radians. Default: -PI/2 (top) */
  startAngle?: number;
  /** End angle in radians. Default: 3*PI/2 (full circle) */
  endAngle?: number;
  /**
   * Reading direction. `auto` (default) follows the page. In a RTL chart the angles are
   * mirrored: rings fill counter-clockwise from the start angle, so progress runs in the reading
   * direction. Labels stay upright and keep their own direction.
   */
  dir?: DirProp;
  /** Colors by place, for rings without a `color`. Any CSS color, or `chart-1` to `chart-5`. */
  colors?: readonly string[];
  /** The palette of rings without a `color` or `colors`. The theme's chart colors by default. */
  palette?: ChartPalette;
  /** The language numbers are written in. The language of the page by default. */
  locale?: string;
  /** Draw the chart on a card: a border, a fill and room around it. Transparent by default. */
  surface?: boolean;
  /** The accessible name of the chart. It needs this or `aria-labelledby`. */
  "aria-label"?: string;
  "aria-labelledby"?: string;
  /** Framer Motion transition for ring enter animation */
  enterTransition?: Transition;
  /** Scales ring stagger delays (1 = default). */
  enterStaggerScale?: number;
  /**
   * High-frequency geometry updates (e.g. studio NumberField scrub).
   * Uses plain SVG paths instead of Motion `d` morphing.
   */
  geometryScrubbing?: boolean;
  /** Child components (Ring, RingCenter, etc.) */
  children: ReactNode;
}

interface RingChartInnerProps {
  width: number;
  height: number;
  data: RingData[];
  strokeWidth: number;
  ringGap: number;
  baseInnerRadius: number;
  padding?: number;
  children: ReactNode;
  containerRef: React.RefObject<HTMLDivElement | null>;
  hoveredIndexProp?: number | null;
  onHoverChange?: (index: number | null) => void;
  startAngle: number;
  endAngle: number;
  enterTransition?: Transition;
  enterStaggerScale: number;
  geometryScrubbing: boolean;
  rtl: boolean;
  locale: string;
  colors?: readonly string[];
  palette: ChartPalette;
}

function isRing(child: ReactNode): boolean {
  return (
    isValidElement(child) &&
    typeof child.type === "function" &&
    ((child.type as { displayName?: string }).displayName === "Ring" ||
      (child.type as { name?: string }).name === "Ring")
  );
}

function isRingGrid(child: ReactNode): boolean {
  return (
    isValidElement(child) &&
    typeof child.type !== "string" &&
    (child.type as { displayName?: string }).displayName === "RingGrid"
  );
}

function hasRingGrid(children: ReactNode): boolean {
  let found = false;
  Children.forEach(children, (child) => {
    if (isRingGrid(child)) {
      found = true;
    }
  });
  return found;
}

// Helper to check if a child is a RingCenter component
function isRingCenter(child: ReactNode): boolean {
  return (
    isValidElement(child) &&
    typeof child.type === "function" &&
    ((child.type as { displayName?: string }).displayName === "RingCenter" ||
      child.type.name === "RingCenter")
  );
}

function RingChartInner(props: RingChartInnerProps) {
  const size = Math.min(props.width, props.height);

  if (size < 10) {
    return null;
  }

  return <RingChartCore {...props} />;
}

interface ScrubRingLayer {
  bgPath: string;
  progressPath: string;
  color: string;
}

const RingChartCore = memo(function RingChartCore({
  width,
  height,
  data,
  strokeWidth: strokeWidthProp,
  ringGap: ringGapProp,
  baseInnerRadius: baseInnerRadiusProp,
  padding: paddingProp,
  children,
  containerRef,
  hoveredIndexProp,
  onHoverChange,
  startAngle,
  endAngle,
  enterTransition,
  enterStaggerScale,
  geometryScrubbing,
  rtl,
  locale,
  colors,
  palette,
}: RingChartInnerProps) {
  const sign: 1 | -1 = rtl ? -1 : 1;
  const [internalHoveredIndex, setInternalHoveredIndex] = useState<number | null>(null);
  const [animationKey] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  // Use controlled or uncontrolled hover state
  const isControlled = hoveredIndexProp !== undefined;
  const hoveredIndex = isControlled ? hoveredIndexProp : internalHoveredIndex;
  const setHoveredIndex = useCallback(
    (index: number | null) => {
      if (isControlled) {
        onHoverChange?.(index);
      } else {
        setInternalHoveredIndex(index);
      }
    },
    [isControlled, onHoverChange],
  );

  // Use the smaller dimension to ensure the chart fits
  const size = Math.min(width, height);
  const center = size / 2;

  // Calculate scaled dimensions to fit within the available space
  // The outermost ring needs to fit within the chart with some padding
  const ringCount = data.length;
  const padding = paddingProp ?? (hasRingGrid(children) ? RING_GRID_PADDING : 8);
  const availableRadius = center - padding;

  // Calculate the "design" outer radius (what we'd need at 1:1 scale)
  const designOuterRadius =
    baseInnerRadiusProp + (ringCount - 1) * (strokeWidthProp + ringGapProp) + strokeWidthProp;

  // Scale factor to fit within available space
  const scale = Math.min(1, availableRadius / designOuterRadius);

  // Apply scaling to all dimensions
  const strokeWidth = strokeWidthProp * scale;
  const ringGap = ringGapProp * scale;
  const baseInnerRadius = baseInnerRadiusProp * scale;

  // Calculate total value
  const totalValue = useMemo(() => data.reduce((sum, d) => sum + d.value, 0), [data]);

  // Get color for a ring index
  const getColor = useCallback(
    (index: number) => resolveColor(data[index]?.color, index, palette, colors),
    [data, palette, colors],
  );

  // Get ring radii for an index
  const getRingRadii = useCallback(
    (index: number) => {
      const innerRadius = baseInnerRadius + index * (strokeWidth + ringGap);
      const outerRadius = innerRadius + strokeWidth;
      return { innerRadius, outerRadius };
    },
    [baseInnerRadius, strokeWidth, ringGap],
  );

  const arcRange = endAngle - startAngle;
  const scrubRingLayers = useMemo((): readonly ScrubRingLayer[] | null => {
    if (!geometryScrubbing) {
      return null;
    }
    return data.map((ringData, index) => {
      const { innerRadius, outerRadius } = getRingRadii(index);
      const cornerRadius = (outerRadius - innerRadius) / 2;
      const progress = ringData.value / ringData.maxValue;
      const progressEndAngle = startAngle + arcRange * progress;
      return {
        bgPath: arcPath(innerRadius, outerRadius, startAngle, endAngle, cornerRadius),
        progressPath:
          Math.abs(progressEndAngle - startAngle) <= 0.01
            ? ""
            : arcPath(innerRadius, outerRadius, startAngle, progressEndAngle, cornerRadius),
        color: data[index]?.fill ?? getColor(index),
      };
    });
  }, [geometryScrubbing, data, getRingRadii, getColor, startAngle, endAngle, arcRange]);

  const effectiveIsLoaded = geometryScrubbing || isLoaded;

  // Replay enter when motion settings change. The reset is adjusted during
  // render ("store previous props in state") instead of setState in an effect.
  const [enterKey, setEnterKey] = useState({
    enterTransition,
    enterStaggerScale,
    geometryScrubbing,
  });
  if (
    enterKey.enterTransition !== enterTransition ||
    enterKey.enterStaggerScale !== enterStaggerScale ||
    enterKey.geometryScrubbing !== geometryScrubbing
  ) {
    setEnterKey({ enterTransition, enterStaggerScale, geometryScrubbing });
    if (!geometryScrubbing) {
      setIsLoaded(false);
    }
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: enterTransition
  useEffect(() => {
    if (geometryScrubbing) {
      return;
    }
    const timer = setTimeout(() => {
      setIsLoaded(true);
    }, 100);
    return () => clearTimeout(timer);
  }, [enterTransition, enterStaggerScale, geometryScrubbing]);

  // Separate SVG children (rings) from HTML children (RingCenter)
  // This avoids Safari's foreignObject positioning bugs (WebKit #23113)
  const { svgChildren, centerChildren } = useMemo(() => {
    const svgNodes: ReactNode[] = [];
    const centerNodes: ReactNode[] = [];

    Children.forEach(children, (child) => {
      if (isRingCenter(child)) {
        centerNodes.push(child);
      } else if (geometryScrubbing && isRing(child)) {
        return;
      } else {
        svgNodes.push(child);
      }
    });

    return { svgChildren: svgNodes, centerChildren: centerNodes };
  }, [children, geometryScrubbing]);

  const contextValue: RingContextValue = useMemo(
    () => ({
      data,
      size,
      center,
      strokeWidth,
      ringGap,
      baseInnerRadius,
      hoveredIndex,
      setHoveredIndex,
      animationKey,
      isLoaded: effectiveIsLoaded,
      enterTransition,
      enterStaggerScale,
      containerRef,
      rtl,
      sign,
      locale,
      totalValue,
      getColor,
      getRingRadii,
      startAngle,
      endAngle,
      geometryScrubbing,
    }),
    [
      data,
      size,
      center,
      strokeWidth,
      ringGap,
      baseInnerRadius,
      hoveredIndex,
      setHoveredIndex,
      animationKey,
      effectiveIsLoaded,
      enterTransition,
      enterStaggerScale,
      containerRef,
      rtl,
      sign,
      locale,
      totalValue,
      getColor,
      getRingRadii,
      startAngle,
      endAngle,
      geometryScrubbing,
    ],
  );

  // Use CSS Grid stacking to layer SVG and HTML content
  // This avoids Safari's foreignObject rendering bugs where HTML content
  // inside SVG foreignObject renders at wrong positions when it has a RenderLayer
  const polarFrame = useMemo<PolarFrame>(
    () => ({
      outerRadius: baseInnerRadius + (ringCount - 1) * (strokeWidth + ringGap) + strokeWidth,
      innerRadius: baseInnerRadius,
      startAngle,
    }),
    [baseInnerRadius, ringCount, ringGap, startAngle, strokeWidth],
  );

  return (
    <RingProvider value={contextValue}>
      <PolarFrameContext.Provider value={polarFrame}>
        <div
          className="grid"
          style={{
            gridTemplateColumns: "1fr",
            gridTemplateRows: "1fr",
            width: size,
            height: size,
          }}
        >
          {/* SVG layer with rings */}
          <svg
            aria-hidden="true"
            height={size}
            style={{
              gridArea: "1 / 1",
              // No `paint` containment: it clips hover glow at the svg box.
              contain: "layout style",
              overflow: "visible",
            }}
            width={size}
          >
            <g transform={`translate(${center}, ${center})`}>
              {scrubRingLayers
                ? scrubRingLayers.map((layer, index) => (
                    <g key={data[index]?.label ?? index}>
                      <path d={layer.bgPath} fill={ringCssVars.ringBackground} />
                      {layer.progressPath ? (
                        <path d={layer.progressPath} fill={layer.color} />
                      ) : null}
                    </g>
                  ))
                : null}
              {svgChildren}
            </g>
          </svg>

          {/* HTML layer with center content - stacked on top via grid */}
          {centerChildren.length > 0 && (
            <div
              className="pointer-events-none flex items-center justify-center"
              style={{ gridArea: "1 / 1" }}
            >
              {centerChildren}
            </div>
          )}
        </div>
      </PolarFrameContext.Provider>
    </RingProvider>
  );
}, ringChartCorePropsEqual);

function ringChartCorePropsEqual(prev: RingChartInnerProps, next: RingChartInnerProps): boolean {
  return (
    prev.width === next.width &&
    prev.height === next.height &&
    prev.data === next.data &&
    prev.strokeWidth === next.strokeWidth &&
    prev.ringGap === next.ringGap &&
    prev.baseInnerRadius === next.baseInnerRadius &&
    prev.padding === next.padding &&
    prev.hoveredIndexProp === next.hoveredIndexProp &&
    prev.onHoverChange === next.onHoverChange &&
    prev.startAngle === next.startAngle &&
    prev.endAngle === next.endAngle &&
    prev.enterTransition === next.enterTransition &&
    prev.enterStaggerScale === next.enterStaggerScale &&
    prev.geometryScrubbing === next.geometryScrubbing &&
    prev.rtl === next.rtl &&
    prev.locale === next.locale &&
    prev.colors === next.colors &&
    prev.palette === next.palette &&
    prev.children === next.children
  );
}

// What the surface wears in each look of the page's fields, as a Card does. Written out in full:
// Tailwind finds classes by reading the source.
const SURFACE_LOOK = {
  outline: "border-border bg-card",
  soft: "border-transparent bg-card",
  bare: "border-transparent bg-transparent shadow-none",
} as const;

export function RingChart({
  data,
  size: fixedSize,
  strokeWidth = 12,
  ringGap = 6,
  baseInnerRadius = 60,
  padding,
  className = "",
  hoveredIndex: hoveredIndexProp,
  onHoverChange,
  startAngle: startAngleProp = -Math.PI / 2,
  endAngle: endAngleProp = (3 * Math.PI) / 2,
  enterTransition,
  enterStaggerScale = 1,
  geometryScrubbing = false,
  dir: dirProp = "auto",
  colors,
  palette = "theme",
  locale,
  surface = false,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  children,
}: RingChartProps) {
  const messages = useMessages();
  const look = useFieldLook({});
  const language = useLocale();
  const tag = locale ?? language;
  const formatters = useMemo(() => createFormatters(tag), [tag]);
  const containerRef = useRef<HTMLDivElement>(null);
  const id = useId();

  // Direction ------------------------------------------------------------------
  const [autoDir, setAutoDir] = useState<Direction>("ltr");
  useIsomorphicLayoutEffect(() => {
    if (dirProp !== "auto" || !containerRef.current) {
      return;
    }
    setAutoDir(getComputedStyle(containerRef.current).direction === "rtl" ? "rtl" : "ltr");
  }, [dirProp]);
  const dir: Direction = dirProp === "auto" ? autoDir : dirProp;
  const rtl = dir === "rtl";
  // A RTL chart is the mirror image: its angles are negated, so the rings fill the other
  // way round with no other change.
  const startAngle = (rtl ? -1 : 1) * startAngleProp;
  const endAngle = (rtl ? -1 : 1) * endAngleProp;

  useEffect(() => {
    if (!(ariaLabel || ariaLabelledby)) {
      warnOnce("ringChartNeedsName");
    }
  }, [ariaLabel, ariaLabelledby]);

  // Hover and keyboard ----------------------------------------------------------
  const [internalHovered, setInternalHovered] = useState<number | null>(null);
  const isControlled = hoveredIndexProp !== undefined;
  const hoveredIndex = isControlled ? hoveredIndexProp : internalHovered;
  const keyboardRef = useRef(false);
  const setHovered = useCallback(
    (index: number | null) => {
      if (!isControlled) {
        setInternalHovered(index);
      }
      onHoverChange?.(index);
    },
    [isControlled, onHoverChange],
  );
  const handleHoverChange = useCallback(
    (index: number | null) => {
      // A ring picked with the keyboard stays while the pointer passes over the chart.
      if (index === null && keyboardRef.current) {
        return;
      }
      if (index !== null) {
        keyboardRef.current = false;
      }
      setHovered(index);
    },
    [setHovered],
  );

  const count = data.length;
  const [announcement, setAnnouncement] = useState("");
  const announce = useCallback(
    (index: number) => {
      const ring = data[index];
      if (!ring) {
        return "";
      }
      const parts = [
        `${messages.ringChartProgress} ${formatters.percent(ring.maxValue > 0 ? ring.value / ring.maxValue : 0)}`,
        `${messages.ringChartValue} ${formatters.number(ring.value)}`,
        `${messages.ringChartMaximum} ${formatters.number(ring.maxValue)}`,
      ];
      return messages.chartPointAnnouncement(ring.label, index + 1, count, formatters.list(parts));
    },
    [data, count, formatters, messages],
  );

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (count === 0) {
      return;
    }
    if (event.key === "Escape") {
      if (hoveredIndex === null) {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      keyboardRef.current = false;
      setHovered(null);
      setAnnouncement("");
      return;
    }
    const move = keyMove(event.key, dir);
    if (!move) {
      return;
    }
    event.preventDefault();
    keyboardRef.current = true;
    const next = moveIndex(hoveredIndex, move, count);
    setHovered(next);
    setAnnouncement(announce(next));
  };

  const handleFocus = (event: ReactFocusEvent<HTMLDivElement>) => {
    if (count === 0 || hoveredIndex !== null) {
      return;
    }
    if (!event.currentTarget.matches(":focus-visible")) {
      return;
    }
    keyboardRef.current = true;
    setHovered(0);
    setAnnouncement(announce(0));
  };

  const handleBlur = () => {
    if (!keyboardRef.current) {
      return;
    }
    keyboardRef.current = false;
    setHovered(null);
    setAnnouncement("");
  };

  const summaryId = `${id}-summary`;
  const hintId = `${id}-hint`;
  const a11y = {
    "aria-describedby": `${summaryId} ${hintId}`,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledby,
    "aria-roledescription": messages.chartRoleDescription,
    "data-slot": "ring-chart",
    dir: dirProp === "auto" ? undefined : dirProp,
    onBlur: handleBlur,
    onFocus: handleFocus,
    onKeyDown: handleKeyDown,
    role: "group",
    tabIndex: count === 0 ? undefined : 0,
  } as const;

  // What a screen reader reads: a summary, the keys and the data as a table.
  const hidden = (
    <>
      <p className="sr-only" id={summaryId}>
        {messages.ringChartSummary(count)}
      </p>
      <p className="sr-only" id={hintId}>
        {messages.ringChartHint}
      </p>
      <div aria-atomic="true" aria-live="polite" className="sr-only" role="status">
        {announcement}
      </div>
      {count > 0 ? (
        <div className="sr-only">
          <table>
            <caption>{messages.chartDataTableCaption}</caption>
            <thead>
              <tr>
                <th scope="col">{messages.ringChartLabel}</th>
                <th scope="col">{messages.ringChartValue}</th>
                <th scope="col">{messages.ringChartMaximum}</th>
                <th scope="col">{messages.ringChartProgress}</th>
              </tr>
            </thead>
            <tbody>
              {data.map((ring) => (
                <tr key={ring.label}>
                  <th scope="row">{ring.label}</th>
                  <td>{formatters.number(ring.value)}</td>
                  <td>{formatters.number(ring.maxValue)}</td>
                  <td>{formatters.percent(ring.maxValue > 0 ? ring.value / ring.maxValue : 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </>
  );

  const shared = {
    baseInnerRadius,
    colors,
    containerRef,
    data,
    endAngle,
    enterStaggerScale,
    enterTransition,
    geometryScrubbing,
    hoveredIndexProp: hoveredIndex,
    locale: tag,
    onHoverChange: handleHoverChange,
    padding,
    palette,
    ringGap,
    rtl,
    startAngle,
    strokeWidth,
  };

  const chart = fixedSize ? (
    // A fixed size is used as it is.
    <div
      {...a11y}
      className={cn(
        "ok-focus-ring relative flex items-center justify-center rounded-(--ok-radius-control) outline-transparent",
        "ok-text",
        !surface && "text-foreground",
        className,
      )}
      ref={containerRef}
      style={{ width: fixedSize, height: fixedSize }}
    >
      <RingChartInner {...shared} height={fixedSize} width={fixedSize}>
        {children}
      </RingChartInner>
      {hidden}
    </div>
  ) : (
    // Otherwise ParentSize gives the size of the box.
    <div
      {...a11y}
      className={cn(
        "ok-focus-ring relative aspect-square w-full rounded-(--ok-radius-control) outline-transparent",
        "ok-text",
        !surface && "text-foreground",
        className,
      )}
      ref={containerRef}
    >
      <ParentSize debounceTime={10}>
        {({ width, height }) => (
          <RingChartInner {...shared} height={height} width={width}>
            {children}
          </RingChartInner>
        )}
      </ParentSize>
      {hidden}
    </div>
  );

  return (
    <LazyMotion features={domAnimation}>
      {surface ? (
        <div
          className={cn(
            "ok-text rounded-(--ok-radius-surface-lg) border p-4 text-card-foreground",
            SURFACE_LOOK[look.variant],
            look.depth && SURFACE_DEPTH[look.variant],
          )}
        >
          {chart}
        </div>
      ) : (
        chart
      )}
    </LazyMotion>
  );
}

// ---------------------------------------------------------------------------------------------
// Ring
// ---------------------------------------------------------------------------------------------

export type RingLineCap = "round" | "butt";

export interface RingProps {
  index: number;
  color?: string;
  /** Progress-arc fill (`url(#…)` for patterns). Default: the ring data's `fill`, then `color` */
  fill?: string;
  animate?: boolean;
  showGlow?: boolean;
  lineCap?: RingLineCap;
}

function ringHoverScale(isHovered: boolean, isPushedOut: boolean): number {
  if (isHovered) {
    return 1.03;
  }
  if (isPushedOut) {
    return 1.02;
  }
  return 1;
}

function RingProgressPath({
  progressComplete,
  progressPath,
  animatedProgressPath,
  color,
}: {
  progressComplete: boolean;
  progressPath: string;
  animatedProgressPath: MotionValue<string>;
  color: string;
}) {
  if (progressComplete) {
    if (!progressPath) {
      return null;
    }
    return <path d={progressPath} fill={color} />;
  }
  return <m.path d={animatedProgressPath} fill={color} />;
}

export const Ring = memo(function Ring({
  index,
  color: colorProp,
  fill: fillProp,
  animate = true,
  showGlow = false,
  lineCap = "round",
}: RingProps) {
  const {
    data,
    getColor,
    getRingRadii,
    startAngle,
    endAngle,
    enterTransition,
    enterStaggerScale,
    animationKey,
    baseInnerRadius,
    strokeWidth,
    ringGap,
  } = useRingStable();
  const { hoveredIndex, setHoveredIndex } = useRingHover();
  const reducedMotion = useReducedMotion() ?? false;

  const expandDelay = index * 0.08 * enterStaggerScale;
  const expandProgress = useMountProgress(
    enterTransition,
    expandDelay,
    `${animationKey}-expand-${index}`,
  );
  const expandComplete = useEnterComplete(expandProgress);

  const progressDelay = (0.6 + index * 0.1) * enterStaggerScale;
  const progressMount = useMountProgress(
    enterTransition,
    progressDelay,
    `${animationKey}-progress-${index}`,
  );
  const progressComplete = useEnterComplete(progressMount);

  const ringData = data[index];
  const progress = ringData ? ringData.value / ringData.maxValue : 0;
  const arcRange = endAngle - startAngle;

  const animatedProgressPath = useTransform(progressMount, (v) => {
    if (!ringData) {
      return "";
    }
    const currentEndAngle = startAngle + arcRange * progress * v;
    if (Math.abs(currentEndAngle - startAngle) <= 0.01) {
      return "";
    }
    const radii = getRingRadii(index);
    const corner = lineCap === "round" ? (radii.outerRadius - radii.innerRadius) / 2 : 0;
    return arcPath(radii.innerRadius, radii.outerRadius, startAngle, currentEndAngle, corner);
  });

  const enterScale = useTransform(expandProgress, [0, 1], [0, 1]);

  const handleMouseEnter = useCallback(() => setHoveredIndex(index), [index, setHoveredIndex]);
  const handleMouseLeave = useCallback(() => setHoveredIndex(null), [setHoveredIndex]);

  if (!ringData) {
    return null;
  }

  const { innerRadius, outerRadius } = getRingRadii(index);
  const color = colorProp || getColor(index);
  const progressFill = fillProp ?? ringData.fill ?? color;

  const isHovered = hoveredIndex === index;
  const isFaded = hoveredIndex !== null && hoveredIndex !== index;
  const isPushedOut = hoveredIndex !== null && hoveredIndex < index;

  const cornerRadius = lineCap === "round" ? (outerRadius - innerRadius) / 2 : 0;
  const bgPath = arcPath(innerRadius, outerRadius, startAngle, endAngle, cornerRadius);
  const progressEndAngle = startAngle + arcRange * progress;
  const progressPath =
    Math.abs(progressEndAngle - startAngle) <= 0.01
      ? ""
      : arcPath(innerRadius, outerRadius, startAngle, progressEndAngle, cornerRadius);

  const hoverScale = ringHoverScale(isHovered, isPushedOut);
  const layerOpacity = isFaded ? 0.35 : 1;
  const enterDone = !animate || reducedMotion || (expandComplete && progressComplete);

  const groupStyle = {
    transformOrigin: "0px 0px",
    filter: showGlow && isHovered ? `drop-shadow(0 0 12px ${color})` : "none",
  };

  // Static hit band (does not scale with hover) so the pointer can't fall
  // off the edge of a growing ring and flicker between hover states.
  const hitRadii = getRingHitRadii(index, baseInnerRadius, strokeWidth, ringGap);
  const hitboxPath = arcPath(hitRadii.innerRadius, hitRadii.outerRadius, startAngle, endAngle, 0);
  const hitbox = (
    // biome-ignore lint/a11y/noStaticElementInteractions: SVG path used as hover hitbox for visualization
    <path
      d={hitboxPath}
      fill="transparent"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{ cursor: "pointer" }}
    />
  );

  if (enterDone) {
    return (
      <g>
        {hitbox}
        <m.g
          animate={{ scale: hoverScale, opacity: layerOpacity }}
          initial={false}
          pointerEvents="none"
          style={groupStyle}
          transition={{
            scale: { type: "spring", stiffness: 400, damping: 25 },
            opacity: { duration: 0.15 },
          }}
        >
          <path d={bgPath} fill={ringCssVars.ringBackground} />
          {progressPath ? <path d={progressPath} fill={progressFill} /> : null}
        </m.g>
      </g>
    );
  }

  if (!expandComplete) {
    return (
      <g>
        {hitbox}
        <m.g
          pointerEvents="none"
          style={{
            ...groupStyle,
            scale: enterScale,
            opacity: layerOpacity,
          }}
        >
          <path d={bgPath} fill={ringCssVars.ringBackground} />
        </m.g>
      </g>
    );
  }

  return (
    <g>
      {hitbox}
      <m.g
        animate={{ scale: hoverScale, opacity: layerOpacity }}
        initial={false}
        pointerEvents="none"
        style={groupStyle}
        transition={{
          scale: { type: "spring", stiffness: 400, damping: 25 },
          opacity: { duration: 0.15 },
        }}
      >
        <path d={bgPath} fill={ringCssVars.ringBackground} />
        <RingProgressPath
          animatedProgressPath={animatedProgressPath}
          color={progressFill}
          progressComplete={progressComplete}
          progressPath={progressPath}
        />
      </m.g>
    </g>
  );
});

Ring.displayName = "Ring";

// ---------------------------------------------------------------------------------------------
// RingCenter
// ---------------------------------------------------------------------------------------------

export interface RingCenterProps {
  /** Label shown below the value. Default: "Total" when not hovering */
  defaultLabel?: string;
  /** Format options for NumberFlow. Default: standard notation */
  formatOptions?: ChartStatFlowFormat;
  /** Custom render function for complete control over center content */
  children?: (props: {
    value: number;
    label: string;
    isHovered: boolean;
    data: { label: string; value: number; maxValue: number; color?: string };
  }) => ReactNode;
  /** Additional class name for the container */
  className?: string;
  /** Class name for the value text. Scales with center size via container queries. */
  valueClassName?: string;
  /** Class name for the label text. Scales with center size via container queries. */
  labelClassName?: string;
  /** Prefix to show before the number (e.g., "$") */
  prefix?: string;
  /** Suffix to show after the number (e.g., "%") */
  suffix?: string;
}

/**
 * RingCenter displays content in the center of the ring chart.
 *
 * This component renders as pure HTML (not inside SVG foreignObject) to avoid
 * a Safari WebKit bug where HTML content with CSS transforms/opacity
 * inside foreignObject renders at incorrect positions.
 *
 * The parent RingChart uses CSS Grid stacking to overlay this HTML content
 * on top of the SVG rings.
 */
export function RingCenter({
  defaultLabel: defaultLabelProp,
  formatOptions = defaultChartStatFlowFormat,
  children,
  className = "",
  valueClassName = chartCenterValueClassName,
  labelClassName = chartCenterLabelClassName,
  prefix,
  suffix,
}: RingCenterProps) {
  const { data, totalValue, baseInnerRadius, locale } = useRingStable();
  const { hoveredIndex } = useRingHover();
  const messages = useMessages();
  const defaultLabel = defaultLabelProp ?? messages.ringChartTotal;

  const hoveredData = hoveredIndex === null ? null : data[hoveredIndex];
  const displayValue = hoveredData ? hoveredData.value : totalValue;
  const displayLabel = hoveredData ? hoveredData.label : defaultLabel;

  // Calculate center area size based on scaled baseInnerRadius
  // Leave some padding so text doesn't touch the inner ring
  const centerSize = baseInnerRadius * 2 - 16;

  // If custom render function is provided, use it
  if (children && hoveredData) {
    return (
      <div
        className={cn(chartCenterContainerClassName, "flex items-center justify-center", className)}
        style={{ width: centerSize, height: centerSize }}
      >
        {children({
          value: displayValue,
          label: displayLabel,
          isHovered: hoveredIndex !== null,
          data: hoveredData,
        })}
      </div>
    );
  }

  // Default center content with NumberFlow animations
  // Now renders as pure HTML, avoiding Safari's foreignObject bugs
  return (
    <div
      className={cn(
        chartCenterContainerClassName,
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

RingCenter.displayName = "RingCenter";

// ---------------------------------------------------------------------------------------------
// RingGrid
// ---------------------------------------------------------------------------------------------

export interface RingGridProps {
  /**
   * Progress ticks as fractions of each ring's `maxValue` (0–1), or the
   * number of equal intervals. Default: 4 (0 / 25 / 50 / 75 / 100%)
   */
  ticks?: number | number[];
  /** Tick label format. Default: whole percent ("25%") */
  tickFormat?: (fraction: number) => string;
  /** Spokes across the rings at every tick. Default: true */
  showSpokes?: boolean;
  /** Tick labels along the outer edge of the arc. Default: true */
  showLabels?: boolean;
  /** Spoke color. Default: var(--chart-foreground) */
  stroke?: string;
  /** Spoke opacity. Default: 0.2 */
  strokeOpacity?: number;
  /** Spoke overhang past the outermost ring, px. Default: 4 */
  tickLength?: number;
  /** Tick label color. Default: var(--chart-label) */
  labelColor?: string;
  /** Tick label font size, px. Default: scales with the chart (9–12) */
  fontSize?: number;
  /** Gap between the spoke end and its label, px. Default: 4 */
  labelOffset?: number;
}

/** Default `RingChart` padding when a `RingGrid` is present (label room). */
export const RING_GRID_PADDING = 32;

function resolveTicks(ticks: number | number[], fullCircle: boolean) {
  const list =
    typeof ticks === "number"
      ? Array.from(
          { length: Math.max(1, Math.round(ticks)) + 1 },
          (_, i) => i / Math.max(1, Math.round(ticks)),
        )
      : ticks;
  const clamped = list.filter((t) => t >= 0 && t <= 1);
  // On a full circle 100% lands on 0% — keep one of them.
  return fullCircle && clamped.includes(0) ? clamped.filter((t) => t < 1) : clamped;
}

/**
 * Circular grid for {@link RingChart}: spokes across the rings at progress
 * intervals with tick labels around the outer edge. Place it before the
 * `Ring`s so the spokes sit behind the progress fill.
 *
 * Enters like the radar grid: spokes extend outward one after another, then
 * the tick labels fade in while sliding out from the center.
 */
export const RingGrid = memo(function RingGrid({
  ticks = 4,
  tickFormat: tickFormatProp,
  showSpokes = true,
  showLabels = true,
  stroke = ringCssVars.foreground,
  strokeOpacity = 0.2,
  tickLength = 4,
  labelColor = ringCssVars.label,
  fontSize: fontSizeProp,
  labelOffset = 4,
}: RingGridProps) {
  const {
    data,
    size,
    startAngle,
    endAngle,
    getRingRadii,
    enterTransition,
    enterStaggerScale,
    animationKey,
    geometryScrubbing,
    locale,
  } = useRingStable();
  const tickFormat = useMemo(
    () => tickFormatProp ?? createFormatters(locale).percent,
    [tickFormatProp, locale],
  );
  const reducedMotion = useReducedMotion() ?? false;
  const isStatic = reducedMotion || geometryScrubbing;

  const fontSize = fontSizeProp ?? Math.min(12, Math.max(9, size / 26));
  const ringCount = data.length;

  const geometry = useMemo(() => {
    if (ringCount === 0) {
      return null;
    }
    const inner = getRingRadii(0).innerRadius;
    const outer = getRingRadii(ringCount - 1).outerRadius + tickLength;
    const span = endAngle - startAngle;
    return resolveTicks(ticks, isFullArc(startAngle, endAngle)).map((fraction) => {
      const angle = startAngle + span * fraction;
      const text = tickFormat(fraction);
      return {
        key: `tick-${fraction}`,
        text,
        a: polarToCartesian(angle, inner),
        b: polarToCartesian(angle, outer),
        label: outsideArcLabelPoint(
          angle,
          outer,
          labelOffset,
          text.length * fontSize * 0.62,
          fontSize,
        ),
      };
    });
  }, [
    ringCount,
    getRingRadii,
    tickLength,
    startAngle,
    endAngle,
    ticks,
    tickFormat,
    labelOffset,
    fontSize,
  ]);

  if (!geometry) {
    return null;
  }

  const spokeStagger = GRID_SPOKE_STAGGER_S * enterStaggerScale;
  const labelDelay = gridLabelDelay(ringCount, GRID_RING_STAGGER_S * enterStaggerScale);
  const labelStagger = GRID_ANGLE_LABEL_STAGGER_S * enterStaggerScale;

  const spokes = showSpokes ? (
    <g stroke={stroke} strokeLinecap="round" strokeOpacity={strokeOpacity}>
      {geometry.map((t, i) =>
        isStatic ? (
          <line key={t.key} x1={t.a.x} x2={t.b.x} y1={t.a.y} y2={t.b.y} />
        ) : (
          // RadarAxis: each spoke extends from its inner end outward.
          <m.line
            animate={{ x2: t.b.x, y2: t.b.y }}
            initial={{ x2: t.a.x, y2: t.a.y }}
            key={`${t.key}-${animationKey}`}
            transition={transitionWithDelay(enterTransition, i * spokeStagger, GRID_SPOKE_SPRING)}
            x1={t.a.x}
            y1={t.a.y}
          />
        ),
      )}
    </g>
  ) : null;

  const labels = showLabels ? (
    <g
      className="font-mono tabular-nums"
      fill={labelColor}
      fontSize={fontSize}
      style={{ fill: labelColor }}
    >
      {geometry.map((t, i) => {
        const text = (
          <text dominantBaseline="central" textAnchor="middle" x={t.label.x} y={t.label.y}>
            {t.text}
          </text>
        );
        if (isStatic) {
          return <g key={t.key}>{text}</g>;
        }
        // RadarLabels: fade in while sliding out from the center.
        return (
          <m.g
            animate={{ opacity: 1, x: 0, y: 0 }}
            initial={{ opacity: 0, x: -t.label.x, y: -t.label.y }}
            key={`${t.key}-${animationKey}`}
            transition={{
              opacity: {
                duration: GRID_ANGLE_LABEL_FADE_S,
                delay: labelDelay + i * labelStagger,
              },
              x: GRID_SPOKE_SPRING,
              y: GRID_SPOKE_SPRING,
            }}
          >
            {text}
          </m.g>
        );
      })}
    </g>
  ) : null;

  return (
    <g pointerEvents="none">
      {spokes}
      {labels}
    </g>
  );
});

RingGrid.displayName = "RingGrid";

// ---------------------------------------------------------------------------------------------
// RingLabels
// ---------------------------------------------------------------------------------------------

export interface RingLabelsProps {
  /** Label text per ring. Default: `data[index].label` */
  format?: (data: RingData, index: number) => string;
  /** Color each label with its ring color. Default: false (muted) */
  colorByRing?: boolean;
  /** Label color when `colorByRing` is false. Default: var(--chart-label) */
  color?: string;
  /** Font size, px. Default: scales with the ring pitch (9–12) */
  fontSize?: number;
  /** Distance before each ring's start, px. Default: 0.6 × font size */
  offset?: number;
}

interface RingLabelProps {
  index: number;
  text: string;
  color: string;
  x: number;
  y: number;
  transform: string | undefined;
  anchor: "start" | "middle" | "end";
  isStatic: boolean;
}

const RingLabel = memo(function RingLabel({
  index,
  text,
  color,
  x,
  y,
  transform,
  anchor,
  isStatic,
}: RingLabelProps) {
  const { enterTransition, enterStaggerScale, animationKey } = useRingStable();
  const { hoveredIndex } = useRingHover();
  // Fades in as its ring's progress starts filling (same delay as `Ring`).
  const progress = useMountProgress(
    enterTransition,
    (0.6 + index * 0.1) * enterStaggerScale,
    `${animationKey}-label-${index}`,
  );
  const done = useEnterComplete(progress);
  const enterOpacity = useTransform(progress, [0, 1], [0, 1]);
  const hoverOpacity = hoveredIndex !== null && hoveredIndex !== index ? 0.35 : 1;

  const node = (
    <text
      dominantBaseline="central"
      fill={color}
      style={{ fill: color }}
      textAnchor={anchor}
      transform={transform}
      x={x}
      y={y}
    >
      {text}
    </text>
  );

  if (isStatic || done) {
    return (
      <m.g animate={{ opacity: hoverOpacity }} initial={false} transition={{ duration: 0.15 }}>
        {node}
      </m.g>
    );
  }
  return <m.g style={{ opacity: enterOpacity }}>{node}</m.g>;
});

/**
 * Ring labels for {@link RingChart}: each ring's label sits just before the
 * ring's start angle, aligned with its bar — beside the start in the empty
 * quadrant of a 270° arc, rotated upright along the start edge when the arc
 * starts at 3 or 9 o'clock (semicircles). Best on partial arcs; on a full
 * circle the labels sit over the end of each track.
 */
export const RingLabels = memo(function RingLabels({
  format,
  colorByRing = false,
  color = ringCssVars.label,
  fontSize: fontSizeProp,
  offset: offsetProp,
}: RingLabelsProps) {
  const {
    data,
    startAngle,
    endAngle,
    strokeWidth,
    ringGap,
    getRingRadii,
    getColor,
    geometryScrubbing,
  } = useRingStable();
  const reducedMotion = useReducedMotion() ?? false;

  const fontSize = fontSizeProp ?? Math.min(12, Math.max(9, (strokeWidth + ringGap) * 0.6));
  const layout = arcStartLabelLayout(startAngle, endAngle, offsetProp ?? fontSize * 0.6);

  return (
    <g className="font-mono" fontSize={fontSize} pointerEvents="none">
      {data.map((ring, index) => {
        const { innerRadius, outerRadius } = getRingRadii(index);
        const { x, y, transform } = layout.position((innerRadius + outerRadius) / 2);
        return (
          <RingLabel
            anchor={layout.anchor}
            color={colorByRing ? getColor(index) : color}
            index={index}
            isStatic={reducedMotion || geometryScrubbing}
            key={ring.label}
            text={format ? format(ring, index) : ring.label}
            transform={transform}
            x={x}
            y={y}
          />
        );
      })}
    </g>
  );
});

RingLabels.displayName = "RingLabels";

export { ChartStatFlow };
export type { ChartStatFlowFormat };
