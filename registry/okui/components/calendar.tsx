// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  Calendar as CalendarPrimitive,
  createCalendarController,
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarMonthSelect,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
  CalendarYearSelect,
  type CalendarDayState,
  type CalendarSelectState,
} from "@ui-sdk/react/calendar";
import * as React from "react";

import { Button, buttonVariants } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Select, SelectContent, SelectTrigger } from "@/components/okui/select";
import { useFieldLook, type FieldVariant } from "@/hooks/okui/use-field-look";
import { CONTROL_FOCUS_INSET, SURFACE_LOOK, SURFACE_DEPTH } from "@/lib/okui/look-maps";
import { useLocale, useMessages } from "@/hooks/okui/use-messages";
import type { CalendarSystemName } from "@/lib/okui/calendar-system";
import { SIZE, SelectionGlide, dayMarks, type CalendarSize } from "@/lib/okui/calendar-look";
import { useSelectFeedback } from "@/lib/okui/feedback";
import { ChevronLeftIcon } from "@/lib/okui/icons/chevron-left";
import { ChevronRightIcon } from "@/lib/okui/icons/chevron-right";
import { cn } from "@/lib/utils";

// The calendars of other systems are drawn by DayPicker, from a file and a package that load only
// when `calendar` names one, so a Gregorian calendar carries none of it.
const CalendarSystem = React.lazy(() => import("@/lib/okui/calendar-system"));

const DAY = (glide: boolean, look: FieldVariant) =>
  cn(
    CONTROL_FOCUS_INSET[look],
    "relative table-cell cursor-pointer select-none rounded-(--ok-radius-control-lg) border-2 border-transparent bg-transparent bg-clip-padding p-0 text-center align-middle font-normal tabular-nums text-foreground",
    "transition-colors duration-(--ok-dur-hover) ease-(--ok-ease-out)",
    "hover:bg-accent hover:text-accent-foreground",
    // The figures sit about a pixel right of their box's middle, so the dot of today moves by that to
    // sit under them.
    "data-today:after:translate-x-px",
    dayMarks(glide),
    "data-unavailable:text-muted-foreground data-unavailable:line-through",
    // A range is one band: its middle is the soft fill, its ends are chosen days with the corners
    // that face outward rounded and the ones that face the band square. Every day has a clear 2px edge
    // so two chosen days never touch; the band drops it on the sides that face the band.
    "data-range-middle:data-selected:rounded-none data-range-middle:data-selected:bg-accent data-range-middle:data-selected:text-accent-foreground data-range-middle:data-selected:hover:bg-accent",
    "data-range-middle:border-x-0 data-range-start:border-e-0 data-range-end:border-s-0 data-preview:not-data-range-start:not-data-range-end:border-x-0 data-range-start:rounded-e-none data-range-end:rounded-s-none data-range-start:data-range-end:rounded-(--ok-radius-control-lg)",
    // The days a range would cover as the pointer moves are the band only: the two ends keep what a chosen
    // end has, the fill and the rounded outer corners, as the radius setting gives them.
    "data-preview:not-data-range-start:not-data-range-end:bg-accent/60 data-preview:not-data-range-start:not-data-range-end:rounded-none",
  );

const NAV = (size: CalendarSize) =>
  buttonVariants({ variant: "ghost", size: size === "lg" ? "icon" : "icon-sm" });

// The two selects are OKUI Selects. The month is a plain one, and the year is a combobox you can
// type in, since its list runs to dozens. Each sits over the UI SDK's own select, which stays in the
// page out of sight as the one that holds the state and takes the change.
const HIDDEN = "sr-only";

// The month grows with its name: a long one (September, a Hijri month) is not cut, and the floor
// keeps a short one from making the header jump. The year is an input with no width of its own, so
// it gets four digits and a chevron at the size of the text.
const SELECT_WIDTH = (size: CalendarSize, combobox?: boolean) =>
  combobox ? (size === "lg" ? "w-[5.5rem]" : "w-[4.5rem]") : "w-auto min-w-[6.5rem]";

type BodyProps = {
  /** How many months are shown side by side. It must match `months` on the calendar. */
  months?: number;
  /** Two selects, a month and a year, in place of the heading. On for one month, off for several. */
  selects?: boolean;
  size?: CalendarSize;
  /**
   * Fills the width it is given: the days share it equally and keep their height. On by default
   * on `Calendar`; `false` makes it as wide as its days.
   */
  fullWidth?: boolean;
  /** What a day shows, from its state. It shows its number by default. */
  renderDay?: (state: CalendarDayState) => React.ReactNode;
  /**
   * One circle under the chosen day that glides to the next one. For a single date only: a range
   * and a list of dates fill their days. Off by default here, on in `Calendar` when it chooses one.
   */
  glide?: boolean;
  /** The look the days draw their keyboard focus in. Left out, it is the look around the body. */
  look?: FieldVariant;
  /** A button that brings the month of today into view, written "Today". Left out when absent. */
  onToday?: () => void;
  className?: string;
};

function CalendarSelect({
  attrs,
  state,
  label,
  combobox,
  size,
}: {
  attrs: React.ComponentProps<"select">;
  state: CalendarSelectState;
  label: string;
  combobox?: boolean;
  size: CalendarSize;
}) {
  const box = React.useRef<HTMLSpanElement | null>(null);
  const items = React.useMemo(
    () =>
      state.options.map((option) => ({
        value: String(option.value),
        label: option.label,
        disabled: option.disabled,
      })),
    [state.options],
  );
  return (
    <span ref={box} className="contents">
      <select {...attrs} className={HIDDEN} tabIndex={-1} aria-hidden="true" />
      <Select
        combobox={combobox}
        autoHighlight={combobox ? "selected" : undefined}
        size={size === "lg" ? "sm" : "xs"}
        items={items}
        value={String(state.value)}
        disabled={state.disabled}
        onValueChange={(next: string | null) => {
          const element = box.current?.querySelector("select");
          if (!element || next === null) return;
          element.value = next;
          element.dispatchEvent(new Event("change", { bubbles: true }));
        }}
      >
        <SelectTrigger aria-label={label} className={SELECT_WIDTH(size, combobox)} />
        <SelectContent className="min-w-0" />
      </Select>
    </span>
  );
}

/**
 * The header, the weekdays and the weeks of a calendar, without its root. It is what `Calendar`
 * renders, and what a Date Picker shows in its popup: both give it the UI SDK parts' context.
 */
function CalendarBody({
  months = 1,
  selects = months === 1,
  size = "default",
  fullWidth = false,
  renderDay,
  glide = false,
  look: ownLook,
  onToday,
  className,
}: BodyProps) {
  const messages = useMessages();
  const { variant: ambient } = useFieldLook({});
  const look = ownLook ?? ambient;
  // Full width drops the width of a day and of a weekday: the table is fixed, so its seven columns
  // are equal, and only the height stays.
  const { day, head } = fullWidth ? { day: SIZE[size].row, head: "" } : SIZE[size];
  return (
    <div data-slot="calendar-body" className={cn("flex flex-col gap-4", className)}>
      <div className="flex items-center gap-1">
        {selects ? (
          <div className="flex flex-1 items-center justify-start gap-2">
            <CalendarMonthSelect
              aria-label={messages.monthLabel}
              render={(attrs, state) => (
                <CalendarSelect
                  attrs={attrs}
                  state={state}
                  label={messages.monthLabel}
                  size={size}
                />
              )}
            />
            <CalendarYearSelect
              aria-label={messages.yearLabel}
              render={(attrs, state) => (
                <CalendarSelect
                  attrs={attrs}
                  state={state}
                  label={messages.yearLabel}
                  size={size}
                  combobox
                />
              )}
            />
          </div>
        ) : (
          <CalendarHeading className="ok-text m-0 flex-1 text-start text-base font-medium" />
        )}
        {onToday ? (
          <Button
            variant="ghost"
            size={size === "lg" ? "default" : "sm"}
            className="text-muted-foreground"
            onClick={onToday}
          >
            {messages.presetToday}
          </Button>
        ) : null}
        <CalendarPrevious aria-label={messages.previousMonth} className={NAV(size)}>
          <Icon icon={ChevronLeftIcon} />
        </CalendarPrevious>
        <CalendarNext aria-label={messages.nextMonth} className={NAV(size)}>
          <Icon icon={ChevronRightIcon} />
        </CalendarNext>
      </div>
      <SelectionGlide
        enabled={glide}
        className={cn("flex items-start gap-4", fullWidth && "w-full")}
      >
        {Array.from({ length: months }, (_, offset) => (
          <CalendarGrid
            key={offset}
            offset={offset}
            className={cn(
              "ok-text border-separate border-spacing-0 [&_td]:p-0 [&_th]:p-0",
              fullWidth && "w-full min-w-0 flex-1 table-fixed",
            )}
          >
            <CalendarWeekdays>
              {(index) => (
                // The names come from the Intl data of the runtime, and a server and a browser
                // can hold different data ("سبت" or "السبت"), so the text may differ at hydration.
                <CalendarWeekday
                  index={index}
                  suppressHydrationWarning
                  className={cn(head, "h-9 text-xs font-normal text-muted-foreground")}
                />
              )}
            </CalendarWeekdays>
            <CalendarWeeks>
              {(cell) => (
                // The label of a day is written by Intl too, and Node and a browser can place the
                // comma differently ("٣١ أكتوبر، ٢٠٢٦" or "٣١ أكتوبر ٢٠٢٦"), so it may differ at hydration.
                <CalendarDay
                  value={cell.date}
                  className={cn(DAY(glide, look), day)}
                  suppressHydrationWarning
                >
                  {renderDay}
                </CalendarDay>
              )}
            </CalendarWeeks>
          </CalendarGrid>
        ))}
      </SelectionGlide>
    </div>
  );
}

// The card the calendar sits on: as round as a surface, with room around the header and the days.
const SURFACE = "rounded-(--ok-radius-surface-lg) border p-4 text-card-foreground";

// Today as an ISO date, in the time zone the calendar counts by.
function todayIso(today?: string, timeZone?: string) {
  if (today) return today;
  return new Intl.DateTimeFormat("sv-SE", { timeZone }).format(new Date());
}

type CalendarProps = Omit<
  React.ComponentProps<typeof CalendarPrimitive>,
  "className" | "children" | "render" | "months"
> &
  Pick<BodyProps, "selects" | "size" | "fullWidth" | "renderDay"> & {
    /** How many months are shown side by side. */
    months?: number;
    /**
     * The calendar system: `"gregorian"` (default, from UI SDK), or `"hijri"`, `"persian"`,
     * `"buddhist"`, `"ethiopic"` or `"hebrew"`, drawn by DayPicker. Values stay ISO dates in the
     * Gregorian calendar. A system supports `mode`, `value`, `defaultValue`, `onValueChange`,
     * `month`, `defaultMonth`, `onMonthChange`, `months`, `selects`, `min`, `max`, `disabled`,
     * `readOnly`, `size`, `locale`, `weekStartsOn`, `fixedWeeks`, `showOutsideDays`, `today` and
     * `timeZone`.
     */
    calendar?: "gregorian" | CalendarSystemName;
    /** Drops the card: its border, fill and padding, for a calendar that sits in one of your own. */
    bare?: boolean;
    /**
     * The look of the card: `outline` (an edge), `soft` (no edge, a deeper shadow) or `bare` (no
     * box, the padding stays). Left out, it takes the look of the nearest `FieldLookProvider`.
     */
    variant?: FieldVariant;
    className?: string;
  };

/**
 * A month on the page to choose a date from: one date, any number, or a range from a start to an
 * end. The value is an ISO date, `"2026-11-02"`, a list of them, or `[start, end]`. The arrow keys
 * move through the days, Page Up and Page Down move a month, and the names and the first day of
 * the week come from the language of the page. It is built on the Calendar of UI SDK.
 */
function Calendar({
  months = 1,
  selects = false,
  size,
  fullWidth = true,
  renderDay,
  calendar = "gregorian",
  fixedWeeks = true,
  bare = false,
  variant,
  className,
  ...props
}: CalendarProps) {
  const language = useLocale();
  const { variant: look, depth } = useFieldLook({ variant });
  const [own] = React.useState(() => createCalendarController());
  const surface = bare ? undefined : cn(SURFACE, SURFACE_LOOK[look], depth && SURFACE_DEPTH[look]);
  // Choosing a day answers with a sound if the page has a provider.
  const handleValueChange = useSelectFeedback(
    props.onValueChange as ((...args: unknown[]) => unknown) | undefined,
  ) as never;
  if (calendar !== "gregorian") {
    // Names, digits and direction follow `locale`, or the language of the page.
    const rest = props as Record<string, unknown>;
    return (
      <React.Suspense
        fallback={
          <div
            className={cn("min-h-72", fullWidth ? "w-full min-w-80" : "w-64", surface, className)}
          />
        }
      >
        <CalendarSystem
          {...rest}
          onValueChange={handleValueChange}
          system={calendar}
          months={months}
          selects={selects}
          size={size}
          fullWidth={fullWidth}
          fixedWeeks={fixedWeeks}
          look={look}
          locale={typeof rest.locale === "string" ? rest.locale : language}
          className={cn(surface, className)}
        />
      </React.Suspense>
    );
  }
  const controller = props.controller ?? own;
  const choosesOne = props.mode === undefined || props.mode === "single";
  return (
    <CalendarPrimitive
      months={months}
      fixedWeeks={fixedWeeks}
      controller={controller}
      className={cn(
        "ok-text text-foreground",
        fullWidth ? "w-full min-w-80" : "w-fit",
        surface,
        className,
      )}
      {...props}
      onValueChange={handleValueChange}
    >
      <CalendarBody
        months={months}
        selects={selects}
        size={size}
        fullWidth={fullWidth}
        renderDay={renderDay}
        glide={choosesOne}
        look={look}
        onToday={() => controller.focus(todayIso(props.today, props.timeZone))}
      />
    </CalendarPrimitive>
  );
}

export { Calendar, CalendarBody };
export type { CalendarProps, CalendarSize, CalendarDayState };
