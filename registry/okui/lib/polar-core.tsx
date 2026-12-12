// SPDX-License-Identifier: Apache-2.0
"use client";

import { arc } from "d3-shape";
import { animate, type MotionValue, type Transition, useMotionValue } from "motion/react";
import * as React from "react";

// The arc math, the grid timing and the enter hooks the Radial Chart and the Ring Chart share.
// Angles are radians, 0 at 12 o'clock and increasing clockwise (the d3 `arc` convention). A reader
// of RTL text gets the mirror image: the charts negate their angles, so an arc that sweeps
// clockwise in a LTR page sweeps counter-clockwise in a RTL one.

// ---------------------------------------------------------------------------------------------
// Arc geometry
// ---------------------------------------------------------------------------------------------

/** A full turn in radians. */
const TAU = Math.PI * 2;

/** The point on a circle where angle 0 is 12 o'clock and angles run clockwise. */
function polarToCartesian(angle: number, radius: number) {
  return { x: radius * Math.sin(angle), y: -radius * Math.cos(angle) };
}

/** True when the arc `start` to `end` (radians) covers the whole turn. */
function isFullArc(startAngle: number, endAngle: number): boolean {
  return Math.abs(endAngle - startAngle) >= TAU - 1e-6;
}

/** The SVG path of a circle (full arc) or of an open arc of radius `radius`. */
function radialArcPath(radius: number, startAngle: number, endAngle: number): string {
  if (isFullArc(startAngle, endAngle)) {
    return `M0,${-radius}A${radius},${radius},0,1,1,0,${radius}A${radius},${radius},0,1,1,0,${-radius}Z`;
  }
  const a = polarToCartesian(startAngle, radius);
  const b = polarToCartesian(endAngle, radius);
  const large = Math.abs(endAngle - startAngle) > Math.PI ? 1 : 0;
  const sweep = endAngle > startAngle ? 1 : 0;
  return `M${a.x},${a.y}A${radius},${radius},0,${large},${sweep},${b.x},${b.y}`;
}

type ArcTextAnchor = "start" | "middle" | "end";

/**
 * Where a label sits just before an arc's start, so it lines up with its ring (one label per
 * concentric ring, stepped back along the start tangent).
 *
 * - Arcs starting near 12 or 6 o'clock: horizontal text beside the start (in the empty quadrant of a
 *   270° arc).
 * - Arcs starting near 3 or 9 o'clock (semicircles): the rings sit side by side, so the text is
 *   rotated upright and runs along the start edge, reading from bottom to top.
 */
function arcStartLabelLayout(startAngle: number, endAngle: number, offset: number) {
  const direction = endAngle >= startAngle ? 1 : -1;
  // The tangent of the arc at its start, pointing along the sweep.
  const tx = Math.cos(startAngle) * direction;
  const ty = Math.sin(startAngle) * direction;
  const vertical = Math.abs(tx) <= 0.3;
  let anchor: ArcTextAnchor = "middle";
  if (vertical) {
    anchor = ty < 0 ? "end" : "start";
  } else if (tx > 0.3) {
    anchor = "end";
  } else if (tx < -0.3) {
    anchor = "start";
  }
  return {
    anchor,
    vertical,
    /** The label position for a ring whose band centre is at `radius`. */
    position(radius: number) {
      const p = polarToCartesian(startAngle, radius);
      const x = p.x - tx * offset;
      const y = p.y - ty * offset;
      return {
        x,
        y,
        transform: vertical ? `rotate(-90 ${x} ${y})` : undefined,
      };
    },
  };
}

/**
 * The centre of upright text of `width` by `height` placed outside a circle of `radius` at `angle`,
 * `gap` px clear of the circle: the box is pushed out along the radius by its own half-extent in that
 * direction.
 */
function outsideArcLabelPoint(
  angle: number,
  radius: number,
  gap: number,
  width: number,
  height: number,
) {
  const extent = Math.abs(Math.sin(angle)) * (width / 2) + Math.abs(Math.cos(angle)) * (height / 2);
  return polarToCartesian(angle, radius + gap + extent);
}

type ArcDatum = {
  innerRadius: number;
  outerRadius: number;
  startAngle: number;
  endAngle: number;
  cornerRadius: number;
  padAngle: number;
};

// One shared generator whose accessors read from the datum, so the calls of every frame (enter
// animations, hover grow) allocate one small object instead of a generator and seven closures.
const arcGenerator = arc<ArcDatum>()
  .innerRadius((d) => d.innerRadius)
  .outerRadius((d) => d.outerRadius)
  .startAngle((d) => d.startAngle)
  .endAngle((d) => d.endAngle)
  .cornerRadius((d) => d.cornerRadius)
  .padAngle((d) => d.padAngle);

/**
 * The SVG path of an annular sector centred on the origin (d3 `arc` convention: radians, 0 at
 * 12 o'clock, clockwise). The pad radius keeps the d3 default, the root of inner² + outer². It is an
 * empty string when d3 draws nothing.
 */
function arcPath(
  innerRadius: number,
  outerRadius: number,
  startAngle: number,
  endAngle: number,
  cornerRadius = 0,
  padAngle = 0,
): string {
  return (
    arcGenerator({ innerRadius, outerRadius, startAngle, endAngle, cornerRadius, padAngle }) || ""
  );
}

// ---------------------------------------------------------------------------------------------
// Enter motion
// ---------------------------------------------------------------------------------------------

const DEFAULT_ANIMATION_DURATION_MS = 1100;

/** The default enter transition of the charts. */
const DEFAULT_CHART_ENTER_TRANSITION: Transition = {
  type: "tween",
  duration: DEFAULT_ANIMATION_DURATION_MS / 1000,
  ease: [0.85, 0, 0.15, 1],
};

// The polar grid enter, the standard of the radar chart, shared so that every circular grid draws the
// same way: rings grow out of the centre one after another, spokes extend outward, then labels fade in.

/** The delay between concentric grid rings, in seconds. */
const GRID_RING_STAGGER_S = 0.08;
/** Grid rings scale and fade in from the centre. */
const GRID_RING_SPRING: Transition = { type: "spring", stiffness: 100, damping: 15, mass: 1 };
/** The delay between spokes, in seconds. */
const GRID_SPOKE_STAGGER_S = 0.05;
/** Spokes extend from their inner end outward. */
const GRID_SPOKE_SPRING: Transition = { type: "spring", stiffness: 80, damping: 15, mass: 1 };
/** The delay between value (level) labels, in seconds. */
const GRID_VALUE_LABEL_STAGGER_S = 0.06;
/** The delay between angle (category) labels, in seconds. */
const GRID_ANGLE_LABEL_STAGGER_S = 0.08;
/** The fade of an angle label, in seconds. */
const GRID_ANGLE_LABEL_FADE_S = 0.5;

/** Labels start once half of the `ringCount` grid rings have started. */
function gridLabelDelay(ringCount: number, ringStagger: number = GRID_RING_STAGGER_S): number {
  return ringCount * ringStagger * 0.5;
}

function transitionWithDelay(
  transition: Transition | undefined,
  delaySeconds: number,
  fallback: Transition = DEFAULT_CHART_ENTER_TRANSITION,
): Transition {
  return { ...(transition ?? fallback), delay: delaySeconds };
}

/** Drives an enter progress from 0 to 1 on the transition given (a spring or a tween). */
function useMountProgress(
  enterTransition: Transition | undefined,
  delaySeconds: number,
  replayKey: number | string,
) {
  const progress = useMotionValue(0);
  const transitionRef = React.useRef(enterTransition);
  // The latest transition, without restarting the enter on each new object identity. It is declared
  // before the effect that runs the tween, so it runs first.
  React.useEffect(() => {
    transitionRef.current = enterTransition;
  });

  // replayKey retriggers the enter when the motion settings change.
  React.useEffect(() => {
    progress.set(0);
    const controls = animate(progress, 1, {
      ...(transitionRef.current ?? DEFAULT_CHART_ENTER_TRANSITION),
      delay: delaySeconds,
    });
    return () => controls.stop();
  }, [delaySeconds, replayKey, progress]);

  return progress;
}

/**
 * True once an enter progress reaches 1. Swap the animated values for static ones after the enter, so
 * hovering carries no subscription per frame.
 */
function useEnterComplete(mountProgress: MotionValue<number>): boolean {
  const subscribe = React.useCallback(
    (onStoreChange: () => void) => mountProgress.on("change", onStoreChange),
    [mountProgress],
  );
  const getSnapshot = () => mountProgress.get() >= 1;
  // A boolean snapshot: it renders again when the progress crosses 1, not on each frame.
  const reachedEnd = React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  // A latch: once the enter has completed it stays complete, so a replay that resets the progress to 0
  // does not swap static paths back to animated ones.
  const [latched, setLatched] = React.useState(reachedEnd);
  if (reachedEnd && !latched) {
    setLatched(true);
  }

  return latched || reachedEnd;
}

// ---------------------------------------------------------------------------------------------
// Measuring a parent
// ---------------------------------------------------------------------------------------------

/** `useLayoutEffect` in the browser, `useEffect` on the server, so it does not warn there. */
const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

type ElementSize = { width: number; height: number };

const ZERO_SIZE: ElementSize = { width: 0, height: 0 };

// The layout size of an element, unaffected by CSS transforms. Fractional like the content rect of a
// ResizeObserver, so the observer's first notification matches and does not render a second time.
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
 * The size of an element. The first measurement is made in a layout effect, so the sized render
 * commits before the browser paints its first frame. Later changes come from a ResizeObserver, and
 * `debounceTime` coalesces a burst of them after an immediate leading update.
 */
function useElementSize<T extends HTMLElement>(
  ref: React.RefObject<T | null>,
  debounceTime = 0,
): ElementSize {
  const [size, setSize] = React.useState<ElementSize>(ZERO_SIZE);

  useIsomorphicLayoutEffect(() => {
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

type ParentSizeProps = {
  children: (size: ElementSize) => React.ReactNode;
  className?: string;
  debounceTime?: number;
  style?: React.CSSProperties;
};

/**
 * Hands its children the size of its box. It has no `overflow: hidden` layer, so a glow or a stroke at
 * the edge of a chart is not clipped, and it measures before the first paint.
 */
function ParentSize({ children, className, debounceTime, style }: ParentSizeProps) {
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

// ---------------------------------------------------------------------------------------------
// The centre of a polar chart
// ---------------------------------------------------------------------------------------------

// Fluid type for the centre of a ring or a radial chart. The sizes follow the container query width of
// the centre, not the viewport, so the text stays readable on a small chart.

/** The container of a centre. */
const CHART_CENTER_CONTAINER_CLASS = "@container/chart-center size-full min-w-0";
/** The main figure: about 22% of the centre's width, between text-sm and text-3xl. */
const CHART_CENTER_VALUE_CLASS =
  "font-bold tabular-nums leading-none text-[clamp(0.75rem,22cqw,1.875rem)]";
/** The supporting label: about 9% of the centre's width, between 10px and text-xs. */
const CHART_CENTER_LABEL_CLASS =
  "max-w-full truncate leading-tight text-[clamp(0.625rem,9cqw,0.75rem)]";

export {
  CHART_CENTER_CONTAINER_CLASS,
  CHART_CENTER_LABEL_CLASS,
  CHART_CENTER_VALUE_CLASS,
  DEFAULT_ANIMATION_DURATION_MS,
  DEFAULT_CHART_ENTER_TRANSITION,
  GRID_ANGLE_LABEL_FADE_S,
  GRID_ANGLE_LABEL_STAGGER_S,
  GRID_RING_SPRING,
  GRID_RING_STAGGER_S,
  GRID_SPOKE_SPRING,
  GRID_SPOKE_STAGGER_S,
  GRID_VALUE_LABEL_STAGGER_S,
  ParentSize,
  TAU,
  arcPath,
  arcStartLabelLayout,
  gridLabelDelay,
  isFullArc,
  outsideArcLabelPoint,
  polarToCartesian,
  radialArcPath,
  transitionWithDelay,
  useElementSize,
  useEnterComplete,
  useIsomorphicLayoutEffect,
  useMountProgress,
};
export type { ArcTextAnchor, ElementSize, ParentSizeProps };
