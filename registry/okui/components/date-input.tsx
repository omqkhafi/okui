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

import { Icon } from "@/components/okui/icon";
import { Loader } from "@/components/okui/loader";
import { useLocale, useMessages } from "@/hooks/okui/use-messages";
import { fieldFocus } from "@/lib/okui/control";
import { useFieldLook } from "@/hooks/okui/use-field-look";
import {
  dateProblem,
  formatDate,
  formatTime,
  timeProblem,
  type DateMatchers,
} from "@/lib/okui/date";
import {
  DATE_VARIANT,
  FIELD_BUTTON,
  FIELD_SIZE,
  type DateFieldVariant,
  type FieldSize,
} from "@/lib/okui/date-field";
import { CloseIcon } from "@/lib/okui/icons/close";
import { endButtonsMargin, squareButtonStyle } from "@/lib/okui/inset";
import { cn } from "@/lib/utils";

type Size = FieldSize;

const SURFACE = [
  "ok-text ok-shake relative inline-flex min-w-0 items-center gap-1 text-foreground outline-transparent [--ok-edge:var(--border-strong,var(--border))]",
  "border border-(--ok-edge) bg-input/30",
  "transition-[border-color,background-color,outline-color] duration-(--ok-dur-hover) ease-(--ok-ease-out)",
  "hover:border-[color-mix(in_oklab,var(--ok-edge)_50%,var(--foreground))]",
  "data-readonly:bg-transparent",
  "data-valid:border-[color:var(--success,var(--ok-edge))]",
  "data-[problem]:border-destructive data-[problem]:hover:border-destructive data-[problem]:[--ok-ring-color:var(--destructive)] data-[problem]:[--ok-mark-share:100%]",
  "[&:is([data-invalid])]:border-destructive [&:is([data-invalid])]:hover:border-destructive [&:is([data-invalid])]:[--ok-ring-color:var(--destructive)] [&:is([data-invalid])]:[--ok-mark-share:100%]",
  "data-disabled:pointer-events-none data-disabled:opacity-50",
].join(" ");

// A part you type in is a small input of its own: as wide as its digits, with the number lined up
// under the one above it, and a fill that shows which one has the focus.
export const DATE_SEGMENT = [
  "m-0 min-w-0 rounded-[0.25em] border-0 bg-transparent px-[0.15em] py-0 text-center font-[inherit] tabular-nums text-inherit caret-transparent outline-none focus:outline-none focus-visible:outline-none [-webkit-tap-highlight-color:transparent]",
  "placeholder:text-muted-foreground selection:bg-transparent",
  "focus:bg-accent focus:text-accent-foreground",
  "data-[type=day]:w-[2em] data-[type=month]:w-[2em] data-[type=year]:w-[3.7em]",
  "data-[type=hour]:w-[2em] data-[type=minute]:w-[2em] data-[type=second]:w-[2em]",
  "data-[type=dayPeriod]:w-[2.2em]",
  "data-[type=literal]:w-auto data-[type=literal]:px-0 data-[type=literal]:text-muted-foreground",
].join(" ");

type FieldProps = {
  /** Height from the control tokens, level with an Input and a Button. */
  size?: Size;
  /** Fills the width of its container instead of its own. */
  fullWidth?: boolean;
  /** Marks the value wrong: the edge turns red and the field shakes once. It is on by itself while
   * the value is outside `min` and `max` or is unavailable. */
  invalid?: boolean;
  /** The edge takes the color of success. */
  success?: boolean;
  /** A spinner at the end, while the value is checked. */
  loading?: boolean;
  /** Why the value is wrong, under the field, tied to it and read out as an alert. It replaces the
   * message the field writes itself. */
  error?: React.ReactNode;
  /** A button at the end that empties every part, shown while something is typed. */
  clearable?: boolean;
  /** How the field looks: `outline`, `soft` (default) with a fill and no edge, or `bare` with no box. */
  variant?: DateFieldVariant;
  /** Shows the soft focus halo around the field while a part has the focus. Off by default, as on an `Input`. */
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
  Segment: React.ComponentType<{ segment: S; className?: string }>;
}) {
  return (
    <span dir="ltr" className="flex items-center">
      {segments.map((segment) => (
        <Segment key={segment.key} segment={segment} className={DATE_SEGMENT} />
      ))}
    </span>
  );
}

function EndItems({
  size,
  loading,
  clearable,
  filled,
  disabled,
  readOnly,
  label,
  onClear,
}: {
  size: Size;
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
      className="ms-auto flex items-center gap-1"
      style={showClear ? endButtonsMargin(size) : undefined}
    >
      {loading ? <Loader aria-hidden size="sm" className="[--ok-loader-size:1rem]" /> : null}
      {showClear ? (
        <button
          type="button"
          tabIndex={-1}
          aria-label={label}
          style={squareButtonStyle(size)}
          className={FIELD_BUTTON}
          onPointerDown={(event) => event.stopPropagation()}
          onClick={onClear}
        >
          <Icon icon={CloseIcon} className="size-3.5" />
        </button>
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
      className={cn("flex flex-col gap-1.5", fullWidth ? "w-full" : "w-fit")}
    >
      {children}
      {error ? (
        <p id={errorId} role="alert" className="text-sm text-destructive">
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
        data-problem={wrong ? "" : undefined}
        data-valid={success && !wrong ? "" : undefined}
        aria-label={ariaLabel ?? (ariaLabelledby ? undefined : messages.dateLabel)}
        aria-labelledby={ariaLabelledby}
        aria-describedby={cn(ariaDescribedby, shown ? errorId : undefined) || undefined}
        className={cn(
          SURFACE,
          FIELD_SIZE[size],
          DATE_VARIANT[variant],
          fieldFocus("part", variant, { focusRing, focusLine }),
          fullWidth ? "w-full" : "w-fit",
          className,
        )}
      >
        {({ segments }) => (
          <>
            <Segments segments={segments} Segment={DateInputSegment} />
            <EndItems
              size={size}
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
        data-problem={wrong ? "" : undefined}
        data-valid={success && !wrong ? "" : undefined}
        aria-label={ariaLabel ?? (ariaLabelledby ? undefined : messages.timeLabel)}
        aria-labelledby={ariaLabelledby}
        aria-describedby={cn(ariaDescribedby, shown ? errorId : undefined) || undefined}
        className={cn(
          SURFACE,
          FIELD_SIZE[size],
          DATE_VARIANT[variant],
          fieldFocus("part", variant, { focusRing, focusLine }),
          fullWidth ? "w-full" : "w-fit",
          className,
        )}
      >
        {({ segments }) => (
          <>
            <Segments segments={segments} Segment={TimeInputSegment} />
            <EndItems
              size={size}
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
