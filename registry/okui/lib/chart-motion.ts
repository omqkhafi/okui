// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { DURATION_MS, SPRING_GLIDE } from "@/lib/okui/motion";

// The motion of the charts: the pointer-following spring, the tween between two scales or two sets of
// values, and the fading of tick marks that come and go. All of it stands still under reduced motion.

const QUERY = "(prefers-reduced-motion: reduce)";

/** True when the person asked for less motion. The server cannot know, so the first client render agrees with it. */
function usePrefersReducedMotion(): boolean {
  return React.useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(QUERY);
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}

/**
 * A number that follows `target` on a spring: the crosshair, the dots and the panel of a tooltip use it,
 * so they glide to the next point, never jump, and settle at once. It starts at rest on the first target.
 */
function useSpringNumber(target: number, reduced = false): number {
  const [value, setValue] = React.useState(target);
  const run = React.useRef({ x: target, v: 0, target, raf: 0, last: 0 });
  React.useEffect(() => {
    const state = run.current;
    state.target = target;
    if (reduced) {
      state.x = target;
      state.v = 0;
      return;
    }
    if (state.raf) return;
    state.last = performance.now();
    const step = (now: number) => {
      let remaining = Math.min(0.064, Math.max(0.001, (now - state.last) / 1000));
      state.last = now;
      const { stiffness, damping, mass } = SPRING_GLIDE;
      // Small fixed steps keep the integration stable however long a frame took.
      while (remaining > 0) {
        const dt = Math.min(remaining, 1 / 240);
        const acceleration = (-stiffness * (state.x - state.target) - damping * state.v) / mass;
        state.v += acceleration * dt;
        state.x += state.v * dt;
        remaining -= dt;
      }
      if (Math.abs(state.x - state.target) < 0.05 && Math.abs(state.v) < 0.5) {
        state.x = state.target;
        state.v = 0;
        state.raf = 0;
        setValue(state.x);
        return;
      }
      setValue(state.x);
      state.raf = requestAnimationFrame(step);
    };
    state.raf = requestAnimationFrame(step);
  }, [target, reduced]);
  React.useEffect(() => {
    const state = run.current;
    return () => {
      cancelAnimationFrame(state.raf);
      state.raf = 0;
    };
  }, []);
  return reduced ? target : value;
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Follows `target` through a change: when `key` changes the value runs from what was on screen to the new
 * target over `duration`, eased. A change while `enabled` is false, or one that follows a render
 * that was not enabled, happens at once, so the first data and a loading chart do not tween.
 */
function useTween<T>(
  target: T,
  key: string,
  enabled: boolean,
  duration: number,
  mix: (from: T, to: T, t: number) => T,
): T {
  const [tween, setTween] = React.useState<{
    key: string;
    from: T;
    to: T;
    progress: number;
    was: boolean;
  }>({ key, from: target, to: target, progress: 1, was: enabled });
  // What the last render showed: the target it was heading to once it had arrived, the blend before.
  const shown =
    tween.progress >= 1 ? tween.to : mix(tween.from, tween.to, easeInOut(tween.progress));
  if (tween.key !== key) {
    const run = enabled && tween.was && duration > 0;
    setTween({
      key,
      from: run ? shown : target,
      to: target,
      progress: run ? 0 : 1,
      was: enabled,
    });
  } else if (tween.was !== enabled) {
    setTween({ ...tween, was: enabled });
  }
  const current =
    tween.key === key && tween.progress < 1
      ? mix(tween.from, tween.to, easeInOut(tween.progress))
      : target;
  const running = tween.progress < 1;
  React.useEffect(() => {
    if (!running) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      setTween((state) => (state.key === key ? { ...state, progress } : state));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [tween.key, running, key, duration]);
  return current;
}

/** True from the frame after it mounts, so a tick mark can fade in from nothing. With `animate` false it is true at once. */
function useArmed(animate: boolean): boolean {
  const [armed, setArmed] = React.useState(!animate);
  React.useEffect(() => {
    if (armed) return;
    const frame = requestAnimationFrame(() => setArmed(true));
    return () => cancelAnimationFrame(frame);
  }, [armed]);
  return armed;
}

/**
 * The tick values of an axis as they change: the values now, the ones that were there a moment ago
 * and are not (they are `leaving`, to fade out before they go), and which are new (`entering`), so the
 * labels of a rescaled axis fade out and fade in instead of jumping. The first set is never "entering", and nothing
 * is while `animate` is false, as before the chart has its data and its size.
 */
function useTickPresence(ticks: number[], animate = true) {
  const key = ticks.join(",");
  const [state, setState] = React.useState<{
    key: string;
    current: number[];
    entering: number[];
    leaving: number[];
  }>({ key, current: ticks, entering: [], leaving: [] });
  if (state.key !== key) {
    setState({
      key,
      current: ticks,
      entering: animate ? ticks.filter((tick) => !state.current.includes(tick)) : [],
      leaving: animate
        ? [
            ...state.current.filter((tick) => !ticks.includes(tick)),
            ...state.leaving.filter((tick) => !ticks.includes(tick)),
          ]
        : [],
    });
  }
  const gone = state.leaving.length > 0;
  React.useEffect(() => {
    if (!gone) return;
    const timer = setTimeout(
      () => setState((current) => ({ ...current, entering: [], leaving: [] })),
      DURATION_MS.modal + 100,
    );
    return () => clearTimeout(timer);
  }, [gone, state.key]);
  return { entering: state.entering, leaving: state.leaving };
}

export { easeInOut, usePrefersReducedMotion, useArmed, useSpringNumber, useTickPresence, useTween };
