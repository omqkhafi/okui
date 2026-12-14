// SPDX-License-Identifier: Apache-2.0
"use client";

import { Nav as DayPickerNav, useDayPicker, type DayPickerProps } from "@daypicker/react";
import * as React from "react";

import { Button, buttonVariants } from "@/components/okui/button";
import type { FieldVariant } from "@/hooks/okui/use-field-look";
import { useMessages } from "@/hooks/okui/use-messages";
import { SIZE, SelectionGlide, dayMarks } from "@/lib/okui/calendar-look";
import { CONTROL_FOCUS_INSET } from "@/lib/okui/look-maps";
import { cn } from "@/lib/utils";

// The calendars of other systems, drawn by DayPicker (https://daypicker.dev), which the UI SDK
// Calendar has no counterpart for: it is Gregorian only. `Calendar` loads this file only when its
// `calendar` prop names one, and each system's package only when that system is shown, so a page
// that stays Gregorian carries none of it. Dates stay ISO strings in the Gregorian calendar, as in
// `Calendar`: the system changes what is drawn and spoken, not what is stored.

type CalendarSystemName = "hijri" | "persian" | "buddhist" | "ethiopic" | "hebrew";
type CalendarSize = "sm" | "default" | "lg";
type Mode = "single" | "multiple" | "range";
type Value = string | string[] | [string, string] | null | undefined;

type CalendarSystemProps = {
  system: CalendarSystemName;
  mode?: Mode;
  value?: Value;
  defaultValue?: Value;
  onValueChange?: (value: string | string[] | [string, string] | null) => void;
  /** The month shown, as an ISO date in it, like `"2026-11-12"`; `"2026-11"` is its first day. */
  month?: string;
  defaultMonth?: string;
  onMonthChange?: (month: string) => void;
  months?: number;
  /** A month select and a year select in place of the heading. */
  selects?: boolean;
  min?: string;
  max?: string;
  disabled?: boolean;
  readOnly?: boolean;
  size?: CalendarSize;
  /** Fills the width it is given: the days share it equally and keep their height. On by default. */
  fullWidth?: boolean;
  /** The look the days draw their keyboard focus in. */
  look?: FieldVariant;
  /** `"en"` writes names and digits in English; any other keeps the system's own language. */
  locale?: string;
  dir?: "ltr" | "rtl";
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  fixedWeeks?: boolean;
  showOutsideDays?: boolean;
  today?: string;
  timeZone?: string;
  className?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
};

// ---- ISO strings and Dates ---------------------------------------------------------------------

const pad = (value: number) => String(value).padStart(2, "0");
const toIso = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

function fromIso(value: string): Date {
  const [year = 1970, month = 1, day = 1] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

// A month of another system does not begin on the first of a Gregorian month, so the month shown is
// the ISO date of its first day, `"2026-11-12"`: `"2026-11"` is read as the first of that month.
// Cutting it to the Gregorian month would put the calendar back on the month before.
const fromMonth = (value: string) => fromIso(value.length <= 7 ? `${value}-01` : value);

// ---- The look ---------------------------------------------------------------------------------

// The cell carries the look and the button inside fills it, so a range is one band: the cell reads
// its state from the `data-*` marks DayPicker puts on it, and the range ends from their classes.
const DAY = (glide: boolean) =>
  cn(
    "group/day relative p-0 text-center align-middle tabular-nums",
    "rounded-(--ok-radius-control-lg) border-2 border-transparent bg-clip-padding transition-colors duration-(--ok-dur-hover) ease-(--ok-ease-out)",
    "hover:bg-accent hover:text-accent-foreground",
    dayMarks(glide),
  );

const DAY_BUTTON =
  "size-full cursor-pointer rounded-[inherit] border-0 bg-transparent p-0 font-[inherit] text-inherit disabled:cursor-not-allowed";

function classNamesFor(
  size: CalendarSize,
  selects: boolean,
  months: number,
  fullWidth: boolean,
  glide: boolean,
  look: FieldVariant,
) {
  const { day, row, head } = SIZE[size];
  return {
    root: cn("ok-text text-foreground", fullWidth ? "w-full" : "w-fit"),
    months: cn("relative flex gap-4", fullWidth ? "flex-nowrap" : "flex-wrap"),
    month: cn("flex flex-col gap-4", fullWidth && "min-w-0 flex-1"),
    month_caption: "flex h-9 items-center justify-start",
    caption_label: cn(
      "text-base font-medium",
      selects && "flex items-center gap-1 text-xs [&_svg]:size-3.5",
    ),
    // The nav is the Today button and the two arrows, at the end of the header; it is out of the
    // flow, so a caption of several months keeps its place.
    nav: "",
    button_previous: buttonVariants({
      variant: "ghost",
      size: size === "lg" ? "icon" : "icon-sm",
    }),
    button_next: buttonVariants({ variant: "ghost", size: size === "lg" ? "icon" : "icon-sm" }),
    chevron: "size-4 fill-current",
    dropdowns: "flex items-center justify-center gap-2",
    dropdown_root: cn(
      "relative inline-flex h-(--ok-control-xs) items-center rounded-(--ok-radius-control-xs) bg-secondary px-2 hover:bg-secondary/70",
      "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--ok-ring-color) contrast-more:has-focus-visible:outline-[color-mix(in_oklab,var(--ok-ring-color)_15%,var(--foreground))]",
    ),
    dropdown: "absolute inset-0 size-full cursor-pointer opacity-0",
    month_grid: cn("ok-text border-separate border-spacing-0", fullWidth && "w-full table-fixed"),
    weekdays: "",
    weekday: cn("h-9 p-0 text-xs font-normal text-muted-foreground", !fullWidth && head),
    weeks: "",
    week: "",
    day: cn(DAY(glide), fullWidth ? row : day),
    day_button: cn(DAY_BUTTON, CONTROL_FOCUS_INSET[look]),
    range_start: "rounded-e-none border-e-0 data-selected:rounded-e-none data-selected:bg-primary",
    range_end: "rounded-s-none border-s-0 data-selected:rounded-s-none data-selected:bg-primary",
    range_middle:
      "rounded-none border-x-0 data-selected:bg-accent data-selected:text-accent-foreground data-selected:hover:bg-accent",
    hidden: "invisible",
  };
}

// ---- The systems ------------------------------------------------------------------------------

type SystemModule = {
  DayPicker: React.ComponentType<DayPickerProps>;
  enUS: NonNullable<DayPickerProps["locale"]>;
};

type PickerProps = DayPickerProps & { english?: boolean };

// One lazy component for each system: the package loads the first time that system is drawn, and
// the component picks the English locale of the same package when the page is English.
function system(load: () => Promise<SystemModule>) {
  return React.lazy(async () => {
    const loaded = await load();
    return {
      default: function Picker({ english, ...props }: PickerProps) {
        const Component = loaded.DayPicker;
        return english ? (
          <Component {...props} locale={loaded.enUS} numerals="latn" />
        ) : (
          <Component {...props} />
        );
      },
    };
  });
}

const PICKERS: Record<
  CalendarSystemName,
  React.LazyExoticComponent<React.ComponentType<PickerProps>>
> = {
  hijri: system(() => import("@daypicker/hijri") as Promise<SystemModule>),
  persian: system(() => import("@daypicker/persian") as Promise<SystemModule>),
  buddhist: system(() => import("@daypicker/buddhist") as Promise<SystemModule>),
  ethiopic: system(() => import("@daypicker/ethiopic") as Promise<SystemModule>),
  hebrew: system(() => import("@daypicker/hebrew") as Promise<SystemModule>),
};

// Languages that read from the right, for a page that sets none.
const RTL_LANGUAGES = ["ar", "fa", "he", "ur"];

function useControlled<T>(value: T | undefined, defaultValue: T) {
  const [own, setOwn] = React.useState<T>(defaultValue);
  return [value !== undefined ? value : own, setOwn] as const;
}

// The Today button, and the way to it: the month of today, in the system being drawn.
const TodayContext = React.createContext<{ date: Date; label: string } | null>(null);

function SystemNav(props: React.ComponentProps<typeof DayPickerNav>) {
  const { goToMonth } = useDayPicker();
  const today = React.useContext(TodayContext);
  const { className: _className, ...rest } = props;
  return (
    <div className="absolute end-0 top-0 z-10 flex h-9 items-center gap-1">
      {today ? (
        <Button
          variant="ghost"
          size="sm"
          className="text-muted-foreground"
          onClick={() => goToMonth(today.date)}
        >
          {today.label}
        </Button>
      ) : null}
      <DayPickerNav {...rest} className="flex items-center gap-1" />
    </div>
  );
}

function CalendarSystem({
  system: name,
  mode = "single",
  value,
  defaultValue,
  onValueChange,
  month,
  defaultMonth,
  onMonthChange,
  months = 1,
  selects = false,
  min,
  max,
  disabled = false,
  readOnly = false,
  size = "default",
  fullWidth = true,
  look = "outline",
  locale = "en",
  dir,
  weekStartsOn,
  fixedWeeks = true,
  showOutsideDays,
  today,
  timeZone,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
}: CalendarSystemProps) {
  const messages = useMessages();
  const [now] = React.useState(() => new Date());
  const thisYear = now.getFullYear();
  const Picker = PICKERS[name];
  const english = locale.toLowerCase().startsWith("en");
  const language = locale.toLowerCase().split("-")[0] ?? "en";

  const [picked, setPicked] = useControlled<Value>(value, defaultValue ?? null);
  // A range is held as it is chosen, one end at a time, and reported once both ends are there.
  const [draft, setDraft] = React.useState<{ from?: Date; to?: Date } | undefined>(undefined);
  // It opens on the month of the first date chosen, as `Calendar` does, else on this month.
  const first = [value, defaultValue].flat().find((entry) => typeof entry === "string");
  const [shown, setShown] = useControlled<string | undefined>(month, defaultMonth ?? first);

  const selected = React.useMemo(() => {
    if (mode === "multiple") return Array.isArray(picked) ? picked.map(fromIso) : [];
    if (mode === "range") {
      if (draft) return draft;
      return Array.isArray(picked) && picked.length === 2
        ? { from: fromIso(picked[0] as string), to: fromIso(picked[1] as string) }
        : undefined;
    }
    return typeof picked === "string" ? fromIso(picked) : undefined;
  }, [mode, picked, draft]);

  function commit(next: string | string[] | [string, string] | null) {
    setPicked(next);
    onValueChange?.(next);
  }

  function onSelect(next: unknown) {
    if (disabled || readOnly) return;
    if (mode === "multiple") {
      commit(((next as Date[] | undefined) ?? []).map(toIso));
    } else if (mode === "range") {
      const range = next as { from?: Date; to?: Date } | undefined;
      if (range?.from && range.to) {
        setDraft(undefined);
        commit([toIso(range.from), toIso(range.to)]);
      } else {
        setDraft(range);
      }
    } else {
      commit(next instanceof Date ? toIso(next) : null);
    }
  }

  const todayDate = today ? fromIso(today) : undefined;
  const glide = mode === "single";
  const year = todayDate?.getFullYear() ?? thisYear;
  const props: Record<string, unknown> = {
    mode,
    selected,
    onSelect,
    numberOfMonths: months,
    month: shown ? fromMonth(shown) : undefined,
    onMonthChange: (next: Date) => {
      setShown(toIso(next));
      onMonthChange?.(toIso(next));
    },
    captionLayout: selects ? "dropdown" : "label",
    startMonth: min ? fromMonth(min) : new Date(year - 100, 0),
    endMonth: max ? fromMonth(max) : new Date(year + 20, 11),
    disabled: [
      ...(disabled || readOnly ? [() => true] : []),
      ...(min ? [{ before: fromIso(min) }] : []),
      ...(max ? [{ after: fromIso(max) }] : []),
    ],
    weekStartsOn,
    fixedWeeks,
    showOutsideDays,
    today: todayDate,
    timeZone,
    dir: dir ?? (RTL_LANGUAGES.includes(language) ? "rtl" : "ltr"),
    classNames: classNamesFor(size, selects, months, fullWidth, glide, look),
    components: { Nav: SystemNav },
    animate: false,
    // The two buttons are named in the language of the page, as on `Calendar`.
    labels: { labelPrevious: () => messages.previousMonth, labelNext: () => messages.nextMonth },
  };

  return (
    <div
      data-slot="calendar"
      data-system={name}
      role={ariaLabel || ariaLabelledby ? "group" : undefined}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledby}
      className={cn(fullWidth ? "w-full min-w-80" : "w-fit", className)}
    >
      <TodayContext value={{ date: todayDate ?? now, label: messages.presetToday }}>
        <SelectionGlide enabled={glide}>
          <Picker {...(props as unknown as DayPickerProps)} english={english} />
        </SelectionGlide>
      </TodayContext>
    </div>
  );
}

export default CalendarSystem;
export type { CalendarSystemName, CalendarSystemProps };
