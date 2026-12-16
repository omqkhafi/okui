// SPDX-License-Identifier: Apache-2.0
"use client";

import { AnimatePresence, LazyMotion, MotionConfig, domAnimation } from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";

import { DURATION, EASE_OUT } from "@/lib/okui/motion";

type Animation = "slide" | "flip";

const QUERY = "(prefers-reduced-motion: reduce)";

// The server cannot know the preference, so the first client render agrees with the server's
// markup and the real value arrives right after.
function useReduced() {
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

// Each style is where a digit comes from, where it rests, and where it goes. A slide travels a
// little less than its own height, so the old and new digit overlap while they fade.
const STYLE = {
  slide: {
    from: { y: "70%", opacity: 0 },
    to: { y: "0%", opacity: 1 },
    out: { y: "-70%", opacity: 0 },
  },
  flip: {
    from: { rotateX: -80, opacity: 0 },
    to: { rotateX: 0, opacity: 1 },
    out: { rotateX: 80, opacity: 0 },
  },
} as const;

const REST = { y: "0%", rotateX: 0, opacity: 1 } as const;

function Cell({
  char,
  animation,
  reduced,
  cell,
}: {
  char: string;
  animation: Animation;
  reduced: boolean;
  cell: string;
}) {
  const style = STYLE[animation];
  const transition = { duration: reduced ? 0 : DURATION.menu, ease: EASE_OUT };
  return (
    <span
      data-slot="countdown-digit"
      // Both digits sit in one cell while one leaves and the other arrives, so the box keeps the
      // width of a digit and never jumps.
      className={cell}
    >
      <AnimatePresence initial={false}>
        <m.span
          key={char}
          className="col-start-1 row-start-1 block"
          initial={reduced ? REST : style.from}
          animate={style.to}
          exit={
            reduced ? { opacity: 0, transition: { duration: 0 } } : { ...style.out, transition }
          }
          transition={transition}
        >
          {char}
        </m.span>
      </AnimatePresence>
    </span>
  );
}

/**
 * The digits of one unit of a Countdown, each turning when it changes: it slides up out of its box
 * and the next one comes in from below, or turns about its horizontal axis. They stay in reading
 * order of Latin digits in a page in either direction. Under reduced motion a digit is replaced at
 * once.
 */
export default function CountdownDigits({
  text,
  animation,
  cell,
}: {
  /** The digits as written, such as `"04"`. */
  text: string;
  animation: Animation;
  /** The classes of one digit's cell, so it is the cell of the static digits. */
  cell: string;
}) {
  const reduced = useReduced();
  const chars = [...text];
  return (
    <LazyMotion features={domAnimation}>
      <MotionConfig reducedMotion="user">
        <span dir="ltr" className="inline-flex">
          {chars.map((char, index) => (
            // A digit is known by its place from the end, so a unit that gains a digit keeps the
            // others where they are.
            <Cell
              key={chars.length - index}
              char={char}
              animation={animation}
              reduced={reduced}
              cell={cell}
            />
          ))}
        </span>
      </MotionConfig>
    </LazyMotion>
  );
}
