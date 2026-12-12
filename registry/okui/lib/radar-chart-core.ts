// SPDX-License-Identifier: Apache-2.0
import { lineRadial } from "d3-shape";
import type { Transition } from "motion/react";

// The logic of a radar chart with no DOM: the enter motion of its grid, spokes and labels, where a
// metric sits on the circle in either direction of the page, the outline of a polygon and a grid ring,
// and the keys that move between series.

/** Default enter easing of the charts. */
export const DEFAULT_ANIMATION_EASING = "cubic-bezier(0.85, 0, 0.15, 1)";

export const DEFAULT_ANIMATION_DURATION_MS = 1100;

/** The default enter transition: a tween of the default duration and easing. */
export const DEFAULT_CHART_ENTER_TRANSITION: Transition = {
  type: "tween",
  duration: DEFAULT_ANIMATION_DURATION_MS / 1000,
  ease: [0.85, 0, 0.15, 1],
};

/** Delay between concentric grid rings, seconds. */
export const GRID_RING_STAGGER_S = 0.08;
/** Grid rings scale (and fade) in from the center. */
export const GRID_RING_SPRING: Transition = {
  type: "spring",
  stiffness: 100,
  damping: 15,
  mass: 1,
};
/** Delay between spokes, seconds. */
export const GRID_SPOKE_STAGGER_S = 0.05;
/** Spokes extend from their inner end outward. */
export const GRID_SPOKE_SPRING: Transition = {
  type: "spring",
  stiffness: 80,
  damping: 15,
  mass: 1,
};
/** Delay between value (level) labels, seconds. */
export const GRID_VALUE_LABEL_STAGGER_S = 0.06;
/** Delay between angle (metric) labels, seconds. */
export const GRID_ANGLE_LABEL_STAGGER_S = 0.08;
/** Angle label fade duration, seconds. */
export const GRID_ANGLE_LABEL_FADE_S = 0.5;

/** Labels start once half of the `ringCount` grid rings have started. */
export function gridLabelDelay(
  ringCount: number,
  ringStagger: number = GRID_RING_STAGGER_S,
): number {
  return ringCount * ringStagger * 0.5;
}

/** A transition with a delay, from the given one or a fallback. */
export function transitionWithDelay(
  transition: Transition | undefined,
  delaySeconds: number,
  fallback: Transition = DEFAULT_CHART_ENTER_TRANSITION,
): Transition {
  const base = transition ?? fallback;
  return { ...base, delay: delaySeconds };
}

/** The share of the enter budget the polygons wait for the grid, per ring, in seconds. */
export const AREA_RING_STAGGER_S = 0.08;
/** The wait before the first polygon, past the rings, in seconds. */
export const AREA_BASE_DELAY_S = 0.2;
/** The wait between one polygon and the next, in seconds. */
export const AREA_STAGGER_S = 0.15;

/**
 * The angle of a metric in radians, measured from the positive x axis with y pointing down, so the
 * first metric is at the top. The metrics run clockwise in an LTR page and counterclockwise
 * in an RTL one: the whole circle mirrors, as a clock face does, so the second metric is
 * always on the side the text runs toward.
 */
export function radarAngle(index: number, count: number, rtl = false): number {
  const step = (Math.PI * 2) / count;
  const offset = -Math.PI / 2;
  return (rtl ? -index : index) * step + offset;
}

/** A point at `radius` from the center, at the angle of a metric. */
export function polarPoint(radius: number, angle: number): { x: number; y: number } {
  return { x: radius * Math.cos(angle), y: radius * Math.sin(angle) };
}

/** The outline of a polygon through the given points, closed. */
export function positionsToPath(positions: { x: number; y: number }[]): string {
  if (positions.length === 0) {
    return "";
  }
  return `M ${positions.map((p) => `${p.x},${p.y}`).join(" L ")} Z`;
}

/**
 * The outline of one grid ring: a polygon with a corner on every spoke, the first at the top, closed by
 * a point back at the first angle. A ring is symmetric, so it needs no mirror in an RTL page.
 */
export function gridRingPath(count: number, radius: number): string {
  const angles = [...new Array(count + 1)].map((_, i) => ({ angle: (i * Math.PI * 2) / count }));
  const path = lineRadial<{ angle: number }>().angle((d) => d.angle);
  // A radius of 0 keeps the default accessor of d3, as the ring is not drawn then.
  if (radius) {
    path.radius(radius);
  }
  return path(angles) || "";
}

/** The index a key moves to among `count` series, or `null` for a key that moves nowhere. */
export function stepSeries(
  key: string,
  current: number | null,
  count: number,
  rtl: boolean,
): number | null {
  if (count <= 0) return null;
  const next = rtl ? "ArrowLeft" : "ArrowRight";
  const previous = rtl ? "ArrowRight" : "ArrowLeft";
  if (key === next || key === "ArrowDown") {
    return current === null ? 0 : Math.min(count - 1, current + 1);
  }
  if (key === previous || key === "ArrowUp") {
    return current === null ? count - 1 : Math.max(0, current - 1);
  }
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  return null;
}
