// SPDX-License-Identifier: Apache-2.0
import {
  DURATION_BASE_MS,
  DURATION_MS,
  EASE_OUT,
  STAGGER_MAX_MS,
  STAGGER_STEP_MS,
} from "@/lib/okui/motion";

/**
 * The dictionary of micro interactions: the small answers an interface gives to what a person just
 * did, each with one name, one duration, one curve, and one way to turn it on. A component says
 * "this control has a `press`" and not "scale it to 0.97 over 80 ms", so every control that has one
 * feels the same, and a change to a token retimes all of them.
 *
 * The page for it is Foundation, Reactions. This file is the data behind that page and
 * behind the tests, so what is written there is what ships.
 */

/** A response has to be felt as instant: it is within this range, the instant base to the slow one. */
export const MICRO_RANGE_MS = {
  min: DURATION_BASE_MS.instant,
  max: DURATION_BASE_MS.slow,
} as const;

export type MicroName =
  | "hover"
  | "press"
  | "focus"
  | "check"
  | "toggle"
  | "success"
  | "error"
  | "loading"
  | "copy"
  | "enter"
  | "exit"
  | "count"
  | "ripple"
  | "stagger";

/**
 * How it reads under `prefers-reduced-motion`.
 * - `still`: the end state is shown with no travel (the duration token is 1ms).
 * - `color`: only a color, opacity or icon changes, with no movement in space.
 * - `none`: it does not play at all; the state it would have announced is shown as text or an icon.
 */
export type MicroReduced = "still" | "color" | "none";

export type MicroEntry = {
  name: MicroName;
  /**
   * `response` plays in `MICRO_RANGE_MS`. `play` is an effect that plays once, carries no choice,
   * and may be longer. `instant` has no time, and `beat` is a delay between members, not a length.
   */
  band: "response" | "play" | "instant" | "beat";
  /** The custom property that sets its length, or `none` for one that is instant. */
  token: string;
  /** Its length in milliseconds. */
  ms: number;
  /** The curve: `out` is --ok-ease-out, `spring` a spring from lib/okui/motion.ts, `none` an instant one. */
  curve: "out" | "in-out" | "spring" | "linear" | "none";
  /** How a component turns it on: a utility class or an attribute, in the order of the cheapest first. */
  use: string;
  reduced: MicroReduced;
  /** Whether the motion is along the line and so flips with the page. */
  direction: "none" | "along-the-line";
};

const ms = DURATION_MS;

export const MICRO: readonly MicroEntry[] = [
  {
    name: "hover",
    band: "response",
    token: "--ok-dur-hover",
    ms: ms.hover,
    curve: "out",
    use: "ok-hover",
    reduced: "color",
    direction: "none",
  },
  {
    name: "press",
    band: "response",
    token: "--ok-dur-press",
    ms: ms.press,
    curve: "out",
    use: "ok-press",
    reduced: "still",
    direction: "none",
  },
  {
    name: "focus",
    band: "instant",
    token: "none",
    ms: 0,
    curve: "none",
    use: "ok-focus-ring",
    reduced: "still",
    direction: "none",
  },
  {
    name: "check",
    band: "response",
    token: "--ok-dur-check",
    ms: ms.check,
    curve: "out",
    use: "data-starting-style + stroke-dashoffset",
    reduced: "still",
    direction: "none",
  },
  {
    name: "toggle",
    band: "response",
    token: "--ok-dur-switch",
    ms: ms.switch,
    curve: "spring",
    use: "layout on the thumb",
    reduced: "still",
    direction: "along-the-line",
  },
  {
    name: "success",
    band: "response",
    token: "--ok-dur-flash",
    ms: ms.flash,
    curve: "out",
    use: "ok-flash + useFlash",
    reduced: "none",
    direction: "none",
  },
  {
    name: "error",
    band: "play",
    token: "--ok-dur-shake",
    ms: ms.shake,
    curve: "out",
    use: "ok-shake + data-invalid",
    reduced: "none",
    direction: "along-the-line",
  },
  {
    name: "loading",
    band: "response",
    token: "--ok-dur-swap-in",
    ms: ms.swapIn,
    curve: "out",
    use: "SWAP_ICON",
    reduced: "color",
    direction: "none",
  },
  {
    name: "copy",
    band: "response",
    token: "--ok-dur-swap-in",
    ms: ms.swapIn,
    curve: "out",
    use: "useCopy + SWAP_ICON",
    reduced: "color",
    direction: "none",
  },
  {
    name: "enter",
    band: "response",
    token: "--ok-dur-swap-in",
    ms: ms.swapIn,
    curve: "out",
    use: "ok-rise + data-enter",
    reduced: "none",
    direction: "none",
  },
  {
    name: "exit",
    band: "response",
    token: "--ok-dur-swap-out",
    ms: ms.swapOut,
    curve: "out",
    use: "data-ending-style",
    reduced: "still",
    direction: "none",
  },
  {
    name: "count",
    band: "response",
    token: "--ok-dur-swap-in",
    ms: ms.swapIn,
    curve: "out",
    use: "ok-roll",
    reduced: "none",
    direction: "none",
  },
  {
    name: "ripple",
    band: "play",
    token: "--ok-dur-ripple",
    ms: ms.ripple,
    curve: "out",
    use: "Button ripple",
    reduced: "none",
    direction: "none",
  },
  {
    name: "stagger",
    band: "beat",
    token: "--ok-stagger-step",
    ms: STAGGER_STEP_MS,
    curve: "none",
    use: "--ok-i + --ok-stagger-step",
    reduced: "none",
    direction: "along-the-line",
  },
];

/** Looks one up by name. */
export function micro(name: MicroName): MicroEntry {
  const entry = MICRO.find((item) => item.name === name);
  if (!entry) throw new Error(`No micro interaction named ${name}`);
  return entry;
}

/**
 * The delay of the member at `index` of a group that arrives together. The step is the beat of the
 * group, and the run is capped, so a long list never waits: past the cap, the rest arrive with the
 * last one that fits. All of it is zero under reduced motion.
 */
export function staggerDelay(index: number, options: { reduced?: boolean; step?: number } = {}) {
  const { reduced = false, step = STAGGER_STEP_MS } = options;
  if (reduced || index <= 0) return 0;
  return Math.min(index * step, STAGGER_MAX_MS);
}

/**
 * The motion of an icon or a word that is swapped for another in place: the old one shrinks away
 * quickly and the new one grows in. It is the loading → done change of a Button and the copy → copied
 * change of a copy button, and the same numbers run through every control that has one. Under
 * reduced motion it is a fade, with no scale.
 */
export function swapMotion(options: { reduced: boolean }) {
  const { reduced } = options;
  const scale = reduced ? 1 : 0.5;
  const fade = (seconds: number) => ({
    duration: reduced ? 0 : seconds,
    ease: EASE_OUT,
  });
  return {
    initial: { opacity: 0, scale },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale, transition: fade(ms.swapOut / 1000) },
    transition: fade(ms.swapIn / 1000),
  } as const;
}
