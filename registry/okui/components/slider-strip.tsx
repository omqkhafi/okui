// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  SliderIndicator as SliderIndicatorPrimitive,
  SliderThumb as SliderThumbPrimitive,
  SliderTrack as SliderTrackPrimitive,
} from "@ui-sdk/react/slider";
import * as React from "react";

import { clamp, listOf, percentOf, snap } from "@/components/okui/slider-styles";
import type { LookRun } from "@/components/okui/slider-styles";
import { cn } from "@/lib/utils";

/** What a `background` that is a function is given, to draw the part of the data the strip covers. */
type StripState = { value: number[]; min: number; max: number };

type StripBackground = React.ReactNode | ((state: StripState) => React.ReactNode);

type StripProps = {
  value: number | number[];
  /** The slider is being dragged by the SDK's own gesture. */
  dragging: boolean;
  min: number;
  max: number;
  step: number;
  minSteps: number;
  disabled: boolean;
  readOnly: boolean;
  run: LookRun;
  name: (index: number) => string | undefined;
  hatch: boolean;
  background?: StripBackground;
};

// The selection is fine diagonal lines of the hatch color, a pixel wide with five clear between. The
// color is a token the page can set: the primary color at 55% by default, the destructive one when
// the slider is invalid.
const HATCH = [
  "bg-[repeating-linear-gradient(135deg,var(--ok-slider-hatch,color-mix(in_oklab,var(--primary)_55%,transparent))_0_1px,transparent_1px_6px)]",
  "in-data-invalid:[--ok-slider-hatch:color-mix(in_oklab,var(--destructive)_55%,transparent)]",
].join(" ");
const TINT = "bg-primary/15 in-data-invalid:bg-destructive/15";

// What is outside the selection steps back. It follows the handles with the hover duration, and not
// while one is held, so it never trails the hand.
const DIM = [
  "pointer-events-none absolute inset-y-0 bg-background/60 backdrop-blur-[1px]",
  "transition-[inline-size] duration-(--ok-dur-hover) ease-(--ok-ease-out) motion-reduce:transition-none",
].join(" ");

// A handle: a bar the size of the strip's grip, in a box that is easy to press (16 px wide, 44 px on
// a coarse pointer). The box is the SDK thumb, so the keys, the name and the form are the native
// input inside it. The bar grows on hover, on focus and while it is held.
const HANDLE = [
  "group/handle z-(--ok-z-raised) flex h-full w-4 cursor-ew-resize items-center justify-center border-0 bg-transparent p-0 shadow-none outline-none pointer-coarse:w-11",
  "data-readonly:cursor-default",
].join(" ");

const BAR = [
  "block h-(--ok-control-xs) w-1 rounded-(--ok-radius-full) bg-(--ok-slider-handle,var(--border-strong,var(--border)))",
  "transition-[height,background-color] duration-(--ok-dur-hover) ease-(--ok-ease-out) motion-reduce:transition-none",
  "not-group-data-disabled/handle:group-hover/handle:h-(--ok-control-sm) group-has-focus-visible/handle:h-(--ok-control-sm) group-data-dragging/handle:h-(--ok-control-sm)",
  "group-has-focus-visible/handle:outline-(length:--ok-ring-width) group-has-focus-visible/handle:outline-solid group-has-focus-visible/handle:outline-(--ok-ring-color) group-has-focus-visible/handle:outline-offset-(--ok-ring-offset)",
  "in-data-invalid:[--ok-ring-color:var(--destructive)] in-data-invalid:[--ok-mark-share:100%]",
].join(" ");

type Drag =
  | { mode: "move"; grab: number; from: number; to: number }
  | { mode: "create"; anchor: number };

const trim = (value: number) => Number(value.toFixed(6));

/**
 * The strip look of a range slider. The track is the strip: a hairline, a muted fill and the surface
 * radius, with `background` drawn on it. The selection between the handles is hatched, what is outside
 * steps back, and a handle at each end is a UI SDK thumb. A press on the strip is a gesture of its
 * own, as on a chart's brush: drag the selection to move it, drag outside it to pick a new range.
 */
function Strip({
  value,
  dragging,
  min,
  max,
  step,
  minSteps,
  disabled,
  readOnly,
  run,
  name,
  hatch,
  background,
}: StripProps) {
  const { rtl, move, commit, setDragging } = run;
  const values = listOf(value);
  const from = Math.min(values[0] ?? min, values[1] ?? min);
  const to = Math.max(values[0] ?? min, values[1] ?? min);
  const start = percentOf(from, min, max);
  const end = percentOf(to, min, max);
  const layer = React.useRef<HTMLSpanElement>(null);
  const drag = React.useRef<Drag | null>(null);
  const latest = React.useRef<[number, number] | null>(null);
  const [held, setHeld] = React.useState(false);
  const gap = minSteps * step;
  const inert = disabled || readOnly;

  const valueAt = (clientX: number) => {
    const box = layer.current?.getBoundingClientRect();
    if (!box || box.width === 0) return min;
    const along = rtl ? box.right - clientX : clientX - box.left;
    return snap(min + clamp(along / box.width, 0, 1) * (max - min), min, max, step);
  };
  // A range may not be narrower than `minStepsBetweenThumbs` steps.
  const fit = (low: number, high: number): [number, number] => {
    if (high - low >= gap) return [low, high];
    const wide = Math.min(max, low + gap);
    return [Math.max(min, Math.min(low, wide - gap)), wide];
  };
  const place = (pair: [number, number]) => {
    latest.current = pair;
    move(pair);
  };

  const onPointerDown = (event: React.PointerEvent<HTMLSpanElement>) => {
    // The strip answers a press of its own; the SDK's control would move the nearest thumb.
    event.stopPropagation();
    if (inert || event.button !== 0) return;
    const at = valueAt(event.clientX);
    drag.current =
      to > from && at >= from && at <= to
        ? { mode: "move", grab: at, from, to }
        : { mode: "create", anchor: at };
    latest.current = null;
    setHeld(true);
    setDragging(true);
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // A touch keeps its implicit capture.
    }
    // The press lands on no input, so the nearest handle takes the focus a keyboard will need.
    const inputs = event.currentTarget
      .closest("[data-slot=slider]")
      ?.querySelectorAll<HTMLInputElement>("input[type=range]");
    inputs?.[at - from < to - at ? 0 : 1]?.focus({ preventScroll: true });
  };
  const onPointerMove = (event: React.PointerEvent<HTMLSpanElement>) => {
    const active = drag.current;
    if (!active) return;
    const at = valueAt(event.clientX);
    if (active.mode === "create") {
      place(fit(Math.min(at, active.anchor), Math.max(at, active.anchor)));
      return;
    }
    const shift = clamp(at - active.grab, min - active.from, max - active.to);
    const low = snap(active.from + shift, min, max, step);
    place([low, trim(low + active.to - active.from)]);
  };
  const release = () => {
    if (!drag.current) return;
    drag.current = null;
    setHeld(false);
    setDragging(false);
    // Nothing moved on a plain press, so there is nothing to save.
    if (latest.current) commit(latest.current, 0);
    latest.current = null;
  };

  const shown =
    typeof background === "function" ? background({ value: values, min, max }) : background;
  const active = dragging || held;

  return (
    <SliderTrackPrimitive
      className={cn(
        "relative size-full rounded-(--ok-radius-surface) border border-border bg-muted/30",
        !inert && "cursor-crosshair",
      )}
    >
      {/* The clip is a step inside the hairline, so the layers keep the radius concentric. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[calc(var(--ok-radius-surface)-1px)]"
      >
        {shown ? (
          <span data-slot="slider-strip-background" className="absolute inset-0">
            {shown}
          </span>
        ) : null}
        <span
          data-slot="slider-strip-dim"
          className={cn(DIM, active && "transition-none")}
          style={{ insetInlineStart: 0, inlineSize: `${start}%` }}
        />
        <span
          data-slot="slider-strip-dim"
          className={cn(DIM, active && "transition-none")}
          style={{ insetInlineEnd: 0, inlineSize: `${100 - end}%` }}
        />
        <SliderIndicatorPrimitive
          data-slot="slider-indicator"
          className={cn("absolute inset-y-0", hatch ? HATCH : TINT)}
        />
      </span>
      {/* Where a press is read, under the handles. Its box is the strip, so a position is a share of it. */}
      <span
        ref={layer}
        aria-hidden="true"
        data-slot="slider-strip-surface"
        className="absolute inset-0 touch-none"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={release}
        onPointerCancel={release}
        onLostPointerCapture={release}
      >
        {!inert && end > start ? (
          <span
            className={cn("absolute inset-y-0 cursor-grab", held && "cursor-grabbing")}
            style={{ insetInlineStart: `${start}%`, inlineSize: `${end - start}%` }}
          />
        ) : null}
      </span>
      {Array.from({ length: 2 }, (_, index) => (
        <SliderThumbPrimitive key={index} index={index} aria-label={name(index)} className={HANDLE}>
          <span
            aria-hidden="true"
            data-slot="slider-strip-handle"
            className={cn(BAR, active && "h-(--ok-control-sm)")}
          />
        </SliderThumbPrimitive>
      ))}
    </SliderTrackPrimitive>
  );
}

export { Strip };
export type { StripBackground, StripState };
