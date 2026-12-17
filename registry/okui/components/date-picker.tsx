// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  DatePicker as DatePickerPrimitive,
  DatePickerClear,
  DatePickerContent,
  DatePickerPreset,
  DatePickerTrigger,
  type DatePickerValue,
} from "@ui-sdk/react/date-picker";
import { DateInput, DateInputSegment } from "@ui-sdk/react/date-input";
import * as React from "react";

import { Button } from "@/components/okui/button";
import { CalendarBody } from "@/components/okui/calendar";
import { DATE_SEGMENT } from "@/components/okui/date-input";
import { Icon } from "@/components/okui/icon";
import { Loader } from "@/components/okui/loader";
import { useLocale, useMessages } from "@/hooks/okui/use-messages";
import { useFlatFieldLook, type FlatVariant } from "@/hooks/okui/use-field-look";
import { controlSize, fieldFocus, fieldStep, GROUP_BOX, rowSize } from "@/lib/okui/control";
import {
  dateProblem,
  defaultPresets,
  formatDate,
  todayISO,
  type DateMatchers,
  type DatePreset,
} from "@/lib/okui/date";
import { CalendarIcon } from "@/lib/okui/icons/calendar";
import { CheckIcon } from "@/lib/okui/icons/check";
import { CloseIcon } from "@/lib/okui/icons/close";
import { cn } from "@/lib/utils";

type Size = "xs" | "sm" | "default" | "lg" | "xl" | "2xl";

// Component tokens (rule 13), set on the field and read by its parts, written in full so Tailwind
// finds each class. The calendar and clear buttons are two control sizes below the field (a `md`
// field of 32px holds an `xs` button of 24px), held at `xs`:
//   --ok-date-picker-field   the height of the field, its control size
//   --ok-date-picker-button  the side of the calendar and clear buttons
//   --ok-date-picker-px      the side padding of the field, which the buttons give back
//   --ok-date-picker-icon    the icon of the field, the size of its spinner
const TOKENS: Record<Size, string> = {
  xs: "[--ok-date-picker-field:var(--ok-control-xs)] [--ok-date-picker-button:var(--ok-control-xs)] [--ok-date-picker-px:var(--ok-control-xs-px)] [--ok-date-picker-icon:var(--ok-control-xs-icon)]",
  sm: "[--ok-date-picker-field:var(--ok-control-sm)] [--ok-date-picker-button:var(--ok-control-xs)] [--ok-date-picker-px:var(--ok-control-sm-px)] [--ok-date-picker-icon:var(--ok-control-sm-icon)]",
  default:
    "[--ok-date-picker-field:var(--ok-control-md)] [--ok-date-picker-button:var(--ok-control-xs)] [--ok-date-picker-px:var(--ok-control-md-px)] [--ok-date-picker-icon:var(--ok-control-md-icon)]",
  lg: "[--ok-date-picker-field:var(--ok-control-lg)] [--ok-date-picker-button:var(--ok-control-sm)] [--ok-date-picker-px:var(--ok-control-lg-px)] [--ok-date-picker-icon:var(--ok-control-lg-icon)]",
  xl: "[--ok-date-picker-field:var(--ok-control-xl)] [--ok-date-picker-button:var(--ok-control-md)] [--ok-date-picker-px:var(--ok-control-xl-px)] [--ok-date-picker-icon:var(--ok-control-xl-icon)]",
  "2xl":
    "[--ok-date-picker-field:var(--ok-control-2xl)] [--ok-date-picker-button:var(--ok-control-lg)] [--ok-date-picker-px:var(--ok-control-2xl-px)] [--ok-date-picker-icon:var(--ok-control-2xl-icon)]",
};

// The buttons at the end of the field are quiet until the pointer is on them.
const END_BUTTON = "pointer-events-auto text-muted-foreground hover:text-foreground";

const BUTTON: Record<Size, "icon-xs" | "icon-sm" | "icon" | "icon-lg"> = {
  xs: "icon-xs",
  sm: "icon-xs",
  default: "icon-xs",
  lg: "icon-sm",
  xl: "icon",
  "2xl": "icon-lg",
};

// The buttons sit the same room from the end edge as from the top and bottom: half of what the field
// has over the button, less the side padding the field already keeps (a bare field has none).
const END_ROOM =
  "me-[calc((var(--ok-date-picker-field)-var(--ok-date-picker-button))/2-var(--ok-date-picker-px))]";

// The field is a group of parts, like a Date input: its own box, with the states of a text field
// read from the parts inside it (valid and invalid tint the fill and turn the mark red). The input
// inside takes none of its own.
function fieldClass({
  size,
  variant,
  focusRing,
  focusLine,
  width,
}: {
  size: Size;
  variant: FlatVariant;
  focusRing: boolean;
  focusLine: boolean;
  width: string;
}) {
  const { height, px, gap, text } = controlSize(fieldStep(size));
  return cn(
    GROUP_BOX[variant],
    "relative inline-flex min-w-0 items-center",
    TOKENS[size],
    height,
    gap,
    text,
    // A bare field has no side padding: the halo gives it a box, and `FIELD_FOCUS` its padding.
    variant === "soft" && px,
    fieldFocus("part", variant, { focusRing, focusLine }),
    width,
  );
}

// The date is written a part at a time, like a Date input: the order, the separators and the digits
// are the language's, and the parts keep their own reading order so a number reads as it is typed.
const PARTS = "flex min-w-0 items-center";

// The popup of a Date Picker morphs out of the field, the way the panel of a Morph Select grows
// out of its trigger (Foundation's Morph). As a popover the popup is only the box the morph happens
// in: it has the final size and no edge, fill or shadow, because the skin draws those while it
// grows from the size and radius of the field to the size of the calendar. The scale and slide of
// a popup are off (the skin is the motion), and the fade at the end keeps the popup mounted until
// the skin has folded back. As a sheet it is as wide as the screen with its top corners rounded.
//
// The skin and the panel read five numbers off the popup: how far each edge of the skin is from the
// popup's, and the radius. They are zero while open and the field's size and radius while the popup
// is entering or leaving. A field wider than the calendar is clamped, so no inset is negative.
const POPUP = [
  "group/popup ok-popup ok-text z-(--ok-z-popup) pointer-events-auto m-0 max-h-(--available-height) max-w-[calc(100vw-1rem)] overflow-auto whitespace-normal text-popover-foreground",
  "data-[presentation=sheet]:ok-edge-contrast data-[presentation=sheet]:w-full data-[presentation=sheet]:max-w-none data-[presentation=sheet]:rounded-(--ok-radius-surface) data-[presentation=sheet]:rounded-b-none data-[presentation=sheet]:border data-[presentation=sheet]:border-(--ok-edge-overlay) data-[presentation=sheet]:bg-(--ok-surface-float) data-[presentation=sheet]:pb-[env(safe-area-inset-bottom)] data-[presentation=sheet]:shadow-lg",
  "[--ok-popup-duration:var(--ok-dur-modal)] [--ok-popup-scale:1] [--ok-popup-slide:0px]",
  "data-[presentation=popover]:overflow-visible",
  "data-ending-style:opacity-0",
  "[--m-bs:0px] [--m-be:0px] [--m-is:0px] [--m-ie:0px] [--m-r:var(--ok-radius-surface)]",
  "[&:is([data-starting-style],[data-ending-style])]:[--m-r:var(--ok-radius-control)]",
  "[&:is([data-starting-style],[data-ending-style])]:[--m-ie:max(0px,calc(100%-var(--anchor-width)))] [&:is([data-starting-style],[data-ending-style])]:[--m-be:max(0px,calc(100%-var(--anchor-height)))]",
  "[&[data-align=end]:is([data-starting-style],[data-ending-style])]:[--m-is:max(0px,calc(100%-var(--anchor-width)))] [&[data-align=end]:is([data-starting-style],[data-ending-style])]:[--m-ie:0px]",
  "[&[data-side=top]:is([data-starting-style],[data-ending-style])]:[--m-bs:max(0px,calc(100%-var(--anchor-height)))] [&[data-side=top]:is([data-starting-style],[data-ending-style])]:[--m-be:0px]",
].join(" ");

// How long the surface takes to grow, and to fold back (the exit ratio of a popup).
const MORPH =
  "duration-(--ok-dur-modal) ease-(--ok-ease-out) group-data-[ending-style]/popup:duration-[calc(var(--ok-dur-modal)*var(--ok-popup-exit-ratio))]";

// The surface: the edge, the fill and the shadow of the popup, from the field's rectangle to the
// popup's. It is drawn under the panel and never takes a press.
const SKIN = [
  "ok-edge-contrast pointer-events-none absolute z-0 rounded-(--m-r) border border-(--ok-edge-overlay) bg-(--ok-surface-float) shadow-lg",
  "[inset-block-start:var(--m-bs)] [inset-block-end:var(--m-be)] [inset-inline-start:var(--m-is)] [inset-inline-end:var(--m-ie)]",
  "transition-[inset-block-start,inset-block-end,inset-inline-start,inset-inline-end,border-radius,box-shadow,border-color]",
  "group-data-[presentation=sheet]/popup:hidden",
  "group-data-[starting-style]/popup:shadow-none group-data-[ending-style]/popup:shadow-none",
  MORPH,
].join(" ");

// The panel holds the calendar at its final size and is clipped to the skin, so nothing in it is
// laid out again while the surface grows. The clip takes the four insets in the physical order, so
// the two inline ones swap in an Arabic page.
const PANEL = [
  "relative z-10 max-h-(--available-height) overflow-auto rounded-(--ok-radius-surface) p-(--ok-space-inset-sm) [--ok-radius-outer:var(--ok-radius-surface)] [--ok-inset:var(--ok-space-inset-sm)]",
  "[clip-path:inset(var(--m-bs)_var(--m-ie)_var(--m-be)_var(--m-is)_round_var(--m-r))]",
  "rtl:[clip-path:inset(var(--m-bs)_var(--m-is)_var(--m-be)_var(--m-ie)_round_var(--m-r))]",
  "group-data-[presentation=sheet]/popup:max-h-none group-data-[presentation=sheet]/popup:overflow-visible group-data-[presentation=sheet]/popup:rounded-none group-data-[presentation=sheet]/popup:[clip-path:none]",
  "transition-[clip-path]",
  MORPH,
].join(" ");

// What is inside the morph arrives a beat after the frame, out of a small blur, and leaves first
// and fast: the same order as `ok-morph-part`, written for a part whose popup holds the state.
const PART = [
  "transition-[opacity,filter] duration-(--ok-dur-swap-in) delay-(--ok-dur-morph-delay) ease-(--ok-ease-out)",
  "group-data-[starting-style]/popup:opacity-0 group-data-[starting-style]/popup:blur-(--ok-morph-blur)",
  "group-data-[ending-style]/popup:opacity-0 group-data-[ending-style]/popup:blur-(--ok-morph-blur) group-data-[ending-style]/popup:delay-0 group-data-[ending-style]/popup:duration-(--ok-dur-morph-out)",
].join(" ");

// A preset is a ghost row on the row ladder, the height, text and side padding of the rung the field
// reads (`rowSize()`). It rounds by what is left of the panel's corner (`rounded-inner`). The chosen
// one (`aria-pressed`) steps a fill deeper with its label at weight 500 and shows a check, so it is
// told apart without color; it is never an inverted block.
const PRESET = [
  "group/preset ok-press ok-hover ok-focus-ring ok-text flex w-full items-center justify-between rounded-inner border-0 bg-transparent py-(--ok-space-stack-xs) text-start text-foreground",
  "[--ok-hover-overlay:var(--ok-hover-quiet)] [--ok-press-overlay:var(--ok-press-quiet)]",
  "aria-pressed:bg-(--ok-fill-2) aria-pressed:font-medium",
].join(" ");

type DatePickerProps = {
  /** `"single"` chooses one date. `"range"` chooses a start and an end, with a field for each. */
  mode?: "single" | "range";
  /** An ISO date, or `[start, end]` in range mode, or `null`. It is `null` until the text is a date
   * that can be chosen. Use it with `onValueChange` to hold it yourself. */
  value?: DatePickerValue;
  defaultValue?: DatePickerValue;
  /** Called with the date when one is chosen in the calendar, or typed and then confirmed with Enter
   * or by leaving the field. */
  onValueChange?: (value: DatePickerValue) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Whether choosing a date, or the end of a range, closes the calendar. */
  closeOnSelect?: boolean;
  /** How the calendar opens: `"popover"` below the field, `"sheet"` up from the bottom of the
   * screen, or `"auto"` (the default), a sheet on a small touch screen and a popover elsewhere. */
  presentation?: "auto" | "popover" | "sheet";
  /** Shortcuts in the calendar: `true` for the built-in ones (today and tomorrow, or the last days
   * and months for a range), or your own list of `{ label, value }`. */
  presets?: boolean | DatePreset[];
  /** A button that empties the field, shown while it holds something. */
  clearable?: boolean;
  /** Months shown side by side. A range shows two by default. */
  months?: number;
  /** A month select and a year select in the calendar, to jump far. */
  selects?: boolean;
  /** The earliest date that can be chosen or typed. */
  min?: string;
  /** The latest date that can be chosen or typed. */
  max?: string;
  /** Dates that cannot be chosen: dates, `{ from, to }`, `{ weekday }`, `{ before }`, `{ after }`, a
   * function, or a list. */
  unavailable?: DateMatchers;
  /** The fewest days a range can span, counting both ends. */
  minDays?: number;
  /** The most days a range can span, counting both ends. */
  maxDays?: number;
  /** Whether a range may hold unavailable dates between its ends. */
  allowUnavailable?: boolean;
  /** The language of the date it writes and of the calendar. Defaults to the page's. */
  locale?: string;
  /** The first day of the week, 0 for Sunday. Defaults to the language's. */
  weekStartsOn?: number;
  /** The date counted as today. Defaults to today. */
  today?: string;
  timeZone?: string;
  pageBy?: "month" | "page";
  /** Height from the control tokens, level with an Input and a Button. */
  size?: Size;
  /** How the field looks: `soft` (default), a fill with no edge, or `bare`, with no box. */
  variant?: FlatVariant;
  /** Shows the soft focus halo around the field while a part has the focus. Off by default, as on an `Input`. */
  focusRing?: boolean;
  /** A `bare` field only: a thin line under the text while it has the keyboard focus, in the mark
   * color. Without it a bare field shows nothing but the caret. Means nothing on `soft`. */
  focusLine?: boolean;
  fullWidth?: boolean;
  /** Marks the date wrong: the fill turns red and the field shakes once. */
  invalid?: boolean;
  /** The fill takes the color of success. */
  success?: boolean;
  /** A spinner at the end, while the date is checked. */
  loading?: boolean;
  /** Why the date is wrong, under the field, tied to it and read out as an alert. It replaces the
   * message the field writes itself. */
  error?: React.ReactNode;
  /** The name the date is sent under. A range sends both ends under it unless `startName` and
   * `endName` are set. */
  name?: string;
  startName?: string;
  endName?: string;
  form?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  id?: string;
  className?: string;
  /** The name of the field, or of the start in a range. */
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  /** The name of the end field of a range. */
  endLabel?: string;
};

function Parts({
  segments,
}: {
  segments: React.ComponentProps<typeof DateInputSegment>["segment"][];
}) {
  return (
    <span dir="ltr" className="flex items-center">
      {segments.map((segment) => (
        <DateInputSegment key={segment.key} segment={segment} className={DATE_SEGMENT} />
      ))}
    </span>
  );
}

function Presets({
  presets,
  mode,
  today,
  size,
}: {
  presets: true | DatePreset[];
  mode: "single" | "range";
  today?: string;
  size: Size;
}) {
  const messages = useMessages();
  const row = rowSize(fieldStep(size));
  const list = presets === true ? defaultPresets(messages, mode, today ?? todayISO()) : presets;
  return (
    <div
      role="group"
      aria-label={messages.datePresets}
      className="flex min-w-32 flex-col gap-(--ok-space-stack-xs) border-e border-border pe-(--ok-space-inset-sm)"
    >
      {list.map((preset) => (
        <DatePickerPreset
          key={preset.label}
          value={preset.value as DatePickerValue}
          className={cn(PRESET, row.height, row.px, row.gap, row.icon, row.text)}
        >
          {preset.label}
          <Icon
            icon={CheckIcon}
            aria-hidden
            className="hidden shrink-0 group-aria-pressed/preset:block"
          />
        </DatePickerPreset>
      ))}
    </div>
  );
}

/**
 * A date typed or chosen from a calendar. The field takes the date as a person writes it, in the
 * order of the language, and a button opens a calendar below it, or up from the bottom of the
 * screen on a small touch screen. `mode="range"` chooses a start and an end, with a field for each
 * and two months side by side. The value is an ISO date, `"2026-11-02"`, or `[start, end]`. It is
 * built on the Date Picker of UI SDK.
 */
function DatePicker({
  mode = "single",
  value,
  defaultValue,
  onValueChange,
  open,
  defaultOpen,
  onOpenChange,
  closeOnSelect,
  presentation = "auto",
  presets,
  clearable,
  months,
  selects,
  min,
  max,
  unavailable,
  minDays,
  maxDays,
  allowUnavailable,
  locale,
  weekStartsOn,
  today,
  timeZone,
  pageBy,
  size = "default",
  variant: ownVariant,
  focusRing: ownRing,
  focusLine = false,
  fullWidth,
  invalid,
  success,
  loading,
  error,
  name,
  startName,
  endName,
  form,
  required,
  disabled,
  readOnly,
  id,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  "aria-describedby": ariaDescribedby,
  endLabel,
}: DatePickerProps) {
  const { variant, focusRing } = useFlatFieldLook({ variant: ownVariant, focusRing: ownRing });
  const messages = useMessages();
  const language = useLocale();
  const errorId = React.useId();
  const [shell, setShell] = React.useState<HTMLElement | null>(null);
  const range = mode === "range";
  const shown = months ?? (range ? 2 : 1);
  const written = locale ?? (language === "ar" ? "ar" : "en");
  const [inner, setInner] = React.useState<DatePickerValue>(defaultValue ?? null);
  const current = value !== undefined ? value : inner;
  // A range is typed one end at a time, so an end that is typed before the other is kept here until
  // both are whole and the range can be a value.
  const [edges, setEdges] = React.useState<[string | null, string | null]>(
    Array.isArray(defaultValue) ? defaultValue : [null, null],
  );
  const pair: [string | null, string | null] = Array.isArray(current)
    ? current
    : edges[0] && edges[1]
      ? [null, null]
      : edges;
  const push = (next: DatePickerValue) => {
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };
  const edit = (index: 0 | 1, typed: string | null) => {
    const next: [string | null, string | null] = index === 0 ? [typed, pair[1]] : [pair[0], typed];
    setEdges(next);
    push(next[0] && next[1] ? [next[0], next[1]] : null);
  };
  const limits = { min, max, unavailable, locale: written };
  const mark = (extra?: boolean) => ({
    "data-invalid": invalid || Boolean(error) || extra ? "" : undefined,
    "data-valid": success && !invalid && !error ? "" : undefined,
  });

  return (
    <DatePickerPrimitive
      mode={mode}
      value={current}
      onValueChange={(next) => {
        setEdges(Array.isArray(next) ? next : [null, null]);
        push(next);
      }}
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={(next) => onOpenChange?.(next)}
      closeOnSelect={closeOnSelect}
      presentation={presentation}
      months={shown}
      pageBy={pageBy}
      min={min}
      max={max}
      unavailable={unavailable}
      minDays={minDays}
      maxDays={maxDays}
      allowUnavailable={allowUnavailable}
      locale={locale}
      weekStartsOn={weekStartsOn}
      today={today}
      timeZone={timeZone}
      name={name}
      startName={startName}
      endName={endName}
      form={form}
      required={required}
      disabled={disabled}
      readOnly={readOnly}
      id={id}
      className={cn(
        "flex flex-col gap-(--ok-space-stack-xs)",
        fullWidth ? "w-full" : "w-fit",
        className,
      )}
    >
      {(state) => {
        const problem =
          !range && typeof state.value === "string"
            ? dateProblem(state.value, { min, max, unavailable })
            : null;
        const wrong = problem !== null;
        const auto =
          problem === "before" && min
            ? messages.dateBefore(formatDate(min, written))
            : problem === "after" && max
              ? messages.dateAfter(formatDate(max, written))
              : problem === "unavailable"
                ? messages.dateUnavailable
                : null;
        const message = error ?? auto;
        return (
          <>
            <div
              ref={setShell}
              data-slot="date-picker-field"
              className={fieldClass({
                size,
                variant,
                focusRing,
                focusLine,
                width: fullWidth ? "w-full" : range ? "w-88" : "w-60",
              })}
            >
              {range ? (
                <>
                  <DateInput
                    {...limits}
                    value={pair[0]}
                    onValueChange={(typed) => edit(0, typed)}
                    disabled={disabled}
                    readOnly={readOnly}
                    aria-label={ariaLabel ?? (ariaLabelledby ? undefined : messages.startDate)}
                    aria-labelledby={ariaLabelledby}
                    aria-describedby={
                      cn(ariaDescribedby, message ? errorId : undefined) || undefined
                    }
                    className={PARTS}
                    {...mark(wrong)}
                  >
                    {({ segments }) => <Parts segments={segments} />}
                  </DateInput>
                  <span
                    aria-hidden="true"
                    className="mx-(--ok-space-stack-xs) shrink-0 self-center text-muted-foreground"
                  >
                    –
                  </span>
                  <DateInput
                    {...limits}
                    value={pair[1]}
                    onValueChange={(typed) => edit(1, typed)}
                    disabled={disabled}
                    readOnly={readOnly}
                    aria-label={endLabel ?? messages.endDate}
                    className={PARTS}
                    {...mark(wrong)}
                  >
                    {({ segments }) => <Parts segments={segments} />}
                  </DateInput>
                </>
              ) : (
                <DateInput
                  {...limits}
                  value={typeof current === "string" ? current : null}
                  onValueChange={(typed) => push(typed)}
                  disabled={disabled}
                  readOnly={readOnly}
                  aria-label={ariaLabel ?? (ariaLabelledby ? undefined : messages.dateLabel)}
                  aria-labelledby={ariaLabelledby}
                  aria-describedby={cn(ariaDescribedby, message ? errorId : undefined) || undefined}
                  className={PARTS}
                  {...mark(wrong)}
                >
                  {({ segments }) => <Parts segments={segments} />}
                </DateInput>
              )}
              <span
                className={cn(
                  "ms-auto flex shrink-0 items-center gap-(--ok-space-stack-xs)",
                  variant === "soft" && END_ROOM,
                )}
              >
                {loading ? (
                  <Loader
                    aria-hidden
                    size="sm"
                    className="[--ok-loader-size:var(--ok-date-picker-icon)]"
                  />
                ) : null}
                {clearable && !disabled && !readOnly ? (
                  <DatePickerClear
                    aria-label={messages.clearDate}
                    render={<Button type="button" variant="ghost" size={BUTTON[size]} />}
                    className={cn(END_BUTTON, "data-empty:hidden")}
                  >
                    <Icon icon={CloseIcon} />
                  </DatePickerClear>
                ) : null}
                <DatePickerTrigger
                  aria-label={messages.chooseDate}
                  render={<Button type="button" variant="ghost" size={BUTTON[size]} />}
                  className={END_BUTTON}
                >
                  <Icon icon={CalendarIcon} />
                </DatePickerTrigger>
              </span>
            </div>
            {message ? (
              <p id={errorId} role="alert" className="text-sm text-destructive">
                {message}
              </p>
            ) : null}
            <DatePickerContent
              anchor={shell}
              align="start"
              sideOffset={6}
              collisionPadding={8}
              aria-label={messages.calendarLabel}
              className={POPUP}
            >
              <span aria-hidden="true" data-slot="date-picker-skin" className={SKIN} />
              <div data-slot="date-picker-panel" className={PANEL}>
                <div
                  className={cn(
                    "flex gap-(--ok-space-stack-md) group-data-[presentation=sheet]/popup:justify-center",
                    PART,
                  )}
                >
                  {presets ? (
                    <Presets presets={presets} mode={mode} today={today} size={size} />
                  ) : null}
                  <CalendarBody months={shown} selects={selects} glide={!range} />
                </div>
              </div>
            </DatePickerContent>
          </>
        );
      }}
    </DatePickerPrimitive>
  );
}

export { DatePicker };
export type { DatePickerProps, DatePreset };
