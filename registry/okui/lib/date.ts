// SPDX-License-Identifier: Apache-2.0

import type { Messages } from "@/lib/okui/messages";

// Dates here are ISO strings with no time zone, like "2026-11-02": what the UI SDK date parts take
// and give. A value with a time, like "2026-11-02T14:30", is read by its first ten characters.

export type DatePresetValue = string | [string, string];

/** A shortcut that picks a date or a range at once. */
export type DatePreset = { label: string; value: DatePresetValue };

const pad = (n: number, width = 2) => String(n).padStart(width, "0");

/** The date a `Date` falls on in the local time zone. */
export function isoOf(date: Date): string {
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Today in the local time zone. Read it on the client: the server's day can be another one. */
export function todayISO(): string {
  return isoOf(new Date());
}

function parts(iso: string): [number, number, number] {
  const [year = 1970, month = 1, day = 1] = iso.slice(0, 10).split("-").map(Number);
  return [year, month, day];
}

/** The date `days` after `iso`, or before it when negative. */
export function addDays(iso: string, days: number): string {
  const [year, month, day] = parts(iso);
  const moved = new Date(Date.UTC(year, month - 1, day + days));
  return `${pad(moved.getUTCFullYear(), 4)}-${pad(moved.getUTCMonth() + 1)}-${pad(moved.getUTCDate())}`;
}

/** The first day of the month `iso` is in, moved by `months` (0, 1 or -1, say). */
export function startOfMonth(iso: string, months = 0): string {
  const [year, month] = parts(iso);
  const moved = new Date(Date.UTC(year, month - 1 + months, 1));
  return `${pad(moved.getUTCFullYear(), 4)}-${pad(moved.getUTCMonth() + 1)}-01`;
}

/** The last day of the month `iso` is in, moved by `months`. */
export function endOfMonth(iso: string, months = 0): string {
  return addDays(startOfMonth(iso, months + 1), -1);
}

/** The shortcuts a picker offers when asked for the built-in ones: a day for one date, a stretch
 * of days for a range. `today` is the day they are counted from. */
export function defaultPresets(
  messages: Messages,
  mode: "single" | "range",
  today: string,
): DatePreset[] {
  if (mode === "range") {
    return [
      { label: messages.presetToday, value: [today, today] },
      { label: messages.presetLast7Days, value: [addDays(today, -6), today] },
      { label: messages.presetLast30Days, value: [addDays(today, -29), today] },
      { label: messages.presetThisMonth, value: [startOfMonth(today), endOfMonth(today)] },
      {
        label: messages.presetLastMonth,
        value: [startOfMonth(today, -1), endOfMonth(today, -1)],
      },
    ];
  }
  return [
    { label: messages.presetYesterday, value: addDays(today, -1) },
    { label: messages.presetToday, value: today },
    { label: messages.presetTomorrow, value: addDays(today, 1) },
    { label: messages.presetNextWeek, value: addDays(today, 7) },
  ];
}

/** What names dates that cannot be chosen: a date, a `{ from, to }` stretch, `{ weekday }` (0 is
 * Sunday), `{ before }`, `{ after }`, a function, or a list of those. The UI SDK takes the same. */
export type DateMatcher =
  | string
  | { from: string; to: string }
  | { weekday: readonly number[] }
  | { before: string }
  | { after: string }
  | ((date: string) => boolean);
export type DateMatchers = DateMatcher | readonly DateMatcher[];

function matchesOne(date: string, matcher: DateMatcher): boolean {
  if (typeof matcher === "string") return date === matcher;
  if (typeof matcher === "function") return matcher(date);
  if ("from" in matcher) return date >= matcher.from && date <= matcher.to;
  if ("weekday" in matcher) {
    const [year, month, day] = parts(date);
    return matcher.weekday.includes(new Date(Date.UTC(year, month - 1, day)).getUTCDay());
  }
  if ("before" in matcher) return date < matcher.before;
  return date > matcher.after;
}

/** Whether `date` is one of the dates `matchers` name. */
export function matchesDate(date: string, matchers: DateMatchers | null | undefined): boolean {
  if (!matchers) return false;
  const list = Array.isArray(matchers) ? matchers : [matchers as DateMatcher];
  return list.some((matcher) => matchesOne(date, matcher));
}

/** Why a whole date cannot be chosen, or `null` when it can. ISO dates sort as text. */
export function dateProblem(
  value: string | null | undefined,
  { min, max, unavailable }: { min?: string; max?: string; unavailable?: DateMatchers },
): "before" | "after" | "unavailable" | null {
  if (!value) return null;
  const day = value.slice(0, 10);
  if (min && day < min.slice(0, 10)) return "before";
  if (max && day > max.slice(0, 10)) return "after";
  if (matchesDate(day, unavailable)) return "unavailable";
  return null;
}

/** A date written for a sentence, in the language of the page: "2 Nov 2026". */
export function formatDate(iso: string, locale: string): string {
  const [year, month, day] = parts(iso);
  try {
    return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }).format(
      new Date(Date.UTC(year, month - 1, day)),
    );
  } catch {
    return iso;
  }
}

/** What a field shows before anything is typed, in the order the locale writes a date: "DD/MM/YYYY".
 * The units are the words a language uses for them. */
export function datePattern(
  locale: string,
  units: { day: string; month: string; year: string },
): string {
  try {
    const written = new Intl.DateTimeFormat(locale, {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      timeZone: "UTC",
    }).formatToParts(new Date(Date.UTC(2026, 10, 2)));
    return written
      .map((part) =>
        part.type === "day"
          ? units.day
          : part.type === "month"
            ? units.month
            : part.type === "year"
              ? units.year
              : part.type === "literal"
                ? part.value.replace(/[‎‏؜]/g, "")
                : "",
      )
      .join("")
      .trim();
  } catch {
    return `${units.day}/${units.month}/${units.year}`;
  }
}

/** Why a whole time is outside its limits, or `null` when it is not. Times like "09:30" sort as text. */
export function timeProblem(
  value: string | null | undefined,
  { min, max }: { min?: string; max?: string },
): "before" | "after" | null {
  if (!value) return null;
  if (min && value < min) return "before";
  if (max && value > max) return "after";
  return null;
}

/** A time written for a sentence, in the language of the page: "9:00 AM" or "09:00". */
export function formatTime(time: string, locale: string, hourCycle?: 12 | 24): string {
  const [hour = 0, minute = 0] = time.split(":").map(Number);
  try {
    return new Intl.DateTimeFormat(locale, {
      hour: "numeric",
      minute: "2-digit",
      ...(hourCycle ? { hour12: hourCycle === 12 } : null),
      timeZone: "UTC",
    }).format(new Date(Date.UTC(2000, 0, 1, hour, minute)));
  } catch {
    return time;
  }
}
