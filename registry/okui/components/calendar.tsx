// SPDX-License-Identifier: Apache-2.0
"use client";

import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import {
  Calendar as CalendarPrimitive,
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
} from "@ui-sdk/react/calendar";
import * as React from "react";

import { buttonVariants } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { useMessages } from "@/hooks/okui/use-messages";
import { cn } from "@/lib/utils";

type CalendarSize = "sm" | "default" | "lg";

// The side of a day and of a weekday column. A day is a square, so a stretch of days in a range
// meets at the edges with no gap.
const SIZE: Record<CalendarSize, { day: string; head: string }> = {
  sm: { day: "size-8 text-[0.8rem]", head: "w-8" },
  default: { day: "size-9 text-sm", head: "w-9" },
  lg: { day: "size-11 text-base", head: "w-11" },
};

const DAY = [
  "ok-focus-ring relative table-cell cursor-pointer select-none rounded-(--ok-radius-control) bg-transparent p-0 text-center align-middle font-normal tabular-nums text-foreground",
  "transition-colors duration-(--ok-dur-hover) ease-(--ok-ease-out)",
  "hover:bg-accent hover:text-accent-foreground",
  // Today has a dot under its number, in the color of the text, so it shows on a chosen day too.
  "data-today:font-semibold data-today:after:absolute data-today:after:inset-x-0 data-today:after:bottom-1 data-today:after:mx-auto data-today:after:size-1 data-today:after:rounded-full data-today:after:bg-current data-today:after:content-['']",
  "data-outside:text-muted-foreground",
  "data-selected:bg-primary data-selected:text-primary-foreground data-selected:hover:bg-primary data-selected:hover:text-primary-foreground",
  "data-unavailable:text-muted-foreground data-unavailable:line-through",
  "data-disabled:cursor-not-allowed data-disabled:opacity-40 data-disabled:hover:bg-transparent",
  // A range is one band: its middle is the soft fill, its ends are chosen days with the corners
  // that face outward rounded and the ones that face the band square.
  "data-range-middle:data-selected:rounded-none data-range-middle:data-selected:bg-accent data-range-middle:data-selected:text-accent-foreground data-range-middle:data-selected:hover:bg-accent",
  "data-range-start:rounded-e-none data-range-end:rounded-s-none data-range-start:data-range-end:rounded-(--ok-radius-control)",
  "data-preview:bg-accent/60 data-preview:rounded-none",
].join(" ");

const NAV = (size: CalendarSize) =>
  buttonVariants({ variant: "ghost", size: size === "lg" ? "icon" : "icon-sm" });

const SELECT =
  "ok-text ok-focus-ring h-8 rounded-(--ok-radius-control-sm) border border-[color:var(--border-strong,var(--border))] bg-background px-2 text-sm text-foreground";

type BodyProps = {
  /** How many months are shown side by side. It must match `months` on the calendar. */
  months?: number;
  /** Two selects, a month and a year, in place of the heading. */
  selects?: boolean;
  size?: CalendarSize;
  /** What a day shows, from its state. It shows its number by default. */
  renderDay?: (state: CalendarDayState) => React.ReactNode;
  className?: string;
};

/**
 * The header, the weekdays and the weeks of a calendar, without its root. It is what `Calendar`
 * renders, and what a Date Picker shows in its popup: both give it the UI SDK parts' context.
 */
function CalendarBody({ months = 1, selects, size = "default", renderDay, className }: BodyProps) {
  const messages = useMessages();
  const { day, head } = SIZE[size];
  return (
    <div data-slot="calendar-body" className={cn("flex flex-col gap-3", className)}>
      <div className="flex items-center gap-1">
        <CalendarPrevious aria-label={messages.previousMonth} className={NAV(size)}>
          <Icon icon={ArrowLeft01Icon} />
        </CalendarPrevious>
        {selects ? (
          <div className="flex flex-1 items-center justify-center gap-1.5">
            <CalendarMonthSelect aria-label={messages.monthLabel} className={SELECT} />
            <CalendarYearSelect aria-label={messages.yearLabel} className={SELECT} />
          </div>
        ) : (
          <CalendarHeading className="ok-text m-0 flex-1 text-center text-sm font-medium" />
        )}
        <CalendarNext aria-label={messages.nextMonth} className={NAV(size)}>
          <Icon icon={ArrowRight01Icon} />
        </CalendarNext>
      </div>
      <div className="flex items-start gap-4">
        {Array.from({ length: months }, (_, offset) => (
          <CalendarGrid
            key={offset}
            offset={offset}
            className="ok-text border-separate border-spacing-0 [&_td]:p-0 [&_th]:p-0"
          >
            <CalendarWeekdays>
              {(index) => (
                <CalendarWeekday
                  index={index}
                  className={cn(head, "h-8 text-xs font-normal text-muted-foreground")}
                />
              )}
            </CalendarWeekdays>
            <CalendarWeeks>
              {(cell) => (
                <CalendarDay value={cell.date} className={cn(DAY, day)}>
                  {renderDay}
                </CalendarDay>
              )}
            </CalendarWeeks>
          </CalendarGrid>
        ))}
      </div>
    </div>
  );
}

type CalendarProps = Omit<
  React.ComponentProps<typeof CalendarPrimitive>,
  "className" | "children" | "render" | "months"
> &
  Pick<BodyProps, "selects" | "size" | "renderDay"> & {
    /** How many months are shown side by side. */
    months?: number;
    className?: string;
  };

/**
 * A month on the page to choose a date from: one date, any number, or a range from a start to an
 * end. The value is an ISO date, `"2026-11-02"`, a list of them, or `[start, end]`. The arrow keys
 * move through the days, Page Up and Page Down move a month, and the names and the first day of
 * the week come from the language of the page. It is built on the Calendar of UI SDK.
 */
function Calendar({ months = 1, selects, size, renderDay, className, ...props }: CalendarProps) {
  return (
    <CalendarPrimitive
      months={months}
      className={cn("ok-text w-fit text-foreground", className)}
      {...props}
    >
      <CalendarBody months={months} selects={selects} size={size} renderDay={renderDay} />
    </CalendarPrimitive>
  );
}

export { Calendar, CalendarBody };
export type { CalendarProps, CalendarSize, CalendarDayState };
