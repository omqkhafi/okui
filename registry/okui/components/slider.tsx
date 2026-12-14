// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  Slider as SliderPrimitive,
  SliderControl as SliderControlPrimitive,
  SliderIndicator as SliderIndicatorPrimitive,
  SliderThumb as SliderThumbPrimitive,
  SliderTrack as SliderTrackPrimitive,
  SliderValue as SliderValuePrimitive,
  createSliderController,
} from "@ui-sdk/react/slider";
import type { SliderThumbState } from "@ui-sdk/react/slider";
import * as React from "react";

import {
  BubbleTip,
  LOOK,
  LookBody,
  LookMotion,
  StepBar,
  StepDots,
  stepFill,
  useFormatter,
  useLook,
} from "@/components/okui/slider-styles";
import { Strip } from "@/components/okui/slider-strip";
import type { StripBackground } from "@/components/okui/slider-strip";
import type { SliderStep, StyledVariant } from "@/components/okui/slider-styles";
import { useFieldLook } from "@/hooks/okui/use-field-look";
import { useLocale, useMessages } from "@/hooks/okui/use-messages";
import { feedbackSource, useFeedback } from "@/lib/okui/feedback";
import { warnOnce } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";

// The size is three tokens set on the root: how thick the rail is, how big a thumb is and how much
// room around the rail takes a press. Class names are written out in full, since Tailwind finds
// classes by reading the source.
const SIZE = {
  sm: "[--ok-slider-track:0.25rem] [--ok-slider-thumb:0.875rem]",
  default: "[--ok-slider-track:0.375rem] [--ok-slider-thumb:1.125rem]",
  lg: "[--ok-slider-track:0.5rem] [--ok-slider-thumb:1.5rem]",
} as const;

type Size = keyof typeof SIZE;

type Mark = { value: number; label?: React.ReactNode };

// What the parts of one slider share, so the marks can be placed on the same scale as the thumbs.
type Scale = {
  min: number;
  max: number;
  step: number;
  vertical: boolean;
  edge: boolean;
  count: number;
};

const ScaleContext = React.createContext<Scale | null>(null);
const FormatContext = React.createContext<{
  format: Intl.NumberFormatOptions | ((value: number) => string) | undefined;
  locale: string;
}>({ format: undefined, locale: "en-u-nu-latn" });

const MAX_TICKS = 101;

// The root. Horizontal it is a column (the value, the control, the marks); vertical it is as tall as
// you make it, `h-48` here, and the control stretches along it.
const ROOT = [
  "group/slider relative flex w-full min-w-0 touch-none select-none flex-col gap-1.5 text-sm",
  "data-[orientation=vertical]:h-48 data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-row data-[orientation=vertical]:items-stretch",
  "data-disabled:pointer-events-none data-disabled:opacity-50",
].join(" ");

// A press lands on the control, which is taller than the rail around it: at least 24 px, and 44 px
// on a coarse pointer, as around every OKUI control.
const CONTROL = [
  "relative flex shrink-0 items-center outline-none",
  "data-[orientation=horizontal]:min-h-(--ok-control-xs) data-[orientation=horizontal]:w-full pointer-coarse:data-[orientation=horizontal]:min-h-(--ok-hit-min)",
  "data-[orientation=vertical]:min-w-(--ok-control-xs) data-[orientation=vertical]:flex-1 data-[orientation=vertical]:justify-center pointer-coarse:data-[orientation=vertical]:min-w-(--ok-hit-min)",
  "data-[orientation=horizontal]:h-[max(var(--ok-slider-thumb),var(--ok-control-xs))] data-[orientation=vertical]:w-[max(var(--ok-slider-thumb),var(--ok-control-xs))]",
  "data-readonly:cursor-default not-data-disabled:not-data-readonly:cursor-pointer",
].join(" ");

const TRACK = [
  "relative rounded-(--ok-radius-control) bg-secondary",
  "data-[orientation=horizontal]:h-(--ok-slider-track) data-[orientation=horizontal]:w-full",
  "data-[orientation=vertical]:h-full data-[orientation=vertical]:w-(--ok-slider-track)",
].join(" ");

const INDICATOR = [
  "rounded-(--ok-radius-control) bg-primary in-data-invalid:bg-destructive",
  "data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full",
].join(" ");

// The thumb: a ring in the primary color around the page background, so it reads on the fill and on
// the rail. Its focus is drawn on it, from the native input inside; a drag lifts it a little. The
// scale is its own property, so it never fights the transform that puts the thumb on its value.
const THUMB = [
  "group/thumb relative block shrink-0 touch-none rounded-(--ok-radius-control)",
  "size-(--ok-slider-thumb) border-2 border-primary bg-background",
  "transition-[scale,box-shadow] duration-(--ok-dur-hover) ease-(--ok-ease-out)",
  "has-focus-visible:[outline:var(--ok-ring-width)_solid_var(--ok-ring-color)] has-focus-visible:[outline-offset:var(--ok-ring-offset)]",
  "not-data-disabled:not-data-readonly:data-dragging:scale-110",
  "in-data-invalid:border-destructive in-data-invalid:[--ok-ring-color:var(--destructive)] in-data-invalid:[--ok-mark-share:100%]",
].join(" ");

// The thumb with depth: it rests lit and lifted, and rises as it is pointed at and dragged.
const THUMB_DEPTH =
  "shadow-xs inset-shadow-lit-bordered not-data-disabled:not-data-readonly:hover:shadow-sm not-data-disabled:not-data-readonly:data-dragging:shadow-md";

// The bubble with the thumb's value, above it (beside it when vertical). It appears on hover, on
// focus and while dragging, and always with `bubble="always"`. It is for the eyes: the native input
// inside the thumb already says its value.
const BUBBLE = [
  "pointer-events-none absolute z-10 whitespace-nowrap rounded-(--ok-radius-control-sm) bg-foreground px-1.5 py-0.5 text-xs font-medium tabular-nums text-background shadow-sm",
  "opacity-0 scale-90 transition-[opacity,scale] duration-(--ok-dur-swap-out) ease-(--ok-ease-out)",
  "group-hover/thumb:scale-100 group-hover/thumb:opacity-100 group-hover/thumb:duration-(--ok-dur-swap-in)",
  "group-has-focus-visible/thumb:scale-100 group-has-focus-visible/thumb:opacity-100 group-has-focus-visible/thumb:duration-(--ok-dur-swap-in)",
  "group-data-dragging/thumb:scale-100 group-data-dragging/thumb:opacity-100 group-data-dragging/thumb:duration-(--ok-dur-swap-in)",
  "group-data-disabled/thumb:hidden",
  "group-data-[orientation=horizontal]/thumb:bottom-[calc(100%+0.5rem)] group-data-[orientation=horizontal]/thumb:start-1/2 group-data-[orientation=horizontal]/thumb:-translate-x-1/2 rtl:group-data-[orientation=horizontal]/thumb:translate-x-1/2",
  "group-data-[orientation=vertical]/thumb:start-[calc(100%+0.5rem)] group-data-[orientation=vertical]/thumb:top-1/2 group-data-[orientation=vertical]/thumb:-translate-y-1/2",
].join(" ");

const BUBBLE_ALWAYS = "scale-100 opacity-100";

type SliderThumbProps = Omit<
  React.ComponentProps<typeof SliderThumbPrimitive>,
  "className" | "render"
> & {
  className?: string;
  /** Shows the thumb's value in a bubble: while hovered, focused or dragged, or `"always"`. */
  bubble?: boolean | "always";
};

/**
 * A thumb. A range has one for each number, each with its own `index` from 0 and its own
 * `aria-label`. `Slider` renders them by itself; pass your own to name them or to put something
 * inside.
 */
function SliderThumb({ className, bubble, children, ...props }: SliderThumbProps) {
  const { format, locale } = React.useContext(FormatContext);
  const text = useFormatter(format, locale);
  const { depth } = useFieldLook({});
  return (
    <SliderThumbPrimitive className={cn(THUMB, depth && THUMB_DEPTH, className)} {...props}>
      {(state) => (
        <>
          {bubble ? (
            <span
              aria-hidden="true"
              data-slot="slider-bubble"
              className={cn(BUBBLE, bubble === "always" && BUBBLE_ALWAYS)}
            >
              {text(state.thumbValue)}
            </span>
          ) : null}
          {typeof children === "function" ? children(state) : children}
        </>
      )}
    </SliderThumbPrimitive>
  );
}

type SliderMarksProps = Omit<React.ComponentProps<"div">, "children"> & {
  /**
   * Where the marks go: `true` for every step, or the values. A value can carry a `label`, which is
   * written under the mark.
   */
  marks?: boolean | readonly (number | Mark)[];
};

// Where a value sits along the rail, as a CSS length. The rail is the whole length for a thumb that
// is centered on its value, and is shortened by one thumb for one that keeps inside the track.
function place(scale: Scale, value: number) {
  const span = scale.max - scale.min;
  const share = span === 0 ? 0 : Math.min(1, Math.max(0, (value - scale.min) / span));
  return scale.edge
    ? `calc(var(--ok-slider-thumb) / 2 + (100% - var(--ok-slider-thumb)) * ${share})`
    : `${share * 100}%`;
}

/**
 * Ticks along the rail, and optionally a label under each. Put it after `SliderControl`. `Slider`
 * draws it when you pass `marks`.
 */
function SliderMarks({ marks = true, className, ...props }: SliderMarksProps) {
  const scale = React.useContext(ScaleContext);
  if (!scale || marks === false) return null;

  const list: Mark[] =
    marks === true ? [] : marks.map((mark) => (typeof mark === "number" ? { value: mark } : mark));
  if (marks === true) {
    const steps = Math.floor((scale.max - scale.min) / scale.step + 1e-9);
    // A tick for every step is a comb past a hundred of them, so it draws none.
    if (steps + 1 > MAX_TICKS || steps < 1) return null;
    for (let index = 0; index <= steps; index++) {
      list.push({ value: Number((scale.min + index * scale.step).toFixed(10)) });
    }
  }
  const labelled = list.some((mark) => mark.label !== undefined);

  return (
    <div
      aria-hidden="true"
      data-slot="slider-marks"
      data-orientation={scale.vertical ? "vertical" : "horizontal"}
      className={cn(
        "pointer-events-none relative",
        scale.vertical
          ? cn("w-(--ok-slider-thumb) shrink-0", labelled && "w-auto min-w-6")
          : cn("-mt-1 h-2 w-full", labelled && "h-6"),
        className,
      )}
      {...props}
    >
      {list.map((mark) => (
        <span
          key={mark.value}
          data-slot="slider-mark"
          className={cn(
            "absolute flex items-center text-xs text-muted-foreground tabular-nums",
            scale.vertical
              ? "-translate-y-1/2 flex-row gap-1.5 start-0"
              : "-translate-x-1/2 flex-col gap-0.5 top-0 rtl:translate-x-1/2",
          )}
          style={
            scale.vertical
              ? { bottom: place(scale, mark.value) }
              : { insetInlineStart: place(scale, mark.value) }
          }
        >
          <span
            className={cn(
              "block rounded-(--ok-radius-control) bg-(--border-strong,var(--border))",
              scale.vertical ? "h-px w-1.5" : "h-1.5 w-px",
            )}
          />
          {mark.label !== undefined ? <span>{mark.label}</span> : null}
        </span>
      ))}
    </div>
  );
}

type SliderProps<Value extends number | number[] = number | number[]> = Omit<
  React.ComponentProps<typeof SliderPrimitive<Value>>,
  "className" | "render" | "children"
> & {
  className?: string;
  /** Rail thickness and thumb size from the tokens. */
  size?: Size;
  /**
   * Shows the value in a bubble on each thumb: while hovered, focused or dragged, or `"always"`.
   * It is for the eyes; the thumb already tells a screen reader its value.
   */
  bubble?: boolean | "always";
  /** Writes the value, formatted, on the end side of the first line. Compose `SliderValue` to put it elsewhere. */
  showValue?: boolean;
  /** Ticks along the rail, and labels under them. `true` marks every step. */
  marks?: SliderMarksProps["marks"];
  /**
   * The names of a range's thumbs, in order. Without them a pair is named "Minimum" and "Maximum"
   * and others "1 of 3", in the language of the page. A single thumb takes `aria-label`.
   */
  thumbLabels?: readonly string[];
  /** Compose the parts yourself: `SliderControl`, `SliderTrack`, `SliderIndicator`, `SliderThumb` and `SliderValue`. */
  children?: React.ReactNode;
  /**
   * The look. `"default"` is a rail with thumbs, as above. The six others are `"inline"` (the label
   * and the value inside the track, a thumb that parts around them, ten stops), `"stepped"` (a bar
   * thumb and a dot for every step), `"fluid"` (no thumb, a fill that inverts the text it covers),
   * `"wave"` (bars that crest around the value), `"bubble"` (a value bubble that leans with the
   * speed of a drag), `"ruler"` (a scale that scrolls under a fixed needle) and `"strip"` (a tall
   * strip with the range hatched between two handles, as a chart's brush). They take every
   * option of the slider: a range, `orientation`, `size`, `marks`, `bubble`, `showValue`,
   * `thumbLabels`, the value, keys, form and controller. Three are narrower: `"inline"` is
   * horizontal, `"ruler"` is one needle on a horizontal scale, and `"strip"` is a horizontal range
   * of two thumbs. Asked otherwise, they keep the default look.
   */
  variant?: "default" | StyledVariant;
  /** `inline` and `fluid`: text inside the track, on the start side. It names a single thumb unless `aria-label` does. */
  label?: string;
  /** `strip`: fills the selection with a diagonal hatch. Off, it is a plain tint. On by default. */
  hatch?: boolean;
  /**
   * `strip`: what is drawn on the strip behind the selection, such as a small chart of the data.
   * It is for the eyes and is hidden from a screen reader. A function is given `{ value, min, max }`.
   */
  background?: StripBackground;
  /** `inline` and `stepped`: a dot for each step. On by default. */
  showTicks?: boolean;
  /** `wave`: how many bars are drawn across. 32 along a horizontal track, 20 along an upright one. */
  bars?: number;
  /** `ruler`: pixels between two steps. */
  gap?: number;
  /** `ruler`: label every Nth step, and draw its tick tall. */
  majorEvery?: number;
  /** `ruler`: the unit written beside the value. */
  unit?: string;
  /** Reports a step of a drag or a key, at most every 35 ms, with where it sits from 0 to 1: for a tick of sound or a tap. Works in every look. */
  onStep?: (step: SliderStep) => void;
};

/**
 * A number, or a range, picked by dragging a thumb along a rail, with a press on the rail, the arrow
 * keys, Page Up and Down, Home and End. Give it `defaultValue` as a number, or as an array for a
 * range, and it draws the rest; put it in a `Field` for its label and description. Pass children to
 * compose the parts yourself.
 */
function Slider<Value extends number | number[] = number | number[]>({
  className,
  size = "default",
  bubble,
  showValue,
  marks,
  thumbLabels,
  children,
  variant = "default",
  label,
  showTicks = true,
  hatch = true,
  background,
  bars,
  gap = 14,
  majorEvery = 5,
  unit,
  onStep,
  thumbAlignment = "edge",
  orientation = "horizontal",
  locale,
  format,
  min = 0,
  max = 100,
  step = 1,
  controller,
  onValueChange,
  onValueCommit,
  disabled = false,
  readOnly = false,
  minStepsBetweenThumbs = 0,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  ...props
}: SliderProps<Value>) {
  const language = useLocale();
  const messages = useMessages();
  // Numbers are written with Western digits in both languages, like every count in OKUI.
  const resolved = locale ?? `${language}-u-nu-latn`;
  const shape = props.value ?? props.defaultValue ?? controller?.getValue();
  const count = Array.isArray(shape) ? shape.length : 1;
  const vertical = orientation === "vertical";

  // A look takes a range and an upright track, except the three that are a line of text, a scale and
  // a strip: inline is horizontal, the ruler is one needle on a horizontal scale, and the strip is a
  // horizontal pair of thumbs. Children compose the parts themselves, so they keep the default look.
  // Asked otherwise, a look is not drawn.
  const fits =
    variant === "inline"
      ? !vertical
      : variant === "ruler"
        ? !vertical && count === 1
        : variant === "strip"
          ? !vertical && count === 2
          : true;
  const mode: "default" | StyledVariant =
    variant !== "default" && fits && !children ? variant : "default";
  const fallback = variant !== "default" && mode === "default";
  // A warning reads the page's language, so it waits for the browser.
  React.useEffect(() => {
    if (fallback) warnOnce("sliderLookFallback");
  }, [fallback]);

  // Each step a person moves a thumb is a `select`; a controller or a restored value is not.
  const emit = useFeedback();
  const handleValueChange = (value: unknown, details: { source?: never; canceled?: boolean }) => {
    (onValueChange as ((value: unknown, details: unknown) => void) | undefined)?.(value, details);
    const source = details.source ? feedbackSource(details.source) : undefined;
    if (source && !details.canceled) emit("select", { source });
  };

  // The strip's handles sit on the edges of the selection, so they are centered on their values.
  const alignment = mode === "strip" ? "center" : thumbAlignment;

  const look = useLook({
    variant: mode,
    controller: controller as never,
    onValueChange: handleValueChange as never,
    onValueCommit: onValueCommit as never,
    onStep,
    min,
    max,
    step,
    format: format as Intl.NumberFormatOptions | ((value: number) => string) | undefined,
    locale: resolved,
    unit,
  });

  const scale = React.useMemo<Scale>(
    () => ({ min, max, step, vertical, edge: alignment === "edge", count }),
    [min, max, step, vertical, alignment, count],
  );
  const formatting = React.useMemo(() => ({ format, locale: resolved }), [format, resolved]);

  const intrinsic = mode === "inline" || mode === "fluid";
  const name = (index: number) => {
    const given = thumbLabels?.[index];
    if (given) return given;
    if (count === 1) return ariaLabel ?? (intrinsic ? label : undefined);
    if (count === 2 && mode === "strip") {
      return index === 0 ? messages.sliderRangeStart : messages.sliderRangeEnd;
    }
    if (count === 2) return index === 0 ? messages.sliderMinimum : messages.sliderMaximum;
    return messages.sliderThumb(index + 1, count);
  };

  const drawn = mode === "inline" || mode === "fluid" || mode === "wave" || mode === "ruler";
  const parts = mode === "default" ? null : LOOK[mode];
  const fill = mode === "stepped" ? stepFill(count, alignment === "edge", vertical) : null;
  const slider = (
    <ScaleContext.Provider value={scale}>
      <FormatContext.Provider value={formatting}>
        <SliderPrimitive
          ref={look.rootRef}
          data-size={size}
          data-variant={mode === "default" ? undefined : mode}
          className={cn(ROOT, mode === "default" ? SIZE[size] : LOOK[mode].root[size], className)}
          orientation={orientation}
          thumbAlignment={alignment}
          locale={resolved}
          format={look.sdk.format}
          min={min}
          max={max}
          step={look.sdk.step}
          controller={look.sdk.controller}
          onValueChange={look.sdk.onValueChange}
          onValueCommit={onValueCommit}
          disabled={disabled}
          readOnly={readOnly}
          minStepsBetweenThumbs={minStepsBetweenThumbs}
          // A single thumb carries the name itself, as the UI SDK asks; the group of a range keeps it.
          aria-label={count === 1 ? undefined : ariaLabel}
          aria-labelledby={count === 1 ? undefined : ariaLabelledBy}
          {...props}
        >
          {children ?? (
            <>
              {showValue && !(mode === "inline" || mode === "fluid" || mode === "ruler") ? (
                <SliderValue
                  className={vertical ? "self-center" : "absolute end-0 top-0 -translate-y-full"}
                />
              ) : null}
              {mode === "strip" ? (
                <SliderControlPrimitive className={LOOK.strip.control}>
                  {(state) => (
                    <Strip
                      value={state.value}
                      dragging={state.dragging}
                      min={min}
                      max={max}
                      step={step}
                      minSteps={minStepsBetweenThumbs}
                      disabled={disabled}
                      readOnly={readOnly}
                      run={look.run}
                      name={name}
                      hatch={hatch}
                      background={background}
                    />
                  )}
                </SliderControlPrimitive>
              ) : drawn &&
                (mode === "inline" || mode === "fluid" || mode === "wave" || mode === "ruler") ? (
                <SliderControlPrimitive className={LOOK[mode].control}>
                  {(state) => (
                    <LookBody
                      variant={mode}
                      value={state.value}
                      dragging={state.dragging}
                      count={count}
                      vertical={vertical}
                      min={min}
                      max={max}
                      step={step}
                      minSteps={minStepsBetweenThumbs}
                      disabled={disabled}
                      readOnly={readOnly}
                      run={look.run}
                      text={look.text}
                      name={name}
                      labelledBy={ariaLabelledBy}
                      label={label}
                      showTicks={showTicks}
                      bars={bars}
                      gap={gap}
                      majorEvery={majorEvery}
                      unit={unit}
                    />
                  )}
                </SliderControlPrimitive>
              ) : (
                <SliderControl className={parts?.control}>
                  <SliderTrack className={parts?.track}>
                    {mode === "stepped" && showTicks ? (
                      <StepDots
                        min={min}
                        max={max}
                        step={step}
                        vertical={vertical}
                        edge={thumbAlignment === "edge"}
                      />
                    ) : null}
                    {fill ? (
                      <span aria-hidden="true" className={fill.box}>
                        <SliderIndicator className={cn(parts?.indicator, fill.from)} />
                      </span>
                    ) : (
                      <SliderIndicator className={parts?.indicator} />
                    )}
                    {Array.from({ length: count }, (_, index) => (
                      <SliderThumb
                        key={index}
                        index={index}
                        bubble={mode === "bubble" ? undefined : bubble}
                        className={parts?.thumb}
                        aria-label={name(index)}
                        aria-labelledby={count === 1 ? ariaLabelledBy : undefined}
                      >
                        {mode === "stepped" ? (
                          <StepBar />
                        ) : mode === "bubble" ? (
                          (state: SliderThumbState) => (
                            <BubbleTip
                              state={state}
                              text={look.text}
                              vertical={vertical}
                              always={bubble === "always"}
                              rtl={look.run.rtl}
                              reduced={look.run.reduced}
                            />
                          )
                        ) : undefined}
                      </SliderThumb>
                    ))}
                  </SliderTrack>
                </SliderControl>
              )}
              {marks && mode !== "ruler" ? <SliderMarks marks={marks} /> : null}
            </>
          )}
        </SliderPrimitive>
      </FormatContext.Provider>
    </ScaleContext.Provider>
  );
  return mode === "default" ? slider : <LookMotion>{slider}</LookMotion>;
}

type PartProps<Part extends React.ElementType> = Omit<
  React.ComponentProps<Part>,
  "className" | "render"
> & { className?: string };

/** Where presses land. It is taller than the rail, so a thin rail is easy to hit. */
function SliderControl({ className, ...props }: PartProps<typeof SliderControlPrimitive>) {
  return <SliderControlPrimitive className={cn(CONTROL, className)} {...props} />;
}

/** The rail the thumbs move along. */
function SliderTrack({ className, ...props }: PartProps<typeof SliderTrackPrimitive>) {
  return <SliderTrackPrimitive className={cn(TRACK, className)} {...props} />;
}

/** The filled part of the rail: up to a single thumb, or between the ends of a range. */
function SliderIndicator({ className, ...props }: PartProps<typeof SliderIndicatorPrimitive>) {
  return <SliderIndicatorPrimitive className={cn(INDICATOR, className)} {...props} />;
}

/** The value as the slider formats it, a range joined with an en dash. Children replace it. */
function SliderValue({ className, ...props }: PartProps<typeof SliderValuePrimitive>) {
  return (
    <SliderValuePrimitive
      className={cn("text-sm font-medium tabular-nums text-muted-foreground", className)}
      {...props}
    />
  );
}

export {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderMarks,
  SliderThumb,
  SliderTrack,
  SliderValue,
  createSliderController,
};
export type { SliderMarksProps, SliderProps, SliderThumbProps };
