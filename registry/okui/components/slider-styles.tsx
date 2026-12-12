// SPDX-License-Identifier: Apache-2.0
"use client";

import { SliderThumb, SliderTrack, createSliderController } from "@ui-sdk/react/slider";
import type {
  SliderController,
  SliderThumbState,
  SliderValueChangeDetails,
} from "@ui-sdk/react/slider";
import {
  AnimatePresence,
  LazyMotion,
  MotionConfig,
  animate,
  motionValue,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";

import { SPRING_GLIDE, SPRING_PANEL, SPRING_SNAP, SPRING_TILT } from "@/lib/okui/motion";
import { cn } from "@/lib/utils";

// The seven looks a slider can take beside its default one. Each keeps the UI SDK slider underneath:
// the value, the keys, the form, the native range input a screen reader adjusts and the controller
// are the SDK's, and each composes with the options of the slider itself (a range, a vertical
// track, a size, marks, a bubble). What changes is what is drawn, and how a thumb answers a hand.
type StyledVariant = "inline" | "stepped" | "fluid" | "wave" | "bubble" | "ruler" | "strip";

type SliderSize = "sm" | "default" | "lg";

type FormatOption = Intl.NumberFormatOptions | ((value: number) => string) | undefined;

type Value = number | number[];

/** What a step of a drag reports, for a tick of sound or a tap of haptics. */
type SliderStep = {
  /** The value of the thumb that moved. */
  value: number;
  /** Where the value sits between the ends, 0 to 1: a higher pitch toward the maximum. */
  ratio: number;
  /** The thumb that moved, from 0. */
  thumb: number;
  source: "pointer" | "keyboard";
};

// A fast drag crosses many steps in a frame; one report in this many milliseconds keeps it a
// texture rather than a buzz.
const STEP_GAP_MS = 35;

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

function useFormatter(format: FormatOption, locale: string) {
  return React.useMemo(() => {
    if (typeof format === "function") return format;
    const intl = new Intl.NumberFormat(locale, format);
    return (value: number) => intl.format(value);
  }, [format, locale]);
}

/** Whether the element reads right to left, so a scale can run from the side it starts on. */
function useRtl(ref: React.RefObject<HTMLElement | null>, enabled: boolean) {
  const [rtl, setRtl] = React.useState(false);
  React.useLayoutEffect(() => {
    const element = ref.current;
    if (!enabled || !element) return;
    const read = () => setRtl(getComputedStyle(element).direction === "rtl");
    read();
    // A page can change its direction in place, by `dir` or `lang` on any ancestor.
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["dir", "lang"],
      subtree: true,
    });
    return () => observer.disconnect();
  }, [ref, enabled]);
  return rtl;
}

/** The width of an element, kept current. A first guess stands in until it is measured. */
function useWidth(ref: React.RefObject<HTMLElement | null>, guess = 292) {
  const [width, setWidth] = React.useState(guess);
  React.useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => {
      const next = element.getBoundingClientRect().width;
      if (next > 0) setWidth(next);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return width;
}

/** A position that follows the value on a spring. Under reduced motion it is the value itself. */
function useGlide(percent: number, reduced: boolean) {
  const target = useMotionValue(percent);
  React.useEffect(() => target.set(percent), [percent, target]);
  const smooth = useSpring(target, SPRING_GLIDE);
  return reduced ? target : smooth;
}

const percentOf = (value: number, min: number, max: number) =>
  max > min ? ((clamp(value, min, max) - min) / (max - min)) * 100 : 0;

// The nearest value the step allows, with the maximum a candidate when the step does not divide
// the range, so a pointer near the end does not fall back to the last whole step.
function snap(next: number, min: number, max: number, step: number) {
  if (!(max > min)) return min;
  if (!(step > 0)) return clamp(next, min, max);
  const whole = Math.floor(Number(((max - min) / step).toFixed(6)));
  const last = Number((min + whole * step).toFixed(6));
  const onGrid = clamp(Math.round((next - min) / step) * step + min, min, last);
  const snapped = last < max && Math.abs(next - max) <= Math.abs(next - onGrid) ? max : onGrid;
  return Number(snapped.toFixed(6));
}

const decimalsOf = (step: number) => step.toFixed(6).replace(/0+$/, "").split(".")[1]?.length ?? 0;

const listOf = (value: Value) => (Array.isArray(value) ? value : [value]);

// Where something sits along the track: from the start side, or from the bottom when it is upright.
const along = (vertical: boolean, length: string): React.CSSProperties =>
  vertical ? { bottom: length } : { insetInlineStart: length };

// ---------------------------------------------------------------------------------------------
// The state every look shares: the controller that moves the value from a gesture of its own, the
// steps reported to `onStep`, and the formats.

type LookRun = {
  rtl: boolean;
  reduced: boolean;
  /** A gesture of the look's own is under way. */
  dragging: boolean;
  setDragging: (dragging: boolean) => void;
  /** Moves the value from a gesture the look handles itself. */
  move: (value: Value) => void;
  /** Ends such a gesture, so a save runs once. */
  commit: (value: Value, thumb: number) => void;
};

type LookOptions = {
  variant: "default" | StyledVariant;
  controller?: SliderController<never>;
  onValueChange?: (value: never, details: SliderValueChangeDetails) => void;
  onValueCommit?: (value: never, details: never) => void;
  onStep?: (step: SliderStep) => void;
  min: number;
  max: number;
  step: number;
  format?: FormatOption;
  locale: string;
  unit?: string;
};

function useLook({
  variant,
  controller,
  onValueChange,
  onValueCommit,
  onStep,
  min,
  max,
  step,
  format,
  locale,
  unit,
}: LookOptions) {
  const reduced = useReducedMotion() ?? false;
  const hi = max > min ? max : min;
  const decimals = decimalsOf(step > 0 ? step : 1);
  // Inline owns its stops, so the slider underneath takes values to the step's precision.
  const sdkStep = variant === "inline" ? 10 ** -decimals : step;
  const gestures = variant === "inline" || variant === "ruler" || variant === "strip";

  const [own] = React.useState(() => createSliderController<Value>());
  const control = (controller as SliderController<Value> | undefined) ?? own;
  const [dragging, setDragging] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const rtl = useRtl(rootRef, variant !== "default" && variant !== "stepped");

  // The ruler writes a fixed number of decimals, so 0.5 reads 72.5 and 1 reads 72.
  const display = React.useMemo<FormatOption>(
    () =>
      format ??
      (variant === "ruler"
        ? { minimumFractionDigits: decimals, maximumFractionDigits: decimals }
        : undefined),
    [format, variant, decimals],
  );
  const text = useFormatter(display, locale);
  const spoken = React.useMemo(
    () => format ?? (variant === "ruler" && unit ? (v: number) => `${text(v)} ${unit}` : display),
    [format, variant, unit, text, display],
  );

  // Steps: the reports of a drag or a key, and of a gesture the look handles itself.
  const last = React.useRef({ value: Number.NaN, thumb: -1, at: 0 });
  const own_gesture = React.useRef(false);
  const report = (value: number, thumb: number, source: SliderStep["source"]) => {
    if (!onStep) return;
    const now = performance.now();
    const previous = last.current;
    if ((value === previous.value && thumb === previous.thumb) || now - previous.at < STEP_GAP_MS) {
      return;
    }
    last.current = { value, thumb, at: now };
    onStep({ value, thumb, ratio: hi > min ? (value - min) / (hi - min) : 0, source });
  };
  const handleChange = (value: never, details: SliderValueChangeDetails) => {
    onValueChange?.(value, details);
    const reason = details.reason;
    if (reason === "reset" || reason === "restore") return;
    if (reason === "imperative" && !own_gesture.current) return;
    const thumb = details.thumb ?? 0;
    const list = listOf(value as Value);
    report(
      list[thumb] ?? list[0] ?? min,
      thumb,
      reason === "step-key" || reason === "accessibility-adjust" ? "keyboard" : "pointer",
    );
  };

  const move = (value: Value) => {
    own_gesture.current = true;
    control.setValue(value);
    own_gesture.current = false;
  };
  const commit = (value: Value, thumb: number) => {
    move(value);
    onValueCommit?.(value as never, { reason: "drag", thumb } as never);
  };

  return {
    rootRef,
    text,
    /** What the SDK slider is given in place of the props this hook took over. */
    sdk: {
      controller: (controller ?? (gestures ? own : undefined)) as never,
      onValueChange: handleChange as never,
      format: spoken as never,
      step: sdkStep,
    },
    run: { rtl, reduced, dragging, setDragging, move, commit } satisfies LookRun,
  };
}

/** Loads the features the looks animate with, on demand, as Switch does. */
const loadFeatures = () => import("motion/react").then((mod) => mod.domAnimation);

/** Wraps what a look draws: its motion loads after the first paint and follows reduced motion. */
function LookMotion({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={loadFeatures}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}

// ---------------------------------------------------------------------------------------------
// The classes of each look. The root takes the size as tokens (`--ok-slider-track`: how thick the
// look is, `--ok-slider-thumb`: how big its thumb is), the rest are merged over the default look's
// parts, or stand in for them where the look draws its own.

// The focus ring sits on the whole control, from the native input inside it.
const RING =
  "has-focus-visible:[outline:var(--ok-ring-width)_solid_var(--ok-ring-color)] has-focus-visible:outline-offset-(--ok-ring-offset)";

const BAR_THUMB = [
  "flex items-center justify-center border-0 bg-transparent shadow-none [--ok-lit-bordered:0_0_transparent]",
  "has-focus-visible:[outline:none] in-data-invalid:border-0",
  "not-data-disabled:not-data-readonly:hover:shadow-none",
  "not-data-disabled:not-data-readonly:data-dragging:scale-100 not-data-disabled:not-data-readonly:data-dragging:shadow-none",
  // Narrow along the track, so the bar stands at the very ends of it.
  "data-[orientation=horizontal]:h-(--ok-slider-bar) data-[orientation=vertical]:w-(--ok-slider-bar)",
].join(" ");

// The stepped fill. The primitive sizes its indicator in shares of the box around it, while a thumb
// inside the edges is centered on a shorter run, so the look gives the indicator a box inset to that
// run and paints past it: to the far edge of each bar, and back to the start of the track.
const STEP_FILL = cn(
  "bg-transparent in-data-invalid:bg-transparent",
  "before:absolute before:rounded-(--ok-radius-control) before:bg-primary/15 before:content-[''] in-data-invalid:before:bg-destructive/15",
  "data-[orientation=horizontal]:before:inset-y-0 data-[orientation=vertical]:before:inset-x-0",
  "data-[orientation=horizontal]:before:-end-0.5 data-[orientation=vertical]:before:-top-0.5",
);
/** The box of a stepped fill, and where its painting starts in it. */
function stepFill(count: number, edge: boolean, vertical: boolean) {
  return {
    box: cn(
      "pointer-events-none absolute",
      !edge
        ? "inset-0"
        : vertical
          ? "inset-x-0 inset-y-[calc(var(--ok-slider-thumb)/2)]"
          : "inset-y-0 inset-x-[calc(var(--ok-slider-thumb)/2)]",
    ),
    // Half a bar back from the first of two thumbs, or else the start of the track.
    from:
      count > 1
        ? "data-[orientation=horizontal]:before:-start-0.5 data-[orientation=vertical]:before:-bottom-0.5"
        : edge
          ? "data-[orientation=horizontal]:before:start-[calc(var(--ok-slider-thumb)/-2)] data-[orientation=vertical]:before:bottom-[calc(var(--ok-slider-thumb)/-2)]"
          : "data-[orientation=horizontal]:before:start-0 data-[orientation=vertical]:before:bottom-0",
  };
}

// The look's parts, by variant. Written out in full, since Tailwind finds classes by reading the
// source.
const LOOK = {
  stepped: {
    root: {
      sm: "[--ok-slider-thumb:0.5rem] [--ok-slider-bar:1.25rem] [--ok-slider-track:2.25rem]",
      default: "[--ok-slider-thumb:0.5rem] [--ok-slider-bar:1.5rem] [--ok-slider-track:2.5rem]",
      lg: "[--ok-slider-thumb:0.5rem] [--ok-slider-bar:1.75rem] [--ok-slider-track:3rem]",
    },
    control: cn(
      RING,
      "rounded-(--ok-radius-control) data-[orientation=horizontal]:h-(--ok-slider-track) data-[orientation=vertical]:w-(--ok-slider-track)",
    ),
    track:
      "rounded-(--ok-radius-control) data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full",
    indicator: STEP_FILL,
    thumb: BAR_THUMB,
  },
  bubble: {
    root: {
      sm: "[--ok-slider-thumb:1rem] [--ok-slider-track:0.25rem]",
      default: "[--ok-slider-thumb:1.25rem] [--ok-slider-track:0.375rem]",
      lg: "[--ok-slider-thumb:1.5rem] [--ok-slider-track:0.5rem]",
    },
    // Room for the bubble: above the rail, or beside it when upright.
    control: "data-[orientation=horizontal]:mt-11 data-[orientation=vertical]:me-16",
    track: "",
    indicator: "",
    thumb:
      "overflow-visible not-data-disabled:not-data-readonly:data-dragging:scale-125 not-data-disabled:not-data-readonly:hover:shadow-sm",
  },
  fluid: {
    root: {
      sm: "[--ok-slider-thumb:0.25rem] [--ok-slider-track:2.5rem]",
      default: "[--ok-slider-thumb:0.25rem] [--ok-slider-track:3rem]",
      lg: "[--ok-slider-thumb:0.25rem] [--ok-slider-track:3.5rem]",
    },
    control: cn(
      RING,
      "relative shrink-0 cursor-grab rounded-(--ok-radius-control) outline-none active:cursor-grabbing data-readonly:cursor-default",
      "data-[orientation=horizontal]:h-(--ok-slider-track) data-[orientation=horizontal]:w-full",
      "data-[orientation=vertical]:w-(--ok-slider-track) data-[orientation=vertical]:self-stretch",
    ),
    track: "",
    indicator: "",
    thumb: "",
  },
  wave: {
    root: {
      sm: "[--ok-slider-thumb:0.25rem] [--ok-slider-track:4rem]",
      default: "[--ok-slider-thumb:0.25rem] [--ok-slider-track:5rem]",
      lg: "[--ok-slider-thumb:0.25rem] [--ok-slider-track:6rem]",
    },
    control: cn(
      RING,
      "relative shrink-0 cursor-grab rounded-(--ok-radius-surface) outline-none active:cursor-grabbing data-readonly:cursor-default",
      "data-[orientation=horizontal]:h-(--ok-slider-track) data-[orientation=horizontal]:w-full",
      "data-[orientation=vertical]:w-(--ok-slider-track) data-[orientation=vertical]:self-stretch",
    ),
    track: "",
    indicator: "",
    thumb: "",
  },
  // The strip is drawn by `slider-strip.tsx`: the track is the strip, so the control only gives it a
  // size and the focus is drawn on each handle. `--ok-slider-track` is its height.
  strip: {
    root: {
      sm: "[--ok-slider-thumb:1rem] [--ok-slider-track:2.5rem]",
      default: "[--ok-slider-thumb:1rem] [--ok-slider-track:4.5rem]",
      lg: "[--ok-slider-thumb:1rem] [--ok-slider-track:6rem]",
    },
    control:
      "relative h-(--ok-slider-track) w-full shrink-0 rounded-(--ok-radius-surface) outline-none data-readonly:cursor-default",
    track: "",
    indicator: "",
    thumb: "",
  },
  inline: {
    root: {
      sm: "[--ok-slider-thumb:0.25rem] [--ok-slider-track:2.25rem]",
      default: "[--ok-slider-thumb:0.25rem] [--ok-slider-track:2.5rem]",
      lg: "[--ok-slider-thumb:0.25rem] [--ok-slider-track:3rem]",
    },
    control: cn(
      RING,
      "relative h-(--ok-slider-track) w-full shrink-0 cursor-grab overflow-hidden rounded-(--ok-radius-control) bg-secondary outline-none active:cursor-grabbing data-readonly:cursor-default",
    ),
    track: "",
    indicator: "",
    thumb: "",
  },
  ruler: {
    root: {
      sm: "[--ok-slider-thumb:0.25rem] [--ok-slider-track:2.25rem]",
      default: "[--ok-slider-thumb:0.25rem] [--ok-slider-track:2.5rem]",
      lg: "[--ok-slider-thumb:0.25rem] [--ok-slider-track:3rem]",
    },
    control: "relative w-full shrink-0 rounded-(--ok-radius-surface) outline-none",
    track: "",
    indicator: "",
    thumb: "",
  },
} as const;

// ---------------------------------------------------------------------------------------------
// The thumbs every look keeps: the native inputs that take focus and the keys, drawn as nothing.

type AnchorsProps = {
  count: number;
  name: (index: number) => string | undefined;
  labelledBy?: string;
  /** A handler for the keys of one thumb, for a look that moves the value by its own stops. */
  keys?: (index: number) => (event: React.KeyboardEvent) => void;
};

function Anchors({ count, name, labelledBy, keys }: AnchorsProps) {
  return (
    // The SDK sets the track to position: relative, so it needs its own size in a flex parent.
    <SliderTrack className="pointer-events-none absolute inset-0 h-full w-full bg-transparent">
      {Array.from({ length: count }, (_, index) => (
        <SliderThumb
          key={index}
          index={index}
          aria-label={name(index)}
          aria-labelledby={count === 1 ? labelledBy : undefined}
          onKeyDownCapture={keys?.(index)}
          className="pointer-events-none size-1 border-0 bg-transparent opacity-0"
        />
      ))}
    </SliderTrack>
  );
}

// ---------------------------------------------------------------------------------------------
// Stepped (drawn on the slider's own track and thumbs): a dot for every step, and a bar for a thumb
// that stretches while it is held and bounces when it lets go.

type DotsProps = { min: number; max: number; step: number; vertical: boolean; edge: boolean };

/** A dot for every step, up to fifty, on the track. */
function StepDots({ min, max, step, vertical, edge }: DotsProps) {
  // Floor, not round, so a range the step does not divide stops its dots at the last whole step.
  const steps = Math.floor(Number(((max - min) / step).toFixed(6)));
  if (steps < 1 || steps > 50) return null;
  const ticks = Array.from({ length: steps + 1 }, (_, i) => Number((min + i * step).toFixed(6)));
  return (
    <>
      {ticks.map((tick) => {
        const share = percentOf(tick, min, max) / 100;
        return (
          <span
            key={tick}
            aria-hidden="true"
            data-slot="slider-dot"
            className={cn(
              "pointer-events-none absolute size-1 rounded-(--ok-radius-control) bg-foreground/25",
              vertical
                ? "start-1/2 translate-y-1/2 ltr:-translate-x-1/2 rtl:translate-x-1/2"
                : "top-1/2 -translate-y-1/2 ltr:-translate-x-1/2 rtl:translate-x-1/2",
            )}
            style={along(
              vertical,
              edge
                ? `calc(var(--ok-slider-thumb) / 2 + (100% - var(--ok-slider-thumb)) * ${share})`
                : `${share * 100}%`,
            )}
          />
        );
      })}
    </>
  );
}

/** The bar a stepped thumb draws, inside its box. */
function StepBar() {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "block rounded-(--ok-radius-control) bg-primary in-data-invalid:bg-destructive",
        "transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none",
        "group-data-[orientation=horizontal]/thumb:h-full group-data-[orientation=horizontal]/thumb:w-1",
        "group-data-[orientation=vertical]/thumb:h-1 group-data-[orientation=vertical]/thumb:w-full",
        "group-data-dragging/thumb:group-data-[orientation=horizontal]/thumb:scale-y-[1.35]",
        "group-data-dragging/thumb:group-data-[orientation=vertical]/thumb:scale-x-[1.35]",
      )}
    />
  );
}

// ---------------------------------------------------------------------------------------------
// Bubble (drawn on the slider's own track and thumbs): a bubble that pops out of a thumb on a grab
// and leans into the direction of a drag, squashing with its speed, then settles upright on release.

// The speed of a drag, in percent of the rail a second, that takes the lean and squash to their end.
const FULL_TILT = 320;

type TipProps = {
  state: SliderThumbState;
  text: (value: number) => string;
  vertical: boolean;
  /** Keeps the bubble out while the thumb is at rest. */
  always: boolean;
  rtl: boolean;
  reduced: boolean;
};

function BubbleTip({ state, text, vertical, always, rtl, reduced }: TipProps) {
  const pos = useGlide(state.percent, reduced);
  const velocity = useVelocity(pos);
  // One spring drives the whole reaction: the lean is signed and the squash reads its size.
  const lean = useSpring(
    useTransform(velocity, [-FULL_TILT, 0, FULL_TILT], [1, 0, -1], { clamp: true }),
    SPRING_TILT,
  );
  const tilt = useTransform(lean, (v) => v * 16 * (rtl && !vertical ? -1 : 1));
  const squash = useTransform(lean, (v) => 1 + Math.abs(v) * 0.18);
  const stretch = useTransform(lean, (v) => 1 - Math.abs(v) * 0.12);
  const shown = state.dragging || always;
  return (
    <span
      aria-hidden="true"
      data-slot="slider-bubble"
      className={cn(
        "pointer-events-none absolute z-10",
        vertical
          ? "start-[calc(100%+0.75rem)] top-1/2 -translate-y-1/2"
          : "bottom-[calc(100%+0.75rem)] start-1/2 -translate-x-1/2 rtl:translate-x-1/2",
      )}
    >
      <AnimatePresence>
        {shown ? (
          <m.span
            className="relative block whitespace-nowrap rounded-(--ok-radius-control) bg-primary px-3 py-1 text-sm font-medium tabular-nums text-primary-foreground shadow-md in-data-invalid:bg-destructive"
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.4, y: vertical ? 0 : 10 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
            exit={
              reduced
                ? { opacity: 0, transition: { duration: 0.12 } }
                : { opacity: 0, scale: 0.5, y: vertical ? 0 : 8, transition: { duration: 0.12 } }
            }
            transition={reduced ? { duration: 0.12 } : SPRING_PANEL}
            style={
              reduced
                ? undefined
                : vertical
                  ? { rotate: tilt, scaleY: squash, scaleX: stretch, originX: 0 }
                  : { rotate: tilt, scaleX: squash, scaleY: stretch, originY: 1 }
            }
          >
            {text(state.thumbValue)}
            <span
              className={cn(
                "absolute size-2.5 rotate-45 rounded-[3px] bg-primary in-data-invalid:bg-destructive",
                vertical
                  ? "-start-1 top-1/2 -translate-y-1/2"
                  : "-bottom-1 start-1/2 -translate-x-1/2 rtl:translate-x-1/2",
              )}
            />
          </m.span>
        ) : null}
      </AnimatePresence>
    </span>
  );
}

// ---------------------------------------------------------------------------------------------
// What the looks that draw everything themselves are given.

type LookBodyProps = {
  variant: "inline" | "fluid" | "wave" | "ruler";
  value: Value;
  /** The slider is being dragged by the SDK's own gesture. */
  dragging: boolean;
  count: number;
  vertical: boolean;
  min: number;
  max: number;
  step: number;
  minSteps: number;
  disabled: boolean;
  readOnly: boolean;
  run: LookRun;
  /** The value as the slider formats it. */
  text: (value: number) => string;
  name: (index: number) => string | undefined;
  labelledBy?: string;
  label?: string;
  showTicks: boolean;
  bars?: number;
  gap: number;
  majorEvery: number;
  unit?: string;
};

// ---------------------------------------------------------------------------------------------
// Fluid: no thumb. The fill glides behind a rounded cap, and the text reads inverted where it has
// covered it. The same row is drawn twice and the second is clipped to the fill, so the two line
// up glyph for glyph. A range fills between its thumbs.

function Fluid({
  value,
  dragging,
  vertical,
  min,
  max,
  run,
  text,
  label,
}: Pick<LookBodyProps, "value" | "dragging" | "vertical" | "min" | "max" | "run" | "text"> & {
  label?: string;
}) {
  const { rtl, reduced } = run;
  const values = listOf(value);
  const low = values.length > 1 ? percentOf(Math.min(...values), min, max) : 0;
  const high = percentOf(Math.max(...values), min, max);
  const from = useGlide(low, reduced);
  const to = useGlide(high, reduced);
  const uncovered = useTransform(to, (p) => 100 - p);
  // Clip the covered layer by percent from each edge. Not animating its width leaves no hairline at
  // zero, and the text inside is never scaled or laid out again.
  const startToEnd = useMotionTemplate`inset(0 ${uncovered}% 0 ${from}% round var(--ok-radius-control))`;
  const endToStart = useMotionTemplate`inset(0 ${from}% 0 ${uncovered}% round var(--ok-radius-control))`;
  const upward = useMotionTemplate`inset(${uncovered}% 0 ${from}% 0 round var(--ok-radius-control))`;
  const clip = vertical ? upward : rtl ? endToStart : startToEnd;
  const readout = values.map(text).join(" – ");
  const row = (
    <span
      className={cn(
        "absolute inset-0 flex items-center justify-between gap-3 text-sm font-medium",
        vertical
          ? "flex-col-reverse py-5 [&>*]:rotate-180 [&>*]:[writing-mode:vertical-rl]"
          : "px-5",
      )}
    >
      {label ? <span className="truncate">{label}</span> : <span />}
      <span className="tabular-nums">{readout}</span>
    </span>
  );
  return (
    <m.span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-(--ok-radius-control) bg-secondary"
      animate={reduced ? undefined : { scale: dragging ? 1.03 : 1 }}
      transition={SPRING_SNAP}
    >
      <span className="absolute inset-0 text-foreground">{row}</span>
      <m.span className="absolute inset-0" style={{ clipPath: clip }}>
        <span className="absolute inset-0 bg-primary in-data-invalid:bg-destructive" />
        <span className="absolute inset-0 text-primary-foreground">{row}</span>
      </m.span>
    </m.span>
  );
}

// ---------------------------------------------------------------------------------------------
// Wave: bars that rise into a crest around the value and fall back as it passes. A range has a
// crest at each thumb and fills the bars between them.

const SPRING_BAR = { type: "spring", stiffness: 420, damping: 20, mass: 0.5 } as const;
// How wide the crest is, in bars.
const SPREAD = 2.6;

function Wave({
  value,
  dragging,
  vertical,
  min,
  max,
  run,
  bars,
}: Pick<LookBodyProps, "value" | "dragging" | "vertical" | "min" | "max" | "run"> & {
  bars: number;
}) {
  const { reduced } = run;
  const values = listOf(value);
  const heads = values.map((v) => (percentOf(v, min, max) / 100) * (bars - 1));
  const first = Math.round(Math.min(...heads));
  const last = Math.round(Math.max(...heads));
  const ranged = values.length > 1;
  const keys = React.useMemo(() => Array.from({ length: bars }, (_, i) => `bar-${i}`), [bars]);
  return (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 flex items-center gap-1",
        vertical && "flex-col-reverse",
      )}
    >
      {keys.map((key, i) => {
        const distance = Math.min(...heads.map((head) => Math.abs(i - head)));
        const crest = Math.exp(-(distance ** 2) / (2 * SPREAD ** 2));
        const filled = ranged ? i >= first && i <= last : i <= last;
        const grown = reduced ? 0.4 : 0.22 + crest * (dragging ? 0.78 : 0.6);
        return (
          <m.span
            key={key}
            // The unfilled bars stay above the 3:1 contrast floor for a graphic.
            className={cn(
              "flex-1 rounded-(--ok-radius-control)",
              vertical ? "w-[70%] origin-center" : "h-[70%] origin-center",
              filled ? "bg-primary in-data-invalid:bg-destructive" : "bg-foreground/45",
            )}
            animate={vertical ? { scaleX: grown } : { scaleY: grown }}
            transition={
              reduced ? { duration: 0 } : { ...SPRING_BAR, delay: Math.min(distance * 0.012, 0.12) }
            }
          />
        );
      })}
    </span>
  );
}

// ---------------------------------------------------------------------------------------------
// The two looks that drive the value from a gesture of their own, Inline and Ruler, read a pointer
// along the control from the side the slider starts on.

const fromStart = (rect: DOMRect, clientX: number, rtl: boolean) =>
  rtl ? rect.right - clientX : clientX - rect.left;

// ---------------------------------------------------------------------------------------------
// Inline: the label and the value sit inside the track, on a fill, and a thumb parts around the text
// as it passes. It has ten stops, spread evenly over the track whatever the step is, and a release
// glides to the nearest one. A range has two such thumbs and fills between them.

const STOP_COUNT = 10;
const HANDLE_START = 2;
// The bar is 4 px wide, so both of its ends rest 2 px inside the track, where the fill ends too.
const HANDLE_END_INSET = 6;
const TEXT_INSET = 20;

type Stop = { value: number; x: number };

// A piecewise map between the stops: from a value to a position, or back.
function between(stops: Stop[], point: number, from: keyof Stop, to: keyof Stop) {
  const upperIndex = stops.findIndex((stop) => stop[from] >= point);
  const upper = stops[upperIndex < 0 ? stops.length - 1 : upperIndex]!;
  const lower = stops[Math.max(0, upperIndex - 1)]!;
  if (lower[from] === upper[from]) return upper[to];
  return (
    lower[to] + ((point - lower[from]) / (upper[from] - lower[from])) * (upper[to] - lower[to])
  );
}

const nearest = (stops: Stop[], x: number) =>
  stops.reduce((best, stop) => (Math.abs(stop.x - x) < Math.abs(best.x - x) ? stop : best));

type Bounds = { start: number; end: number };

/** One thumb of the inline look: a bar that parts into two dots around the text it crosses. */
function InlineHandle({
  x,
  sign,
  labelBounds,
  readoutBounds,
  reduced,
  held,
}: {
  x: ReturnType<typeof motionValue<number>>;
  sign: number;
  labelBounds: Bounds;
  readoutBounds: Bounds;
  reduced: boolean;
  held: boolean;
}) {
  const physical = useTransform(x, (position) => sign * position);
  // The thumb parts over the six pixels at each edge of a text, into two dots, so the text stays
  // readable as it passes.
  const parted = useTransform(x, (position) => {
    const overlap = (bounds: Bounds) =>
      Math.max(0, Math.min(1, (position + 4 - bounds.start) / 6, (bounds.end - position) / 6));
    return Math.max(overlap(labelBounds), overlap(readoutBounds));
  });
  const stem = useTransform(parted, (a) => 1 - a);
  const capUp = useTransform(parted, (a) => -a);
  const capDown = useTransform(parted, (a) => a);
  return (
    <m.span
      aria-hidden="true"
      className="pointer-events-none absolute start-0 top-1/2 -mt-3 h-6 w-1 text-foreground"
      animate={reduced ? undefined : { scaleY: held ? 1.35 : 1 }}
      transition={{ type: "spring", stiffness: 500, damping: 14, mass: 0.7 }}
      style={{ x: physical }}
    >
      <m.span
        className="absolute top-0 size-1 rounded-(--ok-radius-control) bg-current"
        style={{ y: reduced ? 0 : capUp }}
      />
      <m.span
        className="absolute inset-y-0 w-1 rounded-(--ok-radius-control) bg-current"
        style={{ opacity: stem }}
      />
      <m.span
        className="absolute bottom-0 size-1 rounded-(--ok-radius-control) bg-current"
        style={{ y: reduced ? 0 : capDown }}
      />
    </m.span>
  );
}

function Inline({
  value,
  count,
  disabled,
  readOnly,
  min,
  max,
  step,
  minSteps,
  text,
  run,
  label,
  showTicks,
  name,
  labelledBy,
}: Pick<
  LookBodyProps,
  | "value"
  | "count"
  | "disabled"
  | "readOnly"
  | "min"
  | "max"
  | "step"
  | "minSteps"
  | "text"
  | "run"
  | "label"
  | "showTicks"
  | "name"
  | "labelledBy"
>) {
  const { rtl, reduced, move, commit, setDragging } = run;
  const sign = rtl ? -1 : 1;
  const values = listOf(value);
  const latest = React.useRef(values);
  React.useLayoutEffect(() => {
    latest.current = values;
  });
  const shape = (list: number[]): Value => (count === 1 ? list[0]! : list);
  // How close two thumbs may come, in the unit of the value.
  const room = minSteps * step;
  const limits = (index: number, list: number[]) => ({
    low: index > 0 ? list[index - 1]! + room : min,
    high: index < list.length - 1 ? list[index + 1]! - room : max,
  });

  const trackRef = React.useRef<HTMLDivElement>(null);
  const width = useWidth(trackRef);
  const labelRef = React.useRef<HTMLSpanElement>(null);
  const readoutRef = React.useRef<HTMLSpanElement>(null);
  const readout = values.map(text).join(" – ");
  const [sizes, setSizes] = React.useState({ label: 22, readout: 24 });
  React.useLayoutEffect(() => {
    const parts = [labelRef.current, readoutRef.current];
    const measure = () =>
      setSizes((previous) => {
        const next = {
          label: labelRef.current?.getBoundingClientRect().width ?? 0,
          readout: readoutRef.current?.getBoundingClientRect().width ?? 0,
        };
        return previous.label === next.label && previous.readout === next.readout ? previous : next;
      });
    measure();
    const observer = new ResizeObserver(measure);
    for (const part of parts) if (part) observer.observe(part);
    return () => observer.disconnect();
  }, [readout, label]);

  const endX = Math.max(HANDLE_START, width - HANDLE_END_INSET);
  const stops = React.useMemo<Stop[]>(() => {
    const spread = [
      ...new Set(
        Array.from({ length: STOP_COUNT }, (_, index) =>
          snap(min + (index / (STOP_COUNT - 1)) * (max - min), min, max, step),
        ),
      ),
    ];
    return spread.map((stopValue, index) => ({
      value: stopValue,
      x:
        spread.length === 1
          ? HANDLE_START
          : HANDLE_START + (index / (spread.length - 1)) * (endX - HANDLE_START),
    }));
  }, [min, max, step, endX]);

  const restings = values.map((v) => between(stops, v, "value", "x"));
  const restKey = restings.join(",");
  // One motion value owns each thumb for the whole gesture: the pointer writes pixels into it, and
  // only a release, a click or a key settles it on a spring. It is a distance from the start side.
  // eslint-disable-next-line react-hooks/exhaustive-deps -- made again only when the count changes
  const handles = React.useMemo(() => restings.map((x) => motionValue(x)), [count]);
  const targets = React.useRef(restings);
  const gesture = React.useRef<{ id: number; index: number; offset: number; x: number } | null>(
    null,
  );
  const [held, setHeld] = React.useState<number | null>(null);
  const settle = React.useCallback(
    (index: number, x: number) => {
      const handle = handles[index];
      if (!handle) return;
      targets.current[index] = x;
      handle.jump(handle.get());
      if (reduced) handle.jump(x);
      else animate(handle, x, { type: "spring", ...SPRING_GLIDE });
    },
    [handles, reduced],
  );
  React.useLayoutEffect(() => {
    if (gesture.current) return;
    restings.forEach((x, index) => {
      if (targets.current[index] !== x) settle(index, x);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- restKey stands for restings
  }, [restKey, settle]);
  React.useEffect(
    () => () => {
      for (const handle of handles) handle.stop();
    },
    [handles],
  );

  const first = handles[0]!;
  const final = handles[count - 1]!;
  // A thumb is the edge of the fill: it starts and ends on the far side of the 4 px bar.
  const fillStart = useTransform(first, (x) => (count > 1 ? x : 2));
  const fillEnd = useTransform(final, (x) => x + 4);
  const fillWidth = useTransform([fillStart, fillEnd], ([from, to]: number[]) =>
    Math.max(0, to! - from!),
  );

  const labelBounds = { start: TEXT_INSET, end: TEXT_INSET + sizes.label };
  const readoutBounds = { start: width - TEXT_INSET - sizes.readout, end: width - TEXT_INSET };
  const over = (x: number, bounds: Bounds) => x + 2 >= bounds.start && x - 2 <= bounds.end;
  const ticks = showTicks
    ? stops.map((stop) => stop.x).filter((x) => !over(x, labelBounds) && !over(x, readoutBounds))
    : [];

  // Pointer moves arrive faster than frames; one value goes out for each frame.
  const frame = React.useRef<number | null>(null);
  const pending = React.useRef<number[] | null>(null);
  const cancelQueued = () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
    pending.current = null;
  };
  React.useEffect(() => cancelQueued, []);
  const queue = (next: number[]) => {
    pending.current = next;
    if (frame.current !== null) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = null;
      if (pending.current) move(shape(pending.current));
      pending.current = null;
    });
  };

  const end = (event: React.PointerEvent<HTMLDivElement>) => {
    const active = gesture.current;
    if (!active || active.id !== event.pointerId) return;
    gesture.current = null;
    cancelQueued();
    setDragging(false);
    setHeld(null);
    const rect = event.currentTarget.getBoundingClientRect();
    const x =
      event.type === "pointerup" ? fromStart(rect, event.clientX, rtl) - active.offset : active.x;
    const list = latest.current.slice();
    const { low, high } = limits(active.index, list);
    const allowed = stops.filter((stop) => stop.value >= low - 1e-9 && stop.value <= high + 1e-9);
    const stop = allowed.length ? nearest(allowed, x) : undefined;
    if (stop) {
      list[active.index] = stop.value;
      commit(shape(list), active.index);
      settle(active.index, stop.x);
    }
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // The browser dropped the capture already.
    }
  };

  const keys = (index: number) => (event: React.KeyboardEvent) => {
    if (disabled || readOnly) return;
    const list = latest.current.slice();
    const current = list[index]!;
    const { low, high } = limits(index, list);
    const forward = rtl ? "ArrowLeft" : "ArrowRight";
    const backward = rtl ? "ArrowRight" : "ArrowLeft";
    const up = stops.find((stop) => stop.value > current + 1e-9 && stop.value <= high + 1e-9);
    const down = stops.findLast((stop) => stop.value < current - 1e-9 && stop.value >= low - 1e-9);
    const next =
      event.key === forward || event.key === "ArrowUp"
        ? (up?.value ?? clamp(max, low, high))
        : event.key === backward || event.key === "ArrowDown"
          ? (down?.value ?? clamp(min, low, high))
          : event.key === "Home" || event.key === "PageDown"
            ? clamp(min, low, high)
            : event.key === "End" || event.key === "PageUp"
              ? clamp(max, low, high)
              : undefined;
    if (next === undefined) return;
    event.preventDefault();
    event.stopPropagation();
    list[index] = next;
    commit(shape(list), index);
  };

  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-(--ok-radius-control)"
      >
        <m.span
          className="absolute inset-y-0 rounded-(--ok-radius-control) bg-foreground/15"
          style={{ insetInlineStart: fillStart, width: fillWidth }}
        />
      </span>
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 text-foreground">
        <span
          ref={labelRef}
          className="absolute start-5 top-1/2 max-w-[40%] -translate-y-1/2 truncate text-sm font-medium leading-5"
        >
          {label}
        </span>
        <span
          ref={readoutRef}
          className="absolute end-5 top-1/2 max-w-[40%] -translate-y-1/2 truncate text-sm font-medium leading-5 tracking-tight tabular-nums"
        >
          {readout}
        </span>
        {ticks.map((x) => (
          <span
            key={x}
            className="absolute top-1/2 size-1 -translate-y-1/2 rounded-(--ok-radius-control) bg-foreground/25"
            style={{ insetInlineStart: x }}
          />
        ))}
      </span>
      {handles.map((handle, index) => (
        <InlineHandle
          // Made again when the direction is learned: a handle at rest would keep the old side.
          key={`${index}${sign}`}
          x={handle}
          sign={sign}
          labelBounds={labelBounds}
          readoutBounds={readoutBounds}
          reduced={reduced}
          held={held === index}
        />
      ))}
      <div
        ref={trackRef}
        className="absolute inset-0"
        onPointerDown={(event) => {
          if (disabled || readOnly || event.button !== 0 || gesture.current) return;
          const rect = event.currentTarget.getBoundingClientRect();
          if (!rect.width) return;
          // The control must not also take this press: it would move a thumb of its own.
          event.stopPropagation();
          event.preventDefault();
          const pointerX = fromStart(rect, event.clientX, rtl);
          // The nearest thumb takes the press; of two on the same spot, the one the pointer is
          // beyond.
          let index = 0;
          let best = Number.POSITIVE_INFINITY;
          handles.forEach((handle, i) => {
            const distance = Math.abs(pointerX - handle.get() - 2);
            if (distance < best || (distance === best && pointerX > handle.get() + 2)) {
              best = distance;
              index = i;
            }
          });
          const handle = handles[index]!;
          const thumbX = handle.get();
          // Grabbing the thumb keeps the exact grab point. A click on the track waits for the
          // release, so it glides to a stop with no jump in between.
          const offset = Math.abs(pointerX - thumbX - 2) <= 12 ? pointerX - thumbX : 2;
          gesture.current = { id: event.pointerId, index, offset, x: thumbX };
          setDragging(true);
          setHeld(index);
          handle.stop();
          cancelQueued();
          try {
            event.currentTarget.setPointerCapture(event.pointerId);
          } catch {
            // A touch keeps its implicit capture.
          }
          event.currentTarget
            .closest("[data-slot=slider]")
            ?.querySelectorAll<HTMLInputElement>("input[type=range]")
            [index]?.focus({ preventScroll: true });
        }}
        onPointerMove={(event) => {
          const active = gesture.current;
          if (!active || active.id !== event.pointerId) return;
          const rect = event.currentTarget.getBoundingClientRect();
          const raw = clamp(
            fromStart(rect, event.clientX, rtl) - active.offset,
            HANDLE_START,
            endX,
          );
          // The same map as the resting stops, so the value and the position agree all along. A
          // thumb stops at its neighbour rather than passing it.
          const list = latest.current.slice();
          const { low, high } = limits(active.index, list);
          // The value keeps to `step` while it is dragged, as it does at rest.
          const asked = snap(between(stops, raw, "x", "value"), min, max, step);
          const allowed = low <= high ? clamp(asked, low, high) : list[active.index]!;
          // With a stop for every step the thumb goes from stop to stop, else it follows the hand.
          const stepped = (max - min) / step <= STOP_COUNT - 1 + 1e-6;
          const x = !stepped && asked === allowed ? raw : between(stops, allowed, "value", "x");
          active.x = x;
          handles[active.index]!.set(x);
          list[active.index] = allowed;
          queue(list);
        }}
        onPointerUp={end}
        onPointerCancel={end}
        onLostPointerCapture={end}
      />
      <Anchors count={count} name={name} labelledBy={labelledBy} keys={keys} />
    </>
  );
}

// ---------------------------------------------------------------------------------------------
// Ruler: a fixed needle over a scale that scrolls. A drag carries momentum and the scale settles on
// the nearest tick; the value is the tick under the needle. One thumb: a scale has one needle.

const MAJOR_LABEL = "text-[11px] tabular-nums text-muted-foreground";

function Ruler({
  value,
  disabled,
  readOnly,
  min,
  max,
  step,
  text,
  run,
  gap,
  majorEvery,
  unit,
  name,
  labelledBy,
}: Pick<
  LookBodyProps,
  | "value"
  | "disabled"
  | "readOnly"
  | "min"
  | "max"
  | "step"
  | "text"
  | "run"
  | "gap"
  | "majorEvery"
  | "unit"
  | "name"
  | "labelledBy"
>) {
  const { rtl, reduced, move, commit, setDragging } = run;
  const current = listOf(value)[0]!;
  const sign = rtl ? -1 : 1;
  // The range need not divide by the step (0 to 10 by 4). Whole ticks stop at the last whole one
  // and the maximum has a tick of its own, so the scale never runs past what the slider reports.
  const span = Number(((max - min) / step).toFixed(6));
  const whole = Math.floor(span);
  const remainder = span - whole;
  const maxOffset = span * gap;
  const offsetOf = (v: number) => ((v - min) / step) * gap;
  // How far the scale has moved from its start, in pixels. The pointer, momentum and the value all
  // write it; `interacting` says whose turn it is.
  const offset = useMotionValue(offsetOf(current));
  const interacting = React.useRef(false);
  const gesture = React.useRef<{
    id: number;
    from: number;
    at: number;
    samples: { x: number; t: number }[];
  } | null>(null);
  const runId = React.useRef(0);

  const ticks = Array.from({ length: whole + 1 }, (_, i) => ({
    value: Number((min + i * step).toFixed(6)),
    major: i % majorEvery === 0,
    at: i * gap,
  }));
  if (remainder > 0) ticks.push({ value: max, major: true, at: maxOffset });

  const valueAt = (position: number) =>
    snap(min + (clamp(position, 0, maxOffset) / gap) * step, min, max, step);
  const snapTarget = (position: number) => offsetOf(valueAt(position));

  useMotionValueEvent(offset, "change", (position) => {
    if (interacting.current) move(valueAt(position));
  });
  React.useEffect(() => {
    if (interacting.current) return;
    const to = offsetOf(current);
    if (reduced) offset.set(to);
    else animate(offset, to, SPRING_SNAP);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- offsetOf is a pure function of these
  }, [current, min, step, gap, reduced, offset]);
  React.useEffect(() => () => offset.stop(), [offset]);

  const finish = (id: number) => {
    if (runId.current !== id) return;
    interacting.current = false;
    setDragging(false);
    commit(valueAt(offset.get()), 0);
  };

  const release = (velocity: number) => {
    const id = ++runId.current;
    if (reduced) {
      offset.set(snapTarget(offset.get()));
      finish(id);
      return;
    }
    animate(offset, 0, {
      type: "inertia",
      velocity,
      power: 0.22,
      timeConstant: 320,
      min: 0,
      max: maxOffset,
      // A flick ends on a tick, not between two.
      modifyTarget: snapTarget,
      bounceStiffness: 500,
      bounceDamping: 40,
    }).then(() => finish(id));
  };

  const shift = useTransform(offset, (position) => -sign * position);
  const stripWidth = maxOffset + gap;

  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none flex items-baseline justify-center gap-1 pb-3 pt-1"
      >
        <span className="text-3xl font-semibold tabular-nums text-foreground">{text(current)}</span>
        {unit ? <span className="text-sm text-muted-foreground">{unit}</span> : null}
      </span>
      <div
        className="relative h-12 cursor-grab touch-none active:cursor-grabbing [mask-image:linear-gradient(to_right,transparent,black_18%,black_82%,transparent)]"
        onPointerDown={(event) => {
          if (disabled || readOnly || event.button !== 0) return;
          event.stopPropagation();
          // A new grab takes the scale back from momentum.
          offset.stop();
          ++runId.current;
          interacting.current = true;
          setDragging(true);
          gesture.current = {
            id: event.pointerId,
            from: offset.get(),
            at: event.clientX,
            samples: [{ x: event.clientX, t: performance.now() }],
          };
          try {
            event.currentTarget.setPointerCapture(event.pointerId);
          } catch {
            // A touch keeps its implicit capture.
          }
          event.currentTarget
            .closest("[data-slot=slider]")
            ?.querySelector<HTMLInputElement>("input[type=range]")
            ?.focus({ preventScroll: true });
        }}
        onPointerMove={(event) => {
          const active = gesture.current;
          if (!active || active.id !== event.pointerId) return;
          // The scale follows the pointer: a drag toward the end side moves the value down.
          const raw = active.from - sign * (event.clientX - active.at);
          // A little give past either end, as a dragged scale would have.
          const over = raw < 0 ? raw : raw > maxOffset ? raw - maxOffset : 0;
          offset.set(clamp(raw - over * 0.97, 0, maxOffset));
          const now = performance.now();
          active.samples.push({ x: event.clientX, t: now });
          while (active.samples.length > 2 && now - active.samples[0]!.t > 80)
            active.samples.shift();
        }}
        onPointerUp={(event) => {
          const active = gesture.current;
          if (!active || active.id !== event.pointerId) return;
          gesture.current = null;
          const first = active.samples[0]!;
          const last = active.samples[active.samples.length - 1]!;
          const seconds = (last.t - first.t) / 1000;
          // Pixels of scale a second, positive toward the maximum.
          const velocity = seconds > 0 ? (-sign * (last.x - first.x)) / seconds : 0;
          release(velocity);
        }}
        onPointerCancel={() => {
          gesture.current = null;
          release(0);
        }}
      >
        <m.div
          className="absolute inset-y-0 start-1/2"
          style={{ x: shift, marginInlineStart: -gap / 2, width: stripWidth }}
        >
          {ticks.map((tick) => (
            <span
              key={tick.value}
              aria-hidden="true"
              className="absolute bottom-0 flex flex-col items-center pb-[18px] ltr:-translate-x-1/2 rtl:translate-x-1/2"
              style={{ insetInlineStart: tick.at + gap / 2 }}
            >
              <span
                className={cn(
                  "w-px rounded-(--ok-radius-control)",
                  tick.major ? "h-7 bg-foreground/70" : "h-3.5 bg-foreground/45",
                )}
              />
              {tick.major ? (
                <span className={cn("absolute bottom-0", MAJOR_LABEL)}>{tick.value}</span>
              ) : null}
            </span>
          ))}
        </m.div>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-5 start-1/2 -translate-x-1/2 rtl:translate-x-1/2"
        >
          <span className="block h-9 w-[3px] rounded-(--ok-radius-control) bg-primary" />
        </span>
      </div>
      <Anchors
        count={1}
        name={name}
        labelledBy={labelledBy}
        keys={() => () => {
          // A key takes the scale back from momentum, or the coasting strip keeps writing its own
          // value over the key's.
          offset.stop();
          runId.current++;
          interacting.current = false;
          gesture.current = null;
          setDragging(false);
        }}
      />
    </>
  );
}

/**
 * What a look that draws everything itself puts inside the control: `inline`, `fluid`, `wave` or
 * `ruler`, with the native inputs that take focus and the keys.
 */
function LookBody(props: LookBodyProps) {
  const { variant, value, dragging, vertical, min, max, run, text, name, labelledBy, count } =
    props;
  const active = dragging || run.dragging;
  if (variant === "fluid") {
    return (
      <>
        <Fluid
          value={value}
          dragging={active}
          vertical={vertical}
          min={min}
          max={max}
          run={run}
          text={text}
          label={props.label}
        />
        <Anchors count={count} name={name} labelledBy={labelledBy} />
      </>
    );
  }
  if (variant === "wave") {
    return (
      <>
        <Wave
          value={value}
          dragging={active}
          vertical={vertical}
          min={min}
          max={max}
          run={run}
          bars={props.bars ?? (vertical ? 20 : 32)}
        />
        <Anchors count={count} name={name} labelledBy={labelledBy} />
      </>
    );
  }
  if (variant === "inline") return <Inline {...props} />;
  return <Ruler {...props} />;
}

export {
  BubbleTip,
  LOOK,
  LookBody,
  LookMotion,
  StepBar,
  StepDots,
  clamp,
  listOf,
  percentOf,
  snap,
  stepFill,
  useFormatter,
  useLook,
};
export type { LookRun, SliderSize, SliderStep, StyledVariant };
