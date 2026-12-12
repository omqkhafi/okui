// SPDX-License-Identifier: Apache-2.0
"use client";

import { animate, domAnimation, LazyMotion, m, type Transition, useTransform } from "motion/react";
import * as React from "react";

import { Breadcrumb } from "@/components/okui/breadcrumb";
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
  DEFAULT_CHART_ENTER_TRANSITION,
  useEnterComplete,
  useIsomorphicLayoutEffect,
  useMountProgress,
} from "@/lib/okui/polar-core";
import {
  applyHoverGrow,
  type ArcDatum,
  arcPath,
  buildArcs,
  buildHoverGrowTargets,
  buildSunburstEnterTiming,
  defaultSunburstGrowPadding,
  type Focus,
  geomCentroidAngle,
  geomCentroidRadius,
  isDescendant,
  isOnHoverPath,
  maxHoverSegmentThickness,
  opacityForRelativeDepth,
  ringArcs,
  ringOptions,
  stepArc,
  type SunburstEnterTiming,
  sunburstKeyStep,
  type SunburstNode,
  transitionGeometry,
} from "@/lib/okui/sunburst-core";
import { cn } from "@/lib/utils";

// A Sunburst chart: a tree as rings, the root's parts innermost and theirs around them, each as wide as
// its share. A click on a segment with parts zooms into it, the hub or the breadcrumb zooms out. It is
// built from a root and parts: `SunburstChart`, `SunburstSegment`, `SunburstCenter`, `SunburstLabels`,
// `SunburstHint` and `SunburstBreadcrumb`. An RTL chart is the mirror image: the rings start at
// 3 o'clock and run counterclockwise, and the labels stay upright.

// The separator of the path in the hint and the table. It is mirrored by the text direction itself.
const TRAIL_SEPARATOR = "  ›  ";

// --- Context ---------------------------------------------------------------------------------------

/** The tokens the chart draws with. */
const sunburstCssVars = {
  background: "var(--chart-background, var(--background))",
  foreground: "var(--chart-foreground, var(--foreground))",
  foregroundMuted: "var(--chart-foreground-muted, var(--muted-foreground))",
  label: "var(--chart-label, var(--muted-foreground))",
  ring: "var(--chart-background, var(--background))",
  slice1: "var(--chart-1)",
  slice2: "var(--chart-2)",
  slice3: "var(--chart-3)",
  slice4: "var(--chart-4)",
  slice5: "var(--chart-5)",
};

type SunburstHoverContextValue = {
  hoveredArcIndex: number | null;
  setHoveredArcIndex: (index: number | null) => void;
  hoveredArc: ArcDatum | null;
  setHoveredArc: (arc: ArcDatum | null) => void;
};

type SunburstStableContextValue = {
  data: SunburstNode;
  /** The accessible name of the chart. */
  name: string;
  arcs: ArcDatum[];
  focusById: Map<string, Focus>;
  rootId: string;
  maxDepth: number;
  radius: number;
  size: number;

  focus: Focus;
  prevFocus: Focus;
  focusId: string;
  zoomTo: (nextId: string) => void;

  zoomT: number;
  enterTiming: SunburstEnterTiming;
  skipEnterAnimation: boolean;
  growAmountForArc: (arcId: string) => number;

  getColor: (categoryIndex: number, nodeColor?: string) => string;
  getFill: (arcIndex: number, fillOverride?: string, colorOverride?: string) => string;
  getFillOpacity: (relativeDepth: number, override?: number) => number;

  isRelated: (arc: ArcDatum) => boolean;
  isDescendant: (arc: ArcDatum, ancestorId: string) => boolean;

  enterTransition: Transition | undefined;
  enterStaggerScale: number;
  playKey: number;
  hoverPop: number;
  maxExpandedThickness: number;

  containerRef: React.RefObject<HTMLDivElement | null>;
  /** True in an RTL chart, which draws the mirror image. */
  rtl: boolean;
};

const SunburstStableContext = React.createContext<SunburstStableContextValue | null>(null);
const SunburstHoverContext = React.createContext<SunburstHoverContextValue | null>(null);

function useSunburstStable(): SunburstStableContextValue {
  const context = React.useContext(SunburstStableContext);
  if (!context) {
    throw new Error("useSunburstStable must be used within SunburstChart");
  }
  return context;
}

function useSunburstHover(): SunburstHoverContextValue {
  const context = React.useContext(SunburstHoverContext);
  if (!context) {
    throw new Error("useSunburstHover must be used within SunburstChart");
  }
  return context;
}

// --- Chart -----------------------------------------------------------------------------------------

const DEFAULT_HOVER_POP = 8;

function componentDisplayName(child: React.ReactElement): string {
  const type = child.type as { displayName?: string; name?: string };
  return type.displayName || type.name || "";
}

function isDefsComponent(child: React.ReactElement): boolean {
  const name = componentDisplayName(child);
  return (
    name.includes("Gradient") ||
    name.includes("Pattern") ||
    name === "LinearGradient" ||
    name === "RadialGradient"
  );
}

function isOutsideSvgComponent(name: string): boolean {
  return name === "SunburstBreadcrumb" || name === "SunburstHint";
}

function isSunburstSegment(child: React.ReactNode): child is React.ReactElement<{ index: number }> {
  return React.isValidElement(child) && componentDisplayName(child) === "SunburstSegment";
}

/** Inner rings last so parent segments win hit testing at ring boundaries. */
function sortSunburstSegments(
  segments: React.ReactElement<{ index: number }>[],
  arcs: ArcDatum[],
): React.ReactElement<{ index: number }>[] {
  return [...segments].sort((a, b) => {
    const depthA = arcs[a.props.index]?.depth ?? 0;
    const depthB = arcs[b.props.index]?.depth ?? 0;
    if (depthA !== depthB) {
      return depthB - depthA;
    }
    return (b.props.index ?? 0) - (a.props.index ?? 0);
  });
}

// What the surface wears in each look of the page's fields, as a Card does. Written out in full:
// Tailwind finds classes by reading the source.
const SURFACE_LOOK = {
  outline: "border-border bg-card",
  soft: "border-transparent bg-card",
  bare: "border-transparent bg-transparent shadow-none",
} as const;

type SunburstChartProps = {
  /** The tree. The root is the whole, and it is not drawn as a segment. */
  data: SunburstNode;
  /** The diameter of the chart in pixels. It shrinks to fit a narrower box. */
  size?: number;
  /** Bump to replay the initialization animation. */
  playKey?: number;
  className?: string;
  /** Controlled focus node id for drill-down. */
  focusId?: string;
  /** Called when focus changes via segment click or breadcrumb. */
  onFocusChange?: (focusId: string) => void;
  /** Controlled hover — arc index in the arcs array. */
  hoveredIndex?: number | null;
  onHoverChange?: (index: number | null) => void;
  /** How far a hovered segment grows, in pixels. */
  hoverPop?: number;
  /** Inset reserved for hover growth; defaults from layout depth and hoverPop. */
  padding?: number;
  enterTransition?: Transition;
  enterStaggerScale?: number;
  /** `auto` follows the page. An RTL chart is the mirror image. */
  dir?: DirProp;
  /** Your own colors by category, for nodes without a `color`. They win over `palette`. */
  colors?: readonly string[];
  /** The colors a category takes without a `color`. `theme` is the theme's chart colors. */
  palette?: ChartPalette;
  /** The language of the numbers: the page's by default. */
  locale?: string;
  /** Gives the chart the look of a Card. Off by default, so the chart is transparent. */
  surface?: boolean;
  /** The accessible name of the chart. It is made from the root's name by default. */
  "aria-label"?: string;
  "aria-labelledby"?: string;
  children: React.ReactNode;
};

const SunburstChartCore = React.memo(function SunburstChartCore({
  data,
  size = 520,
  playKey = 0,
  className,
  focusId: focusIdProp,
  onFocusChange,
  hoveredIndex: hoveredIndexProp,
  onHoverChange,
  hoverPop = DEFAULT_HOVER_POP,
  padding: paddingProp,
  enterTransition,
  enterStaggerScale = 1,
  dir: dirProp = "auto",
  colors,
  palette = "theme",
  locale,
  surface = false,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  children,
}: SunburstChartProps) {
  const messages = useMessages();
  const look = useFieldLook({});
  const language = useLocale();
  const formatters = React.useMemo(() => createFormatters(locale ?? language), [locale, language]);
  const id = React.useId();

  const fullRadius = size / 2;
  const containerRef = React.useRef<HTMLDivElement>(null);
  const { arcs, maxDepth, focusById, rootId, total } = React.useMemo(() => buildArcs(data), [data]);

  // Direction ------------------------------------------------------------------
  const [autoDir, setAutoDir] = React.useState<Direction>("ltr");
  useIsomorphicLayoutEffect(() => {
    if (dirProp !== "auto" || !containerRef.current) {
      return;
    }
    setAutoDir(getComputedStyle(containerRef.current).direction === "rtl" ? "rtl" : "ltr");
  }, [dirProp]);
  const rtl = (dirProp === "auto" ? autoDir : dirProp) === "rtl";

  const growPadding = React.useMemo(
    () => paddingProp ?? defaultSunburstGrowPadding(maxDepth, size, hoverPop),
    [paddingProp, maxDepth, size, hoverPop],
  );
  const radius = Math.max(8, fullRadius - growPadding);

  // Reduced motion skips the enter animation, the hover-grow tween and the zoom morph.
  const prefersReducedMotion = usePrefersReducedMotion();
  const skipEnterAnimation = prefersReducedMotion;
  const [internalHoveredIndex, setInternalHoveredIndex] = React.useState<number | null>(null);
  // Hover-grow amounts per arc. `growRef` is the tween's working copy (read
  // only in effects / handlers); `grow` is what render reads.
  const growRef = React.useRef<Map<string, number>>(new Map());
  const [grow, setGrow] = React.useState<Map<string, number>>(() => new Map());

  const [internalFocusId, setInternalFocusId] = React.useState(rootId);
  const [prevFocusId, setPrevFocusId] = React.useState(rootId);
  const [zoomT, setZoomT] = React.useState(1);

  const isFocusControlled = focusIdProp !== undefined;
  const focusId = isFocusControlled ? focusIdProp : internalFocusId;

  const isHoverControlled = hoveredIndexProp !== undefined;
  const hoveredArcIndex = isHoverControlled ? hoveredIndexProp : internalHoveredIndex;
  const hoveredArc = React.useMemo(
    () => (hoveredArcIndex != null ? (arcs[hoveredArcIndex] ?? null) : null),
    [arcs, hoveredArcIndex],
  );

  const setHovered = React.useCallback(
    (index: number | null) => {
      if (!isHoverControlled) {
        setInternalHoveredIndex(index);
      }
      onHoverChange?.(index);
    },
    [isHoverControlled, onHoverChange],
  );
  // A segment picked with the keyboard stays while the pointer leaves the chart.
  const keyboardRef = React.useRef(false);
  const setHoveredArcIndex = React.useCallback(
    (index: number | null) => {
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
  const setHoveredArc = React.useCallback(
    (arc: ArcDatum | null) => setHoveredArcIndex(arc ? arc.arcIndex : null),
    [setHoveredArcIndex],
  );

  const setFocusId = React.useCallback(
    (nextId: string) => {
      if (!isFocusControlled) {
        setInternalFocusId(nextId);
      }
      onFocusChange?.(nextId);
    },
    [isFocusControlled, onFocusChange],
  );

  const rootFocus = focusById.get(rootId);
  const focus = focusById.get(focusId) ?? rootFocus;
  const prevFocus = focusById.get(prevFocusId) ?? focus;

  // Reset focus / zoom when the hierarchy root or focus mode changes —
  // adjusted during render ("store previous props in state"), not in an effect.
  const [focusResetKey, setFocusResetKey] = React.useState({ rootId, isFocusControlled });
  if (focusResetKey.rootId !== rootId || focusResetKey.isFocusControlled !== isFocusControlled) {
    setFocusResetKey({ rootId, isFocusControlled });
    if (!isFocusControlled) {
      setInternalFocusId(rootId);
    }
    setPrevFocusId(rootId);
    setZoomT(1);
  }

  const enterTiming = React.useMemo(
    () => buildSunburstEnterTiming(arcs, enterStaggerScale),
    [arcs, enterStaggerScale],
  );

  const growControls = React.useRef<ReturnType<typeof animate> | null>(null);
  const zoomControls = React.useRef<ReturnType<typeof animate> | null>(null);
  const zoomGen = React.useRef(0);
  React.useEffect(() => () => zoomControls.current?.stop(), []);

  const zoomTo = React.useCallback(
    (nextId: string) => {
      if (nextId === focusId) {
        return;
      }
      keyboardRef.current = false;
      setHovered(null);
      growControls.current?.stop();
      growRef.current = new Map();
      setGrow(growRef.current);
      setPrevFocusId(focusId);
      setFocusId(nextId);
      zoomControls.current?.stop();
      const gen = ++zoomGen.current;
      if (prefersReducedMotion) {
        setZoomT(1);
        return;
      }
      setZoomT(0);
      zoomControls.current = animate(0, 1, {
        duration: 0.75,
        ease: [0.22, 1, 0.36, 1],
        onUpdate: (value) => {
          if (zoomGen.current === gen) {
            setZoomT(value);
          }
        },
        onComplete: () => {
          if (zoomGen.current === gen) {
            setZoomT(1);
            setPrevFocusId(nextId);
          }
        },
      });
    },
    [focusId, setFocusId, setHovered, prefersReducedMotion],
  );

  const isRelated = React.useCallback(
    (arc: ArcDatum) => {
      if (!hoveredArc) {
        return true;
      }
      return isDescendant(arc, hoveredArc.id) || isOnHoverPath(arc, hoveredArc.id);
    },
    [hoveredArc],
  );

  const growTargets = React.useMemo(
    () =>
      hoveredArc && focus
        ? buildHoverGrowTargets(arcs, hoveredArc, focus, maxDepth, radius, hoverPop, isOnHoverPath)
        : new Map<string, number>(),
    [hoveredArc, arcs, hoverPop, focus, maxDepth, radius],
  );

  React.useEffect(() => {
    const targets = growTargets;
    const starts = new Map(growRef.current);
    const ids = new Set<string>([...starts.keys(), ...targets.keys()]);

    growControls.current?.stop();

    // Reduced motion: render reads `growTargets` directly (no tween state).
    if (prefersReducedMotion) {
      growRef.current = targets;
      return;
    }

    growControls.current = animate(0, 1, {
      duration: 0.42,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (progress) => {
        const next = new Map<string, number>();
        for (const arcId of ids) {
          const start = starts.get(arcId) ?? 0;
          const target = targets.get(arcId) ?? 0;
          const value = start + (target - start) * progress;
          if (value > 0.01) {
            next.set(arcId, value);
          }
        }
        growRef.current = next;
        setGrow(next);
      },
    });
    return () => growControls.current?.stop();
  }, [growTargets, prefersReducedMotion]);

  const displayedGrow = prefersReducedMotion ? growTargets : grow;

  const getColor = React.useCallback(
    (categoryIndex: number, nodeColor?: string) =>
      resolveColor(nodeColor, categoryIndex, palette, colors),
    [palette, colors],
  );

  const getFill = React.useCallback(
    (arcIndex: number, fillOverride?: string, colorOverride?: string) => {
      if (fillOverride) {
        return fillOverride;
      }
      const arc = arcs[arcIndex];
      if (!arc) {
        return getColor(0);
      }
      // A color of the segment's own goes through the same names as a node's, such as `chart-2`.
      if (colorOverride) {
        return getColor(arc.categoryIndex, colorOverride);
      }
      return arc.fill ?? getColor(arc.categoryIndex, arc.color);
    },
    [arcs, getColor],
  );

  const getFillOpacity = React.useCallback(
    (relativeDepth: number, override?: number) =>
      override ?? opacityForRelativeDepth(relativeDepth),
    [],
  );

  const growAmountForArc = React.useCallback(
    (arcId: string) => displayedGrow.get(arcId) ?? 0,
    [displayedGrow],
  );

  const maxExpandedThickness = React.useMemo(
    () => maxHoverSegmentThickness(maxDepth, radius, hoverPop),
    [maxDepth, radius, hoverPop],
  );

  // What is read out -------------------------------------------------------------

  const [announcement, setAnnouncement] = React.useState("");
  const describe = React.useCallback(
    (arc: ArcDatum) => {
      if (!focus) {
        return "";
      }
      const ring = ringArcs(arcs, focus, arc.depth);
      const parts = [
        formatters.number(arc.value),
        messages.sunburstShare(formatters.percent(total > 0 ? arc.value / total : 0)),
        messages.sunburstLevel(arc.depth),
      ];
      const count = focusById.has(arc.id)
        ? arcs.filter((child) => child.parentId === arc.id).length
        : 0;
      if (count > 0) {
        parts.push(messages.sunburstParts(count));
      }
      return messages.chartPointAnnouncement(
        arc.name,
        ring.findIndex((other) => other.id === arc.id) + 1,
        ring.length,
        formatters.list(parts),
      );
    },
    [arcs, focus, focusById, formatters, messages, total],
  );

  // A zoom is announced, however it was made, with the segment the keyboard moved to.
  const shownFocus = React.useRef(focus?.id);
  const pendingSelection = React.useRef<ArcDatum | null>(null);
  React.useEffect(() => {
    if (!focus || shownFocus.current === focus.id) {
      return;
    }
    shownFocus.current = focus.id;
    const selected = pendingSelection.current;
    pendingSelection.current = null;
    setAnnouncement(
      [messages.sunburstShowing(focus.name), selected ? describe(selected) : ""]
        .filter(Boolean)
        .join(" "),
    );
  }, [focus, describe, messages]);

  // Keyboard ---------------------------------------------------------------------

  const select = (arc: ArcDatum, announce = true) => {
    keyboardRef.current = true;
    setHovered(arc.arcIndex);
    if (announce) {
      setAnnouncement(describe(arc));
    }
  };

  const zoomByKey = (nextId: string, selected: ArcDatum | undefined) => {
    zoomTo(nextId);
    pendingSelection.current = selected ?? null;
    if (selected) {
      select(selected, false);
    }
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!focus || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }
    if (event.key === "Escape") {
      if (focus.parentId) {
        event.preventDefault();
        event.stopPropagation();
        zoomByKey(
          focus.parentId,
          arcs.find((arc) => arc.id === focus.id),
        );
      } else if (hoveredArc) {
        event.preventDefault();
        event.stopPropagation();
        keyboardRef.current = false;
        setHovered(null);
        setAnnouncement("");
      }
      return;
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (hoveredArc?.hasChildren) {
        const next = focusById.get(hoveredArc.id);
        zoomByKey(
          hoveredArc.id,
          next ? (ringArcs(arcs, next, next.depth + 1)[0] ?? undefined) : undefined,
        );
      }
      return;
    }
    const step = sunburstKeyStep(event.key, rtl);
    if (!step) {
      return;
    }
    event.preventDefault();
    const next = stepArc(arcs, focus, hoveredArc, step);
    if (next) {
      select(next);
    }
  };

  const onFocus = (event: React.FocusEvent<HTMLDivElement>) => {
    if (!focus || hoveredArc || !event.currentTarget.matches(":focus-visible")) {
      return;
    }
    const first = stepArc(arcs, focus, null, "first");
    if (first) {
      select(first);
    }
  };

  const onBlur = () => {
    if (!keyboardRef.current) {
      return;
    }
    keyboardRef.current = false;
    setHovered(null);
    setAnnouncement("");
  };

  const name = ariaLabel ?? messages.sunburstChartName(data.name);

  const stable = React.useMemo<SunburstStableContextValue | null>(
    () =>
      focus && prevFocus
        ? {
            data,
            name,
            arcs,
            focusById,
            rootId,
            maxDepth,
            radius,
            size,
            focus,
            prevFocus,
            focusId,
            zoomTo,
            zoomT,
            enterTiming,
            skipEnterAnimation,
            growAmountForArc,
            getColor,
            getFill,
            getFillOpacity,
            isRelated,
            isDescendant,
            enterTransition,
            enterStaggerScale,
            playKey,
            hoverPop,
            maxExpandedThickness,
            containerRef,
            rtl,
          }
        : null,
    [
      data,
      name,
      arcs,
      focusById,
      rootId,
      maxDepth,
      radius,
      size,
      focus,
      prevFocus,
      focusId,
      zoomTo,
      zoomT,
      enterTiming,
      skipEnterAnimation,
      growAmountForArc,
      getColor,
      getFill,
      getFillOpacity,
      isRelated,
      enterTransition,
      enterStaggerScale,
      playKey,
      hoverPop,
      maxExpandedThickness,
      rtl,
    ],
  );

  const hover = React.useMemo<SunburstHoverContextValue>(
    () => ({ hoveredArcIndex, setHoveredArcIndex, hoveredArc, setHoveredArc }),
    [hoveredArcIndex, setHoveredArcIndex, hoveredArc, setHoveredArc],
  );

  if (!stable) {
    return null;
  }

  const childArray = React.Children.toArray(children);
  const defsChildren = childArray.filter(
    (child): child is React.ReactElement => React.isValidElement(child) && isDefsComponent(child),
  );

  const outsideChildren: React.ReactElement[] = [];
  const svgChildren: React.ReactNode[] = [];

  for (const child of childArray) {
    if (!React.isValidElement(child)) {
      svgChildren.push(child);
      continue;
    }
    if (isDefsComponent(child)) {
      continue;
    }
    if (isOutsideSvgComponent(componentDisplayName(child))) {
      outsideChildren.push(child);
    } else {
      svgChildren.push(child);
    }
  }

  const segmentChildren = svgChildren.filter(isSunburstSegment);
  const otherSvgChildren = svgChildren.filter((child) => !isSunburstSegment(child));
  const orderedSvgChildren = [...sortSunburstSegments(segmentChildren, arcs), ...otherSvgChildren];

  const summaryId = `${id}-summary`;
  const hintId = `${id}-hint`;

  const chart = (
    <div
      className={cn("ok-text", !surface && "text-foreground", className)}
      data-slot="sunburst-chart"
      dir={dirProp === "auto" ? undefined : dirProp}
      ref={containerRef}
      // A percentage width lets a grid or flex parent make the chart narrower than `size`.
      style={{ maxWidth: size, width: "100%" }}
    >
      {outsideChildren.filter((child) => componentDisplayName(child) === "SunburstBreadcrumb")}
      <div
        aria-describedby={`${summaryId} ${hintId}`}
        aria-label={ariaLabelledby ? undefined : name}
        aria-labelledby={ariaLabelledby}
        aria-roledescription={messages.chartRoleDescription}
        className="ok-focus-ring mx-auto w-full rounded-(--ok-radius-control) outline-transparent"
        data-slot="sunburst-plot"
        onBlur={onBlur}
        onFocus={onFocus}
        onKeyDown={onKeyDown}
        role="group"
        style={{ aspectRatio: "1 / 1", maxWidth: size }}
        tabIndex={arcs.length > 0 ? 0 : undefined}
      >
        {/* A new `playKey` mounts the drawing again, so the whole entrance plays from the start. */}
        <m.svg
          key={playKey}
          animate={{ opacity: 1 }}
          aria-hidden="true"
          initial={skipEnterAnimation ? false : { opacity: 0 }}
          onPointerLeave={() => setHoveredArc(null)}
          style={{ display: "block", overflow: "visible" }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          viewBox={`${-fullRadius} ${-fullRadius} ${size} ${size}`}
          width="100%"
        >
          {defsChildren.length > 0 ? <defs>{defsChildren}</defs> : null}
          {orderedSvgChildren}
        </m.svg>
      </div>
      {outsideChildren.filter((child) => componentDisplayName(child) === "SunburstHint")}

      {/* What a screen reader reads: a summary, the keys, each zoom and segment, and the tree. */}
      <p className="sr-only" id={summaryId}>
        {messages.sunburstChartSummary(arcs.length, maxDepth, formatters.number(total))}
      </p>
      <p className="sr-only" id={hintId}>
        {messages.sunburstChartHint}
      </p>
      <div aria-atomic="true" aria-live="polite" className="sr-only" role="status">
        {announcement}
      </div>
      {arcs.length > 0 ? (
        // A table does not shrink to 1px, so the hiding box is around it: else it widens the page.
        <div className="sr-only">
          <table>
            <caption>{messages.chartDataTableCaption}</caption>
            <thead>
              <tr>
                <th scope="col">{messages.sunburstTableSegment}</th>
                <th scope="col">{messages.sunburstTableLevel}</th>
                <th scope="col">{messages.sunburstTableValue}</th>
                <th scope="col">{messages.sunburstTableShare}</th>
              </tr>
            </thead>
            <tbody>
              {arcs.map((arc) => (
                <tr key={arc.id}>
                  <th scope="row">{arc.trail.slice(1).join(TRAIL_SEPARATOR)}</th>
                  <td>{formatters.number(arc.depth)}</td>
                  <td>{formatters.number(arc.value)}</td>
                  <td>{formatters.percent(total > 0 ? arc.value / total : 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );

  return (
    <SunburstStableContext.Provider value={stable}>
      <SunburstHoverContext.Provider value={hover}>
        {surface ? (
          <div
            className={cn(
              "ok-text mx-auto max-w-full rounded-(--ok-radius-surface-lg) border p-4 text-card-foreground",
              SURFACE_LOOK[look.variant],
              look.depth && SURFACE_DEPTH[look.variant],
              // The lines between segments take the color behind the chart.
              look.variant !== "bare" && "[--chart-background:var(--card)]",
            )}
            data-slot="sunburst-surface"
            dir={dirProp === "auto" ? undefined : dirProp}
            style={{ maxWidth: `calc(${size}px + 2rem + 2px)`, width: "100%" }}
          >
            {chart}
          </div>
        ) : (
          chart
        )}
      </SunburstHoverContext.Provider>
    </SunburstStableContext.Provider>
  );
});

function SunburstChart(props: SunburstChartProps) {
  return (
    <LazyMotion features={domAnimation}>
      <SunburstChartCore {...props} />
    </LazyMotion>
  );
}

SunburstChart.displayName = "SunburstChart";

// --- Segment ---------------------------------------------------------------------------------------

const HOVER_DIM_TRANSITION = { duration: 0.16, ease: "easeOut" as const };

type SunburstSegmentProps = {
  /** The place of the arc in `buildArcs(data).arcs`. */
  index: number;
  /** Optional color override */
  color?: string;
  /** Optional fill override (patterns/gradients) */
  fill?: string;
  /** Optional fill opacity override */
  fillOpacity?: number;
};

const SunburstSegment = React.memo(function SunburstSegment({
  index,
  color: colorProp,
  fill: fillProp,
  fillOpacity: fillOpacityProp,
}: SunburstSegmentProps) {
  const {
    arcs,
    focus,
    prevFocus,
    maxDepth,
    radius,
    zoomT,
    enterTiming,
    enterTransition,
    playKey,
    skipEnterAnimation,
    growAmountForArc,
    getFill,
    getFillOpacity,
    isRelated,
    maxExpandedThickness,
    zoomTo,
    rtl,
  } = useSunburstStable();
  const { setHoveredArc } = useSunburstHover();

  const arc = arcs[index];
  const segmentDelay = (arc ? enterTiming.segmentDelays.get(arc.id)?.delay : undefined) ?? 0;
  const replayId = arc?.id ?? `missing-${index}`;

  const base = React.useMemo(() => {
    if (!arc) {
      return null;
    }
    return transitionGeometry(arc, prevFocus, focus, maxDepth, radius, zoomT);
  }, [arc, prevFocus, focus, maxDepth, radius, zoomT]);

  const visualGeometry = React.useMemo(() => {
    if (!(arc && base)) {
      return null;
    }
    return applyHoverGrow(base, arc.id, growAmountForArc, maxExpandedThickness);
  }, [arc, base, growAmountForArc, maxExpandedThickness]);

  const enterProgress = useMountProgress(
    enterTransition,
    segmentDelay,
    `${playKey}-enter-${replayId}`,
  );
  const enterComplete = useEnterComplete(enterProgress);
  const enterScale = useTransform(enterProgress, [0, 1], [0, 1]);
  const animatedHitPath = useTransform(enterProgress, (value) =>
    base ? (arcPath(base, value, 1) ?? "") : "",
  );
  const animatedVisualPath = useTransform(enterProgress, (value) =>
    visualGeometry ? (arcPath(visualGeometry, value, 1) ?? "") : "",
  );

  if (!arc) {
    return null;
  }

  if (!base) {
    return null;
  }

  const showStatic = skipEnterAnimation || enterComplete;

  const fullHitPath = arcPath(base, 1, 1);
  const fullVisualPath = visualGeometry ? arcPath(visualGeometry, 1, 1) : null;
  if (!(fullHitPath && fullVisualPath)) {
    return null;
  }

  const relativeDepth = arc.depth - focus.depth;
  const segmentFill = getFill(index, fillProp, colorProp);
  const fillOpacity = fillOpacityProp ?? getFillOpacity(relativeDepth);
  const layerOpacity = isRelated(arc) ? 1 : 0.25;
  const dim = skipEnterAnimation ? { duration: 0 } : HOVER_DIM_TRANSITION;

  const groupStyle = {
    cursor: arc.hasChildren ? ("pointer" as const) : ("default" as const),
    transformOrigin: "0px 0px",
  };

  const hitHandlers = {
    onClick: () => arc.hasChildren && zoomTo(arc.id),
    onPointerEnter: () => setHoveredArc(arc),
  };

  const visualPathProps = {
    fill: segmentFill,
    fillOpacity,
    pointerEvents: "none" as const,
    stroke: sunburstCssVars.ring,
    strokeLinejoin: "round" as const,
    strokeWidth: 1,
  };

  return (
    // An RTL chart is the mirror image of the same geometry.
    <g
      data-segment={arc.id}
      data-slot="sunburst-segment"
      transform={rtl ? "scale(-1 1)" : undefined}
    >
      {showStatic ? (
        <m.g
          animate={{ opacity: layerOpacity }}
          initial={false}
          onClick={hitHandlers.onClick}
          onPointerEnter={hitHandlers.onPointerEnter}
          style={groupStyle}
          transition={{ opacity: dim }}
        >
          <path d={fullHitPath} fill="transparent" />
          <path d={fullVisualPath} {...visualPathProps} />
        </m.g>
      ) : (
        <m.g
          animate={{ opacity: layerOpacity }}
          initial={false}
          onClick={hitHandlers.onClick}
          onPointerEnter={hitHandlers.onPointerEnter}
          style={{ ...groupStyle, scale: enterScale }}
          transition={{ opacity: dim }}
        >
          <m.path d={animatedHitPath} fill="transparent" />
          <m.path d={animatedVisualPath} {...visualPathProps} />
        </m.g>
      )}
    </g>
  );
});

SunburstSegment.displayName = "SunburstSegment";

// --- Center ----------------------------------------------------------------------------------------

type SunburstCenterProps = {
  className?: string;
};

const SunburstCenter = React.memo(function SunburstCenter({ className }: SunburstCenterProps) {
  const { arcs, focus, prevFocus, maxDepth, radius, zoomT, zoomTo, getColor, getFill } =
    useSunburstStable();

  const { centerR } = ringOptions(focus.depth, maxDepth, radius);
  const liveCenterR =
    centerR * zoomT + ringOptions(prevFocus.depth, maxDepth, radius).centerR * (1 - zoomT);

  if (liveCenterR <= 1) {
    return null;
  }

  // The hub wears the color of the node it stands for, its own one included.
  const focused = arcs.find((arc) => arc.id === focus.id);
  let centerColor = sunburstCssVars.background;
  if (focus.depth !== 0) {
    centerColor = focused ? getFill(focused.arcIndex) : getColor(focus.categoryIndex);
  }

  return (
    // The pointer's zoom out. The keyboard uses Escape, and the breadcrumb.
    <circle
      className={className}
      cx={0}
      cy={0}
      data-slot="sunburst-center"
      fill={centerColor}
      onClick={() => focus.parentId && zoomTo(focus.parentId)}
      r={Math.max(liveCenterR - 2, 0)}
      stroke={sunburstCssVars.ring}
      strokeWidth={1}
      style={{ cursor: focus.parentId ? "pointer" : "default" }}
    />
  );
});

SunburstCenter.displayName = "SunburstCenter";

// --- Labels ----------------------------------------------------------------------------------------

type SunburstLabelsProps = {
  fontSize?: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  className?: string;
};

const roundToThousandth = (value: number) => Math.round(value * 1000) / 1000;

const SunburstLabels = React.memo(function SunburstLabels({
  fontSize = 11,
  fill = sunburstCssVars.label,
  stroke = sunburstCssVars.background,
  strokeWidth = 2.5,
  className,
}: SunburstLabelsProps) {
  const {
    arcs,
    focus,
    prevFocus,
    maxDepth,
    radius,
    zoomT,
    enterTiming,
    enterTransition,
    playKey,
    skipEnterAnimation,
    growAmountForArc,
    isRelated,
    maxExpandedThickness,
    rtl,
  } = useSunburstStable();

  const enterDuration =
    typeof enterTransition?.duration === "number"
      ? enterTransition.duration
      : (DEFAULT_CHART_ENTER_TRANSITION.duration as number);
  const labelsDelay = enterTiming.maxDelay + enterDuration * 0.85;

  const labelsProgress = useMountProgress(enterTransition, labelsDelay, `${playKey}-labels`);
  const labelsComplete = useEnterComplete(labelsProgress);
  const labelOpacity = useTransform(labelsProgress, [0, 1], [0, 1]);
  const showLabels = skipEnterAnimation || labelsComplete;

  return (
    <g className={className} data-slot="sunburst-labels">
      {arcs.map((arc) => {
        const base = transitionGeometry(arc, prevFocus, focus, maxDepth, radius, zoomT);
        if (!base) {
          return null;
        }
        const g = applyHoverGrow(base, arc.id, growAmountForArc, maxExpandedThickness);
        const angleSpan = g.a1 - g.a0;
        const r = geomCentroidRadius(g);
        if (angleSpan * r < 26 || g.outerR - g.innerR < 16) {
          return null;
        }
        if (!isRelated(arc)) {
          return null;
        }

        // Mirrored with its segment, then turned so that it still reads upright.
        const mid = rtl ? -geomCentroidAngle(g) : geomCentroidAngle(g);
        // Rounded: the server and the browser differ in the last digits of a sine, and React reports
        // that as a mismatch.
        const x = roundToThousandth(Math.sin(mid) * r);
        const y = roundToThousandth(-Math.cos(mid) * r);
        let deg = ((mid * 180) / Math.PI - 90) % 360;
        if (deg < -180) {
          deg += 360;
        }
        if (deg > 90) {
          deg -= 180;
        }
        if (deg < -90) {
          deg += 180;
        }

        deg = roundToThousandth(deg);

        const labelStyle: React.CSSProperties = {
          fill,
          fontFamily: "inherit",
          fontSize,
          fontWeight: 600,
        };
        if (strokeWidth > 0) {
          labelStyle.paintOrder = "stroke";
          labelStyle.stroke = stroke;
          labelStyle.strokeLinejoin = "round";
          labelStyle.strokeWidth = strokeWidth;
        }

        if (showLabels) {
          return (
            <text
              dominantBaseline="middle"
              key={`label-${arc.id}`}
              pointerEvents="none"
              style={{ ...labelStyle, opacity: 1 }}
              textAnchor="middle"
              transform={`rotate(${deg} ${x} ${y})`}
              x={x}
              y={y}
            >
              {arc.name}
            </text>
          );
        }

        return (
          <m.text
            dominantBaseline="middle"
            key={`label-${arc.id}`}
            pointerEvents="none"
            style={{ ...labelStyle, opacity: labelOpacity }}
            textAnchor="middle"
            transform={`rotate(${deg} ${x} ${y})`}
            x={x}
            y={y}
          >
            {arc.name}
          </m.text>
        );
      })}
    </g>
  );
});

SunburstLabels.displayName = "SunburstLabels";

// --- Hint ------------------------------------------------------------------------------------------

type SunburstHintContext = {
  /** The path to the hovered segment, or what to do next. */
  hintText: string;
  hoveredArc: ArcDatum | null;
  focus: Focus;
};

type SunburstHintProps = {
  className?: string;
  children?: React.ReactNode | ((context: SunburstHintContext) => React.ReactNode);
};

const SunburstHint = React.memo(function SunburstHint({ className, children }: SunburstHintProps) {
  const messages = useMessages();
  const { focus } = useSunburstStable();
  const { hoveredArc } = useSunburstHover();

  let hintText = focus.depth === 0 ? messages.sunburstHintRoot : messages.sunburstHintZoomed;
  if (hoveredArc) {
    hintText = hoveredArc.trail.join(TRAIL_SEPARATOR);
  }

  const context: SunburstHintContext = { hintText, hoveredArc, focus };

  let content: React.ReactNode;
  if (typeof children === "function") {
    content = children(context);
  } else if (children == null) {
    content = hintText;
  } else {
    content = children;
  }

  return (
    <div
      className={cn(className ?? "mt-3 min-h-5 text-center text-muted-foreground text-sm")}
      data-slot="sunburst-hint"
      style={{ minHeight: 20 }}
    >
      {content}
    </div>
  );
});

SunburstHint.displayName = "SunburstHint";

// --- Breadcrumb ------------------------------------------------------------------------------------

type SunburstBreadcrumbItem = {
  id: string;
  label: string;
  isCurrent: boolean;
};

function useSunburstBreadcrumbItems() {
  const { data, focus, focusById, rootId, zoomTo } = useSunburstStable();
  const rootName = data.name;

  const items = React.useMemo((): SunburstBreadcrumbItem[] => {
    const crumbs: Focus[] = [];
    let current: Focus | undefined = focus;
    while (current) {
      crumbs.unshift(current);
      current = current.parentId ? focusById.get(current.parentId) : undefined;
    }

    return crumbs.map((crumb, index) => ({
      id: crumb.id,
      label: crumb.id === rootId ? rootName : crumb.name,
      isCurrent: index === crumbs.length - 1,
    }));
  }, [rootName, focus, focusById, rootId]);

  return { items, zoomTo };
}

type SunburstBreadcrumbProps = {
  className?: string;
  children: React.ReactNode;
};

const SunburstBreadcrumb = React.memo(function SunburstBreadcrumb({
  className,
  children,
}: SunburstBreadcrumbProps) {
  const messages = useMessages();
  const { name } = useSunburstStable();
  // It is a Breadcrumb, so its parts (the list, the links) go straight in. It is named after its chart,
  // so two charts on a page have two names.
  return (
    <Breadcrumb
      aria-label={messages.sunburstDrillPath(name)}
      className={className ?? "mb-4"}
      data-slot="sunburst-breadcrumb"
    >
      {children}
    </Breadcrumb>
  );
});

SunburstBreadcrumb.displayName = "SunburstBreadcrumb";

export {
  buildArcs,
  SunburstBreadcrumb,
  SunburstCenter,
  SunburstChart,
  SunburstHint,
  SunburstLabels,
  SunburstSegment,
  sunburstCssVars,
  useSunburstBreadcrumbItems,
  useSunburstHover,
  useSunburstStable,
};
export type {
  ArcDatum,
  Focus,
  SunburstBreadcrumbItem,
  SunburstBreadcrumbProps,
  SunburstCenterProps,
  SunburstChartProps,
  SunburstHintContext,
  SunburstHintProps,
  SunburstLabelsProps,
  SunburstNode,
  SunburstSegmentProps,
};
