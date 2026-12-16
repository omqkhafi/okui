// SPDX-License-Identifier: Apache-2.0
"use client";

import { Radio, RadioGroup } from "@ui-sdk/react/radio";
import * as React from "react";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { useLocale, useMessages } from "@/hooks/okui/use-messages";
import { feedbackSource, useFeedback } from "@/lib/okui/feedback";
import { CheckIcon } from "@/lib/okui/icons/check";
import { ChevronLeftIcon } from "@/lib/okui/icons/chevron-left";
import { ChevronRightIcon } from "@/lib/okui/icons/chevron-right";
import { cn } from "@/lib/utils";

type SlotPickerSlot = {
  /** The time of day, `"10:00"`. */
  time: string;
  /** How many places are left. A time with none is shown as full and cannot be chosen. */
  available: number;
  /** How many places it had. With it the time draws a bar of what is left. */
  capacity?: number;
  disabled?: boolean;
};

type SlotPickerDay = {
  /** The day, an ISO date: `"2026-12-16"`. */
  date: string;
  slots: SlotPickerSlot[];
};

type SlotPickerProps = {
  /** The days to choose from, in order, each with its times. */
  days: SlotPickerDay[];
  /** The chosen time as the day and the time together, `"2026-12-16T10:00"`, or `null`. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  /** The day whose times are shown, an ISO date. It follows the value when there is one. */
  day?: string | null;
  defaultDay?: string | null;
  onDayChange?: (day: string) => void;
  /** How many days a page of the strip holds. */
  pageSize?: number;
  /** Submits the chosen time with a form, as `"2026-12-16T10:00"`. */
  name?: string;
  disabled?: boolean;
  /** The language of the day and month names. It is the language of the page by default. */
  locale?: string;
  className?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
};

// A day or a time is a tile the size of its content: a fill step (`--ok-fill-1`) and no edge. Hover
// washes it with the overlay, and the chosen one steps two deeper (`--ok-fill-3`) with its text at
// weight 500 and a mark first: a check in the corner of a time, a dot at the top of a day. It is
// never an inverted block (layer rule 6). Under more contrast the edge comes back.
const TILE = [
  "group/tile ok-text ok-focus-ring ok-press ok-hover relative flex min-w-0 flex-col items-center justify-center gap-(--ok-space-stack-xs)",
  "[--ok-hover-overlay:var(--ok-hover-quiet)] [--ok-press-overlay:var(--ok-press-quiet)]",
  "rounded-(--ok-radius-control) border border-transparent bg-(--ok-fill-1) p-(--ok-space-inset-xs) text-center text-foreground outline-transparent contrast-more:border-(--ok-edge)",
  "[--ok-edge:var(--border-strong,var(--border))]",
  "transition-[transform,background-color,border-color] duration-(--ok-dur-hover) ease-(--ok-ease-out)",
  "data-checked:bg-(--ok-fill-3) data-checked:font-medium",
  "data-disabled:pointer-events-none data-disabled:opacity-(--ok-disabled-opacity)",
].join(" ");

// The mark of the chosen tile. It is drawn always and shown only while the tile is chosen, so the
// tile does not change size. The check is the icon of the smallest control, in the corner; the dot
// is centered at the top, clear of the weekday, which a narrow day would reach with a corner check.
const CHECK =
  "pointer-events-none absolute top-(--ok-space-stack-xs) end-(--ok-space-stack-xs) hidden shrink-0 group-data-checked/tile:block";
const DOT =
  "pointer-events-none absolute inset-x-0 top-(--ok-space-stack-xs) mx-auto hidden size-1.5 rounded-full bg-foreground group-data-checked/tile:block";

const isOpen = (slot: SlotPickerSlot) => !slot.disabled && slot.available > 0;
const dayIsOpen = (day: SlotPickerDay) => day.slots.some(isOpen);
const asDate = (iso: string) => new Date(`${iso}T00:00:00Z`);

type Details = Parameters<NonNullable<React.ComponentProps<typeof RadioGroup>["onValueChange"]>>[1];

/**
 * A strip of days and, under it, the times of the chosen day, each with how many places it has
 * left. It is for booking a visit, a call or a table: a few days ahead at a glance, paged by
 * the arrows, and a time chosen in two steps. The value is the day and the time together,
 * `"2026-12-16T10:00"`. Both groups are radio groups, so each is one tab stop with arrow keys.
 */
function SlotPicker({
  days,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  day: dayProp,
  defaultDay,
  onDayChange,
  pageSize = 7,
  name,
  disabled = false,
  locale,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  "aria-describedby": ariaDescribedby,
}: SlotPickerProps) {
  const messages = useMessages();
  const language = useLocale();
  const tag = locale ?? language;
  const emit = useFeedback();
  const timesId = React.useId();

  const [ownValue, setOwnValue] = React.useState<string | null>(defaultValue);
  const value = valueProp !== undefined ? valueProp : ownValue;
  const [valueDate = null, valueTime = null] = value ? value.split("T") : [];
  const [ownDay, setOwnDay] = React.useState<string | null>(
    defaultDay ?? defaultValue?.split("T")[0] ?? null,
  );
  // A chosen time decides the day it is on; without one the day is the one last pressed.
  const day = dayProp !== undefined ? dayProp : (valueDate ?? ownDay);

  const size = Math.max(1, Math.floor(pageSize));
  const pages = Math.max(1, Math.ceil(days.length / size));
  const pageOf = (iso: string | null) => {
    const at = iso ? days.findIndex((entry) => entry.date === iso) : -1;
    return at < 0 ? null : Math.floor(at / size);
  };
  const [page, setPage] = React.useState(() => pageOf(day) ?? 0);
  // A day set from outside, by a value or a prop, brings its page into view. The arrows are the
  // person's own choice and are left alone: only a change of the day moves the page.
  const [shownDay, setShownDay] = React.useState(day);
  if (shownDay !== day) {
    setShownDay(day);
    const at = pageOf(day);
    if (at !== null) setPage(at);
  }
  const current = Math.min(page, pages - 1);
  // Which way the strip moved, so the days come in from that side. It is set only by a change of
  // page, so the first paint and a change of day alone keep still. `moved` is set once the person
  // has chosen a day: until then the times do not animate in, and a day set from outside never does.
  const [flow, setFlow] = React.useState<"earlier" | "later" | undefined>(undefined);
  const [shownPage, setShownPage] = React.useState(current);
  if (shownPage !== current) {
    setShownPage(current);
    setFlow(current > shownPage ? "later" : "earlier");
  }
  const [moved, setMoved] = React.useState(false);
  const enter = moved ? "" : undefined;
  const visible = days.slice(current * size, current * size + size);

  const formats = React.useMemo(() => {
    const make = (options: Intl.DateTimeFormatOptions) =>
      new Intl.DateTimeFormat(tag, { ...options, timeZone: "UTC" });
    return {
      weekday: make({ weekday: "short" }),
      number: make({ day: "numeric" }),
      month: make({ month: "short" }),
      full: make({ dateStyle: "full" }),
      heading: make({ month: "long", year: "numeric" }),
      time: make({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" }),
    };
  }, [tag]);

  const time = (value: string) => formats.time.format(new Date(`1970-01-01T${value}:00Z`));

  const chosen = day ? days.find((entry) => entry.date === day) : undefined;

  function feedback(details: Details) {
    const source = feedbackSource(details.source);
    if (source && !details.canceled) emit("select", { source });
  }

  function chooseDay(next: string | null, details: Details) {
    if (next === null) return;
    setMoved(true);
    setOwnDay(next);
    onDayChange?.(next);
    if (valueDate && valueDate !== next) {
      setOwnValue(null);
      onValueChange?.(null);
    }
    feedback(details);
  }

  function chooseTime(next: string | null, details: Details) {
    if (next === null || !day) return;
    const joined = `${day}T${next}`;
    setOwnValue(joined);
    onValueChange?.(joined);
    feedback(details);
  }

  if (days.length === 0) {
    return (
      <p data-slot="slot-picker" className={cn("ok-text text-sm text-muted-foreground", className)}>
        {messages.slotNoDays}
      </p>
    );
  }

  const first = visible[0];
  const last = visible[visible.length - 1];
  const heading =
    first && last
      ? first.date.slice(0, 7) === last.date.slice(0, 7)
        ? formats.heading.format(asDate(first.date))
        : `${formats.heading.format(asDate(first.date))} – ${formats.heading.format(asDate(last.date))}`
      : "";

  return (
    <div
      data-slot="slot-picker"
      role={ariaLabel || ariaLabelledby ? "group" : undefined}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledby}
      aria-describedby={ariaDescribedby}
      className={cn("ok-text flex w-full flex-col gap-4 text-foreground", className)}
    >
      <div className="flex items-center justify-between gap-2" data-slot="slot-picker-heading">
        <span aria-live="polite" className="text-base font-semibold">
          {heading}
        </span>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="secondary"
            size="icon-sm"
            aria-label={messages.earlierDays}
            disabled={disabled || current === 0}
            onClick={() => setPage(current - 1)}
          >
            <Icon icon={ChevronLeftIcon} />
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="icon-sm"
            aria-label={messages.laterDays}
            disabled={disabled || current >= pages - 1}
            onClick={() => setPage(current + 1)}
          >
            <Icon icon={ChevronRightIcon} />
          </Button>
        </div>
      </div>

      <RadioGroup
        aria-label={messages.slotDays}
        value={day}
        onValueChange={chooseDay}
        disabled={disabled}
        // A new page is a new row, so its days play their entrance again.
        key={current}
        className="grid auto-cols-fr grid-flow-col gap-2"
      >
        {visible.map((entry, index) => {
          const date = asDate(entry.date);
          return (
            <Radio
              key={entry.date}
              value={entry.date}
              disabled={!dayIsOpen(entry)}
              aria-label={formats.full.format(date)}
              suppressHydrationWarning
              data-flow={flow}
              style={{ "--ok-i": index } as React.CSSProperties}
              className={cn(TILE, "ok-slide py-(--ok-space-inset-sm)")}
            >
              <span aria-hidden="true" className={DOT} />
              <span className="text-sm text-muted-foreground" suppressHydrationWarning>
                {formats.weekday.format(date)}
              </span>
              <span className="text-xl leading-none font-semibold tabular-nums">
                {formats.number.format(date)}
              </span>
              <span className="text-sm text-muted-foreground" suppressHydrationWarning>
                {formats.month.format(date)}
              </span>
            </Radio>
          );
        })}
      </RadioGroup>

      {chosen ? (
        <div
          // Another day is another list: it is made again, and its times rise in one after the other.
          key={chosen.date}
          className="flex flex-col gap-3"
          data-slot="slot-picker-times"
        >
          <p
            id={timesId}
            aria-live="polite"
            data-enter={enter}
            className="ok-rise m-0 text-sm font-semibold"
            suppressHydrationWarning
          >
            {messages.slotTimes(formats.full.format(asDate(chosen.date)))}
          </p>
          <RadioGroup
            aria-labelledby={timesId}
            value={valueDate === chosen.date ? valueTime : null}
            onValueChange={chooseTime}
            disabled={disabled}
            className="grid grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))] gap-2"
          >
            {chosen.slots.map((slot, index) => {
              const ratio = slot.capacity
                ? Math.min(1, Math.max(0, slot.available / slot.capacity))
                : undefined;
              return (
                <Radio
                  key={slot.time}
                  value={slot.time}
                  disabled={!isOpen(slot)}
                  data-enter={enter}
                  style={{ "--ok-i": index + 1 } as React.CSSProperties}
                  className={cn(TILE, "ok-rise")}
                >
                  <Icon
                    icon={CheckIcon}
                    aria-hidden
                    className={cn(CHECK, "size-(--ok-control-xs-icon)")}
                  />
                  <span className="text-base font-semibold tabular-nums">{time(slot.time)}</span>
                  {ratio === undefined ? null : (
                    <span
                      aria-hidden="true"
                      className="h-1 w-full overflow-hidden rounded-full bg-(--ok-fill-2) group-data-checked/tile:bg-(--ok-fill-4)"
                    >
                      <span
                        data-low={ratio <= 1 / 3 ? "" : undefined}
                        data-enter={enter}
                        className="ok-grow block h-full rounded-full bg-foreground transition-[inline-size] duration-(--ok-dur-draw) ease-(--ok-ease-out) data-low:bg-destructive"
                        style={{ inlineSize: `${Math.round(ratio * 100)}%` }}
                      />
                    </span>
                  )}
                  <span className="text-sm text-muted-foreground">
                    {slot.available > 0
                      ? messages.slotsAvailable(slot.available)
                      : messages.slotFull}
                  </span>
                </Radio>
              );
            })}
          </RadioGroup>
        </div>
      ) : (
        <p className="m-0 text-sm text-muted-foreground">{messages.slotChooseDay}</p>
      )}

      {name && value ? <input type="hidden" name={name} value={value} disabled={disabled} /> : null}
    </div>
  );
}

export { SlotPicker };
export type { SlotPickerDay, SlotPickerProps, SlotPickerSlot };
