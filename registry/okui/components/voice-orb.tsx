// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  isMotionValue,
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import * as React from "react";

import { cn } from "@/lib/utils";

// A disc that breathes while it listens or speaks and swells with the voice level: the picture of
// "the model is talking" for a voice conversation. It draws nothing from a microphone or a speaker:
// you give it a level (0 to 1), or an `AnalyserNode` you own, and it follows. It is flat, in the
// theme's own ink, with two soft rings that grow further than the core.

type VoiceOrbProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** How loud it is now, 0 to 1. A `MotionValue` follows without rendering the page again. */
  activity?: number | MotionValue<number>;
  /** An analyser of yours, read every frame. It wins over `activity`. The component never opens a microphone. */
  analyser?: AnalyserNode | null;
  /** Off, it settles and holds still but stays on the page: the model is not listening. Default on. */
  active?: boolean;
  /** How fast it breathes while quiet. `1` is the default and `0` holds it still. */
  speed?: number;
  /** The width and height: 48, 96 or 160 px. Default `"default"`. */
  size?: "sm" | "default" | "lg";
};

const SIZE = { sm: "size-12", default: "size-24", lg: "size-40" } as const;

// How far it breathes with no voice at all, as a share of the full swell.
const IDLE = 0.14;
// The microphone's own signal is small; this brings ordinary speech to about half the swell.
const GAIN = 3;
const SPRING = { stiffness: 170, damping: 20, mass: 0.6 } as const;

const clamp = (value: number) => (Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0);

/** The loudness of an analyser's current frame, 0 to 1. */
function levelOf(analyser: AnalyserNode, buffer: React.RefObject<Uint8Array<ArrayBuffer> | null>) {
  if (!buffer.current || buffer.current.length !== analyser.fftSize) {
    buffer.current = new Uint8Array(analyser.fftSize);
  }
  analyser.getByteTimeDomainData(buffer.current);
  let sum = 0;
  for (const sample of buffer.current) {
    const centered = (sample - 128) / 128;
    sum += centered * centered;
  }
  return clamp(Math.sqrt(sum / buffer.current.length) * GAIN);
}

/**
 * The orb of a voice conversation. Pass `activity` (a number, or a `MotionValue` you update) or an
 * `analyser`. It is decoration unless you give it an `aria-label`, and then it is an image with that
 * name: say what it shows ("Listening"), because the shape itself says nothing to a screen reader.
 * Under reduced motion it does not move: the rings fade with the level instead.
 */
function VoiceOrb({
  activity = 0,
  analyser = null,
  active = true,
  speed = 1,
  size = "default",
  className,
  ...props
}: VoiceOrbProps) {
  const reduced = useReducedMotion() ?? false;
  const raw = useMotionValue(0);
  const level = useSpring(raw, SPRING);
  const buffer = React.useRef<Uint8Array<ArrayBuffer> | null>(null);
  const pace = Number.isFinite(speed) ? Math.max(0, speed) : 1;

  useAnimationFrame((time) => {
    let voice = 0;
    if (active) {
      if (analyser) voice = levelOf(analyser, buffer);
      else voice = clamp(isMotionValue(activity) ? activity.get() : activity);
    }
    const breath =
      active && !reduced && pace > 0
        ? (Math.sin((time / 1000) * pace * 1.4) * 0.5 + 0.5) * IDLE
        : 0;
    raw.set(Math.max(voice, breath));
  });

  const coreScale = useTransform(level, [0, 1], [1, 1.08]);
  const innerScale = useTransform(level, [0, 1], [1, 1.45]);
  const outerScale = useTransform(level, [0, 1], [1, 1.9]);
  const innerOpacity = useTransform(level, [0, 1], [0.14, 0.34]);
  const outerOpacity = useTransform(level, [0, 1], [0.06, 0.18]);
  const named = Boolean(props["aria-label"] || props["aria-labelledby"]);

  return (
    <div
      data-slot="voice-orb"
      data-active={active ? "" : undefined}
      role={named ? "img" : undefined}
      aria-hidden={named ? undefined : true}
      className={cn(
        "relative isolate inline-grid shrink-0 place-items-center",
        SIZE[size],
        className,
      )}
      {...props}
    >
      <motion.span
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 rounded-full bg-primary forced-colors:hidden"
        style={{ scale: reduced ? 1 : outerScale, opacity: outerOpacity }}
      />
      <motion.span
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 rounded-full bg-primary forced-colors:hidden"
        style={{ scale: reduced ? 1 : innerScale, opacity: innerOpacity }}
      />
      <motion.span
        aria-hidden
        className="size-full rounded-full bg-primary forced-colors:bg-[CanvasText]"
        style={{ scale: reduced ? 1 : coreScale }}
      />
    </div>
  );
}

export { VoiceOrb };
export type { VoiceOrbProps };
