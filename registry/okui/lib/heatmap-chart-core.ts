// SPDX-License-Identifier: Apache-2.0
// The pure part of the Heatmap chart: the calendar math, the five levels and their colors, the cell
// rectangles, the column groups a separator splits, and the timing of the column wave. Nothing here
// reads the document. Dates are read in local time, as the columns a caller builds are.

import { cubicBezier, type Transition } from "motion/react";

import type { PatternPresetId } from "@/lib/okui/chart-fills";

// --- Data ------------------------------------------------------------------------------------------

type HeatmapBin = {
  /** The place of the bin in its column, 0 to 6 for the days of a week. */
  bin: number;
  /** The activity of the day: 0 is none, and 4 and above is the most. */
  count: number;
  date: Date;
  /** A slot with no day of data in it, which is never drawn. The chart adds them to regroup weeks. */
  ghost?: boolean;
  /** A day of the range that the data says nothing about, which reads "No data" and takes no shade. */
  missing?: boolean;
};

/** One day of a day list: `{ date: "2026-03-14", value: 4 }`. */
type HeatmapDatum = {
  /** A day, written year-month-day. */
  date: string;
  value: number;
};

/** A value for each day that has one: a list, or an object by date. */
type HeatmapDayData = readonly HeatmapDatum[] | Readonly<Record<string, number>>;

/** Where the weeks are split: at each month, at each quarter, or not at all. */
type HeatmapSplit = "none" | "month" | "quarter";

type HeatmapColumn = {
  /** The place of the column, the number of the week. */
  bin: number;
  bins: HeatmapBin[];
};

/** The first row of the grid: 0 is Sunday, 1 is Monday, and so on. */
type HeatmapWeekStartDay = 0 | 1 | 2 | 3 | 4 | 5 | 6;

// --- Calendar --------------------------------------------------------------------------------------

/** Calendar months in a one-year contribution grid. */
const HEATMAP_MONTHS_ONE_YEAR = 12;

/** Calendar months in a half-year grid. */
const HEATMAP_MONTHS_SIX = 6;

/** Nominal week count for one year. The default year uses calendar months instead. */
const HEATMAP_WEEKS_ONE_YEAR = 52;

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const MS_PER_WEEK = MS_PER_DAY * 7;

function getHeatmapCalendarRangeStart(today: Date, months: number): Date {
  const monthOffset = months === HEATMAP_MONTHS_SIX ? months : months - 1;
  const start = new Date(today.getFullYear(), today.getMonth() - monthOffset, 1);
  start.setHours(0, 0, 0, 0);
  return start;
}

function getHeatmapYearStartMonth(today: Date): Date {
  return getHeatmapCalendarRangeStart(today, HEATMAP_MONTHS_ONE_YEAR);
}

function getHeatmapWeekStartSunday(date: Date): Date {
  const sunday = new Date(date);
  sunday.setDate(sunday.getDate() - sunday.getDay());
  sunday.setHours(0, 0, 0, 0);
  return sunday;
}

function getHeatmapWeekCount(startSunday: Date, endDate: Date): number {
  const endSunday = getHeatmapWeekStartSunday(endDate);
  // Rounded, so a week that loses or gains an hour to daylight saving still counts as one.
  return Math.round((endSunday.getTime() - startSunday.getTime()) / MS_PER_WEEK) + 1;
}

/** Days in a Sunday to Saturday column on or after `threshold`, for trimming partial lead weeks. */
function countHeatmapWeekDaysOnOrAfter(weekStart: Date, threshold: Date): number {
  const day = new Date(weekStart);
  day.setHours(0, 0, 0, 0);
  const cutoff = new Date(threshold);
  cutoff.setHours(0, 0, 0, 0);
  let count = 0;

  for (let i = 0; i < 7; i++) {
    if (day >= cutoff) count++;
    day.setDate(day.getDate() + 1);
  }

  return count;
}

/**
 * The first Sunday week column where enough days fall on or after `rangeStart`. It skips a lead week
 * that is mostly before the range, such as late July before 1 August.
 */
function getHeatmapWeekStartAlignedToRange(rangeStart: Date, minDaysInFirstWeek = 4): Date {
  const startDate = getHeatmapWeekStartSunday(rangeStart);
  const weekEnd = new Date(startDate);
  weekEnd.setDate(weekEnd.getDate() + 6);

  // Keep the column that contains the 1st, such as 1 January in a partial lead week.
  if (rangeStart >= startDate && rangeStart <= weekEnd) return startDate;

  while (countHeatmapWeekDaysOnOrAfter(startDate, rangeStart) < minDaysInFirstWeek) {
    startDate.setDate(startDate.getDate() + 7);
  }

  return startDate;
}

type HeatmapWeekRange = {
  startDate: Date;
  weekCount: number;
  /** The first day in range. Bins before it are empty in a default year grid. */
  rangeStart: Date | null;
};

/** The default `weeks` is twelve calendar months. Another value is a rolling window of weeks. */
function resolveHeatmapWeekRange(
  today: Date,
  weeks: number = HEATMAP_WEEKS_ONE_YEAR,
): HeatmapWeekRange {
  const endDate = new Date(today);
  endDate.setHours(0, 0, 0, 0);

  if (weeks === HEATMAP_WEEKS_ONE_YEAR) {
    const rangeStart = getHeatmapYearStartMonth(endDate);
    const startDate = getHeatmapWeekStartAlignedToRange(rangeStart);
    return { startDate, weekCount: getHeatmapWeekCount(startDate, endDate), rangeStart };
  }

  const startDate = new Date(endDate);
  startDate.setDate(startDate.getDate() - (weeks - 1) * 7);
  startDate.setDate(startDate.getDate() - startDate.getDay());
  startDate.setHours(0, 0, 0, 0);

  return { startDate, weekCount: weeks, rangeStart: null };
}

/** The days a column has data for. */
const columnDays = (column: HeatmapColumn) => column.bins.filter((bin) => !bin.ghost);

/** What a month label of a column names: the month of its 1st, or else of its first day. */
function getHeatmapColumnMonthAnchor(column: HeatmapColumn): Date | null {
  const days = columnDays(column);
  for (const bin of days) {
    if (bin.date && bin.date.getDate() === 1) return bin.date;
  }

  const firstDate = days[0]?.date;
  if (!firstDate) return null;

  return new Date(firstDate.getFullYear(), firstDate.getMonth(), 1);
}

function getHeatmapColumnStartDate(column: HeatmapColumn): Date | null {
  return column.bins[0]?.date ?? null;
}

function getHeatmapColumnEndDate(column: HeatmapColumn): Date | null {
  return column.bins.at(-1)?.date ?? null;
}

function getHeatmapTimeExtent(columns: HeatmapColumn[]): [Date, Date] | null {
  const firstColumn = columns[0];
  const lastColumn = columns.at(-1);
  if (!(firstColumn && lastColumn)) return null;
  const start = getHeatmapColumnStartDate(firstColumn);
  const end = getHeatmapColumnEndDate(lastColumn);
  if (!(start && end)) return null;
  return [start, end];
}

function filterHeatmapColumns(columns: HeatmapColumn[], xDomain?: [Date, Date]): HeatmapColumn[] {
  if (!xDomain) return columns;

  const start = Math.min(xDomain[0].getTime(), xDomain[1].getTime());
  const end = Math.max(xDomain[0].getTime(), xDomain[1].getTime());

  return columns.filter((column) => {
    const weekStart = getHeatmapColumnStartDate(column)?.getTime();
    const weekEnd = getHeatmapColumnEndDate(column)?.getTime();
    if (weekStart == null || weekEnd == null) return false;
    return weekEnd >= start && weekStart <= end;
  });
}

// --- Weeks -----------------------------------------------------------------------------------------

/** The first day of the week in a language, from the browser's own data: 0 is Sunday. */
function heatmapLocaleWeekStart(tag: string): HeatmapWeekStartDay {
  try {
    const locale = new Intl.Locale(tag) as unknown as {
      getWeekInfo?: () => { firstDay: number };
      weekInfo?: { firstDay: number };
    };
    const info = locale.getWeekInfo?.() ?? locale.weekInfo;
    return ((info?.firstDay ?? 7) % 7) as HeatmapWeekStartDay;
  } catch {
    return 0;
  }
}

/** Rotates Sunday-first column bins so that display row 0 is `weekStartDay`. */
function rotateHeatmapColumnBins(
  columns: HeatmapColumn[],
  weekStartDay: HeatmapWeekStartDay = 0,
): HeatmapColumn[] {
  if (weekStartDay === 0) return columns;

  return columns.map((column) => ({
    ...column,
    bins: [...column.bins.slice(weekStartDay), ...column.bins.slice(0, weekStartDay)],
  }));
}

/** True when every bin's row is its date's weekday, counting from Sunday. */
function isHeatmapCalendar(columns: HeatmapColumn[]): boolean {
  return columns.every((column) => column.bins.every((bin, row) => bin.date.getDay() === row));
}

/**
 * The same days grouped into weeks that begin on `weekStartDay`, so a column reads in date order.
 * A slot with no day in it is a ghost. Data that is not a calendar, where a row is not a weekday, is
 * rotated instead, as a chosen week start is.
 */
function regroupHeatmapWeeks(
  columns: HeatmapColumn[],
  weekStartDay: HeatmapWeekStartDay,
): HeatmapColumn[] {
  if (weekStartDay === 0) return columns;
  if (!isHeatmapCalendar(columns)) return rotateHeatmapColumnBins(columns, weekStartDay);

  const weeks: { start: Date; bins: (HeatmapBin | undefined)[] }[] = [];
  const byStart = new Map<number, (typeof weeks)[number]>();
  for (const column of columns) {
    for (const bin of column.bins) {
      const row = (bin.date.getDay() - weekStartDay + 7) % 7;
      const start = new Date(bin.date.getFullYear(), bin.date.getMonth(), bin.date.getDate() - row);
      let week = byStart.get(start.getTime());
      if (!week) {
        week = { start, bins: Array.from({ length: 7 }, () => undefined) };
        byStart.set(start.getTime(), week);
        weeks.push(week);
      }
      week.bins[row] = bin;
    }
  }
  weeks.sort((a, b) => a.start.getTime() - b.start.getTime());

  return weeks.map((week, index) => ({
    bin: index,
    bins: week.bins.map(
      (bin, row) =>
        bin ?? {
          bin: row,
          count: 0,
          ghost: true,
          date: new Date(
            week.start.getFullYear(),
            week.start.getMonth(),
            week.start.getDate() + row,
          ),
        },
    ),
  }));
}

// --- Day lists -------------------------------------------------------------------------------------

/** The longest range a day list draws: ten years. */
const HEATMAP_MAX_DAYS = 3660;

/** Whether the data is a list of days, rather than week columns. */
function isHeatmapDayData(data: readonly HeatmapColumn[] | HeatmapDayData): data is HeatmapDayData {
  if (!Array.isArray(data)) return true;
  const first = data[0] as { bins?: unknown } | undefined;
  return first?.bins === undefined;
}

/** `2026-03-14` as a local day. */
function parseHeatmapDay(date: string): Date {
  const [year, month, day] = date.split("-").map(Number) as [number, number, number];
  return new Date(year, month - 1, day);
}

/** A local day written as `2026-03-14`. */
function formatHeatmapDay(date: Date): string {
  const two = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

type HeatmapDayColumnsOptions = {
  data: HeatmapDayData;
  /** Shows that whole year. */
  year?: number;
  /** The first day shown. With `to` it wins over `year`. */
  from?: string;
  to?: string;
  weekStartsOn: HeatmapWeekStartDay;
  /** Starts a new column at each month or quarter, so a block holds only its own days. */
  split?: HeatmapSplit;
};

/**
 * The week columns of a day list: the days of `from` to `to`, or of `year`, or the span of the data.
 * A slot outside the range is a ghost, and a day with no value is `missing`. When split, `groups`
 * holds where each block of months or quarters begins.
 */
function buildHeatmapDayColumns({
  data,
  year,
  from,
  to,
  weekStartsOn,
  split = "none",
}: HeatmapDayColumnsOptions): { columns: HeatmapColumn[]; groups: HeatmapSeparatorGroup[] } {
  const values = new Map<string, number>(
    Array.isArray(data)
      ? (data as readonly HeatmapDatum[]).map((item) => [item.date, item.value])
      : Object.entries(data as Record<string, number>),
  );

  let start: Date;
  let end: Date;
  if (from && to) {
    start = parseHeatmapDay(from);
    end = parseHeatmapDay(to);
  } else if (year !== undefined) {
    start = new Date(year, 0, 1);
    end = new Date(year, 11, 31);
  } else {
    const days = [...values.keys()].sort();
    if (days.length === 0) return { columns: [], groups: [] };
    start = parseHeatmapDay(days[0]!);
    end = parseHeatmapDay(days.at(-1)!);
  }

  const total = Math.min(
    HEATMAP_MAX_DAYS,
    Math.round((end.getTime() - start.getTime()) / MS_PER_DAY) + 1,
  );
  const columns: HeatmapColumn[] = [];
  const groups: HeatmapSeparatorGroup[] = [];
  let block: number | null = null;
  let column: (HeatmapBin | undefined)[] | null = null;
  let weekStart: Date | null = null;

  const finish = () => {
    if (!column || !weekStart) return;
    const first = weekStart;
    columns.push({
      bin: columns.length,
      bins: column.map(
        (bin, row) =>
          bin ?? {
            bin: row,
            count: 0,
            ghost: true,
            date: new Date(first.getFullYear(), first.getMonth(), first.getDate() + row),
          },
      ),
    });
    column = null;
  };

  for (let index = 0; index < total; index += 1) {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + index);
    const row = (date.getDay() - weekStartsOn + 7) % 7;
    const month = date.getFullYear() * 12 + date.getMonth();
    const key = split === "none" ? 0 : split === "month" ? month : Math.floor(month / 3);
    const splits = key !== block;
    if (splits || row === 0) finish();
    if (!column) {
      column = Array.from({ length: 7 }, () => undefined);
      weekStart = new Date(date.getFullYear(), date.getMonth(), date.getDate() - row);
    }
    if (splits) {
      block = key;
      if (split !== "none") {
        groups.push({
          startColumnIndex: columns.length,
          quarter: getCalendarQuarter(date),
          year: date.getFullYear(),
          startDate: date,
        });
      }
    }
    const value = values.get(formatHeatmapDay(date));
    column[row] = {
      bin: row,
      count: value ?? 0,
      date,
      ...(value === undefined ? { missing: true } : null),
    };
  }
  finish();

  return { columns, groups };
}

// --- Y axis ----------------------------------------------------------------------------------------

/** Which rows the weekday axis names. */
type HeatmapYAxisTickFilter = "all" | "odd" | "even" | "alternate";

/** `initial` writes the shortest name of a weekday (Mon as M). */
type HeatmapYAxisLabelFormat = "full" | "initial";

/** The names of the weekdays in a language, row 0 first. */
function getHeatmapDayLabels(
  tag: string,
  weekStartDay: HeatmapWeekStartDay = 0,
  labelFormat: HeatmapYAxisLabelFormat = "full",
): string[] {
  const format = new Intl.DateTimeFormat(tag, {
    weekday: labelFormat === "initial" ? "narrow" : "short",
  });
  // 4 January 2026 is a Sunday.
  return Array.from({ length: 7 }, (_, row) =>
    format.format(new Date(2026, 0, 4 + ((weekStartDay + row) % 7))),
  );
}

function shouldShowHeatmapYAxisTick(
  row: number,
  tickFilter: HeatmapYAxisTickFilter,
  weekStartDay: HeatmapWeekStartDay = 0,
): boolean {
  if (tickFilter === "all") return true;
  // Monday, Wednesday and Friday, wherever the week starts.
  if (tickFilter === "alternate") return [1, 3, 5].includes((weekStartDay + row) % 7);
  if (tickFilter === "even") return row % 2 === 0;
  return row % 2 === 1;
}

// --- Separators ------------------------------------------------------------------------------------

type HeatmapSeparatorGroupBy = "every" | "month" | "quarter";

/** Separator config from props, resolved to column indices once the data is known. */
type HeatmapSeparatorParsedConfig = {
  groupBy: HeatmapSeparatorGroupBy;
  every?: number;
  spacing: number;
};

type HeatmapSeparatorGroup = {
  startColumnIndex: number;
  quarter: number;
  year: number;
  startDate: Date;
};

/** The resolved layout of the separators, used for column offsets and drawing. */
type HeatmapSeparatorLayout = {
  spacing: number;
  atColumns: number[];
  groups: HeatmapSeparatorGroup[];
};

type HeatmapSeparatorStrokeStyle = "solid" | "dashed";

/** The vertical stroke gradient of a separator line: `from`, an optional `via`, then `to`. */
type HeatmapSeparatorGradient = {
  from: string;
  via?: string;
  to: string;
  fromOpacity?: number;
  viaOpacity?: number;
  toOpacity?: number;
};

type HeatmapSeparatorGradientStop = { offset: string; color: string; opacity: number };

/** The SVG gradient stops of a vertical separator line. */
function buildHeatmapSeparatorGradientStops(
  gradient: HeatmapSeparatorGradient,
  strokeOpacity = 1,
): HeatmapSeparatorGradientStop[] {
  const scaleOpacity = (value: number | undefined, fallback = 1) =>
    (value ?? fallback) * strokeOpacity;
  const first = {
    offset: "0%",
    color: gradient.from,
    opacity: scaleOpacity(gradient.fromOpacity),
  };
  const last = { offset: "100%", color: gradient.to, opacity: scaleOpacity(gradient.toOpacity) };

  if (gradient.via == null) return [first, last];
  return [
    first,
    { offset: "50%", color: gradient.via, opacity: scaleOpacity(gradient.viaOpacity) },
    last,
  ];
}

function resolveHeatmapSeparatorStrokeDasharray(
  strokeStyle: HeatmapSeparatorStrokeStyle = "solid",
  strokeDasharray?: string,
): string | undefined {
  if (strokeStyle !== "dashed") return undefined;
  return strokeDasharray ?? "4,4";
}

/** The calendar quarter, 1 to 4. */
function getCalendarQuarter(date: Date): number {
  return Math.floor(date.getMonth() / 3) + 1;
}

const CALENDAR_QUARTER_START_MONTHS = [0, 3, 6, 9] as const;

/** The quarter starts strictly after `gridStart` and on or before `gridEnd`. */
function getCalendarQuarterStartDatesBetween(gridStart: Date, gridEnd: Date): Date[] {
  const startTime = gridStart.getTime();
  const endTime = gridEnd.getTime();
  const dates: Date[] = [];

  for (let year = gridStart.getFullYear(); year <= gridEnd.getFullYear(); year++) {
    for (const month of CALENDAR_QUARTER_START_MONTHS) {
      const date = new Date(year, month, 1);
      date.setHours(0, 0, 0, 0);
      const time = date.getTime();
      if (time > startTime && time <= endTime) dates.push(date);
    }
  }

  return dates;
}

/** The month starts strictly after `gridStart` and on or before `gridEnd`. */
function getCalendarMonthStartDatesBetween(gridStart: Date, gridEnd: Date): Date[] {
  const dates: Date[] = [];
  let date = new Date(gridStart.getFullYear(), gridStart.getMonth() + 1, 1);
  while (date.getTime() <= gridEnd.getTime()) {
    dates.push(date);
    date = new Date(date.getFullYear(), date.getMonth() + 1, 1);
  }
  return dates;
}

/** The week column whose span holds `date`. */
function findHeatmapColumnIndexForDate(columns: HeatmapColumn[], date: Date): number | null {
  const target = new Date(date);
  target.setHours(0, 0, 0, 0);
  const targetTime = target.getTime();

  for (let columnIndex = 0; columnIndex < columns.length; columnIndex++) {
    const column = columns[columnIndex];
    if (!column) continue;

    const first = getHeatmapColumnStartDate(column);
    const last = getHeatmapColumnEndDate(column);
    if (!(first && last)) continue;

    const weekStart = new Date(first);
    const weekEnd = new Date(last);
    weekStart.setHours(0, 0, 0, 0);
    weekEnd.setHours(0, 0, 0, 0);
    if (targetTime >= weekStart.getTime() && targetTime <= weekEnd.getTime()) return columnIndex;
  }

  return null;
}

/** Column indices where a separator is drawn at a fixed interval. */
function getHeatmapSeparatorColumnIndices(columnCount: number, every: number): number[] {
  if (every <= 0 || columnCount <= every) return [];

  const indices: number[] = [];
  for (let columnIndex = every; columnIndex < columnCount; columnIndex += every) {
    indices.push(columnIndex);
  }
  return indices;
}

/** Matches a calendar grid to its range start, such as 1 January. */
function inferHeatmapCalendarRangeStart(columns: HeatmapColumn[]): Date | null {
  const firstColumn = columns[0];
  if (!firstColumn) return null;

  const gridStart = getHeatmapColumnStartDate(firstColumn);
  if (!gridStart) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (const months of [HEATMAP_MONTHS_SIX, HEATMAP_MONTHS_ONE_YEAR]) {
    const rangeStart = getHeatmapCalendarRangeStart(today, months);
    const alignedStart = getHeatmapWeekStartAlignedToRange(rangeStart);
    if (gridStart.getTime() === alignedStart.getTime()) return rangeStart;
  }

  return null;
}

type HeatmapDisplayRange = { start: Date | null; end: Date | null };

/** Whether a bin falls outside the display window, which is not the same as having no activity. */
function isHeatmapGhostBin(bin: HeatmapBin, range: HeatmapDisplayRange): boolean {
  const time = bin.date.getTime();
  if (range.end && time > range.end.getTime()) return true;
  if (range.start && time < range.start.getTime()) return true;
  return false;
}

/**
 * The display window of a calendar-month contribution grid. Data that does not match a known grid
 * shape has no bounds, so every bin shows.
 */
function resolveHeatmapDisplayRange(columns: HeatmapColumn[]): HeatmapDisplayRange {
  const none = { start: null, end: null };
  const extent = getHeatmapTimeExtent(columns);
  if (!extent) return none;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const inferredStart = inferHeatmapCalendarRangeStart(columns);
  if (inferredStart && extent[1].getTime() >= today.getTime()) {
    return { start: inferredStart, end: today };
  }

  return none;
}

/** The columns that begin a quarter, for the labels and lines of `groupBy="quarter"`. */
function buildHeatmapQuarterSeparatorGroups(
  columns: HeatmapColumn[],
  /** The first day of the data, for a grid whose first column starts before it. */
  dataStart?: Date | null,
  /** 3 for quarters, 1 for months. */
  months: 1 | 3 = 3,
): HeatmapSeparatorGroup[] {
  const extent = getHeatmapTimeExtent(columns);
  if (!extent) return [];

  const [extentStart, gridEnd] = extent;
  const quarterRangeStart =
    resolveHeatmapDisplayRange(columns).start ??
    inferHeatmapCalendarRangeStart(columns) ??
    dataStart ??
    extentStart;
  const firstQuarter = getCalendarQuarter(quarterRangeStart);

  const groups: HeatmapSeparatorGroup[] = [
    {
      startColumnIndex: 0,
      quarter: firstQuarter,
      year: quarterRangeStart.getFullYear(),
      startDate: quarterRangeStart,
    },
  ];

  const usedColumns = new Set<number>([0]);
  const starts =
    months === 3
      ? getCalendarQuarterStartDatesBetween(quarterRangeStart, gridEnd)
      : getCalendarMonthStartDatesBetween(quarterRangeStart, gridEnd);
  for (const quarterStart of starts) {
    const columnIndex = findHeatmapColumnIndexForDate(columns, quarterStart);
    if (columnIndex == null || columnIndex === 0 || usedColumns.has(columnIndex)) continue;

    usedColumns.add(columnIndex);
    groups.push({
      startColumnIndex: columnIndex,
      quarter: getCalendarQuarter(quarterStart),
      year: quarterStart.getFullYear(),
      startDate: quarterStart,
    });
  }

  groups.sort((a, b) => a.startColumnIndex - b.startColumnIndex);
  return groups;
}

function resolveHeatmapSeparatorLayout(
  config: HeatmapSeparatorParsedConfig | null,
  columns: HeatmapColumn[],
  dataStart?: Date | null,
): HeatmapSeparatorLayout | null {
  if (!config) return null;

  if (config.groupBy !== "every") {
    const groups = buildHeatmapQuarterSeparatorGroups(
      columns,
      dataStart,
      config.groupBy === "month" ? 1 : 3,
    );
    if (groups.length === 0) return null;

    return {
      spacing: config.spacing,
      atColumns: groups.map((group) => group.startColumnIndex).filter((index) => index > 0),
      groups,
    };
  }

  if (!config.every || config.every <= 0) return null;

  return {
    spacing: config.spacing,
    atColumns: getHeatmapSeparatorColumnIndices(columns.length, config.every),
    groups: [],
  };
}

function getHeatmapSeparatorCount(
  separator: Pick<HeatmapSeparatorLayout, "atColumns"> | null,
): number {
  return separator?.atColumns.length ?? 0;
}

/** The extra offset of a column when separators have spacing. */
function getHeatmapColumnXOffset(
  columnIndex: number,
  separator: Pick<HeatmapSeparatorLayout, "spacing" | "atColumns"> | null,
): number {
  if (!separator || separator.spacing <= 0 || columnIndex <= 0) return 0;
  return separator.atColumns.filter((at) => at <= columnIndex).length * separator.spacing;
}

function getHeatmapPlotInnerWidth(
  columnCount: number,
  binWidth: number,
  separator: Pick<HeatmapSeparatorLayout, "spacing" | "atColumns"> | null,
): number {
  return columnCount * binWidth + getHeatmapSeparatorCount(separator) * (separator?.spacing ?? 0);
}

/** The vertical span of a separator line in plot coordinates. */
function getHeatmapSeparatorLineY({
  innerHeight,
  marginTop,
  startOffset,
  paddingY = 0,
}: {
  innerHeight: number;
  marginTop: number;
  /** The distance from the top of the chart to where the line starts. The top of the plot by default. */
  startOffset?: number;
  paddingY?: number;
}): { y1: number; y2: number } {
  const y1 = (startOffset ?? marginTop) - marginTop + paddingY;
  const y2 = Math.max(innerHeight - paddingY, y1);
  return { y1, y2 };
}

/** The inline position of a separator line, centered in the gutter when there is spacing. */
function getHeatmapSeparatorX(
  columnIndex: number,
  gap: number,
  separator: Pick<HeatmapSeparatorLayout, "spacing">,
  xScale: (columnIndex: number) => number,
): number {
  if (separator.spacing > 0) return xScale(columnIndex) - separator.spacing / 2;
  return xScale(columnIndex) - gap / 2;
}

// --- Levels, colors, hover -------------------------------------------------------------------------

/** The level of a count on the Less to More scale, 0 to 4. */
function getHeatmapContributionLevel(count: number): number {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count === 2) return 2;
  if (count === 3) return 3;
  return 4;
}

/**
 * The level of a value from 0 to `levels - 1`. Without a `max` the value is the level itself, and
 * with one it is the value's share of it, so the largest takes the darkest.
 */
function getHeatmapLevel(value: number, levels = 5, max?: number): number {
  if (max === undefined) {
    if (value <= 0) return 0;
    if (levels === 5) return getHeatmapContributionLevel(value);
    return Math.min(levels - 1, Math.max(1, Math.ceil(value)));
  }
  if (value <= 0 || max <= 0) return 0;
  return Math.min(levels - 1, Math.max(1, Math.ceil((value / max) * (levels - 1))));
}

/** How far along the color ramp a level is, 0 for the empty one. */
function getHeatmapShade(level: number, levels = 5): number {
  return level <= 0 ? 0 : 0.18 + 0.82 * (level / (levels - 1));
}

/** The five steps of the theme's chart scale, lowest first. */
const HEATMAP_DEFAULT_LEVEL_COLORS = [
  "var(--chart-scale-01)",
  "var(--chart-scale-02)",
  "var(--chart-scale-03)",
  "var(--chart-scale-04)",
  "var(--chart-scale-05)",
] as const;

type HeatmapLevelColors = readonly string[];

type HeatmapLevelFillMode = "solid" | "pattern";

type HeatmapLevelStyle = {
  color: string;
  fillMode?: HeatmapLevelFillMode;
  pattern?: PatternPresetId;
  patternColor?: string;
  patternScale?: number;
  patternStrokeWidth?: number;
  patternTileBackground?: string;
  patternOpacity?: number;
  /**
   * A mark that tells the level apart without color: dots or stripes over the color, finer as the
   * level rises, or a `dither` of flat dots of the color, denser as the level rises.
   */
  mark?: HeatmapMark;
};

type HeatmapMark = "none" | "dots" | "stripes" | "dither";

/** One style for each level, the empty one first: five by default. */
type HeatmapLevelStyles = readonly HeatmapLevelStyle[];

function levelStylesFromColors(levelColors: HeatmapLevelColors): HeatmapLevelStyles {
  return levelColors.map((color) => ({ color, fillMode: "solid", pattern: "none" }));
}

const HEATMAP_DEFAULT_LEVEL_STYLES = levelStylesFromColors(HEATMAP_DEFAULT_LEVEL_COLORS);

function isHeatmapLevelPattern(style: HeatmapLevelStyle): boolean {
  return style.fillMode === "pattern" && style.pattern != null && style.pattern !== "none";
}

/** The options a level's pattern is drawn with: stripes a lighter step of the level by default. */
function heatmapLevelPatternRenderOptions(style: HeatmapLevelStyle) {
  return {
    color: style.patternColor?.trim() || `color-mix(in oklch, ${style.color} 45%, white)`,
    tileBackground: style.patternTileBackground?.trim() || style.color,
    scale: style.patternScale ?? 1,
    strokeWidth: style.patternStrokeWidth,
  };
}

function heatmapLevelCellFillOpacity(style: HeatmapLevelStyle): number {
  return isHeatmapLevelPattern(style) ? (style.patternOpacity ?? 1) : 1;
}

function buildHeatmapColorScaleFromStyles(
  levelStyles: HeatmapLevelStyles,
): (count: number | null | undefined) => string {
  return (count) => {
    const level = getHeatmapContributionLevel(count ?? 0);
    return levelStyles[level]?.color ?? levelStyles[0]!.color;
  };
}

function buildHeatmapColorScale(levelColors: HeatmapLevelColors) {
  return buildHeatmapColorScaleFromStyles(levelStylesFromColors(levelColors));
}

type HeatmapHoverStyleParams = {
  inactiveOpacity: number;
  inactiveScale: number;
  activeScale: number;
};

/** Whether hover styling runs. It is off when every scale and opacity is 1. */
function isHeatmapHoverEffectEnabled(params: HeatmapHoverStyleParams): boolean {
  return params.inactiveOpacity !== 1 || params.inactiveScale !== 1 || params.activeScale !== 1;
}

/** The opacity and scale of a highlighted or a dimmed cell or swatch. */
function resolveHeatmapHoverStyle(
  isHighlighted: boolean,
  isDimmed: boolean,
  params: HeatmapHoverStyleParams,
): { opacity: number; scale: number } {
  if (isHighlighted && params.activeScale !== 1) return { opacity: 1, scale: params.activeScale };
  if (isDimmed) return { opacity: params.inactiveOpacity, scale: params.inactiveScale };
  return { opacity: 1, scale: 1 };
}

/** The opacity of a display row. */
function resolveHeatmapRowOpacity(row: number, rowOpacity?: number | readonly number[]): number {
  if (rowOpacity == null) return 1;
  if (typeof rowOpacity === "number") return rowOpacity;
  return rowOpacity[row] ?? 1;
}

/**
 * A per-row opacity list for `HeatmapCells` and `HeatmapYAxis`. Give row indices (`[5, 6]`) or a
 * predicate: `(row) => row >= 5` fades the last two rows.
 */
function buildHeatmapRowOpacity(
  match: readonly number[] | ((row: number) => boolean),
  fadedOpacity = 0.35,
  activeOpacity = 1,
  rowCount = 7,
): number[] {
  if (typeof match === "function") {
    return Array.from({ length: rowCount }, (_, row) =>
      match(row) ? fadedOpacity : activeOpacity,
    );
  }

  const opacity = Array.from({ length: rowCount }, () => activeOpacity);
  for (const row of match) {
    if (row >= 0 && row < rowCount) opacity[row] = fadedOpacity;
  }
  return opacity;
}

/** The continuous legend bar, running from the start edge to the end edge. */
function buildHeatmapLegendGradient(levelStyles: HeatmapLevelStyles, rtl = false): string {
  const lastIndex = levelStyles.length - 1;
  const stops = levelStyles.map((style, index) => `${style.color} ${(index / lastIndex) * 100}%`);
  return `linear-gradient(to ${rtl ? "left" : "right"}, ${stops.join(", ")})`;
}

/** Placeholder columns with the weeks and days of `target`, all empty. */
function generateHeatmapSkeletonFromTarget(target: HeatmapColumn[]): HeatmapColumn[] {
  return target.map((column) => ({
    bin: column.bin,
    bins: column.bins.map((bin) => ({ bin: bin.bin, count: 0, date: bin.date })),
  }));
}

// --- Cells -----------------------------------------------------------------------------------------

type HeatmapRectCell = {
  row: number;
  column: number;
  width: number;
  height: number;
  /** From the start edge of the plot. */
  x: number;
  y: number;
};

/** One rectangle for each bin: a gap is left at the end of a column and at the top of a row. */
function heatmapRectCells(
  data: HeatmapColumn[],
  binWidth: number,
  binHeight: number,
  gap: number,
  xScale: (columnIndex: number) => number,
  yScale: (rowIndex: number) => number,
): HeatmapRectCell[][] {
  const width = binWidth - gap;
  const height = binHeight - gap;
  return data.map((datum, column) => {
    const x = xScale(column);
    return datum.bins.map((_, row) => ({ row, column, width, height, x, y: yScale(row) + gap }));
  });
}

type HeatmapCellAt = { column: number; row: number };

/**
 * The next drawn cell from `from` along `move`: a day up or down a column, or a week across. It keeps
 * going past a cell that is not drawn, and stays where it is at the edge of the grid.
 */
function stepHeatmapCell(
  from: HeatmapCellAt,
  move: "up" | "down" | "previous" | "next",
  columnCount: number,
  rowCount: number,
  drawn: (cell: HeatmapCellAt) => boolean,
): HeatmapCellAt {
  const dc = move === "previous" ? -1 : move === "next" ? 1 : 0;
  const dr = move === "up" ? -1 : move === "down" ? 1 : 0;
  let column = from.column + dc;
  let row = from.row + dr;
  while (column >= 0 && column < columnCount && row >= 0 && row < rowCount) {
    if (drawn({ column, row })) return { column, row };
    column += dc;
    row += dr;
  }
  return from;
}

// --- The column wave -------------------------------------------------------------------------------

/** The sweep of the wave, in milliseconds: the same length as a line chart's reveal. */
const HEATMAP_DEFAULT_ENTER_DURATION_MS = 1100;

/** The easing of the sweep. */
const HEATMAP_DEFAULT_ENTER_EASE = [0.85, 0, 0.15, 1] as const;

const HEATMAP_DEFAULT_ENTER_TRANSITION: Transition = {
  type: "tween",
  duration: HEATMAP_DEFAULT_ENTER_DURATION_MS / 1000,
  ease: [0.85, 0, 0.15, 1],
};

/** How long one cell takes to settle, in milliseconds. */
const HEATMAP_ENTER_FADE_MS = 450;

/** A strong ease-out with no overshoot. */
const HEATMAP_ENTER_FADE_EASE = [0.22, 1, 0.36, 1] as const;

/** Extra delay for each row, which leans the wavefront into a slight diagonal. */
const HEATMAP_WAVE_ROW_LEAN_MS = 12;

/** The chart's opacity while `status="loading"`. */
const HEATMAP_LOADING_CHART_OPACITY = 1;

/** The strongest a loading cell pulses to. */
const HEATMAP_DEFAULT_LOADING_CELL_MAX_OPACITY = 0.85;

/** The share of cells that pulse while loading, 0 to 1. */
const HEATMAP_DEFAULT_LOADING_CELL_RANDOMNESS = 1;

/** The opacity of a loading cell that does not pulse. */
const HEATMAP_LOADING_BASE_CELL_OPACITY = 0.2;

/** How long cells take to leave before the loading pulse takes over. */
const HEATMAP_LOADING_CONCEAL_MS = 450;

function seededRandom(seed: number): () => number {
  let state = seed % 2_147_483_647;
  if (state <= 0) state += 2_147_483_646;
  return () => {
    state = (state * 16_807) % 2_147_483_647;
    return (state - 1) / 2_147_483_646;
  };
}

function heatmapCellSeed(column: number, row: number): number {
  return column * 1009 + row * 9176;
}

type HeatmapWaveTiming = {
  /** How long one cell fades in. */
  fadeMs: number;
  /** The CSS easing of that fade. */
  fadeEasing: string;
  /** The delay of the last column after the first. */
  sweepMs: number;
  /** A column's place, 0 to 1, to the share of the sweep that passes before it starts. */
  sweepEase: (t: number) => number;
  rowLeanMs: number;
  columnCount: number;
  /** The time until the last cell has faded in. */
  totalMs: number;
};

type CubicBezierTuple = [number, number, number, number];

const isBezierTuple = (ease: unknown): ease is CubicBezierTuple =>
  Array.isArray(ease) && ease.length === 4 && ease.every((n) => typeof n === "number");

// A line reveal moves its edge along `ease(time)`, so for the wavefront to cross the columns in the
// same rhythm, column `c` starts at the time the edge reaches it: the inverse of the curve, which for
// cubic-bezier(x1, y1, x2, y2) is cubic-bezier(y1, x1, y2, x2).
const inverseBezier = ([x1, y1, x2, y2]: CubicBezierTuple) => cubicBezier(y1, x1, y2, x2);

const defaultSweepEase = inverseBezier([...HEATMAP_DEFAULT_ENTER_EASE]);
const sweepEaseCache = new Map<string, (t: number) => number>();

function resolveSweepEase(ease: unknown): (t: number) => number {
  if (ease === "linear") return (t) => t;
  if (!isBezierTuple(ease)) return defaultSweepEase;
  const key = ease.join(",");
  let fn = sweepEaseCache.get(key);
  if (!fn) {
    fn = inverseBezier(ease);
    sweepEaseCache.set(key, fn);
  }
  return fn;
}

/**
 * The timing of the column wave. A transition gives the sweep its duration and, when it is a tween,
 * its curve, and `animationDurationMs` gives the duration without one. `enterStaggerScale` scales it.
 */
function resolveHeatmapWaveTiming({
  animationDurationMs,
  enterTransition,
  enterStaggerScale,
  columnCount,
  rowCount,
}: {
  animationDurationMs: number;
  enterTransition: Transition | undefined;
  enterStaggerScale: number;
  columnCount: number;
  rowCount: number;
}): HeatmapWaveTiming {
  // A spring without a duration sweeps in the default time, a tween without one in the given time.
  const fallback =
    enterTransition && enterTransition.type !== "tween"
      ? HEATMAP_DEFAULT_ENTER_DURATION_MS
      : animationDurationMs;
  const duration =
    typeof enterTransition?.duration === "number" ? enterTransition.duration : fallback / 1000;
  const ease =
    enterTransition?.type === "tween"
      ? ((enterTransition as { ease?: unknown }).ease ?? HEATMAP_DEFAULT_ENTER_EASE)
      : HEATMAP_DEFAULT_ENTER_EASE;
  const scale = Math.max(0, enterStaggerScale);
  const sweepMs = Math.max(0, duration * 1000) * scale;
  const rowLeanMs = HEATMAP_WAVE_ROW_LEAN_MS * scale;
  const fadeMs = HEATMAP_ENTER_FADE_MS;
  return {
    fadeMs,
    fadeEasing: `cubic-bezier(${HEATMAP_ENTER_FADE_EASE.join(", ")})`,
    sweepMs,
    sweepEase: resolveSweepEase(ease),
    rowLeanMs,
    columnCount,
    totalMs: sweepMs + rowLeanMs * Math.max(0, rowCount - 1) + fadeMs,
  };
}

/** A cell's enter delay: its column's eased place, plus a small lean for its row. */
function heatmapWaveDelayMs(
  column: number,
  row: number,
  timing: Pick<HeatmapWaveTiming, "sweepMs" | "sweepEase" | "rowLeanMs" | "columnCount">,
): number {
  const t =
    timing.columnCount > 1 ? Math.min(1, Math.max(0, column / (timing.columnCount - 1))) : 0;
  return timing.sweepEase(t) * timing.sweepMs + row * timing.rowLeanMs;
}

/** Whether a cell pulses while loading, for a given share of cells. */
function heatmapLoadingCellParticipates(column: number, row: number, randomness: number): boolean {
  if (randomness >= 1) return true;
  if (randomness <= 0) return false;
  return seededRandom(heatmapCellSeed(column, row) + 73_133)() < randomness;
}

export {
  HEATMAP_DEFAULT_ENTER_DURATION_MS,
  HEATMAP_DEFAULT_ENTER_TRANSITION,
  HEATMAP_DEFAULT_LEVEL_COLORS,
  HEATMAP_DEFAULT_LEVEL_STYLES,
  HEATMAP_DEFAULT_LOADING_CELL_MAX_OPACITY,
  HEATMAP_DEFAULT_LOADING_CELL_RANDOMNESS,
  HEATMAP_ENTER_FADE_EASE,
  HEATMAP_ENTER_FADE_MS,
  HEATMAP_LOADING_BASE_CELL_OPACITY,
  HEATMAP_LOADING_CHART_OPACITY,
  HEATMAP_LOADING_CONCEAL_MS,
  HEATMAP_MAX_DAYS,
  HEATMAP_MONTHS_ONE_YEAR,
  HEATMAP_MONTHS_SIX,
  HEATMAP_WAVE_ROW_LEAN_MS,
  HEATMAP_WEEKS_ONE_YEAR,
  buildHeatmapColorScale,
  buildHeatmapColorScaleFromStyles,
  buildHeatmapDayColumns,
  buildHeatmapLegendGradient,
  buildHeatmapQuarterSeparatorGroups,
  buildHeatmapRowOpacity,
  buildHeatmapSeparatorGradientStops,
  countHeatmapWeekDaysOnOrAfter,
  filterHeatmapColumns,
  findHeatmapColumnIndexForDate,
  formatHeatmapDay,
  generateHeatmapSkeletonFromTarget,
  getCalendarQuarter,
  getCalendarQuarterStartDatesBetween,
  getHeatmapCalendarRangeStart,
  getHeatmapColumnMonthAnchor,
  getHeatmapColumnXOffset,
  getHeatmapContributionLevel,
  getHeatmapDayLabels,
  getHeatmapLevel,
  getHeatmapPlotInnerWidth,
  getHeatmapSeparatorColumnIndices,
  getHeatmapSeparatorCount,
  getHeatmapSeparatorLineY,
  getHeatmapSeparatorX,
  getHeatmapShade,
  getHeatmapTimeExtent,
  getHeatmapWeekCount,
  getHeatmapWeekStartAlignedToRange,
  getHeatmapWeekStartSunday,
  getHeatmapYearStartMonth,
  heatmapCellSeed,
  heatmapLevelCellFillOpacity,
  heatmapLevelPatternRenderOptions,
  heatmapLoadingCellParticipates,
  heatmapLocaleWeekStart,
  heatmapRectCells,
  heatmapWaveDelayMs,
  inferHeatmapCalendarRangeStart,
  isHeatmapCalendar,
  isHeatmapDayData,
  isHeatmapGhostBin,
  isHeatmapHoverEffectEnabled,
  isHeatmapLevelPattern,
  levelStylesFromColors,
  parseHeatmapDay,
  regroupHeatmapWeeks,
  resolveHeatmapDisplayRange,
  resolveHeatmapHoverStyle,
  resolveHeatmapRowOpacity,
  resolveHeatmapSeparatorLayout,
  resolveHeatmapSeparatorStrokeDasharray,
  resolveHeatmapWaveTiming,
  resolveHeatmapWeekRange,
  rotateHeatmapColumnBins,
  shouldShowHeatmapYAxisTick,
  stepHeatmapCell,
};
export type {
  HeatmapBin,
  HeatmapCellAt,
  HeatmapColumn,
  HeatmapDatum,
  HeatmapDayColumnsOptions,
  HeatmapDayData,
  HeatmapDisplayRange,
  HeatmapHoverStyleParams,
  HeatmapLevelColors,
  HeatmapLevelFillMode,
  HeatmapLevelStyle,
  HeatmapLevelStyles,
  HeatmapMark,
  HeatmapRectCell,
  HeatmapSeparatorGradient,
  HeatmapSeparatorGradientStop,
  HeatmapSeparatorGroup,
  HeatmapSeparatorGroupBy,
  HeatmapSeparatorLayout,
  HeatmapSeparatorParsedConfig,
  HeatmapSeparatorStrokeStyle,
  HeatmapSplit,
  HeatmapWaveTiming,
  HeatmapWeekRange,
  HeatmapWeekStartDay,
  HeatmapYAxisLabelFormat,
  HeatmapYAxisTickFilter,
};
