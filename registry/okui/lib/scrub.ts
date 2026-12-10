// SPDX-License-Identifier: Apache-2.0

import { decimalsOf } from "@/lib/okui/number";

/** The three sizes a scrub moves by: one step, a fine one (Alt) and a large one (Shift). */
export type ScrubSteps = { step: number; smallStep: number; largeStep: number };

/** The keys held while dragging. */
export type ScrubKeys = { shift: boolean; alt: boolean };

// A float such as 0.1 * 3 is 0.30000000000000004. Twelve significant digits is more than any step
// of a field needs and less than where the noise begins.
const tidy = (value: number) => Number(value.toPrecision(12));

/** The three steps of a field: a fine step is a tenth of a step and a large one is ten steps, unless given. */
export function resolveSteps({
  step = 1,
  smallStep,
  largeStep,
}: {
  step?: number;
  smallStep?: number;
  largeStep?: number;
}): ScrubSteps {
  return {
    step,
    smallStep: smallStep ?? tidy(step / 10),
    largeStep: largeStep ?? tidy(step * 10),
  };
}

/** The step the held keys choose. Alt (Option) is fine and wins over Shift, which is large. */
export function stepFor(keys: ScrubKeys, steps: ScrubSteps): number {
  if (keys.alt) return steps.smallStep;
  if (keys.shift) return steps.largeStep;
  return steps.step;
}

/**
 * Which way a drag along the line of text adds: toward the end of the line, whichever side that is
 * on. In a page that reads from the physical start of the screen that is the far side, and in one
 * that reads the other way it is the near side, so a drag toward the end adds in both, as the thumb
 * of a slider does. The sign is for physical movement along the screen axis, with `rtl` for a page
 * that runs the other way.
 */
export const scrubSign = (rtl: boolean): 1 | -1 => (rtl ? -1 : 1);

// Slow movement is exact; past this speed (pixels per millisecond) it starts to count for more.
const FREE_SPEED = 0.6;
const GAIN = 1.4;
const MOST = 6;

/**
 * The distance a movement counts for. Without `accelerate` it is the movement itself. With it, a
 * slow drag is exact and a quick one goes further, up to six times, so a long range is crossed in
 * one stroke and the last steps are still fine.
 */
export function boost(movement: number, elapsed: number, accelerate: boolean): number {
  if (!accelerate || movement === 0) return movement;
  const speed = Math.abs(movement) / Math.max(1, elapsed);
  const factor = 1 + Math.min(MOST - 1, Math.max(0, speed - FREE_SPEED) * GAIN);
  return movement * factor;
}

/** How many whole steps a distance of pixels is, counted toward zero so a drag never overshoots. */
export function stepsOf(distance: number, pixelsPerStep: number): number {
  const size = pixelsPerStep > 0 ? pixelsPerStep : 2;
  // Adding zero turns the -0 of a small backward drag into 0.
  return Math.trunc(distance / size) + 0;
}

const places = (...numbers: number[]) =>
  Math.min(20, Math.max(0, ...numbers.map((number) => decimalsOf(number))));

/**
 * A value held to the limits, or, with `wrap`, taken round to the other end when it passes one.
 * `step` is the base step, which is the distance from the highest value to the lowest: one step
 * past 359 is 0 at a step of 1, so 0 to 359 is a full turn and 1 to 12 is a clock. A value past an
 * end by less than a step lands on the other end.
 */
export function limit(
  value: number,
  {
    min,
    max,
    wrap = false,
    step = 1,
  }: { min?: number; max?: number; wrap?: boolean; step?: number },
): number {
  const both =
    min !== undefined && max !== undefined && Number.isFinite(min) && Number.isFinite(max);
  if (wrap && both && max > min) {
    if (value >= min && value <= max) return value;
    const period = max - min + step;
    const next = min + ((((value - min) % period) + period) % period);
    if (next <= max) return Number(next.toFixed(places(step, min, max, value)));
    return value > max ? min : max;
  }
  let next = value;
  if (max !== undefined && next > max) next = max;
  if (min !== undefined && next < min) next = min;
  return next;
}

/**
 * The value `steps` steps of `size` from where the drag began (or last changed its step), kept to
 * `precision` digits after the point (the most that the step and the start have, left out) and to
 * the limits. Counted from the start, not added to the last value, so going back over the same
 * distance returns to the same value. `step` is the base step a wrap is measured in, `size` by
 * default.
 */
export function scrubValue({
  start,
  steps,
  size,
  step = size,
  min,
  max,
  wrap,
  precision,
}: {
  start: number;
  steps: number;
  size: number;
  step?: number;
  min?: number;
  max?: number;
  wrap?: boolean;
  precision?: number;
}): number {
  const digits = precision ?? places(size, start);
  const raw = Number((start + steps * size).toFixed(Math.min(20, digits)));
  return limit(raw, { min, max, wrap, step });
}

/** The next value of a key at an edge with `wrap` on: past the highest is the lowest, and back.
 * `null` while the key stays inside the limits, which the field handles itself. */
export function wrapKey(
  value: number,
  direction: 1 | -1,
  size: number,
  {
    min,
    max,
    times = 1,
    step = size,
  }: { min?: number; max?: number; times?: number; step?: number },
): number | null {
  if (min === undefined || max === undefined) return null;
  const raw = Number((value + direction * size * times).toFixed(places(size, value)));
  return raw > max || raw < min ? limit(raw, { min, max, wrap: true, step }) : null;
}

/** A position that left the window on one side comes back on the other. */
export function wrapPosition(position: number, extent: number): number {
  if (extent <= 0) return position;
  return ((position % extent) + extent) % extent;
}

/** Where a value sits between the limits, 0 to 1, for a fill. */
export function fraction(value: number | null, min?: number, max?: number): number {
  if (value === null || min === undefined || max === undefined || max <= min) return 0;
  return Math.min(1, Math.max(0, (value - min) / (max - min)));
}
