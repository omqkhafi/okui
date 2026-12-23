// SPDX-License-Identifier: Apache-2.0
"use client";

import { NumberInput, NumberInputControl } from "@ui-sdk/react/number-input";
import * as React from "react";
import { createPortal } from "react-dom";

import { Icon } from "@/components/okui/icon";
import { inputGroupVariants } from "@/components/okui/input";
import { useComposedRefs } from "@/hooks/okui/use-composed-refs";
import { useFieldLook, type FieldVariant } from "@/hooks/okui/use-field-look";
import { useLocale, useMessages } from "@/hooks/okui/use-messages";
import { fieldFocus, GROUP_BOX } from "@/lib/okui/control";
import type { Numerals } from "@/lib/okui/digits";
import { ArrowLeftRightIcon } from "@/lib/okui/icons/arrow-left-right";
import { decimalsOf } from "@/lib/okui/number";
import {
  boost,
  fraction,
  resolveSteps,
  scrubSign,
  scrubValue,
  stepFor,
  stepsOf,
  wrapKey,
  wrapPosition,
} from "@/lib/okui/scrub";
import { warnWhenUnnamed } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";

/** How a value changed: by dragging, by a key, by typing, by the wheel, or by a form reset. */
type ScrubSource = "scrub" | "key" | "type" | "wheel" | "reset";
type ScrubDetails = { source: ScrubSource };

type ScrubInputProps = {
  /** The handle: text, or an icon, written before the number. Dragging it changes the value, and a
   * click focuses the field. An icon needs `aria-label` on the field. */
  label?: React.ReactNode;
  /** Where a drag starts: on the `label` (default), or anywhere on the `field`. */
  scrubArea?: "label" | "field";
  /** The number, or `null` for none. Use it with `onValueChange` to hold it yourself. */
  value?: number | null;
  defaultValue?: number | null;
  /** Called on every change, each step of a drag included. Save in `onValueCommit` instead. */
  onValueChange?: (value: number | null, details: ScrubDetails) => void;
  /** Called once a change settles: a drag is released, a key is let go, or typing is committed. */
  onValueCommit?: (value: number | null, details: ScrubDetails) => void;
  min?: number;
  max?: number;
  /** One step: an arrow key, and one step of a drag. Default 1. */
  step?: number;
  /** The step with Alt (Option) held. A tenth of `step` by default. */
  smallStep?: number;
  /** The step with Shift held, and with Page Up and Page Down. Ten steps by default. */
  largeStep?: number;
  /** Takes the value from the highest to the lowest, and back, instead of stopping. Needs both limits. */
  wrap?: boolean;
  /** The digits after the point a drag keeps. The most the step has by default. */
  precision?: number;
  /** How far the pointer travels for one step, in pixels. Default 2. */
  pixelsPerStep?: number;
  /** Makes a quick drag go further than a slow one. Off by default: a step is a distance. */
  accelerate?: boolean;
  /** Locks the mouse while dragging so it can pass the edge of the screen, with a stand-in cursor.
   * Mouse only, and where the browser allows it. On by default. */
  pointerLock?: boolean;
  /** Lets the wheel step the value while the field has the focus. Off by default. */
  wheel?: boolean;
  /** How the number is written, as options of `Intl.NumberFormat`: `{ style: "percent" }`. */
  format?: Intl.NumberFormatOptions;
  /** The locale the number is written and read in. Western digits in both languages by default. */
  locale?: string;
  /** The digits the number is written in. */
  numerals?: Numerals;
  /** Text written before the number. */
  prefix?: React.ReactNode;
  /** Text written after the number, for the eyes: `px`, `°`. It is not part of the value. */
  unit?: React.ReactNode;
  /** Draws how far the value is between `min` and `max` as a quiet fill. Needs both limits. */
  track?: boolean;
  /** `soft` (default), a fill with no edge, or `bare`, with no box. */
  variant?: FieldVariant;
  /** Draws the soft halo around the field while it has the keyboard focus. Off by default. */
  focusRing?: boolean;
  /** A `bare` field only: a thin line under the text while it has the keyboard focus, in the mark
   * color. Without it a bare field shows nothing but the caret. Means nothing on `soft`. */
  focusLine?: boolean;
  size?: "xs" | "sm" | "default" | "lg" | "xl" | "2xl";
  /** Fills the width of its container. Left out, the field is 10rem wide. */
  fullWidth?: boolean;
  disabled?: boolean;
  /** Focusable and submitted, but neither a drag nor a key nor typing changes it. */
  readOnly?: boolean;
  required?: boolean;
  invalid?: boolean;
  /** The name the form sends the number under: the number alone, with no separators or unit. */
  name?: string;
  form?: string;
  id?: string;
  placeholder?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  className?: string;
  /** The text field. */
  ref?: React.Ref<HTMLInputElement>;
};

export type { ScrubDetails, ScrubInputProps, ScrubSource };

// The label, the unit and the control keep the padding, the gap and the icon of the control size.
const TOKENS: Record<NonNullable<ScrubInputProps["size"]>, string> = {
  xs: "[--ok-scrub-input-px:var(--ok-control-xs-px)] [--ok-scrub-input-gap:var(--ok-control-xs-gap)] [--ok-scrub-input-icon:var(--ok-control-xs-icon)]",
  sm: "[--ok-scrub-input-px:var(--ok-control-sm-px)] [--ok-scrub-input-gap:var(--ok-control-sm-gap)] [--ok-scrub-input-icon:var(--ok-control-sm-icon)]",
  default:
    "[--ok-scrub-input-px:var(--ok-control-md-px)] [--ok-scrub-input-gap:var(--ok-control-md-gap)] [--ok-scrub-input-icon:var(--ok-control-md-icon)]",
  lg: "[--ok-scrub-input-px:var(--ok-control-lg-px)] [--ok-scrub-input-gap:var(--ok-control-lg-gap)] [--ok-scrub-input-icon:var(--ok-control-lg-icon)]",
  xl: "[--ok-scrub-input-px:var(--ok-control-xl-px)] [--ok-scrub-input-gap:var(--ok-control-xl-gap)] [--ok-scrub-input-icon:var(--ok-control-xl-icon)]",
  "2xl":
    "[--ok-scrub-input-px:var(--ok-control-2xl-px)] [--ok-scrub-input-gap:var(--ok-control-2xl-gap)] [--ok-scrub-input-icon:var(--ok-control-2xl-icon)]",
};

// The numbering systems of Intl for the digits OKUI writes.
const SYSTEM: Record<Numerals, string> = {
  latin: "latn",
  arabic: "arab",
  persian: "arabext",
  devanagari: "deva",
  bengali: "beng",
};

// The reasons of the UI SDK for a change, as the sources a caller hears about.
const SOURCE: Record<string, ScrubSource> = {
  "step-key": "key",
  wheel: "wheel",
  reset: "reset",
  restore: "reset",
};
const sourceOf = (reason: string | undefined): ScrubSource => (reason && SOURCE[reason]) || "type";

// A press that moves less than this is a click, not a drag.
const THRESHOLD = 3;

// What a drag in progress holds.
type Drag = {
  id: number;
  el: HTMLElement;
  moved: boolean;
  sign: 1 | -1;
  startValue: number | null;
  base: number;
  distance: number;
  keys: { shift: boolean; alt: boolean };
  x: number;
  y: number;
  at: number;
  changed: boolean;
  locked: boolean;
  cursor: { x: number; y: number };
  cleanup: () => void;
};

/**
 * A number you change by dragging. The handle (the label, or the whole field with
 * `scrubArea="field"`) moves the value as the pointer moves along the line, in steps of `step`,
 * with Shift for large steps and Alt for fine ones; the field itself stays a spin button, so the
 * arrow keys, Page Up and Page Down, typing and the wheel work without ever dragging. Built on the
 * UI SDK number input, which holds the value, the format, the step grid and the form value.
 */
function ScrubInput({
  label,
  scrubArea = "label",
  value: given,
  defaultValue,
  onValueChange,
  onValueCommit,
  min,
  max,
  step = 1,
  smallStep,
  largeStep,
  wrap = false,
  precision,
  pixelsPerStep = 2,
  accelerate = false,
  pointerLock = true,
  wheel,
  format,
  locale: ownLocale,
  numerals,
  prefix,
  unit,
  track = false,
  variant: ownVariant,
  focusRing: ownRing,
  focusLine = false,
  size = "default",
  fullWidth = false,
  disabled,
  readOnly,
  required,
  invalid,
  name,
  form,
  id: ownId,
  placeholder,
  "aria-label": ariaLabel,
  "aria-labelledby": labelledBy,
  "aria-describedby": describedBy,
  className,
  ref,
}: ScrubInputProps) {
  const { variant, focusRing } = useFieldLook({ variant: ownVariant, focusRing: ownRing });
  const messages = useMessages();
  const language = useLocale();
  const generated = React.useId();
  const id = ownId ?? generated;

  const steps = React.useMemo(
    () => resolveSteps({ step, smallStep, largeStep }),
    [step, smallStep, largeStep],
  );
  const digits = precision ?? Math.max(decimalsOf(steps.step), decimalsOf(steps.smallStep));
  const locale = ownLocale ?? `${language}-u-nu-${SYSTEM[numerals ?? "latin"]}`;
  const options = React.useMemo<Intl.NumberFormatOptions>(
    () => format ?? { maximumFractionDigits: digits },
    [format, digits],
  );
  const written = React.useMemo(() => new Intl.NumberFormat(locale, options), [locale, options]);

  // The value is held here and given to the UI SDK, so a drag, which is ours, and a key or typing,
  // which are the UI SDK's, change the same number.
  const [inner, setInner] = React.useState<number | null>(defaultValue ?? null);
  const value = given !== undefined ? given : inner;
  const current = React.useRef(value);
  React.useEffect(() => {
    current.current = value;
  }, [value]);

  const latest = React.useRef({
    min,
    max,
    wrap,
    steps,
    digits: precision,
    pixelsPerStep,
    accelerate,
    pointerLock,
    disabled,
    readOnly,
    onValueChange,
    onValueCommit,
    messages,
    written,
    unit,
  });
  React.useEffect(() => {
    latest.current = {
      min,
      max,
      wrap,
      steps,
      digits: precision,
      pixelsPerStep,
      accelerate,
      pointerLock,
      disabled,
      readOnly,
      onValueChange,
      onValueCommit,
      messages,
      written,
      unit,
    };
  });

  const field = React.useRef<HTMLInputElement>(null);
  const composed = useComposedRefs(ref, field, warnWhenUnnamed);

  const change = (next: number | null, source: ScrubSource) => {
    current.current = next;
    if (given === undefined) setInner(next);
    latest.current.onValueChange?.(next, { source });
  };

  const [scrubbing, setScrubbing] = React.useState(false);
  const [cursor, setCursor] = React.useState<{ x: number; y: number } | null>(null);
  const [said, setSaid] = React.useState("");
  const drag = React.useRef<Drag | null>(null);
  const quiet = React.useRef(false);
  const saidTimer = React.useRef<ReturnType<typeof setTimeout>>(undefined);

  const say = (text: string) => {
    clearTimeout(saidTimer.current);
    setSaid(text);
    saidTimer.current = setTimeout(() => setSaid(""), 2000);
  };
  const spoken = (number: number | null) => {
    const now = latest.current;
    const text = number === null ? "" : now.written.format(number);
    return typeof now.unit === "string" || typeof now.unit === "number"
      ? `${text} ${now.unit}`
      : text;
  };

  const finish = (canceled: boolean) => {
    const active = drag.current;
    if (!active) return;
    drag.current = null;
    active.cleanup();
    setScrubbing(false);
    setCursor(null);
    if (!active.moved) {
      if (!canceled) {
        field.current?.focus({ preventScroll: true });
        field.current?.select();
      }
      return;
    }
    // The click that follows a drag must not focus the field the way a click on a label does.
    quiet.current = true;
    setTimeout(() => {
      quiet.current = false;
    }, 0);
    if (canceled) {
      if (current.current !== active.startValue) change(active.startValue, "scrub");
      say(latest.current.messages.scrubCanceled(spoken(active.startValue)));
      return;
    }
    if (!active.changed) return;
    latest.current.onValueCommit?.(current.current, { source: "scrub" });
    say(latest.current.messages.scrubSet(spoken(current.current)));
  };

  const begin = (event: React.PointerEvent<HTMLElement>) => {
    const now = latest.current;
    if (event.button !== 0 || now.disabled || now.readOnly || drag.current) return;
    const el = event.currentTarget;
    const view = el.ownerDocument.defaultView ?? window;
    const doc = el.ownerDocument;
    const start = current.current;
    const state: Drag = {
      id: event.pointerId,
      el,
      moved: false,
      sign: scrubSign(view.getComputedStyle(el).direction === "rtl"),
      startValue: start,
      base: start ?? clampStart(now.min, now.max),
      distance: 0,
      keys: { shift: event.shiftKey, alt: event.altKey },
      x: event.clientX,
      y: event.clientY,
      at: event.timeStamp,
      changed: false,
      locked: false,
      cursor: { x: event.clientX, y: event.clientY },
      cleanup: () => {},
    };
    drag.current = state;

    const blockSelection = (selection: Event) => selection.preventDefault();
    const onLock = () => {
      if (doc.pointerLockElement === el) {
        state.locked = true;
        setCursor({ ...state.cursor });
      } else if (state.locked) {
        // The browser let go of the mouse on its own, which is what Escape does while it is locked.
        finish(true);
      }
    };

    const onMove = (move: PointerEvent) => {
      if (move.pointerId !== state.id) return;
      if (!state.moved) {
        if (Math.hypot(move.clientX - state.x, move.clientY - state.y) < THRESHOLD) return;
        state.moved = true;
        setScrubbing(true);
        doc.getSelection()?.removeAllRanges();
        doc.addEventListener("selectstart", blockSelection);
        doc.documentElement.style.cursor = "ew-resize";
        try {
          el.setPointerCapture(move.pointerId);
        } catch {
          // The pointer is gone already; the drag ends with its own event.
        }
        if (move.pointerType === "mouse" && latest.current.pointerLock) {
          doc.addEventListener("pointerlockchange", onLock);
          Promise.resolve(el.requestPointerLock?.()).catch(() => {});
        }
      }
      const live = latest.current;
      // A change of keys in the middle of a drag starts a new count from where the value is.
      if (move.shiftKey !== state.keys.shift || move.altKey !== state.keys.alt) {
        state.keys = { shift: move.shiftKey, alt: move.altKey };
        state.base = current.current ?? state.base;
        state.distance = 0;
      }
      const movement = state.locked ? move.movementX : move.clientX - state.x;
      state.x = move.clientX;
      const elapsed = move.timeStamp - state.at;
      state.at = move.timeStamp;
      state.distance += state.sign * boost(movement, elapsed, live.accelerate);
      if (state.locked) {
        const view = el.ownerDocument.defaultView ?? window;
        state.cursor = {
          x: wrapPosition(state.cursor.x + move.movementX, view.innerWidth),
          y: wrapPosition(state.cursor.y + move.movementY, view.innerHeight),
        };
        setCursor({ ...state.cursor });
      }
      const next = scrubValue({
        start: state.base,
        steps: stepsOf(state.distance, live.pixelsPerStep),
        size: stepFor(state.keys, live.steps),
        step: live.steps.step,
        min: live.min,
        max: live.max,
        wrap: live.wrap,
        precision: live.digits,
      });
      if (next !== current.current) {
        state.changed = true;
        change(next, "scrub");
      }
    };
    const onUp = (up: PointerEvent) => {
      if (up.pointerId === state.id) finish(false);
    };
    const onCancel = (cancel: PointerEvent) => {
      if (cancel.pointerId === state.id) finish(true);
    };
    const onKey = (key: KeyboardEvent) => {
      if (key.key !== "Escape" || !state.moved) return;
      key.preventDefault();
      key.stopPropagation();
      finish(true);
    };

    view.addEventListener("pointermove", onMove);
    view.addEventListener("pointerup", onUp);
    view.addEventListener("pointercancel", onCancel);
    doc.addEventListener("keydown", onKey, true);
    state.cleanup = () => {
      view.removeEventListener("pointermove", onMove);
      view.removeEventListener("pointerup", onUp);
      view.removeEventListener("pointercancel", onCancel);
      doc.removeEventListener("keydown", onKey, true);
      doc.removeEventListener("selectstart", blockSelection);
      doc.removeEventListener("pointerlockchange", onLock);
      doc.documentElement.style.cursor = "";
      if (doc.pointerLockElement === el) doc.exitPointerLock();
      if (el.hasPointerCapture?.(state.id)) el.releasePointerCapture(state.id);
    };
  };

  // A drag in progress ends with the field.
  React.useEffect(
    () => () => {
      const active = drag.current;
      drag.current = null;
      active?.cleanup();
      clearTimeout(saidTimer.current);
    },
    [],
  );

  const handleEvents = {
    onPointerDown: begin,
    onClick: (event: React.MouseEvent) => {
      if (quiet.current) event.preventDefault();
    },
  };
  const inactive = Boolean(disabled || readOnly);
  const onHandle = scrubArea === "label" && !inactive;
  const onField = scrubArea === "field" && !inactive;

  const unitText = typeof unit === "string" || typeof unit === "number" ? ` ${unit}` : "";
  const text = value === null ? undefined : `${written.format(value)}${unitText}`;
  const share = track ? fraction(value, min, max) : 0;
  // What sits on the track's deeper fill takes full ink: the quiet ink is under 4.5:1 there.
  const ink = track ? "text-foreground" : "text-muted-foreground";

  return (
    <>
      <NumberInput
        value={value}
        onValueChange={(next, details) => {
          current.current = next;
          if (given === undefined) setInner(next);
          onValueChange?.(next, { source: sourceOf(details.reason) });
        }}
        onValueCommit={(next, details) => {
          onValueCommit?.(next, { source: sourceOf(details.reason) });
        }}
        min={min}
        max={max}
        step={steps.step}
        smallStep={steps.smallStep}
        largeStep={steps.largeStep}
        format={options}
        locale={locale}
        wheel={wheel}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        name={name}
        form={form}
        data-variant={variant}
        data-size={size}
        data-scrubbing={scrubbing ? "" : undefined}
        data-scrub-area={scrubArea}
        {...(onField ? handleEvents : {})}
        className={cn(
          inputGroupVariants({ size, fullWidth }),
          TOKENS[size],
          GROUP_BOX[variant],
          fieldFocus("within", variant, { focusRing, focusLine }),
          // The width is ours: a value and its unit rarely need the 20rem of a text group.
          fullWidth ? "" : "w-40",
          "relative flex-nowrap overflow-hidden",
          onField && "cursor-ew-resize touch-pan-y select-none",
          className,
        )}
      >
        {track ? (
          <span
            aria-hidden="true"
            data-slot="scrub-input-track"
            // A step of fill deeper than the field's own, so the share shows on it and on the page.
            className={cn(
              "pointer-events-none absolute inset-y-0 start-0 transition-[width] duration-(--ok-dur-hover) ease-(--ok-ease-out) motion-reduce:transition-none data-scrubbing:transition-none",
              variant === "bare" ? "bg-(--ok-fill-3)" : "bg-(--ok-fill-4)",
            )}
            data-scrubbing={scrubbing ? "" : undefined}
            style={{ width: `${share * 100}%` }}
          />
        ) : null}
        {label !== undefined && label !== null && label !== false ? (
          <label
            htmlFor={id}
            data-slot="scrub-input-handle"
            data-scrubbing={scrubbing ? "" : undefined}
            className={cn(
              "ok-text relative z-(--ok-z-raised) flex h-full shrink-0 items-center pe-(--ok-scrub-input-gap) font-medium transition-colors select-none [&_svg:not([class*='size-'])]:size-(--ok-scrub-input-icon)",
              ink,
              // A bare field has no side padding at the edge.
              variant === "bare" ? "ps-0" : "ps-(--ok-scrub-input-px)",
              onHandle
                ? "cursor-ew-resize touch-pan-y hover:text-foreground data-scrubbing:text-foreground"
                : "cursor-default",
            )}
            {...(onHandle ? handleEvents : {})}
          >
            {label}
          </label>
        ) : null}
        {prefix !== undefined && prefix !== null ? (
          <span
            data-slot="scrub-input-prefix"
            className={cn(
              "ok-text relative z-(--ok-z-raised) flex shrink-0 items-center ps-(--ok-scrub-input-gap)",
              ink,
            )}
          >
            {prefix}
          </span>
        ) : null}
        <NumberInputControl
          ref={composed}
          id={id}
          aria-label={ariaLabel}
          aria-labelledby={labelledBy}
          aria-describedby={describedBy}
          aria-invalid={invalid ? true : undefined}
          role="spinbutton"
          aria-valuenow={value ?? undefined}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuetext={text}
          placeholder={placeholder}
          data-invalid={invalid ? "" : undefined}
          onKeyDown={(event) => {
            if (!wrap || inactive || event.defaultPrevented) return;
            const keys = ["ArrowUp", "ArrowDown", "PageUp", "PageDown"];
            if (!keys.includes(event.key)) return;
            const direction = event.key === "ArrowUp" || event.key === "PageUp" ? 1 : -1;
            const large = event.key.startsWith("Page") || event.shiftKey;
            const size = event.altKey ? steps.smallStep : large ? steps.largeStep : steps.step;
            const at = current.current ?? clampStart(min, max);
            const next = wrapKey(at, direction, size, { min, max, step: steps.step });
            if (next === null) return;
            // At an edge the UI SDK would stop; here the value goes round.
            event.preventDefault();
            change(next, "key");
            onValueCommit?.(next, { source: "key" });
          }}
          className={cn(
            // The text is the group's (its control size), and 16px on a narrow screen below `xl`, so a
            // phone does not zoom in on it.
            "ok-text relative z-(--ok-z-raised) h-full min-w-0 flex-1 rounded-none border-0 bg-transparent text-start rtl:text-end text-foreground ok-figures tabular-nums shadow-none outline-none [unicode-bidi:plaintext] placeholder:text-muted-foreground focus-visible:outline-none",
            size !== "xl" && size !== "2xl" && "max-md:text-base",
            // The handle sits before the number, so the number keeps only a little room.
            // A bare field has no side padding at the edges, only the gap to the handle and the unit.
            label !== undefined && label !== null && label !== false
              ? "ps-(--ok-scrub-input-gap)"
              : variant === "bare"
                ? "ps-0"
                : "ps-(--ok-scrub-input-px)",
            unit !== undefined && unit !== null
              ? "pe-(--ok-scrub-input-gap)"
              : variant === "bare"
                ? "pe-0"
                : "pe-(--ok-scrub-input-px)",
          )}
        />
        {unit !== undefined && unit !== null ? (
          <span
            data-slot="scrub-input-unit"
            className={cn(
              "ok-text relative z-(--ok-z-raised) flex shrink-0 items-center select-none",
              ink,
              variant === "bare" ? "pe-0" : "pe-(--ok-scrub-input-px)",
            )}
          >
            {unit}
          </span>
        ) : null}
        <span role="status" aria-live="polite" className="sr-only">
          {said}
        </span>
      </NumberInput>
      {cursor && typeof document !== "undefined"
        ? createPortal(
            // The window position is a physical one, so the stand-in is placed from the corner
            // that does not move with the language.
            <span
              aria-hidden="true"
              dir="ltr"
              data-slot="scrub-input-cursor"
              className="pointer-events-none fixed start-0 top-0 z-(--ok-z-toast) flex size-6 items-center justify-center rounded-(--ok-radius-control) bg-foreground text-background shadow-lg"
              style={{ translate: `${cursor.x - 12}px ${cursor.y - 12}px` }}
            >
              <Icon icon={ArrowLeftRightIcon} className="size-(--ok-control-md-icon)" />
            </span>,
            document.body,
          )
        : null}
    </>
  );
}

function clampStart(min?: number, max?: number) {
  if (min !== undefined && min > 0) return min;
  if (max !== undefined && max < 0) return max;
  return 0;
}

export { ScrubInput };
