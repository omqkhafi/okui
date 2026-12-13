// SPDX-License-Identifier: Apache-2.0
"use client";

// The tooltip of a Choropleth chart: the name of the region pointed at, and its value, in a panel
// that follows the pointer, flips before it would leave the chart and tweens to its new size. With
// the keyboard it sits at the middle of the region. Arabic pages open it toward the start edge.

import {
  AnimatePresence,
  type AnimationPlaybackControls,
  animate,
  cancelFrame,
  domAnimation,
  frame,
  frameData,
  LazyMotion,
  type MotionValue,
  type Process,
  useSpring,
} from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";
import { createPortal } from "react-dom";

import {
  type ChoroplethAccessors,
  ChoroplethRegistryContext,
  useChoroplethInteraction,
  useChoroplethStable,
} from "@/components/okui/choropleth-chart-context";
import { useFieldLook } from "@/hooks/okui/use-field-look";
import { LIT_EDGE } from "@/lib/okui/look-maps";
import { useMessages } from "@/hooks/okui/use-messages";
import {
  CHART_FLOAT,
  CHART_FLOAT_LOOK,
  CHART_FLOAT_TEXT,
  CHART_FLOAT_VALUE,
  createFormatters,
} from "@/lib/okui/chart-core";
import { usePrefersReducedMotion } from "@/lib/okui/chart-motion";
import type { ChoroplethFeature } from "@/lib/okui/choropleth-chart-core";
import { cn } from "@/lib/utils";

const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

// --- Delay -----------------------------------------------------------------------------------------

/** The grace before the tooltip hides, which bridges the gap between two regions. */
const HIDE_DELAY_MS = 120;

/**
 * Delays hiding the data a tooltip draws. Once it shows, a move to another target applies at once.
 * Immediate updates are applied during render, delayed ones from timers.
 */
function useDelayedTooltipData<T>(data: T | null, hideDelay: number): T | null {
  const [shown, setShown] = React.useState<T | null>(null);
  const [previous, setPrevious] = React.useState<T | null>(null);

  if (previous !== data) {
    setPrevious(data);
    if (data) setShown(data);
    else if (hideDelay === 0) setShown(null);
  }

  React.useEffect(() => {
    if (data || shown === null) return;
    const timer = setTimeout(() => setShown(null), hideDelay);
    return () => clearTimeout(timer);
  }, [data, shown, hideDelay]);

  return shown;
}

// --- The panel -------------------------------------------------------------------------------------

// The springs of the box: it follows the pointer on a slow one, arrives on a quicker one, and follows
// its own size on a critically damped one.
const BOX_SPRING = { stiffness: 100, damping: 20 } as const;
const PANEL_SPRING = { type: "spring", stiffness: 300, damping: 25 } as const;
const PANEL_SIZE_SPRING = { type: "spring", stiffness: 500, damping: 45 } as const;
const TIP_OFFSET = 16;
// What the panel is taken to measure before it has been measured.
const TIP_GUESS = { w: 180, h: 80 } as const;
const FRAME_MS = 1000 / 60;
const BORDER_BOX: ResizeObserverOptions = { box: "border-box" };
const ORIGIN_TOP_START: React.CSSProperties = { transformOrigin: "0 0" };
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
 * The panel's size tween: when its layout size changes (one region's tooltip becomes another's) it is drawn at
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
        data-slot="choropleth-chart-tooltip-surface"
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
 * would leave the chart, and clamped vertically inside it. `x` is from the physical left.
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
  const toRight = rtl ? flipped : !flipped;
  return {
    toRight,
    left: toRight ? x + TIP_OFFSET : x - TIP_OFFSET - width,
    top: Math.max(TIP_OFFSET, Math.min(y - height / 2, containerHeight - height - TIP_OFFSET)),
  };
}

/**
 * Tracks the pointer over the chart and writes it straight into springs, so following the cursor
 * never re-renders React. React renders when the content changes or the panel changes sides.
 */
function CursorBox({
  visible,
  anchor,
  containerRef,
  rtl,
  reduced,
  exit,
  className,
  panelClassName,
  panelStyle,
  children,
}: {
  visible: boolean;
  /** Where the keyboard is, which wins over the pointer while it is set. */
  anchor: { x: number; y: number } | null;
  containerRef: React.RefObject<HTMLDivElement | null>;
  rtl: boolean;
  reduced: boolean;
  exit: boolean;
  className?: string;
  panelClassName: string;
  panelStyle?: React.CSSProperties;
  children: React.ReactNode;
}) {
  const [container, setContainer] = React.useState<HTMLDivElement | null>(null);
  React.useEffect(() => setContainer(containerRef.current), [containerRef]);
  const x = useSpring(0, BOX_SPRING);
  const y = useSpring(0, BOX_SPRING);
  // While hidden, positions jump so the panel appears where it is wanted rather than springing in
  // from where it was last shown.
  const visibleRef = React.useRef(visible);
  useIsoLayoutEffect(() => {
    visibleRef.current = visible;
  }, [visible]);
  const pointerRef = React.useRef({ x: 0, y: 0 });
  const sizeRef = React.useRef<{ w: number; h: number }>({ ...TIP_GUESS });
  const [toRight, setToRight] = React.useState(!rtl);

  const place = React.useCallback(() => {
    if (!container) return;
    const next = resolveTipTarget({
      ...pointerRef.current,
      width: sizeRef.current.w,
      height: sizeRef.current.h,
      containerWidth: container.clientWidth,
      containerHeight: container.clientHeight,
      rtl,
    });
    const snap = reduced || !visibleRef.current;
    moveTo(x, next.left, snap);
    moveTo(y, next.top, snap);
    setToRight(next.toRight);
  }, [container, reduced, rtl, x, y]);

  React.useEffect(() => {
    if (!container) return;
    const track = (event: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointerRef.current = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      place();
    };
    // `pointerover` fires before the hover target's enter handlers, so the panel mounts at the cursor
    // even when entering without a prior move.
    container.addEventListener("pointerover", track, { passive: true });
    container.addEventListener("pointermove", track, { passive: true });
    return () => {
      container.removeEventListener("pointerover", track);
      container.removeEventListener("pointermove", track);
    };
  }, [container, place]);

  useIsoLayoutEffect(() => {
    if (!anchor) return;
    pointerRef.current = { x: anchor.x, y: anchor.y };
    place();
  }, [anchor, place]);

  const onMeasure = React.useCallback(
    (width: number, height: number) => {
      if (width > 0 && height > 0) {
        sizeRef.current = { w: width, h: height };
        place();
      }
    },
    [place],
  );

  if (!container) return null;
  const inner = visible ? (
    <CursorPanel
      className={className}
      container={container}
      exit={exit}
      key="tip"
      onMeasure={onMeasure}
      panelClassName={panelClassName}
      panelStyle={panelStyle}
      reduced={reduced}
      textDir={rtl ? "rtl" : "ltr"}
      toRight={toRight}
      x={x}
      y={y}
    >
      {children}
    </CursorPanel>
  ) : null;

  // Its own feature scope: the panel is portalled out of the chart's tree of boxes.
  return (
    <LazyMotion features={domAnimation}>
      {exit ? <AnimatePresence>{inner}</AnimatePresence> : inner}
    </LazyMotion>
  );
}

function CursorPanel({
  container,
  x,
  y,
  toRight,
  reduced,
  exit,
  onMeasure,
  className,
  panelClassName,
  panelStyle,
  textDir,
  children,
}: {
  textDir: "ltr" | "rtl";
  container: HTMLElement;
  x: MotionValue<number>;
  y: MotionValue<number>;
  toRight: boolean;
  reduced: boolean;
  exit: boolean;
  onMeasure: (width: number, height: number) => void;
  className?: string;
  panelClassName: string;
  panelStyle?: React.CSSProperties;
  children: React.ReactNode;
}) {
  const ref = React.useRef<HTMLDivElement>(null);

  // Re-measure when the content changes (a new target), before paint.
  useIsoLayoutEffect(() => {
    const element = ref.current;
    if (element) onMeasure(element.offsetWidth, element.offsetHeight);
  }, [children, onMeasure]);

  return createPortal(
    <m.div
      animate={{ opacity: 1 }}
      aria-hidden="true"
      // The box is placed by a physical x, so its own start is the left edge; the text inside
      // follows the chart again.
      className={cn("pointer-events-none absolute start-0 top-0 z-50", className)}
      data-slot="choropleth-chart-tooltip"
      dir="ltr"
      exit={exit ? { opacity: 0 } : undefined}
      initial={{ opacity: 0 }}
      ref={ref}
      style={{ x, y }}
      transition={{ duration: 0.1 }}
    >
      <TipPanel
        animateSize={!reduced}
        className={panelClassName}
        entrance={reduced ? false : { scale: 0.85 }}
        style={panelStyle ?? {}}
        transformOrigin={toRight ? "left center" : "right center"}
      >
        <div dir={textDir}>{children}</div>
      </TipPanel>
    </m.div>,
    container,
  );
}

// --- Content ---------------------------------------------------------------------------------------

type ChoroplethTooltipRow = { color: string; label: string; value: React.ReactNode };

/** A header row and dotted rows, the body of the default tooltip. */
function ChoroplethTooltipContent({
  title,
  rows = [],
  children,
}: {
  title?: React.ReactNode;
  rows?: ChoroplethTooltipRow[];
  children?: React.ReactNode;
}) {
  const hasBody = rows.length > 0 || Boolean(children);
  return (
    <div>
      {title ? (
        <div
          className={cn(
            CHART_FLOAT_TEXT,
            "px-3.5 py-2.5 text-start text-sm font-medium",
            hasBody && "border-b border-foreground/10",
          )}
        >
          {title}
        </div>
      ) : null}
      {hasBody ? (
        <div className="flex flex-col gap-2 px-3.5 py-3 text-start">
          {rows.map((row) => (
            <div
              className="flex items-center justify-between gap-6"
              key={`${row.label}-${row.color}`}
            >
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="size-2 shrink-0 rounded-full"
                  style={{ backgroundColor: row.color }}
                />
                <span
                  className={cn(
                    CHART_FLOAT_TEXT,
                    "text-sm text-(color:--chart-tooltip-muted,var(--muted-foreground))",
                  )}
                >
                  {row.label}
                </span>
              </div>
              <span className={cn(CHART_FLOAT_VALUE, "text-end text-sm font-medium tabular-nums")}>
                {row.value}
              </span>
            </div>
          ))}
          {children}
        </div>
      ) : null}
    </div>
  );
}

// --- Tooltip ---------------------------------------------------------------------------------------

type ChoroplethTooltipProps = {
  /** Custom content for a region. */
  content?: (props: { feature: ChoroplethFeature; index: number }) => React.ReactNode;
  /** Writes a value. The number format of the page by default. */
  formatValue?: (value: number) => string;
  /** The name of a region. Its localized country name, else `properties.name`, by default. */
  getFeatureName?: (feature: ChoroplethFeature, index: number) => string;
  /** The value of a region, shown in the panel, the data table and the announcements. */
  getFeatureValue?: (feature: ChoroplethFeature, index: number) => number | undefined;
  /** Label of the value row. "Value" by default. */
  valueLabel?: string;
  /** A class for the box the panel sits in. */
  className?: string;
  /** Inline styles for the panel. */
  panelStyle?: React.CSSProperties;
  /** The panel's background. `--chart-tooltip-background` by default. */
  backgroundColor?: string;
  /** Fades the panel out when hover ends. True by default. */
  exit?: boolean;
  /** The grace before it hides, in milliseconds. 120 by default. */
  hideDelay?: number;
};

const ChoroplethTooltip = React.memo(function ChoroplethTooltip({
  content,
  formatValue,
  getFeatureName,
  getFeatureValue,
  valueLabel,
  className,
  panelStyle,
  backgroundColor,
  exit = true,
  hideDelay = HIDE_DELAY_MS,
}: ChoroplethTooltipProps) {
  const { containerRef, features, featureName, rtl, locale } = useChoroplethStable();
  const {
    tooltipData: hoverData,
    markerTooltip: hoverMarker,
    keyboardTarget,
  } = useChoroplethInteraction();
  const registry = React.useContext(ChoroplethRegistryContext);
  const messages = useMessages();
  const { variant: look, depth } = useFieldLook({});
  const reduced = usePrefersReducedMotion();
  const tooltipData = useDelayedTooltipData(hoverData, hideDelay);
  const marker = useDelayedTooltipData(hoverMarker ?? null, hideDelay);

  // The data table and the announcements read a region the way the tooltip does.
  React.useEffect(() => {
    const accessors: ChoroplethAccessors = {
      getFeatureName,
      getFeatureValue,
      formatValue,
      valueLabel,
    };
    return registry?.registerAccessors(accessors);
  }, [registry, getFeatureName, getFeatureValue, formatValue, valueLabel]);

  const coordinate = React.useMemo(
    () =>
      new Intl.NumberFormat(`${locale}-u-nu-latn`, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
    [locale],
  );

  const feature = tooltipData ? features[tooltipData.featureIndex] : undefined;

  let body: React.ReactNode = null;
  if (marker) {
    const [lon, lat] = marker.coordinates;
    body = (
      <ChoroplethTooltipContent
        rows={[
          {
            color: "var(--chart-foreground-muted, var(--muted-foreground))",
            label: messages.choroplethChartLocation,
            value: <bdi dir="ltr">{`${coordinate.format(lat)}°, ${coordinate.format(lon)}°`}</bdi>,
          },
        ]}
        title={marker.label}
      />
    );
  } else if (tooltipData && feature) {
    const index = tooltipData.featureIndex;
    if (content) {
      body = content({ feature, index });
    } else {
      const value = getFeatureValue?.(feature, index);
      const format = formatValue ?? createFormatters(locale).number;
      body = (
        <ChoroplethTooltipContent
          rows={
            value === undefined
              ? []
              : [
                  {
                    color: "var(--chart-line-primary, var(--foreground))",
                    label: valueLabel ?? messages.choroplethChartValue,
                    value: <bdi>{format(value)}</bdi>,
                  },
                ]
          }
          title={getFeatureName ? getFeatureName(feature, index) : featureName(index)}
        />
      );
    }
  }

  // Always mounted, so the panel can fade out.
  return (
    <CursorBox
      anchor={keyboardTarget ?? null}
      className={className}
      containerRef={containerRef}
      exit={exit}
      panelClassName={cn(
        CHART_FLOAT,
        CHART_FLOAT_LOOK[look],
        depth && LIT_EDGE[look],
        CHART_FLOAT_TEXT,
        "relative min-w-40 backdrop-blur-md",
      )}
      panelStyle={{ ...(backgroundColor ? { backgroundColor } : null), ...panelStyle }}
      reduced={reduced}
      rtl={rtl}
      visible={Boolean(marker || (tooltipData && feature))}
    >
      {body}
    </CursorBox>
  );
});

ChoroplethTooltip.displayName = "ChoroplethTooltip";

export { ChoroplethTooltip, ChoroplethTooltipContent };
export type { ChoroplethTooltipProps, ChoroplethTooltipRow };
