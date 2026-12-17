// SPDX-License-Identifier: Apache-2.0
//
// The orb surface and its renderer are adapted from the beUI Voice Orb (https://beui.dev/components/agents/voice-orb).
// The ring and the mono ring are drawn by voice-ring-renderer.ts, adapted from voice-ring, whose notice is kept there.
//
// MIT License
//
// Copyright (c) 2026 Saurabh Chauhan
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in all
// copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.
"use client";

import {
  isMotionValue,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  useAnimationFrame,
  type MotionValue,
} from "motion/react";
import * as React from "react";

import { useMessages } from "@/hooks/okui/use-messages";
import { SPRING_GLIDE } from "@/lib/okui/motion";
import {
  clamp01,
  clampSigned,
  ease,
  emotionValue,
  GREEN,
  isLight,
  ORB_COLORS,
  RED,
  parseColor,
  readInk,
  RING_COLORS,
  rmsLevel,
  stateGoal,
  tint,
  type Rgb,
  type VoiceColors,
  type VoiceEmotion,
  type VoiceState,
  type VoiceType,
} from "@/lib/okui/voice";
import { createRingRenderer } from "@/lib/okui/voice-ring-renderer";
import { createVoiceRenderer, type VoiceFrame } from "@/lib/okui/voice-renderer";
import { cn } from "@/lib/utils";

// The picture of a voice conversation: a liquid orb, a ring of light, or the same ring in one ink,
// moving with a voice level you give it. It draws, and nothing else: it never opens a microphone and
// never plays a sound. Where WebGL is missing it draws a flat version in the theme's ink.
//
// A picture is not a control, so its three sizes (64, 128 and 256px) are the Tailwind scale's and not
// rungs of the ladder. It has no box, no border and no shadow; the flat version is the primary role
// with no layering of its own (the glow is two more discs of the same color, behind the core by their
// order in the page and not by a z-index). Its motion is the spring of `SPRING_GLIDE` in `lib/motion.ts`.

type VoiceProps = Omit<React.ComponentProps<"div">, "children" | "onError"> & {
  /** `orb` is a liquid sphere, `ring` strands of light, `mono` the ring in the text color with no glow. Default `orb`. */
  type?: VoiceType;
  /** What the conversation is doing: `idle`, `listening`, `speaking` or `processing` (thinking). Default `listening`. */
  state?: VoiceState;
  /** How loud the voice is now, 0 to 1. A `MotionValue` follows without rendering the page again. */
  activity?: number | MotionValue<number>;
  /** An analyser of yours, read every frame while listening or speaking. It wins over `activity`. The component never opens a microphone. */
  analyser?: AnalyserNode | null;
  /** Off, the surface holds still and stays on the page. Default on. */
  active?: boolean;
  /** How fast it moves. `1` is the default and `0` holds it still. */
  speed?: number;
  /** Three `#RGB` or `#RRGGBB` colors: pigment, highlight and shadow of the orb, the three lights of the ring. Ignored by `mono`. */
  colors?: VoiceColors;
  /** The mood of what is said, from -1 (negative, red) to 1 (positive, green), or a word. It tints the colors. */
  emotion?: VoiceEmotion;
  /** Which way it leans, from -1 (left of the screen) to 1 (right): toward whoever is speaking. */
  direction?: number;
  /** Draw the flat version in the theme's ink, with no WebGL. */
  flat?: boolean;
  /** Hide it from assistive technology. Use it when words beside it already say the state. */
  decorative?: boolean;
  /** 64, 128 or 256 px. A class of yours sets any other size. */
  size?: "sm" | "default" | "lg";
  /** Your own names for the states, for a screen reader. */
  labels?: Partial<Record<VoiceState, string>>;
  /** Called once when WebGL fails or an invalid color is given. It draws the flat version after that. */
  onError?: (error: Error) => void;
};

const SIZE = { sm: "size-16", default: "size-32", lg: "size-64" } as const;
const SPRING = {
  stiffness: SPRING_GLIDE.stiffness,
  damping: SPRING_GLIDE.damping,
  mass: SPRING_GLIDE.mass,
};
// How often the text color is read again for the mono ring, in seconds.
const INK_EVERY = 0.4;

type Drive = {
  state: VoiceState;
  activity: number | MotionValue<number>;
  analyser: AnalyserNode | null;
  active: boolean;
  speed: number;
  type: VoiceType;
  colors: VoiceColors | undefined;
  emotion: VoiceEmotion;
  direction: number;
  reduced: boolean;
};

/**
 * Everything that is not drawing: the level (an analyser, a number or a motion value) moved by the
 * state, then smoothed; the pace, focus, mood and lean eased in; the palette. Both the GPU and the
 * flat picture are driven by the same `read`.
 */
function useDrive(input: Omit<Drive, "reduced">) {
  const reduced = useReducedMotion() ?? false;
  const target = useMotionValue(0);
  const smooth = useSpring(target, SPRING);
  const latest = React.useRef<Drive>({ ...input, reduced });
  const dyn = React.useRef({
    ready: false,
    clock: 0,
    pace: 1,
    focus: 0,
    emotion: 0,
    direction: 0,
    sample: null as Uint8Array<ArrayBuffer> | null,
    source: null as AnalyserNode | null,
    ink: [1, 1, 1] as Rgb,
    inkClock: -1,
    dark: true,
  });
  React.useLayoutEffect(() => {
    latest.current = { ...input, reduced };
  });

  const read = React.useCallback(
    (seconds: number, element: Element | null, palette: boolean): VoiceFrame => {
      const c = latest.current;
      const d = dyn.current;
      const running = c.active && !c.reduced;
      if (running) d.clock += seconds;
      let voice = 0;
      if (running) {
        if (c.analyser && (c.state === "listening" || c.state === "speaking")) {
          if (d.source !== c.analyser || d.sample?.length !== c.analyser.fftSize) {
            d.source = c.analyser;
            d.sample = new Uint8Array(new ArrayBuffer(c.analyser.fftSize));
          }
          c.analyser.getByteTimeDomainData(d.sample);
          voice = rmsLevel(d.sample);
        } else {
          voice = clamp01(isMotionValue(c.activity) ? c.activity.get() : c.activity);
        }
      }
      const goal = stateGoal(c.state, voice, d.clock);
      target.set(running ? clamp01(goal.level) : 0);
      const snap = !d.ready || !running;
      d.ready = true;
      const mood = emotionValue(c.emotion);
      const lean = clampSigned(c.direction);
      d.pace = snap ? goal.pace : ease(d.pace, goal.pace, seconds, 4);
      d.focus = snap ? goal.focus : ease(d.focus, goal.focus, seconds, 3.5);
      d.emotion = snap ? mood : ease(d.emotion, mood, seconds, 3);
      d.direction = snap ? lean : ease(d.direction, lean, seconds, 5);
      const speed = Number.isFinite(c.speed) ? Math.max(0, c.speed) : 1;

      let colors: readonly [Rgb, Rgb, Rgb] = [
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0],
      ];
      if (palette) {
        if (
          c.type !== "orb" &&
          element &&
          (d.inkClock < 0 || d.clock - d.inkClock > INK_EVERY || !running)
        ) {
          d.ink = readInk(element);
          d.dark = isLight(d.ink);
          d.inkClock = d.clock;
        }
        if (c.type === "mono") {
          // The tube is grey; a mood is the only color it takes.
          const mood = d.emotion >= 0 ? GREEN : RED;
          colors = [mood, mood, mood];
        } else {
          const set = c.colors ?? (c.type === "ring" ? RING_COLORS : ORB_COLORS);
          colors = [
            tint(parseColor(set[0]), d.emotion),
            tint(parseColor(set[1]), d.emotion),
            tint(parseColor(set[2]), d.emotion),
          ];
        }
      }
      return {
        activity: running ? clamp01(smooth.get()) : 0,
        speed: speed * d.pace,
        focus: d.focus,
        direction: d.direction,
        palette: colors,
        glow: c.type === "mono" ? 0 : 1,
        mood: d.emotion,
        dark: d.dark,
        animated: running && (speed > 0 || !!c.analyser),
      };
    },
    [smooth, target],
  );
  return { read, smooth, reduced };
}

function GpuSurface({
  type,
  read,
  smooth,
  onFail,
  watch,
}: {
  type: VoiceType;
  read: ReturnType<typeof useDrive>["read"];
  smooth: MotionValue<number>;
  onFail: (error: Error) => void;
  watch: React.DependencyList;
}) {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const renderer = React.useRef<ReturnType<typeof createVoiceRenderer> | null>(null);
  const fail = React.useRef(onFail);
  React.useLayoutEffect(() => {
    fail.current = onFail;
  });

  React.useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    try {
      const frame = (seconds: number) => read(seconds, element, true);
      const failed = (error: Error) => fail.current(error);
      renderer.current =
        type === "orb"
          ? createVoiceRenderer(element, frame, failed)
          : createRingRenderer(element, type === "mono" ? "mono" : "ring", frame, failed);
    } catch (error) {
      fail.current(error instanceof Error ? error : new Error(String(error)));
    }
    return () => {
      renderer.current?.dispose();
      renderer.current = null;
    };
  }, [type, read]);

  // Anything that changes what is drawn asks for a frame; while it animates it asks every frame.
  React.useEffect(() => {
    renderer.current?.requestDraw();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, watch);
  React.useEffect(() => smooth.on("change", () => renderer.current?.requestDraw()), [smooth]);

  // A canvas keeps the kind of context it first gave out, so each family draws on a canvas of its own.
  return (
    <canvas
      key={type === "orb" ? "webgl" : "2d"}
      ref={canvas}
      aria-hidden
      className="block size-full"
    />
  );
}

function FlatSurface({
  type,
  read,
  smooth,
  reduced,
}: {
  type: VoiceType;
  read: ReturnType<typeof useDrive>["read"];
  smooth: MotionValue<number>;
  reduced: boolean;
}) {
  // Without a GPU loop, this one keeps the level moving.
  useAnimationFrame((_, delta) => {
    read(delta / 1000, null, false);
  });
  const core = useTransform(smooth, [0, 1], [1, 1.08]);
  const inner = useTransform(smooth, [0, 1], [1, 1.45]);
  const outer = useTransform(smooth, [0, 1], [1, 1.9]);
  const innerOpacity = useTransform(smooth, [0, 1], [0.14, 0.34]);
  const outerOpacity = useTransform(smooth, [0, 1], [0.06, 0.18]);

  if (type === "orb") {
    return (
      <>
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-full bg-primary forced-colors:hidden"
          style={{ scale: reduced ? 1 : outer, opacity: outerOpacity }}
        />
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-full bg-primary forced-colors:hidden"
          style={{ scale: reduced ? 1 : inner, opacity: innerOpacity }}
        />
        <motion.span
          aria-hidden
          className="relative size-full rounded-full bg-primary forced-colors:bg-[CanvasText]"
          style={{ scale: reduced ? 1 : core }}
        />
      </>
    );
  }
  return (
    <svg viewBox="0 0 100 100" aria-hidden className="size-full overflow-visible text-primary">
      <motion.circle
        cx="50"
        cy="50"
        r="34"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        style={{ scale: reduced ? 1 : core, transformOrigin: "50px 50px" }}
        className="forced-colors:stroke-[CanvasText]"
      />
      <motion.circle
        cx="50"
        cy="50"
        r="31"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        style={{ scale: reduced ? 1 : inner, opacity: innerOpacity, transformOrigin: "50px 50px" }}
        className="forced-colors:stroke-[CanvasText]"
      />
    </svg>
  );
}

/**
 * The picture of a voice conversation. Pass `activity` (a number, or a `MotionValue` you update) or an
 * `analyser`, and a `state`. It is an image named after the state ("Listening") unless you give it an
 * `aria-label` or mark it `decorative`. It does not announce changes: a state a person must hear
 * belongs in a status line of yours.
 */
function Voice({
  type = "orb",
  state = "listening",
  activity = 0,
  analyser = null,
  active = true,
  speed = 1,
  colors,
  emotion = 0,
  direction = 0,
  flat = false,
  decorative = false,
  size = "default",
  labels,
  onError,
  className,
  "aria-label": ariaLabel,
  ...props
}: VoiceProps) {
  const messages = useMessages().voice;
  const [failed, setFailed] = React.useState(false);
  const { read, smooth, reduced } = useDrive({
    state,
    activity,
    analyser,
    active,
    speed,
    type,
    colors,
    emotion,
    direction,
  });
  const fail = React.useCallback(
    (error: Error) => {
      setFailed(true);
      onError?.(error);
    },
    [onError],
  );
  const drawn = flat || failed ? "flat" : "gpu";
  const name = ariaLabel ?? labels?.[state] ?? messages.states[state];

  return (
    <div
      data-slot="voice"
      data-type={type}
      data-state={state}
      data-active={active ? "" : undefined}
      data-render-state={drawn === "flat" ? "flat" : "ready"}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : name}
      aria-hidden={decorative ? true : undefined}
      className={cn(
        "relative isolate inline-grid shrink-0 place-items-center",
        type === "mono" && "text-foreground",
        SIZE[size],
        className,
      )}
      {...props}
    >
      {drawn === "flat" ? (
        <FlatSurface type={type} read={read} smooth={smooth} reduced={reduced} />
      ) : (
        <GpuSurface
          type={type}
          read={read}
          smooth={smooth}
          onFail={fail}
          watch={[
            state,
            activity,
            analyser,
            active,
            speed,
            type,
            colors,
            emotion,
            direction,
            reduced,
          ]}
        />
      )}
    </div>
  );
}

export { Voice };
export type { VoiceProps };
