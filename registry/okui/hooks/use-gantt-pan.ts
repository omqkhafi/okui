// SPDX-License-Identifier: Apache-2.0
"use client";

import { animate, type MotionValue } from "motion/react";
import * as React from "react";

import { type GanttPanBounds, ganttPinchFactor } from "@/lib/okui/gantt-chart-core";

// Panning through time. The view is `base + pan`: a zoom or the Today reveal animate the base range,
// panning moves `pan` (in days). The two never fight, and `pan = 0` is always "the scale's view of
// today". In an RTL page time runs the other way across the screen, so every screen distance changes
// sign before it becomes days.

const clamp = (n: number, { min, max }: GanttPanBounds) => Math.min(max, Math.max(min, n));

/** Pixels per wheel delta unit (`deltaMode`: px, lines, pages). */
function wheelPx(delta: number, mode: number, page: number): number {
  if (mode === 1) return delta * 16;
  if (mode === 2) return delta * page;
  return delta;
}

const DRAG_THRESHOLD_PX = 4;

/** The distance between the first two touch points. */
function touchDistance(points: Map<number, { x: number; y: number }>) {
  const [a, b] = [...points.values()];
  return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
}

/**
 * Trackpad, Shift + wheel and drag panning with inertia, and pinch zoom. Vertical wheel scrolling is
 * left alone (it scrolls the page or the rows).
 */
export function useGanttPan({
  enabled,
  rtl,
  rootRef,
  plotRef,
  pan,
  t0,
  t1,
  plotWidth,
  bounds,
  zoomAt,
  reduceMotion,
  onDragStart,
}: {
  enabled: boolean;
  rtl: boolean;
  rootRef: React.RefObject<HTMLDivElement | null>;
  plotRef: React.RefObject<HTMLDivElement | null>;
  pan: MotionValue<number>;
  t0: MotionValue<number>;
  t1: MotionValue<number>;
  plotWidth: number;
  bounds: () => GanttPanBounds;
  /** Pinch: scale the range by `factor` around `anchor` (0 to 1 from the start edge). */
  zoomAt: (factor: number, anchor: number) => void;
  reduceMotion: boolean;
  onDragStart: () => void;
}) {
  const latest = React.useRef({ plotWidth, bounds, zoomAt, onDragStart, reduceMotion, rtl });
  React.useLayoutEffect(() => {
    latest.current = { plotWidth, bounds, zoomAt, onDragStart, reduceMotion, rtl };
  });
  /** Touch points on the plot (two make a pinch). */
  const touches = React.useRef(new Map<number, { x: number; y: number }>());
  const pinchDist = React.useRef<number | null>(null);

  /** 0 to 1 from the start edge of the plot for a client x (the pinch anchor). */
  const anchorAt = React.useCallback(
    (clientX: number) => {
      const rect = plotRef.current?.getBoundingClientRect();
      if (!rect || rect.width <= 0) return 0.5;
      const share = (clientX - rect.left) / rect.width;
      return latest.current.rtl ? 1 - share : share;
    },
    [plotRef],
  );
  const inertia = React.useRef<{ stop: () => void } | null>(null);
  const drag = React.useRef<{ id: number; x: number; pan: number; active: boolean } | null>(null);

  const daysPerPx = React.useCallback(() => {
    const width = latest.current.plotWidth;
    return width > 0 ? (t1.get() - t0.get()) / width : 0;
  }, [t0, t1]);

  // Wheel: a non-passive listener, so a sideways swipe does not also turn the browser's history.
  React.useEffect(() => {
    const root = rootRef.current;
    if (!(enabled && root)) return;
    const onWheel = (e: WheelEvent) => {
      // A trackpad pinch (and Ctrl + wheel) arrives as a wheel event with ctrlKey.
      if (e.ctrlKey) {
        e.preventDefault();
        inertia.current?.stop();
        latest.current.zoomAt(ganttPinchFactor(e.deltaY), anchorAt(e.clientX));
        return;
      }
      let dx = e.deltaX;
      if (e.shiftKey && dx === 0) dx = e.deltaY;
      if (dx === 0 || (!e.shiftKey && Math.abs(dx) < Math.abs(e.deltaY))) return;
      e.preventDefault();
      inertia.current?.stop();
      const sign = latest.current.rtl ? -1 : 1;
      const px = sign * wheelPx(dx, e.deltaMode, latest.current.plotWidth);
      pan.set(clamp(pan.get() + px * daysPerPx(), latest.current.bounds()));
    };
    // Safari sends trackpad pinches as gesture events (scale since the start).
    let lastScale = 1;
    const onGestureStart = (e: Event) => {
      e.preventDefault();
      lastScale = 1;
    };
    const onGestureChange = (e: Event) => {
      e.preventDefault();
      const g = e as Event & { scale: number; clientX: number };
      if (g.scale > 0) {
        latest.current.zoomAt(lastScale / g.scale, anchorAt(g.clientX));
        lastScale = g.scale;
      }
    };
    root.addEventListener("wheel", onWheel, { passive: false });
    root.addEventListener("gesturestart", onGestureStart);
    root.addEventListener("gesturechange", onGestureChange);
    return () => {
      root.removeEventListener("wheel", onWheel);
      root.removeEventListener("gesturestart", onGestureStart);
      root.removeEventListener("gesturechange", onGestureChange);
    };
  }, [enabled, rootRef, pan, daysPerPx, anchorAt]);

  const onPointerDown = React.useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!enabled || e.button !== 0) return;
      inertia.current?.stop();
      if (e.pointerType === "touch") {
        touches.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (touches.current.size === 2) {
          // The second finger: a pinch replaces the one-finger pan.
          drag.current = null;
          pinchDist.current = touchDistance(touches.current);
          return;
        }
      }
      drag.current = { id: e.pointerId, x: e.clientX, pan: pan.get(), active: false };
    },
    [enabled, pan],
  );

  /** Returns true while a drag owns the pointer (skip hover updates). */
  const onPointerMove = React.useCallback(
    (e: React.PointerEvent<HTMLDivElement>): boolean => {
      if (pinchDist.current !== null && touches.current.has(e.pointerId)) {
        touches.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const dist = touchDistance(touches.current);
        if (dist > 0 && pinchDist.current > 0) {
          const [a, b] = [...touches.current.values()];
          const midX = ((a?.x ?? 0) + (b?.x ?? 0)) / 2;
          latest.current.zoomAt(pinchDist.current / dist, anchorAt(midX));
        }
        pinchDist.current = dist;
        return true;
      }
      const d = drag.current;
      if (!d || d.id !== e.pointerId) return false;
      const dx = e.clientX - d.x;
      if (!d.active) {
        if (Math.abs(dx) < DRAG_THRESHOLD_PX) return false;
        d.active = true;
        plotRef.current?.setPointerCapture(e.pointerId);
        plotRef.current?.setAttribute("data-panning", "");
        latest.current.onDragStart();
      }
      const sign = latest.current.rtl ? -1 : 1;
      pan.set(clamp(d.pan - sign * dx * daysPerPx(), latest.current.bounds()));
      return true;
    },
    [pan, plotRef, daysPerPx, anchorAt],
  );

  /** Returns true when the pointer was dragging (not a click). */
  const onPointerUp = React.useCallback(
    (e: React.PointerEvent<HTMLDivElement>): boolean => {
      if (touches.current.delete(e.pointerId) && pinchDist.current !== null) {
        if (touches.current.size < 2) pinchDist.current = null;
        return true;
      }
      const d = drag.current;
      drag.current = null;
      if (!(d?.active && d.id === e.pointerId)) return false;
      plotRef.current?.removeAttribute("data-panning");
      if (plotRef.current?.hasPointerCapture(e.pointerId)) {
        plotRef.current.releasePointerCapture(e.pointerId);
      }
      if (latest.current.reduceMotion) return true;
      const { min, max } = latest.current.bounds();
      // Glide on with the drag's velocity, settling inside the bounds.
      inertia.current = animate(pan, pan.get(), {
        type: "inertia",
        velocity: pan.getVelocity(),
        min,
        max,
        power: 0.5,
        timeConstant: 260,
        bounceStiffness: 400,
        bounceDamping: 40,
      });
      return true;
    },
    [pan, plotRef],
  );

  React.useEffect(() => () => inertia.current?.stop(), []);

  return { onPointerDown, onPointerMove, onPointerUp };
}
