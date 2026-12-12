// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  AnimatePresence,
  type AnimationPlaybackControls,
  animate,
  cancelFrame,
  domAnimation,
  frame,
  frameData,
  LazyMotion,
  MotionConfig,
  type MotionValue,
  type Process,
  type Transition,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";
import { createPortal, flushSync } from "react-dom";

import { useFieldLook, SURFACE_DEPTH, LIT_EDGE } from "@/hooks/okui/use-field-look";
import { useLocale, useMessages } from "@/hooks/okui/use-messages";
import {
  CHART_FLOAT,
  CHART_FLOAT_LOOK,
  CHART_FLOAT_TEXT,
  CHART_FLOAT_VALUE,
  type ChartPalette,
  createFormatters,
  type DirProp,
  type Direction,
  type Formatters,
  type Margin,
  resolveColor,
} from "@/lib/okui/chart-core";
import { usePrefersReducedMotion } from "@/lib/okui/chart-motion";
import {
  DEFAULT_SANKEY_MARGIN,
  focusAnchor,
  isNodeConnected,
  type LaidGraph,
  type LaidLink,
  type LaidNode,
  layoutSankey,
  linkDelay,
  linkEnds,
  linkPathOf,
  type NodeLabelLayout,
  type NodeOrIndex,
  nodeDelays,
  nodeDisplayValue,
  nodeIndexOf,
  nodeLabelLayouts,
  nodeOrder,
  nodeObjectOf,
  type PhysicalMargin,
  physicalAnchor,
  physicalMargin,
  type SankeyData,
  type SankeyFocus,
  type SankeyLabelOrientation,
  type SankeyLinkDatum,
  type SankeyNodeDatum,
  stepFocus,
} from "@/lib/okui/sankey-core";
import { warnOnce } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";

// A Sankey chart: the flow between the nodes of a graph, as bars joined by bands that are as wide as the
// value they carry. It is built from a root and three parts, `SankeyChart`, `SankeyLink`, `SankeyNode`
// and `SankeyTooltip`, which read the layout from the root. It runs from the start edge of the page to
// the end edge, so in an Arabic page the first column is at the right and the flow runs to the left.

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

/** Measures the box it fills, without clipping what is drawn at its edge, such as a tooltip. */
function ParentSize({ children }: { children: (size: Size) => React.ReactNode }) {
  const parent = React.useRef<HTMLDivElement | null>(null);
  const { width, height } = useElementSize(parent);
  return (
    <div className="relative h-full w-full">
      <div ref={parent} className="absolute inset-0">
        {children({ width, height })}
      </div>
    </div>
  );
}

// --- Motion ----------------------------------------------------------------------------------------

// The enter of the reference: one tween, 1100 ms long, on an easing that holds at both ends. Every
// part of the reveal uses it with a delay of its own, and so does a node or a label that changes
// opacity afterwards.
const ENTER_MS = 1100;
const ENTER_EASE = [0.85, 0, 0.15, 1] as const;
const DEFAULT_ENTER_TRANSITION: Transition = {
  type: "tween",
  duration: ENTER_MS / 1000,
  ease: ENTER_EASE,
};

function transitionWithDelay(
  transition: Transition | undefined,
  delaySeconds: number,
  play: boolean,
): Transition {
  if (!play) return { duration: 0 };
  return { ...(transition ?? DEFAULT_ENTER_TRANSITION), delay: delaySeconds };
}

/** Drives 0 to 1 enter progress with the enter transition. It starts again when `replayKey` changes. */
function useMountProgress(
  enterTransition: Transition | undefined,
  delaySeconds: number,
  replayKey: number | string,
  play: boolean,
) {
  const progress = useMotionValue(play ? 0 : 1);
  const transitionRef = React.useRef(enterTransition);
  // The latest transition, without restarting the tween on every new object identity.
  React.useEffect(() => {
    transitionRef.current = enterTransition;
  });
  // biome-ignore lint/correctness/useExhaustiveDependencies: replayKey retriggers the enter
  React.useEffect(() => {
    if (!play) {
      progress.set(1);
      return;
    }
    progress.set(0);
    const controls = animate(progress, 1, {
      ...(transitionRef.current ?? DEFAULT_ENTER_TRANSITION),
      delay: delaySeconds,
    });
    return () => controls.stop();
  }, [delaySeconds, replayKey, progress, play]);
  return progress;
}

// --- Context ---------------------------------------------------------------------------------------

type SankeyTooltipData = {
  type: "node" | "link";
  nodeIndex?: number;
  linkIndex?: number;
  x: number;
  y: number;
  data: SankeyNodeDatum | SankeyLinkDatum;
};

type SankeyLayoutContextValue = {
  // Layout data
  graph: LaidGraph;
  nodes: LaidNode[];
  links: LaidLink[];

  // Dimensions
  width: number;
  height: number;
  innerWidth: number;
  innerHeight: number;
  /** The margins from the physical left and right: the start margin is the right one in an RTL chart. */
  margin: PhysicalMargin;
  dir: Direction;
  rtl: boolean;

  // Hover state
  hoveredNodeIndex: number | null;
  hoveredLinkIndex: number | null;
  setHoveredNodeIndex: (index: number | null) => void;
  setHoveredLinkIndex: (index: number | null) => void;

  // Tooltip
  tooltipData: SankeyTooltipData | null;
  setTooltipData: React.Dispatch<React.SetStateAction<SankeyTooltipData | null>>;
  containerRef: React.RefObject<HTMLDivElement | null>;

  // Animation
  animationDuration: number;
  /** Motion enter transition (spring or cubic-bezier tween). */
  enterTransition?: Transition;
  /** Increments when the enter animation should replay. */
  revealEpoch: number;
  /** Whether the reveal plays: off with `animate={false}` and for people who ask for less motion. */
  play: boolean;

  // Link path generator
  createPath: (link: LaidLink) => string;

  // What the parts write and color with
  formatters: Formatters;
  /** The default color of a node by its index: its own `color`, `colors`, then `palette`. */
  colorOf: (node: LaidNode, index: number) => string;
  /** A prefix for the ids the parts define in the document. */
  idPrefix: string;
  /** The look of the page's fields, which the tooltip panel wears. */
  look: "outline" | "soft" | "bare";
  depth: boolean;
};

type SankeyContextValue = SankeyLayoutContextValue & {
  // Mouse position for dynamic tooltips
  mousePos: { x: number; y: number } | null;
};

// The pointer position changes on every move, so it has its own context: only the tooltip reads it.
const SankeyContext = React.createContext<SankeyLayoutContextValue | null>(null);
const SankeyPointerContext = React.createContext<SankeyContextValue["mousePos"]>(null);

function useSankeyLayout(): SankeyLayoutContextValue {
  const context = React.useContext(SankeyContext);
  if (!context) throw new Error("useSankeyLayout must be used within a SankeyChart");
  return context;
}

function useSankey(): SankeyContextValue {
  const context = React.useContext(SankeyContext);
  const mousePos = React.useContext(SankeyPointerContext);
  if (!context) throw new Error("useSankey must be used within a SankeyChart");
  return { ...context, mousePos };
}

// --- Root ------------------------------------------------------------------------------------------

type SankeyChartProps = {
  /** The nodes and the links between them: a link names its source and target by their index in `nodes`. */
  data: SankeyData;
  /** The space round the plot, in logical sides: 40 above and below, and 180 at each end. The labels sit in it. */
  margin?: Partial<Margin>;
  /** The base of the reveal's stagger, in milliseconds. It is 1100 by default. */
  animationDuration?: number;
  /** The enter transition: a spring or a cubic-bezier tween. A 1100 ms tween on an easing that holds at both ends by default. */
  enterTransition?: Transition;
  /** Plays the reveal again when it changes. */
  revealSignature?: string;
  /** Width over height of the chart, as in CSS: `"2 / 1"` by default. */
  aspectRatio?: string;
  /** The width of a node, in pixels. It is 16 by default. */
  nodeWidth?: number;
  /** The space between the nodes of a column, in pixels. It is 24 by default. */
  nodePadding?: number;
  /**
   * The colors nodes take when they have no `color`. `theme`, the default, is the theme's own chart
   * colors, so a base or an accent you chose colors the chart. `default`, `ocean`, `sunset` and `grove`
   * are colorful sets, and `monochrome` is the text color and steps of it.
   */
  palette?: ChartPalette;
  /** Your own node colors by place, any CSS color or `chart-1` to `chart-5`. They win over `palette`, and a node's own `color` wins over them. */
  colors?: string[];
  /** Puts the chart on a surface like a Card. Off by default, so the chart is transparent. */
  surface?: boolean;
  /** Plays the reveal. On by default; it does not run for people who ask for less motion. */
  animate?: boolean;
  /** `auto` reads the direction of the page. */
  dir?: DirProp;
  /** The language of the numbers. It is the language of the page by default. */
  locale?: string;
  className?: string;
  /** The parts: `SankeyLink`, `SankeyNode` and `SankeyTooltip`. */
  children: React.ReactNode;
  /** The hovered node, for a chart you drive yourself, such as from a legend. Pair it with `onNodeHoverChange`. */
  hoveredNodeIndex?: number | null;
  /** Called when the hovered node changes. */
  onNodeHoverChange?: (index: number | null) => void;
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

type SankeyChartCoreProps = {
  data: SankeyData;
  width: number;
  height: number;
  margin: Margin;
  dir: Direction;
  animationDuration: number;
  enterTransition?: Transition;
  revealSignature: string;
  nodeWidth: number;
  nodePadding: number;
  palette: ChartPalette;
  colors?: string[];
  play: boolean;
  formatters: Formatters;
  look: "outline" | "soft" | "bare";
  depth: boolean;
  label?: string;
  labelledby?: string;
  describedby: string;
  children: React.ReactNode;
  hoveredNodeIndexProp?: number | null;
  onNodeHoverChange?: (index: number | null) => void;
};

function SankeyChartInner(props: SankeyChartCoreProps) {
  const { width, height } = props;

  if (width < 10 || height < 10) {
    return null;
  }

  return <SankeyChartCore {...props} />;
}

const SankeyChartCore = React.memo(function SankeyChartCore({
  data,
  width,
  height,
  margin: logicalMargin,
  dir,
  animationDuration,
  enterTransition,
  revealSignature,
  nodeWidth,
  nodePadding,
  palette,
  colors,
  play,
  formatters,
  look,
  depth,
  label,
  labelledby,
  describedby,
  children,
  hoveredNodeIndexProp,
  onNodeHoverChange,
}: SankeyChartCoreProps) {
  const messages = useMessages();
  const rtl = dir === "rtl";
  const idPrefix = React.useId();
  const containerRef = React.useRef<HTMLDivElement>(null);
  const svgRef = React.useRef<SVGSVGElement>(null);
  const [revealEpoch, setRevealEpoch] = React.useState(1);
  const [internalHoveredNodeIndex, setInternalHoveredNodeIndex] = React.useState<number | null>(
    null,
  );
  const isNodeHoverControlled = hoveredNodeIndexProp !== undefined;
  const hoveredNodeIndex = isNodeHoverControlled ? hoveredNodeIndexProp : internalHoveredNodeIndex;
  const setHoveredNodeIndex = React.useCallback(
    (index: number | null) => {
      if (isNodeHoverControlled) {
        onNodeHoverChange?.(index);
      } else {
        setInternalHoveredNodeIndex(index);
      }
    },
    [isNodeHoverControlled, onNodeHoverChange],
  );
  const [hoveredLinkIndex, setHoveredLinkIndex] = React.useState<number | null>(null);
  const [tooltipData, setTooltipData] = React.useState<SankeyTooltipData | null>(null);
  const [mousePos, setMousePos] = React.useState<{ x: number; y: number } | null>(null);

  const margin = physicalMargin(logicalMargin, width, dir);
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  // Replay the reveal when motion settings change. Adjusted during render ("store previous props in
  // state") instead of setState in an effect, so a replay costs one render rather than a commit plus a
  // cascading re-render.
  const [revealKey, setRevealKey] = React.useState({ animationDuration, revealSignature });
  if (
    revealKey.animationDuration !== animationDuration ||
    revealKey.revealSignature !== revealSignature
  ) {
    setRevealKey({ animationDuration, revealSignature });
    setRevealEpoch((n) => n + 1);
  }

  const graph = React.useMemo(
    () => layoutSankey({ data, innerWidth, innerHeight, nodeWidth, nodePadding, dir }),
    [data, innerWidth, innerHeight, nodeWidth, nodePadding, dir],
  );

  const createPath = React.useCallback((link: LaidLink) => linkPathOf(link, dir), [dir]);

  const colorOf = React.useCallback(
    (node: LaidNode, index: number) => resolveColor(node.color, index, palette, colors),
    [palette, colors],
  );

  // --- The keyboard: a focus on a node or a flow, which lights it as the pointer does ---

  const [focus, setFocus] = React.useState<SankeyFocus | null>(null);
  const [announcement, setAnnouncement] = React.useState("");

  const announce = React.useCallback(
    (target: SankeyFocus) => {
      if (!graph) return "";
      if (target.type === "node") {
        const node = graph.nodes[target.index];
        if (!node) return "";
        const value = nodeDisplayValue(node, target.index, graph.links);
        return messages.chartPointAnnouncement(
          node.name,
          nodeOrder(graph.nodes).indexOf(target.index) + 1,
          graph.nodes.length,
          messages.sankeyNodeValue(formatters.number(value), value),
        );
      }
      const link = graph.links[target.index];
      if (!link) return "";
      const source = nodeObjectOf(link.source as NodeOrIndex);
      const target2 = nodeObjectOf(link.target as NodeOrIndex);
      return messages.chartPointAnnouncement(
        messages.sankeyLinkTitle(source?.name ?? "", target2?.name ?? ""),
        target.index + 1,
        graph.links.length,
        formatters.number(link.value),
      );
    },
    [graph, messages, formatters],
  );

  const showFocus = React.useCallback(
    (next: SankeyFocus | null) => {
      setFocus(next);
      setMousePos(null);
      if (!(next && graph)) {
        setHoveredNodeIndex(null);
        setHoveredLinkIndex(null);
        setTooltipData(null);
        setAnnouncement("");
        return;
      }
      const anchor = focusAnchor(next, graph, dir) ?? { x: 0, y: 0 };
      if (next.type === "node") {
        const node = graph.nodes[next.index]!;
        setHoveredLinkIndex(null);
        setHoveredNodeIndex(next.index);
        setTooltipData({
          type: "node",
          nodeIndex: next.index,
          x: anchor.x,
          y: anchor.y,
          data: node,
        });
      } else {
        const link = graph.links[next.index]!;
        setHoveredNodeIndex(null);
        setHoveredLinkIndex(next.index);
        setTooltipData({
          type: "link",
          linkIndex: next.index,
          x: anchor.x,
          y: anchor.y,
          data: link,
        });
      }
      setAnnouncement(announce(next));
    },
    [graph, dir, announce, setHoveredNodeIndex],
  );

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!graph) return;
    if (event.key === "Escape") {
      if (!focus) return;
      event.preventDefault();
      event.stopPropagation();
      showFocus(null);
      return;
    }
    const next = stepFocus(event.key, focus, graph, dir);
    if (event.key.startsWith("Arrow") || event.key === "Home" || event.key === "End") {
      event.preventDefault();
    }
    if (next) showFocus(next);
  };

  const onFocus = (event: React.FocusEvent<HTMLDivElement>) => {
    // Only a keyboard arrival lights a node: a click focuses the box too, and the pointer does the rest.
    if (!graph || focus || event.target !== event.currentTarget) return;
    if (!event.currentTarget.matches(":focus-visible")) return;
    const first = stepFocus("Home", null, graph, dir);
    if (first) showFocus(first);
  };

  const onBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
    if (focus) showFocus(null);
  };

  const handleMouseMove = React.useCallback((event: React.MouseEvent) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;
    setMousePos({ x: event.clientX - rect.left, y: event.clientY - rect.top });
  }, []);

  const handleMouseLeave = React.useCallback(() => {
    // The keyboard holds its node and its tooltip while the pointer goes by.
    if (focus) return;
    setHoveredNodeIndex(null);
    setHoveredLinkIndex(null);
    setTooltipData(null);
    setMousePos(null);
  }, [focus, setHoveredNodeIndex]);

  if (!graph) {
    return (
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">
        {messages.chartNoData}
      </div>
    );
  }

  const layoutValue: SankeyLayoutContextValue = {
    graph,
    nodes: graph.nodes,
    links: graph.links,
    width,
    height,
    innerWidth,
    innerHeight,
    margin,
    dir,
    rtl,
    hoveredNodeIndex,
    hoveredLinkIndex,
    setHoveredNodeIndex,
    setHoveredLinkIndex,
    tooltipData,
    setTooltipData,
    containerRef,
    animationDuration,
    enterTransition,
    revealEpoch,
    play,
    createPath,
    formatters,
    colorOf,
    idPrefix,
    look,
    depth,
  };

  return (
    <SankeyContext.Provider value={layoutValue}>
      <SankeyPointerContext.Provider value={mousePos}>
        <div
          ref={containerRef}
          role="group"
          tabIndex={0}
          aria-label={label}
          aria-labelledby={labelledby}
          aria-describedby={describedby}
          aria-roledescription={messages.chartRoleDescription}
          data-slot="sankey-chart-plot"
          className="ok-focus-ring relative h-full w-full touch-pan-y rounded-(--ok-radius-control) outline-transparent select-none"
          onKeyDown={onKeyDown}
          onFocus={onFocus}
          onBlur={onBlur}
        >
          <svg
            ref={svgRef}
            aria-hidden="true"
            className="overflow-visible"
            focusable="false"
            height={height}
            onMouseLeave={handleMouseLeave}
            onMouseMove={handleMouseMove}
            style={{ direction: "ltr" }}
            width={width}
          >
            <g transform={`translate(${margin.left},${margin.top})`}>{children}</g>
          </svg>
          <div aria-live="polite" aria-atomic="true" className="sr-only" role="status">
            {announcement}
          </div>
        </div>
      </SankeyPointerContext.Provider>
    </SankeyContext.Provider>
  );
});

function SankeyChart({
  data,
  margin: marginProp,
  animationDuration = 1100,
  enterTransition,
  revealSignature = "",
  aspectRatio = "2 / 1",
  nodeWidth = 16,
  nodePadding = 24,
  palette = "theme",
  colors,
  surface = false,
  animate: animateProp = true,
  dir: dirProp = "auto",
  locale,
  className,
  children,
  hoveredNodeIndex,
  onNodeHoverChange,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
}: SankeyChartProps) {
  const messages = useMessages();
  const { variant: look, depth } = useFieldLook({});
  const language = useLocale();
  const tag = locale ?? language;
  const formatters = React.useMemo(() => createFormatters(tag), [tag]);
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const root = React.useRef<HTMLDivElement | null>(null);

  const [autoDir, setAutoDir] = React.useState<Direction>("ltr");
  useIsoLayoutEffect(() => {
    if (dirProp !== "auto" || !root.current) return;
    setAutoDir(getComputedStyle(root.current).direction === "rtl" ? "rtl" : "ltr");
  }, [dirProp]);
  const dir: Direction = dirProp === "auto" ? autoDir : dirProp;

  React.useEffect(() => {
    if (!ariaLabel && !ariaLabelledby) warnOnce("sankeyChartNeedsName");
  }, [ariaLabel, ariaLabelledby]);

  const margin = React.useMemo(() => ({ ...DEFAULT_SANKEY_MARGIN, ...marginProp }), [marginProp]);

  const summaryId = `${id}-summary`;
  const hintId = `${id}-hint`;
  const nameOf = (index: number) => data.nodes[index]?.name ?? "";

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <div
          ref={root}
          data-slot="sankey-chart"
          dir={dirProp === "auto" ? undefined : dirProp}
          className={cn(
            "ok-text relative flex w-full min-w-0 flex-col gap-3",
            surface
              ? cn(
                  "rounded-(--ok-radius-surface-lg) border p-4 text-card-foreground",
                  SURFACE_LOOK[look],
                  depth && SURFACE_DEPTH[look],
                )
              : "text-foreground",
            className,
          )}
        >
          <div className="relative w-full" style={{ aspectRatio }}>
            <ParentSize>
              {({ width, height }) => (
                <SankeyChartInner
                  animationDuration={animationDuration}
                  colors={colors}
                  data={data}
                  describedby={`${summaryId} ${hintId}`}
                  dir={dir}
                  enterTransition={enterTransition}
                  formatters={formatters}
                  height={height}
                  hoveredNodeIndexProp={hoveredNodeIndex}
                  label={ariaLabel}
                  labelledby={ariaLabelledby}
                  depth={depth}
                  look={look}
                  margin={margin}
                  nodePadding={nodePadding}
                  nodeWidth={nodeWidth}
                  onNodeHoverChange={onNodeHoverChange}
                  palette={palette}
                  play={animateProp && !reduced}
                  revealSignature={revealSignature}
                  width={width}
                >
                  {children}
                </SankeyChartInner>
              )}
            </ParentSize>
          </div>
          <p className="sr-only" id={summaryId} suppressHydrationWarning>
            {messages.sankeyChartSummary(data.nodes.length, data.links.length)}
          </p>
          <p className="sr-only" id={hintId}>
            {messages.sankeyChartHint}
          </p>
          {data.links.length > 0 ? (
            <div className="sr-only">
              <table>
                <caption>{messages.chartDataTableCaption}</caption>
                <thead>
                  <tr>
                    <th scope="col">{messages.sankeyTableSource}</th>
                    <th scope="col">{messages.sankeyTableTarget}</th>
                    <th scope="col">{messages.sankeyTableValue}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.links.map((link, index) => (
                    <tr key={index}>
                      <th scope="row">{nameOf(link.source)}</th>
                      <td>{nameOf(link.target)}</td>
                      <td>{formatters.number(link.value)}</td>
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

SankeyChart.displayName = "SankeyChart";

// --- Link ------------------------------------------------------------------------------------------

const gradientIdOf = (prefix: string, index: number) => `${prefix}-link-gradient-${index}`;

type SankeyLinkProps = {
  /** Stroke color for links (overrides the gradient). */
  stroke?: string;
  /** Stroke opacity. 0.5 by default. */
  strokeOpacity?: number;
  /** Opacity when another link or node is hovered. 0.1 by default. */
  fadedOpacity?: number;
  /** Use a gradient from the color of the source to the color of the target. On by default. */
  useGradient?: boolean;
  /** The color of a node, for the gradient. */
  getNodeColor?: (node: LaidNode, index: number) => string;
  /** The color of a link (overrides the gradient). */
  getLinkColor?: (link: LaidLink, index: number) => string;
  /** Pattern definitions to put in the `defs` of the chart: `PatternPreset` and the other patterns. */
  patterns?: React.ReactNode;
  /** The id of the pattern a link is stroked with, or `null` or `undefined` to use the gradient or the color. */
  getLinkPattern?: (link: LaidLink, index: number) => string | null | undefined;
};

type AnimatedLinkProps = {
  path: string;
  width: number;
  stroke: string;
  strokeOpacity: number;
  index: number;
  totalLinks: number;
  isFaded: boolean;
  isHighlighted: boolean;
  fadedOpacity: number;
  animationDuration: number;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
};

function AnimatedLink({
  path,
  width,
  stroke,
  strokeOpacity,
  index,
  totalLinks,
  isFaded,
  isHighlighted,
  fadedOpacity,
  animationDuration,
  onMouseEnter,
  onMouseLeave,
}: AnimatedLinkProps) {
  const { enterTransition, revealEpoch, play } = useSankeyLayout();
  const pathRef = React.useRef<SVGPathElement>(null);
  const [pathLength, setPathLength] = React.useState(0);

  // Links animate during the last 80% of total duration, starting at 20%
  const staggerDelaySeconds = linkDelay(index, totalLinks, animationDuration);

  useIsoLayoutEffect(() => {
    if (pathRef.current) {
      setPathLength(pathRef.current.getTotalLength());
    }
  }, [path]);

  const progress = useMountProgress(
    enterTransition,
    staggerDelaySeconds,
    `${revealEpoch}-${index}`,
    play,
  );
  const strokeDashoffset = useTransform(progress, [0, 1], [pathLength, 0]);

  // Calculate target opacity
  const getTargetOpacity = () => {
    if (isFaded) {
      return fadedOpacity;
    }
    if (isHighlighted) {
      return Math.min(1, strokeOpacity * 1.3);
    }
    return strokeOpacity;
  };
  const targetOpacity = getTargetOpacity();

  // Dasharray for path reveal
  const dashArray = pathLength > 0 && play ? `${pathLength} ${pathLength}` : "none";

  // Ensure opacity values are always numbers
  const initialOpacity = strokeOpacity ?? 0.5;
  const animatedOpacity = targetOpacity ?? initialOpacity;

  return (
    <m.path
      animate={{ opacity: animatedOpacity }}
      d={path}
      data-slot="sankey-link"
      fill="none"
      initial={{ opacity: initialOpacity }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      ref={pathRef}
      stroke={stroke}
      strokeDasharray={dashArray}
      strokeWidth={Math.max(1, width)}
      style={{
        cursor: "pointer",
        strokeDashoffset,
      }}
      transition={{ duration: 0.18, ease: "easeOut" }}
    />
  );
}

function SankeyLink({
  stroke,
  strokeOpacity = 0.5,
  fadedOpacity = 0.1,
  useGradient = true,
  getNodeColor,
  getLinkColor,
  patterns,
  getLinkPattern,
}: SankeyLinkProps) {
  const {
    links,
    hoveredNodeIndex,
    hoveredLinkIndex,
    setHoveredLinkIndex,
    setTooltipData,
    animationDuration,
    createPath,
    colorOf,
    dir,
    idPrefix,
  } = useSankeyLayout();

  // Get color for a node (for gradients)
  const getNodeColorFn = React.useCallback(
    (node: LaidNode): string => {
      if (getNodeColor) {
        return getNodeColor(node, node.index ?? 0);
      }
      return colorOf(node, node.index ?? 0);
    },
    [getNodeColor, colorOf],
  );

  // Get color for a link (solid color, when not using gradient)
  const getLinkColorFn = React.useCallback(
    (link: LaidLink, index: number) => {
      if (getLinkColor) {
        return getLinkColor(link, index);
      }
      return stroke || "var(--chart-line-primary, var(--foreground))";
    },
    [getLinkColor, stroke],
  );

  // Check if any element is hovered
  const isAnyHovered = hoveredNodeIndex !== null || hoveredLinkIndex !== null;
  const gradientId = (index: number) => gradientIdOf(idPrefix, index);

  // Build gradient definitions for all links
  const gradientDefs = React.useMemo(() => {
    if (!useGradient || stroke || getLinkColor) {
      return null;
    }

    return links.map((link, index) => {
      const sourceNode = nodeObjectOf(link.source as NodeOrIndex);
      const targetNode = nodeObjectOf(link.target as NodeOrIndex);

      // Always define a gradient so `url(#...)` never points to a missing id. Use fallback colors if
      // nodes can't be resolved.
      const sourceColor = sourceNode ? getNodeColorFn(sourceNode) : "var(--chart-1)";
      const targetColor = targetNode ? getNodeColorFn(targetNode) : "var(--chart-1)";
      const id = gradientIdOf(idPrefix, index);

      // Absolute x positions for the gradient, from where the link leaves its source to where it
      // enters its target. Use userSpaceOnUse to avoid issues with horizontal links (where the
      // bounding box has zero height).
      const { from, to } = linkEnds(link, dir);

      return (
        <linearGradient
          gradientUnits="userSpaceOnUse"
          id={id}
          key={id}
          x1={from}
          x2={to}
          y1="0"
          y2="0"
        >
          <stop offset="0%" style={{ stopColor: sourceColor }} stopOpacity={1} />
          <stop offset="100%" style={{ stopColor: targetColor }} stopOpacity={1} />
        </linearGradient>
      );
    });
  }, [links, useGradient, stroke, getLinkColor, getNodeColorFn, dir, idPrefix]);

  return (
    <g className="sankey-links">
      {/* Pattern and gradient definitions */}
      <defs>
        {patterns}
        {gradientDefs}
      </defs>

      {/* Links */}
      {links.map((link, index) => {
        const path = createPath(link);
        const linkWidth = link.width ?? 1;

        // Skip if path is empty
        if (!path || path.trim() === "") {
          return null;
        }

        const sIdx = nodeIndexOf(link.source as NodeOrIndex);
        const tIdx = nodeIndexOf(link.target as NodeOrIndex);

        // Use fallback indices if we can't resolve
        const sourceIdx = sIdx ?? (typeof link.source === "number" ? link.source : -1);
        const targetIdx = tIdx ?? (typeof link.target === "number" ? link.target : -1);

        const isHighlighted =
          hoveredLinkIndex === index ||
          hoveredNodeIndex === sourceIdx ||
          hoveredNodeIndex === targetIdx;
        const isFaded = isAnyHovered && !isHighlighted;

        const handleMouseEnter = () => {
          setHoveredLinkIndex(index);
          setTooltipData({
            type: "link",
            linkIndex: index,
            x: 0,
            y: 0,
            data: link,
          });
        };

        const handleMouseLeave = () => {
          setHoveredLinkIndex(null);
          setTooltipData(null);
        };

        // Determine stroke color (pattern URL, gradient URL, or solid color)
        let linkStroke: string;
        const patternId = getLinkPattern?.(link, index);
        if (patternId) {
          // Use pattern fill
          linkStroke = `url(#${patternId})`;
        } else if (useGradient && !stroke && !getLinkColor) {
          // Use gradient
          linkStroke = `url(#${gradientId(index)})`;
        } else {
          linkStroke = getLinkColorFn(link, index);
        }

        return (
          <AnimatedLink
            animationDuration={animationDuration}
            fadedOpacity={fadedOpacity}
            index={index}
            isFaded={isFaded}
            isHighlighted={isHighlighted}
            key={`link-${sourceIdx}-${targetIdx}-${link.width ?? link.value ?? ""}`}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            path={path}
            stroke={linkStroke}
            strokeOpacity={strokeOpacity}
            totalLinks={links.length}
            width={linkWidth}
          />
        );
      })}
    </g>
  );
}

SankeyLink.displayName = "SankeyLink";

// --- Node ------------------------------------------------------------------------------------------

type SankeyNodeProps = {
  /** Fill color for nodes. By default each takes its own `color`, then `colors`, then `palette`. */
  fill?: string;
  /** Corner radius for nodes. 4 by default. */
  lineCap?: number;
  /** Opacity when another node or link is hovered. 0.4 by default. */
  fadedOpacity?: number;
  /** Show node labels. On by default. */
  showLabels?: boolean;
  /** Show value labels under node names. On by default. */
  showValueLabels?: boolean;
  /**
   * Label reading direction for outside node labels.
   * - `"horizontal"`: labels sit beside the nodes (default).
   * - `"vertical"`: labels rotate 90° and read along the node edge.
   */
  labelOrientation?: SankeyLabelOrientation;
  /** A custom node color function. */
  getNodeColor?: (node: LaidNode, index: number) => string;
  /** How the figure under a node's name is written. "8,500 sessions" in the language of the page by default. */
  formatValue?: (value: number) => string;
};

type AnimatedNodeProps = {
  x: number;
  y: number;
  width: number;
  height: number;
  fill: string;
  rx: number;
  index: number;
  totalNodes: number;
  isFaded: boolean;
  fadedOpacity: number;
  animationDuration: number;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  name: string;
  valueText: string;
  isLeftSide: boolean;
  showLabels: boolean;
  showValueLabels: boolean;
  labelOrientation: SankeyLabelOrientation;
};

function NodeLabel({
  layout,
  opacity,
  transition,
  className,
  play,
  dir,
  children,
}: {
  layout: NodeLabelLayout;
  opacity: number;
  transition: Transition;
  className: string;
  play: boolean;
  dir: Direction;
  children: React.ReactNode;
}) {
  return (
    <m.g
      animate={{
        opacity,
        x: layout.x,
        y: layout.y,
        rotate: layout.rotate,
      }}
      initial={
        play
          ? {
              opacity: 0,
              x: layout.initialX,
              y: layout.initialY,
              rotate: layout.rotate,
            }
          : false
      }
      transition={transition}
    >
      <text
        className={className}
        dy={layout.dy}
        style={{ direction: dir }}
        textAnchor={physicalAnchor(layout.textAnchor, dir)}
        x={layout.textLocalX}
      >
        {children}
      </text>
    </m.g>
  );
}

function AnimatedNode({
  x,
  y,
  width,
  height,
  fill,
  rx,
  index,
  totalNodes,
  isFaded,
  fadedOpacity,
  animationDuration,
  onMouseEnter,
  onMouseLeave,
  name,
  valueText,
  isLeftSide,
  showLabels,
  showValueLabels,
  labelOrientation,
}: AnimatedNodeProps) {
  const { enterTransition, revealEpoch, play, dir } = useSankeyLayout();

  const delays = nodeDelays(index, totalNodes, animationDuration);
  const nodeEnter = transitionWithDelay(enterTransition, delays.node, play);
  const nameEnter = transitionWithDelay(enterTransition, delays.name, play);
  const valueEnter = transitionWithDelay(enterTransition, delays.value, play);
  const nodeOpacity = isFaded ? fadedOpacity : 1;
  const nameOpacity = isFaded ? fadedOpacity : 1;
  const valueOpacity = isFaded ? fadedOpacity * 0.8 : 0.6;
  const labelLayouts = nodeLabelLayouts({
    labelOrientation,
    isLeftSide,
    x,
    y,
    width,
    height,
    showValueLabels,
  });

  return (
    <m.g
      data-slot="sankey-node"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      style={{ cursor: "pointer" }}
    >
      <m.rect
        animate={{ opacity: nodeOpacity, scaleY: 1 }}
        fill={fill}
        height={height}
        initial={play ? { opacity: 0, scaleY: 0 } : false}
        key={`node-${index}-${revealEpoch}`}
        rx={rx}
        ry={rx}
        style={{ originY: 0.5 }}
        transition={nodeEnter}
        width={width}
        x={x}
        y={y}
      />
      {showLabels ? (
        <>
          <NodeLabel
            className="fill-foreground font-medium text-[13px]"
            dir={dir}
            key={`name-${index}-${revealEpoch}`}
            layout={labelLayouts.name}
            opacity={nameOpacity}
            play={play}
            transition={nameEnter}
          >
            {name}
          </NodeLabel>
          {labelLayouts.value ? (
            <NodeLabel
              className="fill-foreground text-[11px]"
              dir={dir}
              key={`value-${index}-${revealEpoch}`}
              layout={labelLayouts.value}
              opacity={valueOpacity}
              play={play}
              transition={valueEnter}
            >
              {valueText}
            </NodeLabel>
          ) : null}
        </>
      ) : null}
    </m.g>
  );
}

function SankeyNode({
  fill,
  lineCap = 4,
  fadedOpacity = 0.4,
  showLabels = true,
  showValueLabels = true,
  labelOrientation = "horizontal",
  getNodeColor: getNodeColorProp,
  formatValue,
}: SankeyNodeProps) {
  const {
    nodes,
    links,
    innerWidth,
    hoveredNodeIndex,
    hoveredLinkIndex,
    setHoveredNodeIndex,
    setTooltipData,
    animationDuration,
    colorOf,
    formatters,
  } = useSankeyLayout();
  const messages = useMessages();

  // Get color for a node
  const getColor = React.useCallback(
    (node: LaidNode, index: number): string => {
      if (fill) {
        return fill;
      }
      if (getNodeColorProp) {
        return getNodeColorProp(node, index);
      }
      return colorOf(node, index);
    },
    [fill, getNodeColorProp, colorOf],
  );

  const isAnyHovered = hoveredNodeIndex !== null || hoveredLinkIndex !== null;

  return (
    <g className="sankey-nodes">
      {nodes.map((node, index) => {
        const nodeX = node.x0 ?? 0;
        const nodeY = node.y0 ?? 0;
        const nodeWidth = (node.x1 ?? 0) - nodeX;
        const nodeHeight = (node.y1 ?? 0) - nodeY;

        const isConnected = isNodeConnected(index, hoveredNodeIndex, hoveredLinkIndex, links);
        const isFaded = isAnyHovered && !isConnected;
        const isLeftSide = nodeX < innerWidth / 2;

        const displayValue = nodeDisplayValue(node, index, links);

        const handleMouseEnter = () => {
          setHoveredNodeIndex(index);
          setTooltipData({
            type: "node",
            nodeIndex: index,
            x: 0,
            y: 0,
            data: node,
          });
        };

        const handleMouseLeave = () => {
          setHoveredNodeIndex(null);
          setTooltipData(null);
        };

        return (
          <AnimatedNode
            animationDuration={animationDuration}
            fadedOpacity={fadedOpacity}
            fill={getColor(node, index)}
            height={nodeHeight}
            index={index}
            isFaded={isFaded}
            isLeftSide={isLeftSide}
            key={`node-${node.name}`}
            labelOrientation={labelOrientation}
            name={node.name}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            rx={lineCap}
            showLabels={showLabels}
            showValueLabels={showValueLabels}
            totalNodes={nodes.length}
            valueText={
              formatValue
                ? formatValue(displayValue)
                : messages.sankeyNodeValue(formatters.number(displayValue), displayValue)
            }
            width={nodeWidth}
            x={nodeX}
            y={nodeY}
          />
        );
      })}
    </g>
  );
}

SankeyNode.displayName = "SankeyNode";

// --- Tooltip ---------------------------------------------------------------------------------------

// The springs of the reference: the panel follows the pointer on a slow one, arrives on a quicker one,
// and follows its own size on a critically damped one.
const BOX_SPRING = { stiffness: 100, damping: 20 } as const;
const PANEL_SPRING = { type: "spring", stiffness: 300, damping: 25 } as const;
const PANEL_SIZE_SPRING = { type: "spring", stiffness: 500, damping: 45 } as const;
const TIP_OFFSET = 16;
// What the panel is taken to measure before it has been measured.
const TIP_GUESS = { w: 180, h: 80 } as const;
const FRAME_MS = 1000 / 60;
const BORDER_BOX: ResizeObserverOptions = { box: "border-box" };
const ORIGIN_TOP_START: React.CSSProperties = { transformOrigin: "0 0" };
// The tokens the tooltip reads; each falls back to the theme's own.
const TOKEN = {
  tipMuted: "var(--chart-tooltip-muted, var(--muted-foreground))",
  tipText: "var(--chart-tooltip-foreground, var(--popover-foreground))",
  dotNode: "var(--chart-line-primary, var(--foreground))",
  dotLink: "var(--chart-foreground-muted, var(--muted-foreground))",
} as const;

type PanelSizes = {
  panelWidth: number;
  panelHeight: number;
  clipWidth: number;
  clipHeight: number;
};

const mixNumber = (from: number, to: number, progress: number) => from + (to - from) * progress;

function mixPanelSizes(from: PanelSizes, to: PanelSizes, progress: number): PanelSizes {
  return {
    panelWidth: mixNumber(from.panelWidth, to.panelWidth, progress),
    panelHeight: mixNumber(from.panelHeight, to.panelHeight, progress),
    clipWidth: mixNumber(from.clipWidth, to.clipWidth, progress),
    clipHeight: mixNumber(from.clipHeight, to.clipHeight, progress),
  };
}

const samePanelSizes = (a: PanelSizes, b: PanelSizes) =>
  a.panelWidth === b.panelWidth &&
  a.panelHeight === b.panelHeight &&
  a.clipWidth === b.clipWidth &&
  a.clipHeight === b.clipHeight;

/** Pixel radius from the computed top-left radius, or `null` (e.g. `%`). */
function readPxRadius(element: HTMLElement): number | null {
  const value = getComputedStyle(element).borderTopLeftRadius;
  return value.endsWith("px") ? Number.parseFloat(value) : null;
}

/** Radius `r` (px) as per-axis percentages of the drawn size, so corners stay round while the box is scaled. */
function correctedRadius(r: number, width: number, height: number): string {
  const x = width === 0 ? 0 : (r / width) * 100;
  const y = height === 0 ? 0 : (r / height) * 100;
  return `${x}% / ${y}%`;
}

const ratio = (drawn: number, layout: number) => (layout === 0 ? 1 : drawn / layout);

type PanelRadii = {
  panel: number | null;
  clip: number | null;
  panelInline: string;
  clipInline: string;
};

/** Border-box layout size (fractional, unaffected by transforms). */
function readBorderBox(element: HTMLElement): [number, number] {
  const style = getComputedStyle(element);
  let width = Number.parseFloat(style.width);
  let height = Number.parseFloat(style.height);
  if (!(Number.isFinite(width) && Number.isFinite(height))) {
    return [element.offsetWidth, element.offsetHeight];
  }
  if (style.boxSizing !== "border-box") {
    width +=
      Number.parseFloat(style.paddingLeft) +
      Number.parseFloat(style.paddingRight) +
      Number.parseFloat(style.borderLeftWidth) +
      Number.parseFloat(style.borderRightWidth);
    height +=
      Number.parseFloat(style.paddingTop) +
      Number.parseFloat(style.paddingBottom) +
      Number.parseFloat(style.borderTopWidth) +
      Number.parseFloat(style.borderBottomWidth);
  }
  return [width, height];
}

function readPanelSizes(panel: HTMLElement, clip: HTMLElement): PanelSizes {
  const [panelWidth, panelHeight] = readBorderBox(panel);
  const [clipWidth, clipHeight] = readBorderBox(clip);
  return { panelWidth, panelHeight, clipWidth, clipHeight };
}

/**
 * One frame of the size tween at `progress` (0 to 1): the panel scaled to the drawn size, the clip kept
 * at its unscaled offset (the border) inside it and scaled to its own drawn size, the content
 * counter-scaled to 1.
 */
function drawPanelTween(
  { panel, clip, content }: { panel: HTMLElement; clip: HTMLElement; content: HTMLElement },
  radii: PanelRadii,
  from: PanelSizes,
  target: PanelSizes,
  progress: number,
) {
  const drawn = mixPanelSizes(from, target, progress);
  const scaleX = ratio(drawn.panelWidth, target.panelWidth);
  const scaleY = ratio(drawn.panelHeight, target.panelHeight);
  const clipScaleX = ratio(drawn.clipWidth, target.clipWidth);
  const clipScaleY = ratio(drawn.clipHeight, target.clipHeight);
  panel.style.transform = `scale(${scaleX}, ${scaleY})`;
  const offsetX = clip.offsetLeft / scaleX - clip.offsetLeft;
  const offsetY = clip.offsetTop / scaleY - clip.offsetTop;
  const translate = offsetX || offsetY ? `translate3d(${offsetX}px, ${offsetY}px, 0px) ` : "";
  clip.style.transform = `${translate}scale(${clipScaleX / scaleX}, ${clipScaleY / scaleY})`;
  content.style.transform = `scale(${1 / clipScaleX}, ${1 / clipScaleY})`;
  if (radii.panel !== null) {
    panel.style.borderRadius = correctedRadius(radii.panel, drawn.panelWidth, drawn.panelHeight);
  }
  if (radii.clip !== null) {
    clip.style.borderRadius = correctedRadius(radii.clip, drawn.clipWidth, drawn.clipHeight);
  }
}

/**
 * The panel's size tween: when its layout size changes (a node's tooltip becomes a flow's) it is drawn at
 * its previous size and scaled to the new one on `PANEL_SIZE_SPRING`. The clip box follows the panel and
 * the content is counter-scaled, so text never stretches. Sizes are layout sizes, so the box the caller
 * measures to flip and clamp is always the final size. The first measurement only records the size:
 * the entrance owns the mount.
 */
function usePanelSizeTween(
  panelRef: React.RefObject<HTMLDivElement | null>,
  clipRef: React.RefObject<HTMLDivElement | null>,
  contentRef: React.RefObject<HTMLDivElement | null>,
  enabled: boolean,
) {
  const checkRef = React.useRef<(() => void) | null>(null);

  useIsoLayoutEffect(() => {
    const panel = panelRef.current;
    const clip = clipRef.current;
    const content = contentRef.current;
    if (!(enabled && panel && clip && content)) {
      return;
    }

    const observing = typeof ResizeObserver !== "undefined";
    let target = readPanelSizes(panel, clip);
    let from: PanelSizes | null = null;
    let progress = 1;
    let controls: AnimationPlaybackControls | undefined;
    let pendingStart: Process | undefined;
    // Read when a tween starts; the inline values are restored when it ends.
    let radii: PanelRadii | null = null;

    const stop = () => {
      if (pendingStart) {
        cancelFrame(pendingStart);
        pendingStart = undefined;
      }
      controls?.stop();
      controls = undefined;
    };

    const reset = () => {
      panel.style.transform = "";
      clip.style.transform = "";
      content.style.transform = "";
      if (radii) {
        panel.style.borderRadius = radii.panelInline;
        clip.style.borderRadius = radii.clipInline;
        radii = null;
      }
    };

    const draw = (latest: number) => {
      progress = latest;
      if (from && radii) {
        drawPanelTween({ panel, clip, content }, radii, from, target, latest);
      }
    };

    const check = () => {
      const next = readPanelSizes(panel, clip);
      if (samePanelSizes(next, target)) {
        return;
      }
      from = from && progress < 1 ? mixPanelSizes(from, target, progress) : target;
      target = next;
      stop();
      radii ??= {
        panel: readPxRadius(panel),
        clip: readPxRadius(clip),
        panelInline: panel.style.borderRadius,
        clipInline: clip.style.borderRadius,
      };
      // This frame draws the old size; the spring starts on the next one.
      draw(0);
      const startTween = (elapsed: number) => {
        controls = animate(0, 1000, {
          ...PANEL_SIZE_SPRING,
          elapsed,
          velocity: 0,
          onUpdate: (latest) => draw(latest / 1000),
          onComplete: () => {
            progress = 1;
            from = null;
            controls = undefined;
            reset();
          },
        });
      };
      // The observer reports after this frame's Motion batch: date the spring from that batch, as if it
      // had started in it. No batch ran this frame: start now, which still ticks next frame.
      if (observing) {
        const sinceFrame = performance.now() - frameData.timestamp;
        startTween(sinceFrame >= 0 && sinceFrame < FRAME_MS ? sinceFrame : 0);
        return;
      }
      pendingStart = frame.update(() => {
        pendingStart = undefined;
        startTween(0);
      });
    };

    if (!observing) {
      checkRef.current = check;
      return () => {
        checkRef.current = null;
        stop();
        reset();
      };
    }
    // Size changes are read after layout, before paint: the old size is drawn in the frame the new
    // layout first shows.
    const observer = new ResizeObserver(check);
    observer.observe(panel, BORDER_BOX);
    observer.observe(clip, BORDER_BOX);
    return () => {
      observer.disconnect();
      stop();
      reset();
    };
  }, [panelRef, clipRef, contentRef, enabled]);

  // No `ResizeObserver`: measure after every render (new content) instead.
  useIsoLayoutEffect(() => {
    checkRef.current?.();
  });
}

/**
 * The panel: an entrance wrapper (a scale and a slide pivoting on the side it opens from) around the
 * styled panel (a fade and a size tween), its clip box and its content.
 */
function TipPanel({
  animateSize,
  entrance,
  transformOrigin,
  className,
  style,
  children,
}: {
  animateSize: boolean;
  /** Entrance scale/slide start, or `false` to only fade in. */
  entrance: { scale: number; x?: number } | false;
  transformOrigin: string;
  className: string;
  style: React.CSSProperties;
  children: React.ReactNode;
}) {
  const panelRef = React.useRef<HTMLDivElement>(null);
  const clipRef = React.useRef<HTMLDivElement>(null);
  const contentRef = React.useRef<HTMLDivElement>(null);
  usePanelSizeTween(panelRef, clipRef, contentRef, animateSize);

  return (
    <m.div
      animate={{ scale: 1, x: 0 }}
      initial={entrance === false ? false : { x: 0, ...entrance }}
      style={{ transformOrigin }}
      transition={PANEL_SPRING}
    >
      <m.div
        animate={{ opacity: 1 }}
        className={className}
        data-slot="sankey-chart-tooltip-surface"
        initial={{ opacity: 0 }}
        ref={panelRef}
        style={{ ...style, ...ORIGIN_TOP_START }}
        transition={PANEL_SPRING}
      >
        <div
          className="overflow-hidden rounded-[calc(var(--ok-radius-surface)-1px)]"
          ref={clipRef}
          style={ORIGIN_TOP_START}
        >
          <div ref={contentRef} style={ORIGIN_TOP_START}>
            {children}
          </div>
        </div>
      </m.div>
    </m.div>
  );
}

/** Moves a spring to a value, or puts it there when it should not travel. */
function moveTo(spring: MotionValue<number>, value: number, snap: boolean) {
  if (snap) spring.jump(value);
  else spring.set(value);
}

/**
 * Where the panel sits beside the pointer: 16 pixels from it, on the side of the end edge unless it
 * would leave the chart (the side of the start edge in an RTL page), and clamped vertically inside it.
 */
function resolveTipTarget({
  x,
  y,
  width,
  height,
  containerWidth,
  containerHeight,
  rtl,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  containerWidth: number;
  containerHeight: number;
  rtl: boolean;
}) {
  const flipped = rtl ? x - width - TIP_OFFSET < 0 : x + width + TIP_OFFSET > containerWidth;
  const toEnd = rtl ? flipped : !flipped;
  return {
    toEnd,
    left: toEnd ? x + TIP_OFFSET : x - TIP_OFFSET - width,
    top: Math.max(TIP_OFFSET, Math.min(y - height / 2, containerHeight - height - TIP_OFFSET)),
  };
}

function TipBox({
  x,
  y,
  containerWidth,
  containerHeight,
  rtl,
  reduced,
  className,
  panelClassName,
  panelStyle,
  children,
}: {
  x: number;
  y: number;
  containerWidth: number;
  containerHeight: number;
  rtl: boolean;
  reduced: boolean;
  className?: string;
  panelClassName: string;
  panelStyle?: React.CSSProperties;
  children: React.ReactNode;
}) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const size = React.useRef<{ w: number; h: number }>({ ...TIP_GUESS });
  const placed = React.useRef(false);
  const first = resolveTipTarget({
    x,
    y,
    width: TIP_GUESS.w,
    height: TIP_GUESS.h,
    containerWidth,
    containerHeight,
    rtl,
  });
  const [side, setSide] = React.useState({ toEnd: first.toEnd, key: 0 });
  const left = useSpring(first.left, BOX_SPRING);
  const top = useSpring(first.top, BOX_SPRING);

  const place = React.useCallback(() => {
    const next = resolveTipTarget({
      x,
      y,
      width: size.current.w,
      height: size.current.h,
      containerWidth,
      containerHeight,
      rtl,
    });
    setSide((was) => (was.toEnd === next.toEnd ? was : { toEnd: next.toEnd, key: was.key + 1 }));
    const snap = reduced || !placed.current;
    placed.current = true;
    moveTo(left, next.left, snap);
    moveTo(top, next.top, snap);
  }, [x, y, containerWidth, containerHeight, rtl, reduced, left, top]);

  useIsoLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    size.current = {
      w: element.offsetWidth || size.current.w,
      h: element.offsetHeight || size.current.h,
    };
    place();
  }, [place]);
  // Content changes resize the panel: re-place it from the new size, which is read after layout.
  React.useEffect(() => {
    const element = ref.current;
    if (!element || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      const w = element.offsetWidth;
      const h = element.offsetHeight;
      if ((w > 0 && w !== size.current.w) || (h > 0 && h !== size.current.h)) {
        size.current = { w: w || size.current.w, h: h || size.current.h };
        flushSync(place);
      }
    });
    observer.observe(element, BORDER_BOX);
    return () => observer.disconnect();
  }, [place]);

  return (
    <m.div
      animate={{ opacity: 1 }}
      aria-hidden="true"
      className={cn("pointer-events-none absolute z-50", className)}
      data-slot="sankey-chart-tooltip"
      exit={{ opacity: 0 }}
      initial={{ opacity: 0 }}
      ref={ref}
      style={{ left, top }}
      transition={{ duration: 0.1 }}
    >
      <TipPanel
        animateSize={!reduced}
        className={panelClassName}
        entrance={reduced ? false : { scale: 0.85, x: side.toEnd ? -20 : 20 }}
        key={side.key}
        style={panelStyle ?? {}}
        transformOrigin={side.toEnd ? "left top" : "right top"}
      >
        {children}
      </TipPanel>
    </m.div>
  );
}

type TipRow = { color: string; label: string; value: string };

/** The default body of a tooltip: a title and rows of a dot, a label and a figure. */
function TipContent({ title, rows }: { title?: string; rows: TipRow[] }) {
  return (
    <div style={{ color: TOKEN.tipText }}>
      {title ? (
        <div
          className={cn(
            CHART_FLOAT_TEXT,
            "border-b border-foreground/10 px-3.5 py-2.5 text-start font-medium text-sm",
          )}
        >
          {title}
        </div>
      ) : null}
      {rows.length > 0 ? (
        <div className="space-y-2 px-3.5 py-3">
          {rows.map((row) => (
            <div
              className="flex items-center justify-between gap-6"
              key={`${row.label}-${row.color}`}
            >
              <div className="flex min-w-0 items-center gap-2">
                <span
                  aria-hidden="true"
                  className="size-2 shrink-0 rounded-full"
                  style={{ background: row.color }}
                />
                <span
                  className={cn(CHART_FLOAT_TEXT, "truncate text-sm")}
                  style={{ color: TOKEN.tipMuted }}
                >
                  {row.label}
                </span>
              </div>
              <span className={cn(CHART_FLOAT_VALUE, "text-end font-medium text-sm tabular-nums")}>
                {row.value}
              </span>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

type SankeyTooltipProps = {
  /** What a node's tooltip says. */
  nodeContent?: (props: { node: LaidNode; index: number }) => React.ReactNode;
  /** What a link's tooltip says. */
  linkContent?: (props: { link: LaidLink; index: number }) => React.ReactNode;
  /** How a value is written. A number in the language of the page by default. */
  formatValue?: (value: number) => string;
  /** A class for the box the panel sits in. */
  className?: string;
  /** Inline styles merged onto the tooltip panel, such as a background or a backdrop blur. */
  panelStyle?: React.CSSProperties;
  /** Fade the panel out when hover ends. On by default; `false` hides it at once. */
  exit?: boolean;
};

/** The element a tooltip is drawn in, once the chart has mounted it. */
function usePortalContainer(ref: React.RefObject<HTMLDivElement | null>): HTMLDivElement | null {
  const [container, setContainer] = React.useState<HTMLDivElement | null>(null);
  // The chart attaches the ref after its children's layout effects, so the passive effect reads it.
  React.useEffect(() => {
    setContainer((was) => (was === ref.current ? was : ref.current));
  }, [ref]);
  return container;
}

function SankeyTooltip({
  nodeContent,
  linkContent,
  formatValue: formatValueProp,
  className = "",
  panelStyle,
  exit = true,
}: SankeyTooltipProps) {
  const {
    tooltipData,
    containerRef,
    width,
    height,
    margin,
    nodes,
    links,
    mousePos,
    rtl,
    look,
    depth,
    formatters,
  } = useSankey();
  const messages = useMessages();
  const reduced = usePrefersReducedMotion();
  const container = usePortalContainer(containerRef);
  const formatValue = formatValueProp ?? formatters.number;

  let x = 0;
  let y = 0;
  if (tooltipData) {
    // Use mouse position if available, otherwise fallback to anchor point
    x = mousePos ? mousePos.x : tooltipData.x + margin.left;
    y = mousePos ? mousePos.y : tooltipData.y + margin.top;
  }

  let body: React.ReactNode = null;

  const node =
    tooltipData?.type === "node" && tooltipData.nodeIndex !== undefined
      ? nodes[tooltipData.nodeIndex]
      : undefined;
  const link =
    tooltipData?.type === "link" && tooltipData.linkIndex !== undefined
      ? links[tooltipData.linkIndex]
      : undefined;

  if (node && tooltipData?.nodeIndex !== undefined) {
    body = nodeContent ? (
      nodeContent({ node, index: tooltipData.nodeIndex })
    ) : (
      <TipContent
        rows={[
          {
            color: TOKEN.dotNode,
            label: messages.sankeySessions,
            value: formatValue(node.value ?? 0),
          },
        ]}
        title={node.name}
      />
    );
  } else if (link && tooltipData?.linkIndex !== undefined) {
    const index = tooltipData.linkIndex;
    if (linkContent) {
      body = linkContent({ link, index });
    } else {
      const sourceName = nodeObjectOf(link.source as NodeOrIndex)?.name ?? `${index}`;
      const targetName = nodeObjectOf(link.target as NodeOrIndex)?.name ?? `${index}`;
      body = (
        <TipContent
          rows={[
            { color: TOKEN.dotLink, label: messages.sankeyFlow, value: formatValue(link.value) },
          ]}
          title={messages.sankeyLinkTitle(sourceName, targetName)}
        />
      );
    }
  }

  if (!container) return null;
  const visible = body !== null;
  const inner = visible ? (
    <TipBox
      className={className}
      containerHeight={height}
      containerWidth={width}
      key="tip"
      panelClassName={cn(
        CHART_FLOAT,
        CHART_FLOAT_LOOK[look],
        depth && LIT_EDGE[look],
        "relative min-w-40",
      )}
      panelStyle={panelStyle}
      reduced={reduced}
      rtl={rtl}
      x={x}
      y={y}
    >
      {body}
    </TipBox>
  ) : null;

  // Always mounted so the panel can fade out; `visible` drives presence.
  return createPortal(exit ? <AnimatePresence>{inner}</AnimatePresence> : inner, container);
}

SankeyTooltip.displayName = "SankeyTooltip";

export { SankeyChart, SankeyLink, SankeyNode, SankeyTooltip, useSankey, useSankeyLayout };
export type {
  LaidGraph as SankeyGraph,
  LaidLink as SankeyLinkLayout,
  LaidNode as SankeyNodeLayout,
  SankeyChartProps,
  SankeyContextValue,
  SankeyData,
  SankeyLabelOrientation,
  SankeyLayoutContextValue,
  SankeyLinkDatum,
  SankeyLinkProps,
  SankeyNodeDatum,
  SankeyNodeProps,
  SankeyTooltipData,
  SankeyTooltipProps,
};
