// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  Meter as MeterPrimitive,
  MeterIndicator as MeterIndicatorPrimitive,
  MeterLabel as MeterLabelPrimitive,
  MeterTrack as MeterTrackPrimitive,
  MeterValue as MeterValuePrimitive,
} from "@ui-sdk/react/meter";
import * as React from "react";

import { useLocale } from "@/hooks/okui/use-messages";
import { TONE } from "@/lib/okui/tone";
import { warnOnce } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";

// The size is one token on the root: how thick the track is. Class names are written out in full,
// since Tailwind finds classes by reading the source.
// Component tokens (rule 13). `--ok-meter-track` is how thick the track is, set by the size from the
// stack spacing steps (4, 8 and 12px). Written once here, in full, so Tailwind finds each class.
const SIZE = {
  sm: "[--ok-meter-track:var(--ok-space-stack-xs)]",
  default: "[--ok-meter-track:var(--ok-space-stack-sm)]",
  lg: "[--ok-meter-track:var(--ok-space-stack-md)]",
} as const;

// The fill of the indicator is the status recipe's, and `default` is the primary color.
const TONE_FILL = {
  default: "bg-primary",
  success: TONE.success.fill,
  warning: TONE.warning.fill,
  destructive: TONE.destructive.fill,
} as const;

type Size = keyof typeof SIZE;
type Tone = keyof typeof TONE_FILL;
type MeterTone = Tone | ((reading: MeterReading) => Tone);

/** What a reading is, for a tone that depends on it: the value as given and its place from 0 to 100. */
type MeterReading = { value: number; percent: number };

const SegmentsContext = React.createContext<number | undefined>(undefined);

// The tone of the meter as it was given: a name, or a function of the reading. The indicator, which
// is the part that draws it, resolves it against its own reading.
const ToneContext = React.createContext<MeterTone>("default");

const ROOT = "group/meter flex w-full min-w-0 flex-col gap-2 text-sm";

// A track is a bar of the secondary color, as round as a control. It clips its fill, so the fill
// needs no corners of its own where it meets the track's end.
const TRACK = [
  "relative block h-(--ok-meter-track) w-full overflow-hidden rounded-(--ok-radius-control) bg-(--ok-fill-2)",
  "forced-colors:border forced-colors:border-[CanvasText]",
].join(" ");

// The fill follows the value on an ease, and the color of a tone that changes with it too. Under
// reduced motion it moves at once.
const INDICATOR = [
  "block h-full rounded-(--ok-radius-control)",
  "transition-[width,background-color] duration-(--ok-dur-slower) ease-(--ok-ease-out) motion-reduce:transition-none",
  "forced-colors:bg-[Highlight]",
].join(" ");

// A track cut into segments: the same mask on the track clips the fill into them, so a segment is
// filled as far as the value reaches into it.
function segmentsStyle(count: number, style?: React.CSSProperties): React.CSSProperties {
  const cell = `calc(100% / ${count})`;
  const mask = `repeating-linear-gradient(to right, #000 0, #000 calc(${cell} - 2px), transparent calc(${cell} - 2px), transparent ${cell})`;
  return { ...style, maskImage: mask, WebkitMaskImage: mask };
}

type MeterTrackProps = Omit<React.ComponentProps<typeof MeterTrackPrimitive>, "className"> & {
  className?: string;
};

/** The bar. Put `MeterIndicator` inside it. */
function MeterTrack({ className, style, ...props }: MeterTrackProps) {
  const segments = React.useContext(SegmentsContext);
  return (
    <MeterTrackPrimitive
      className={cn(TRACK, className)}
      style={segments ? segmentsStyle(segments, style as React.CSSProperties) : style}
      {...props}
    />
  );
}

type MeterIndicatorProps = Omit<
  React.ComponentProps<typeof MeterIndicatorPrimitive>,
  "className"
> & { className?: string };

/** The fill: as wide as the value reaches along the track, in the tone of the meter. */
function MeterIndicator({ className, ...props }: MeterIndicatorProps) {
  const tone = React.useContext(ToneContext);
  return (
    <MeterIndicatorPrimitive
      className={(state) =>
        cn(INDICATOR, TONE_FILL[typeof tone === "function" ? tone(state) : tone], className)
      }
      {...props}
    />
  );
}

type MeterLabelProps = Omit<React.ComponentProps<typeof MeterLabelPrimitive>, "className"> & {
  className?: string;
};

/** The visible name of the meter. It names the root, so a screen reader reads it with the value. */
function MeterLabel({ className, ...props }: MeterLabelProps) {
  return (
    <MeterLabelPrimitive className={cn("ok-text font-medium leading-5", className)} {...props} />
  );
}

type MeterValueProps = Omit<React.ComponentProps<typeof MeterValuePrimitive>, "className"> & {
  className?: string;
};

/**
 * The value as text, formatted by the meter's `format`. It is for the eyes: a screen reader hears
 * the value from the meter itself, so this is hidden from it.
 */
function MeterValue({ className, ...props }: MeterValueProps) {
  return (
    <MeterValuePrimitive
      className={cn(
        "ok-text ms-auto font-medium leading-5 tabular-nums text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

type MeterProps = Omit<React.ComponentProps<typeof MeterPrimitive>, "className"> & {
  className?: string;
  /** The thickness of the track: `sm`, `default` or `lg`. */
  size?: Size;
  /**
   * The color of the fill: `default` (the primary color), `success`, `warning` or `destructive`, or
   * a function of the reading that picks one, so the color follows the value.
   */
  tone?: MeterTone;
  /** The visible name, written above the track. Without it, name the meter with `aria-label`. */
  label?: React.ReactNode;
  /** Writes the formatted value at the end of the label line. */
  showValue?: boolean;
  /** Cuts the track into this many segments; the fill reaches into the one the value is in. */
  segments?: number;
};

/**
 * A reading within a known range, such as storage used or an account quota: a track that fills to
 * the value, which a screen reader hears as the same value. It has no busy state and no callbacks:
 * pass the new `value` when the reading changes. For a task that is working toward its end, such
 * as an upload, use a progress bar instead. It is built on the Meter of UI SDK.
 */
function Meter({
  size = "default",
  tone = "default",
  label,
  showValue,
  segments,
  locale,
  min = 0,
  max = 100,
  className,
  children,
  ...props
}: MeterProps) {
  const language = useLocale();
  // Numbers are written with Western digits in both languages, like every count in OKUI.
  const resolved = locale ?? `${language}-u-nu-latn`;
  const given = children !== undefined;
  const named = Boolean(label) || given || "aria-label" in props || "aria-labelledby" in props;
  React.useEffect(() => {
    if (!named) warnOnce("meterNeedsName");
  }, [named]);
  return (
    <SegmentsContext value={segments && segments > 1 ? Math.floor(segments) : undefined}>
      <ToneContext value={tone}>
        <MeterPrimitive
          data-slot="meter"
          locale={resolved}
          min={min}
          max={max}
          className={cn(ROOT, SIZE[size], className)}
          {...props}
        >
          {given ? (
            children
          ) : (
            <>
              {label || showValue ? (
                <div className="flex items-baseline justify-between gap-3">
                  {label ? <MeterLabel>{label}</MeterLabel> : null}
                  {showValue ? <MeterValue /> : null}
                </div>
              ) : null}
              <MeterTrack>
                <MeterIndicator />
              </MeterTrack>
            </>
          )}
        </MeterPrimitive>
      </ToneContext>
    </SegmentsContext>
  );
}

export { Meter, MeterIndicator, MeterLabel, MeterTrack, MeterValue };
export type { MeterProps, MeterReading };
