// SPDX-License-Identifier: Apache-2.0
import { DURATION, DURATION_BASE_MS, DURATION_MS, EASE_OUT } from "@/lib/okui/motion";

/**
 * The parts of a morph that need no React: the springs a surface changes size on, what a face does
 * as it arrives and as it leaves, the order the parts move in, and the arithmetic of a FLIP. They
 * are plain functions so a test can check them without a browser, and `useMorph` and the components
 * that morph (Confirm Button, Expanding Button, Expanding Search) read them instead of keeping
 * numbers of their own.
 *
 * A morph is one element that changes shape. Three things make it read that way:
 *
 * 1. The frame (size, corners, fill) moves on one spring or one curve, together.
 * 2. The content follows the frame: what leaves goes first and fast, what arrives waits a beat.
 * 3. What is on the way out cannot be reached: it is `inert`, so focus and the tab order only ever
 *    see the face that is shown.
 */

/** The face of a morph is the whole content of one of its states. */
export const MORPH = {
  /** How long the frame takes to arrive at a bigger size, in seconds. */
  grow: DURATION.morph,
  /** Shrinking is a touch quicker than growing: a surface that gives something up has less to do. */
  shrink: DURATION_BASE_MS.base / 1000,
  /** How long the content that is leaving takes to clear. */
  out: DURATION.morphOut,
  /** How long the content that arrives waits for its frame. */
  delay: DURATION.morphDelay,
  /** How long the content that arrives takes to settle. */
  in: DURATION.swapIn,
  /** The blur the content starts from and leaves into, in pixels. */
  blur: 2,
} as const;

export type MorphSpring = { type: "spring"; stiffness: number; damping: number; mass: number };

/**
 * A spring written as the time it takes to arrive, with no overshoot. The stiffness and damping
 * are the ones of a critically damped spring that has settled to within a hair at `seconds`.
 */
export function settle(seconds: number): MorphSpring {
  const root = (2 * Math.PI) / (seconds * 1.2);
  return { type: "spring", stiffness: root * root, damping: 2 * root, mass: 1 };
}

export const SPRING_MORPH_GROW = settle(MORPH.grow);
export const SPRING_MORPH_SHRINK = settle(MORPH.shrink);

/** The size of a face, as far as it has been measured. */
export type MorphSize = { width?: number; height?: number };

/**
 * The next measured size and which way it moved. The first reading is the size the surface already
 * has, so it counts as growth and is not animated into from nothing. The direction is that of the
 * area (a missing side counts as 1), and a size that is equal grows, so a re-measure of the same
 * face keeps the spring it was on.
 */
export function nextMorphSize(
  before: MorphSize | undefined,
  next: { width: number; height?: number },
): MorphSize & { grow: boolean } {
  const area = (size: MorphSize) => (size.width ?? 1) * (size.height ?? 1);
  const grow = before?.width === undefined || area(next) >= area(before);
  return { width: next.width, height: next.height, grow };
}

/**
 * The transition of the frame: none under reduced motion, else the spring of its direction. `slow`
 * stretches every time of the morph by that factor, for a person who wants to see how it moves
 * (the live demos pass 4, the "0.25×" button); leave it out in a product.
 */
export function morphTransition(options: { reduced: boolean; grow: boolean; slow?: number }) {
  if (options.reduced) return { duration: 0 } as const;
  const { grow, slow = 1 } = options;
  if (slow === 1) return grow ? SPRING_MORPH_GROW : SPRING_MORPH_SHRINK;
  return settle((grow ? MORPH.grow : MORPH.shrink) * slow);
}

/**
 * What a face does on arrival and on leaving. The face that arrives fades in from a small blur; the
 * one that leaves clears faster and is inert while it does. Under reduced motion there is no blur
 * and the faces cross-fade, which keeps the end state and the order without travel.
 */
export function faceMotion(options: { reduced: boolean; slow?: number }) {
  const { reduced, slow = 1 } = options;
  const blur = (px: number) => `blur(${reduced ? 0 : px}px)`;
  return {
    initial: reduced ? { opacity: 0 } : false,
    animate: { opacity: 1, filter: blur(0) },
    exit: {
      opacity: 0,
      filter: blur(MORPH.blur),
      transition: {
        duration: (reduced ? DURATION.swapOut * 0.66 : MORPH.out) * slow,
        ease: EASE_OUT,
      },
    },
    transition: { duration: reduced ? DURATION.swapIn * 0.66 : 0, ease: EASE_OUT },
  } as const;
}

/** The enter of a part of a face: it arrives a beat after the frame and settles in `MORPH.in`. */
export function partMotion(options: { reduced: boolean; index?: number; slow?: number }) {
  const { reduced, index = 0, slow = 1 } = options;
  return {
    initial: reduced ? false : { opacity: 0, filter: `blur(${MORPH.blur}px)` },
    animate: { opacity: 1, filter: "blur(0px)" },
    transition: {
      duration: MORPH.in * slow,
      ease: EASE_OUT,
      delay: reduced ? 0 : (MORPH.delay + index * (DURATION_MS.morphDelay / 1000)) * slow,
    },
  } as const;
}

/**
 * The order the pieces of a morph move in. Opening: the frame goes first and the content waits for
 * it. Closing: the content goes first and the frame follows, so nothing is left hanging outside a
 * shape that has already shrunk. All times are in seconds, and every one is zero under reduced motion.
 */
export function morphOrder(direction: "open" | "close", reduced = false) {
  if (reduced) return { frame: 0, content: 0 } as const;
  return direction === "open"
    ? ({ frame: 0, content: MORPH.delay } as const)
    : ({ frame: MORPH.out / 2, content: 0 } as const);
}

/** The box of an element, as `getBoundingClientRect` gives it. */
export type Box = { x: number; y: number; width: number; height: number };

/**
 * The inverse of a change of box, for FLIP: the element is put in its last place at once, then this
 * transform is played away, so it appears to travel from the first box to the last with `transform`
 * alone and no layout in between. `x` and `y` follow the shift of the box's center, so the same
 * numbers are right in either reading direction: nothing here is a side of the screen.
 */
export function flipDelta(first: Box, last: Box) {
  const scaleX = last.width === 0 ? 1 : first.width / last.width;
  const scaleY = last.height === 0 ? 1 : first.height / last.height;
  return {
    x: first.x + first.width / 2 - (last.x + last.width / 2),
    y: first.y + first.height / 2 - (last.y + last.height / 2),
    scaleX,
    scaleY,
  };
}

/**
 * A corner radius that stays round while its box is scaled. A box that is stretched by `scale`
 * stretches its corners with it, so the corner is divided by the scale it is under.
 */
export function counterRadius(radius: number, scale: number) {
  return scale === 0 ? radius : radius / scale;
}
