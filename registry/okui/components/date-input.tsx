// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  createDateInputController,
  DateInput as DateInputPrimitive,
  DateInputSegment,
  type DateInputGranularity,
  type DateInputSegmentData,
  type HourCycle,
} from "@ui-sdk/react/date-input";
import {
  createTimeInputController,
  TimeInput as TimeInputPrimitive,
  TimeInputSegment,
  type TimeInputGranularity,
} from "@ui-sdk/react/time-input";
import * as React from "react";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Loader } from "@/components/okui/loader";
import { useFieldLook, type FieldVariant } from "@/hooks/okui/use-field-look";
import { useLocale, useMessages } from "@/hooks/okui/use-messages";
import { controlSize, FIELD_BOX, fieldFocus, fieldStep } from "@/lib/okui/control";
import {
  dateProblem,
  formatDate,
  formatTime,
  timeProblem,
  type DateMatchers,
} from "@/lib/okui/date";
import { CloseIcon } from "@/lib/okui/icons/close";
import { cn } from "@/lib/utils";

type Size = "xs" | "sm" | "default" | "lg" | "xl" | "2xl";

// Component tokens (rule 13), set on the field and read by its parts, written in full so Tailwind
// finds each class. The clear button is two control sizes below the field (a `md` field of 32px holds
// an `xs` button of 24px), held at `xs`:
//   --ok-date-input-field    the height of the field, its control size
//   --ok-date-input-button   the side of the clear button
//   --ok-date-input-px       the side padding of the field, which the button gives back
//   --ok-date-input-icon     the icon of the field, the size of its spinner
const TOKENS: Record<Size, string> = {
  xs: "[--ok-date-input-field:var(--ok-control-xs)] [--ok-date-input-button:var(--ok-control-xs)] [--ok-date-input-px:var(--ok-control-xs-px)] [--ok-date-input-icon:var(--ok-control-xs-icon)]",
  sm: "[--ok-date-input-field:var(--ok-control-sm)] [--ok-date-input-button:var(--ok-control-xs)] [--ok-date-input-px:var(--ok-control-sm-px)] [--ok-date-input-icon:var(--ok-control-sm-icon)]",
  default:
    "[--ok-date-input-field:var(--ok-control-md)] [--ok-date-input-button:var(--ok-control-xs)] [--ok-date-input-px:var(--ok-control-md-px)] [--ok-date-input-icon:var(--ok-control-md-icon)]",
  lg: "[--ok-date-input-field:var(--ok-control-lg)] [--ok-date-input-button:var(--ok-control-sm)] [--ok-date-input-px:var(--ok-control-lg-px)] [--ok-date-input-icon:var(--ok-control-lg-icon)]",
  xl: "[--ok-date-input-field:var(--ok-control-xl)] [--ok-date-input-button:var(--ok-control-md)] [--ok-date-input-px:var(--ok-control-xl-px)] [--ok-date-input-icon:var(--ok-control-xl-icon)]",
  "2xl":
    "[--ok-date-input-field:var(--ok-control-2xl)] [--ok-date-input-button:var(--ok-control-lg)] [--ok-date-input-px:var(--ok-control-2xl-px)] [--ok-date-input-icon:var(--ok-control-2xl-icon)]",
};

const BUTTON: Record<Size, "icon-xs" | "icon-sm" | "icon" | "icon-lg"> = {
  xs: "icon-xs",
  sm: "icon-xs",
  default: "icon-xs",
  lg: "icon-sm",
  xl: "icon",
  "2xl": "icon-lg",
};

// The button sits the same room from the end edge as from the top and bottom: half of what the field
// has over the button, less the side padding the field already keeps (a bare field has none).
const END_ROOM =
  "me-[calc((var(--ok-date-input-field)-var(--ok-date-input-button))/2-var(--ok-date-input-px))]";

// The field is its own box (a group of parts), so it reads the states of a text field: valid and
// invalid tint the fill, and an invalid one turns the mark red. The parts it holds are inputs.
function fieldClass({
  size,
  variant,
  focusRing,
  focusLine,
  fullWidth,
}: {
  size: Size;
  variant: FieldVariant;
  focusRing: boolean;
  focusLine: boolean;
  fullWidth?: boolean;
}) {
  const { height, px, gap, text } = controlSize(fieldStep(size));
  return cn(
    FIELD_BOX[variant],
    "relative inline-flex min-w-0 items-center data-disabled:pointer-events-none",
    TOKENS[size],
    height,
    gap,
    text,
    // A bare field has no side padding: the halo gives it a box, and `FIELD_FOCUS` its padding.
    variant === "soft" && px,
    fieldFocus("part", variant, { focusRing, focusLine }),
    fullWidth ? "w-full" : "w-fit",
  );
}

// A part you type in is a small input of its own: as wide as its digits, with the number lined up
// under the one above it, and a fill that shows which one has the focus. The widths are in `em`, so
// they follow the text of the field; each part declares them on itself, so a field that is not a
// Date input (a Date picker) reads the same ones.
export const DATE_SEGMENT = [
  "m-0 min-w-0 rounded-(--ok-radius-control) border-0 bg-transparent px-[0.15em] py-0 text-center font-[inherit] ok-figures tabular-nums text-inherit caret-transparent outline-none focus:outline-none focus-visible:outline-none [-webkit-tap-highlight-color:transparent]",
  "placeholder:text-muted-foreground selection:bg-transparent",
  "focus:bg-(--ok-fill-4) focus:text-foreground",
  "[--ok-date-input-digits:2em] [--ok-date-input-year:3.7em] [--ok-date-input-period:2.2em]",
  "data-[type=day]:w-(--ok-date-input-digits) data-[type=month]:w-(--ok-date-input-digits) data-[type=year]:w-(--ok-date-input-year)",
  "data-[type=hour]:w-(--ok-date-input-digits) data-[type=minute]:w-(--ok-date-input-digits) data-[type=second]:w-(--ok-date-input-digits)",
  "data-[type=dayPeriod]:w-(--ok-date-input-period)",
  "data-[type=literal]:w-auto data-[type=literal]:px-0 data-[type=literal]:text-muted-foreground",
].join(" ");

type FieldProps = {
  /** Height from the control tokens, level with an Input and a Button. */
  size?: Size;
  /** Fills the width of its container instead of its own. */
  fullWidth?: boolean;
  /** Marks the value wrong: the fill turns red and the field shakes once. It is on by itself while
   * the value is outside `min` and `max` or is unavailable. */
  invalid?: boolean;
  /** The fill takes the color of success. */
  success?: boolean;
  /** A spinner at the end, while the value is checked. */
  loading?: boolean;
  /** Why the value is wrong, under the field, tied to it and read out as an alert. It replaces the
   * message the field writes itself. */
  error?: React.ReactNode;
  /** A button at the end that empties every part, shown while something is typed. */
  clearable?: boolean;
  /** How the field looks: `soft` (default), a fill with no edge, or `bare`, with no box. */
  variant?: FieldVariant;
  /** Adds the soft halo around the focus mark while a part has the focus. Off by default, as on an `Input`. */
  focusRing?: boolean;
  /** A `bare` field only: a thin line under the text while it has the keyboard focus, in the mark
   * color. Without it a bare field shows nothing but the caret. Means nothing on `soft`. */
  focusLine?: boolean;
  /** The language whose order, separators and clock it shows. Defaults to the page's. */
  locale?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  /** The name the value is sent under, as an ISO date or time. */
  name?: string;
  /** The id of the form it belongs to, when it is not inside it. */
  form?: string;
  /** Puts the caret in the first part when it appears. */
  autoFocus?: boolean;
  id?: string;
  className?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
};

type DateInputProps = FieldProps & {
  /** The date as `"2026-11-02"`, or `"2026-11-02T14:30"` with a time, or `null`. It is `null` until
   * every part holds something. Use it with `onValueChange` to hold it yourself. */
  value?: string | null;
  defaultValue?: string | null;
  /** Called with each whole date, and with `null` once a part is erased. */
  onValueChange?: (value: string | null) => void;
  /** The smallest part it shows: `"day"` is a date, and `"hour"`, `"minute"` or `"second"` add the
   * time. */
  granularity?: DateInputGranularity;
  /** A 12 or 24 hour clock for the time. Defaults to the language's. */
  hourCycle?: HourCycle;
  /** The earliest date, as an ISO date. A date before it is invalid. */
  min?: string;
  /** The latest date. A date after it is invalid. */
  max?: string;
  /** Dates that cannot be chosen: dates, `{ from, to }`, `{ weekday: [0, 6] }`, `{ before }`,
   * `{ after }`, a function, or a list. */
  unavailable?: DateMatchers;
};

type TimeInputProps = FieldProps & {
  /** The time as `"14:30"`, or `"14:30:15"` with seconds, or `null`. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  granularity?: TimeInputGranularity;
  hourCycle?: HourCycle;
  /** The earliest time, like `"09:00"`. */
  min?: string;
  /** The latest time, like `"17:30"`. */
  max?: string;
};

// The value is kept here as well as in the part, so the message under the field can say why a
// whole value cannot be chosen. A value you hold is read from you.
function useMirror(value: string | null | undefined, defaultValue: string | null | undefined) {
  const [own, setOwn] = React.useState<string | null>(defaultValue ?? null);
  return { current: value !== undefined ? value : own, setOwn };
}

function Segments<S extends DateInputSegmentData>({
  segments,
  Segment,
}: {
  segments: S[];
  Segment: React.ComponentType<{
    segment: S;
    className?: string;
    suppressHydrationWarning?: boolean;
  }>;
}) {
  return (
    <span dir="ltr" className="flex items-center">
      {segments.map((segment) => (
        // The separators of a locale come from the runtime's Intl data, and a server and a browser
        // can hold different data, so the text may differ at hydration.
        <Segment
          key={segment.key}
          segment={segment}
          className={DATE_SEGMENT}
          suppressHydrationWarning
        />
      ))}
    </span>
  );
}

function EndItems({
  size,
  variant,
  loading,
  clearable,
  filled,
  disabled,
  readOnly,
  label,
  onClear,
}: {
  size: Size;
  variant: FieldVariant;
  loading?: boolean;
  clearable?: boolean;
  filled: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  label: string;
  onClear: () => void;
}) {
  const showClear = clearable && filled && !disabled && !readOnly;
  if (!loading && !showClear) return null;
  return (
    <span
      className={cn(
        "ms-auto flex items-center gap-(--ok-space-stack-xs)",
        showClear && variant === "soft" && END_ROOM,
      )}
    >
      {loading ? (
        <Loader aria-hidden size="sm" className="[--ok-loader-size:var(--ok-date-input-icon)]" />
      ) : null}
      {showClear ? (
        <Button
          type="button"
          variant="ghost"
          size={BUTTON[size]}
          tabIndex={-1}
          aria-label={label}
          className="text-muted-foreground hover:text-foreground"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={onClear}
        >
          <Icon icon={CloseIcon} />
        </Button>
      ) : null}
    </span>
  );
}

function useAutoFocus(autoFocus: boolean | undefined, focus: () => void) {
  const first = React.useRef(true);
  React.useEffect(() => {
    if (autoFocus && first.current) focus();
    first.current = false;
    // The caret goes in once, when the field appears.
  }, [autoFocus, focus]);
}

function Frame({
  fullWidth,
  errorId,
  error,
  children,
}: {
  fullWidth?: boolean;
  errorId: string;
  error: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div
      data-slot="date-input-frame"
      className={cn("flex flex-col gap-(--ok-space-stack-xs)", fullWidth ? "w-full" : "w-fit")}
    >
      {children}
      {error ? (
        <p id={errorId} role="alert" className="ok-text text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/**
 * A date typed a part at a time, in the order the language writes it: the day, the month and the
 * year, each a small input of its own that moves on as it fills, steps with the arrow keys and
 * takes a pasted date whole. The digits are 0 to 9 and the calendar is the Gregorian one, so the
 * value means the same date everywhere. The value is an ISO date, or `null` while a part is empty.
 */
function DateInput({
  value,
  defaultValue,
  onValueChange,
  granularity,
  hourCycle,
  min,
  max,
  unavailable,
  size = "default",
  variant: ownVariant,
  focusRing: ownRing,
  focusLine = false,
  fullWidth,
  invalid,
  success,
  loading,
  error,
  clearable,
  locale,
  disabled,
  readOnly,
  required,
  name,
  form,
  autoFocus,
  id,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  "aria-describedby": ariaDescribedby,
}: DateInputProps) {
  const { variant, focusRing } = useFieldLook({ variant: ownVariant, focusRing: ownRing });
  const messages = useMessages();
  const language = useLocale();
  const errorId = React.useId();
  const [controller] = React.useState(createDateInputController);
  const { current, setOwn } = useMirror(value, defaultValue);
  const problem = dateProblem(current, { min, max, unavailable });
  const auto =
    problem === "before" && min
      ? messages.dateBefore(formatDate(min, locale ?? language))
      : problem === "after" && max
        ? messages.dateAfter(formatDate(max, locale ?? language))
        : problem === "unavailable"
          ? messages.dateUnavailable
          : null;
  const shown = error ?? auto;
  const wrong = invalid || Boolean(error) || problem !== null;
  const focus = React.useCallback(() => controller.focus(), [controller]);
  useAutoFocus(autoFocus, focus);

  return (
    <Frame fullWidth={fullWidth} errorId={errorId} error={shown}>
      <DateInputPrimitive
        controller={controller}
        {...(value !== undefined ? { value } : { defaultValue })}
        onValueChange={(next) => {
          setOwn(next);
          onValueChange?.(next);
        }}
        granularity={granularity}
        hourCycle={hourCycle}
        min={min}
        max={max}
        unavailable={unavailable}
        locale={locale}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        name={name}
        form={form}
        id={id}
        data-invalid={wrong ? "" : undefined}
        data-valid={success && !wrong ? "" : undefined}
        aria-label={ariaLabel ?? (ariaLabelledby ? undefined : messages.dateLabel)}
        aria-labelledby={ariaLabelledby}
        aria-describedby={cn(ariaDescribedby, shown ? errorId : undefined) || undefined}
        className={cn(fieldClass({ size, variant, focusRing, focusLine, fullWidth }), className)}
      >
        {({ segments }) => (
          <>
            <Segments segments={segments} Segment={DateInputSegment} />
            <EndItems
              size={size}
              variant={variant}
              loading={loading}
              clearable={clearable}
              filled={segments.some((segment) => segment.editable && !segment.empty)}
              disabled={disabled}
              readOnly={readOnly}
              label={messages.clearDate}
              onClear={() => {
                controller.clear();
                controller.focus();
              }}
            />
          </>
        )}
      </DateInputPrimitive>
    </Frame>
  );
}

/**
 * A time typed a part at a time, like `DateInput` without the day: the hour, the minutes and, on
 * a 12 hour clock, AM or PM in the language of the page. The value is `"14:30"`, or `null` while a
 * part is empty.
 */
function TimeInput({
  value,
  defaultValue,
  onValueChange,
  granularity,
  hourCycle,
  min,
  max,
  size = "default",
  variant: ownVariant,
  focusRing: ownRing,
  focusLine = false,
  fullWidth,
  invalid,
  success,
  loading,
  error,
  clearable,
  locale,
  disabled,
  readOnly,
  required,
  name,
  form,
  autoFocus,
  id,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  "aria-describedby": ariaDescribedby,
}: TimeInputProps) {
  const { variant, focusRing } = useFieldLook({ variant: ownVariant, focusRing: ownRing });
  const messages = useMessages();
  const errorId = React.useId();
  const [controller] = React.useState(createTimeInputController);
  const language = useLocale();
  const { current, setOwn } = useMirror(value, defaultValue);
  const problem = timeProblem(current, { min, max });
  const auto =
    problem === "before" && min
      ? messages.timeBefore(formatTime(min, locale ?? language, hourCycle))
      : problem === "after" && max
        ? messages.timeAfter(formatTime(max, locale ?? language, hourCycle))
        : null;
  const shown = error ?? auto;
  const focus = React.useCallback(() => controller.focus(), [controller]);
  useAutoFocus(autoFocus, focus);
  const wrong = invalid || Boolean(error) || problem !== null;

  return (
    <Frame fullWidth={fullWidth} errorId={errorId} error={shown}>
      <TimeInputPrimitive
        controller={controller}
        {...(value !== undefined ? { value } : { defaultValue })}
        onValueChange={(next) => {
          setOwn(next);
          onValueChange?.(next);
        }}
        granularity={granularity}
        hourCycle={hourCycle}
        min={min}
        max={max}
        locale={locale}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        name={name}
        form={form}
        id={id}
        data-invalid={wrong ? "" : undefined}
        data-valid={success && !wrong ? "" : undefined}
        aria-label={ariaLabel ?? (ariaLabelledby ? undefined : messages.timeLabel)}
        aria-labelledby={ariaLabelledby}
        aria-describedby={cn(ariaDescribedby, shown ? errorId : undefined) || undefined}
        className={cn(fieldClass({ size, variant, focusRing, focusLine, fullWidth }), className)}
      >
        {({ segments }) => (
          <>
            <Segments segments={segments} Segment={TimeInputSegment} />
            <EndItems
              size={size}
              variant={variant}
              loading={loading}
              clearable={clearable}
              filled={segments.some((segment) => segment.editable && !segment.empty)}
              disabled={disabled}
              readOnly={readOnly}
              label={messages.clearDate}
              onClear={() => {
                controller.clear();
                controller.focus();
              }}
            />
          </>
        )}
      </TimeInputPrimitive>
    </Frame>
  );
}

export { DateInput, TimeInput };
export type { DateInputProps, TimeInputProps };
