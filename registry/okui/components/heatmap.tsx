// SPDX-License-Identifier: Apache-2.0
"use client";

import { Toggle as TogglePrimitive } from "@ui-sdk/react/toggle";
import * as React from "react";

import { useLocale, useMessages } from "@/hooks/okui/use-messages";
import { feedbackSource, useFeedback } from "@/lib/okui/feedback";
import { heatColor, type HeatTone } from "@/lib/okui/heat";
import { cn } from "@/lib/utils";

type HeatmapDatum = {
  /** `"2026-03-14"`: a day, written year-month-day. */
  date: string;
  value: number;
};

type HeatmapProps = {
  /** A value for each day that has one: a list of `{ date, value }`, or an object by date. */
  data: HeatmapDatum[] | Record<string, number>;
  /** Shows that whole year. Without it, `from` and `to` set the range, or else the span of the data. */
  year?: number;
  /** The first day shown, `"2026-01-01"`. */
  from?: string;
  /** The last day shown. */
  to?: string;
  /** The day a week starts on, 0 for Sunday to 6 for Saturday. It is the language's by default. */
  weekStartsOn?: Week;
  /** How many shades there are, the empty one included. It is 5 by default, from 2 to 9. `colors` sets it by its length. */
  levels?: number;
  /** Your own color for each shade after the empty one, any CSS color, light to dark. It replaces `tone`, and it is how a multi-hue scale is made. */
  colors?: string[];
  /** The value that takes the darkest shade. It is the largest value by default. */
  max?: number;
  /** The color the shades take. `accent`, the default, is the accent of your theme. With `diverging` it is the color above zero, `teal` by default. */
  tone?: HeatTone;
  /** With `diverging`, the color below zero. `rose` by default. */
  negativeTone?: HeatTone;
  /** `sequential` shades by size alone. `diverging` colors a day above zero with `tone` and below it with `negativeTone`, and `max` is the size from zero. */
  scale?: "sequential" | "diverging";
  /** Writes the value in its cell: every cell, or those at or above the size you give. It needs cells large enough, so set `cellSize`. */
  showValues?: boolean | number;
  /** How a value is written inside a cell. It is `format` by default. */
  formatCell?: (value: number) => string;
  shape?: "square" | "rounded" | "circle";
  /** The space between cells, in pixels. */
  gap?: number;
  /** A fixed size for a cell, in pixels. The calendar then keeps it and scrolls sideways when it is wider than its box. Without it the cells share the width. */
  cellSize?: number;
  /** Where the weeks are split: at each month, at each quarter, or not at all. */
  separators?: "none" | "month" | "quarter";
  /** What shows at a split: more space only, or a line, solid or dashed. */
  separator?: "gap" | "solid" | "dashed";
  /** The line at a split fades out at its ends. */
  separatorFade?: boolean;
  /** The day names down the side: all seven, every other one, or none. */
  weekdays?: "all" | "alternate" | "none";
  /** The month names across the top. */
  monthLabels?: boolean;
  /** The "Less, More" key below: a row of the shades, or one gradient. It also shows which cells have a shade when you point at it. A `diverging` scale has none unless you ask for it. */
  legend?: false | "steps" | "gradient";
  /** The words at the two ends of the key. "Less" and "More" by default. */
  legendLabels?: [React.ReactNode, React.ReactNode];
  /**
   * Marks each shade with a pattern as well as a color, so shades can be told apart without color:
   * one kind for all, or a list with one for each shade after the empty one. `dither` draws the
   * shades as flat dots of one color, denser as the shade gets darker, like a one-ink print.
   */
  pattern?: HeatPattern | HeatPattern[];
  /** A label above the cell under the pointer or focus, with its date and value. On by default. Give a function to write what it says. */
  tooltip?: boolean | ((cell: { date: string; value: number | undefined }) => React.ReactNode);
  /** How much the cell under the pointer grows, 1 for not at all. It is 1.2 by default. */
  activeScale?: number;
  /** How faint the other cells go while one is under the pointer or focus, 1 for not at all. */
  inactiveOpacity?: number;
  /** How strong the cells of a weekday are, from 0 to 1, given the weekday with 0 for Sunday. A weekend is faded with it. */
  rowOpacity?: (weekday: number) => number;
  /** Shows a pulsing placeholder in place of the data. */
  loading?: boolean;
  /** What the placeholder says over the grid. The language's "Loading" by default, and `false` for nothing. */
  loadingLabel?: React.ReactNode | false;
  /** Makes the days buttons, one of which can be chosen. */
  selectable?: boolean;
  /** The chosen day, `"2026-03-14"`. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  /** How a value is written in a day's name and in the label. A number by default. */
  format?: (value: number) => string;
  /** The language of the names and the dates. It is the language of the page by default. */
  locale?: string;
  className?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
};

const DAY = 86_400_000;
const LIMIT = 3660;

const parse = (date: string) => {
  const [year, month, day] = date.split("-").map(Number) as [number, number, number];
  return Date.UTC(year, month - 1, day);
};
const stamp = (time: number) => new Date(time).toISOString().slice(0, 10);

// The corners follow the theme: `rounded` is the theme's own small radius, so it goes to nothing in a
// sharp theme and grows with the radius setting. `square` and `circle` are always what they say.
const DAY_SHAPE = {
  square: "rounded-none",
  rounded: "rounded-[calc(var(--ok-radius-check)*1.5)]",
  circle: "rounded-full",
} as const;

type HeatPattern = "none" | "dots" | "stripes" | "dither";

// Opacity is the product of two things that can both be set: the weekday's own strength and the
// state, dimmed by the key or faint because another cell is under the pointer.
const DAY_CELL = [
  "ok-focus-ring relative flex aspect-square w-full min-w-0 items-center justify-center outline-transparent",
  "text-[0.6875rem] leading-none font-medium text-foreground tabular-nums",
  "opacity-[calc(var(--ok-row,1)*var(--ok-state,1))]",
  "transition-[opacity,background-color,scale,box-shadow] duration-(--ok-dur-hover) ease-(--ok-ease-out)",
  "data-dim:[--ok-state:0.3] data-inactive:[--ok-state:var(--ok-inactive)]",
  "data-active:z-10 data-active:scale-(--ok-scale) data-active:ring-2 data-active:ring-(--ok-ring)",
  "motion-reduce:transition-none",
].join(" ");
const DAY_EMPTY = "bg-foreground/[0.07]";

// What a shade carries beyond its color. Dots and stripes get finer as the shade gets darker and are
// drawn in the text color at a low strength, so they read on every tone. A dither is the tone itself
// in flat dots, a quarter, a half, three quarters and all of the cell.
function patternImage(kind: HeatPattern, level: number, levels: number, ink: string) {
  if (kind === "none") return undefined;
  if (kind === "dither") {
    const density = level / (levels - 1);
    if (density >= 0.875) return `linear-gradient(${ink}, ${ink})`;
    if (density >= 0.625) return `conic-gradient(transparent 0 25%, ${ink} 0) 0 0 / 4px 4px`;
    if (density >= 0.375)
      return `repeating-conic-gradient(${ink} 0 25%, transparent 0 50%) 0 0 / 4px 4px`;
    return `conic-gradient(${ink} 0 25%, transparent 0) 0 0 / 4px 4px`;
  }
  const mark = "color-mix(in oklab, var(--foreground) 45%, transparent)";
  const step = Math.max(2.5, 8 - level * 1.25);
  return kind === "dots"
    ? `radial-gradient(${mark} 0.7px, transparent 0.8px) 0 0 / ${step}px ${step}px`
    : `repeating-linear-gradient(135deg, ${mark} 0 0.75px, transparent 0.75px ${step}px)`;
}

type DayBlock = { key: number; days: number[]; start: number; columns: number };

type Week = 0 | 1 | 2 | 3 | 4 | 5 | 6;

// The first day of the week in a language, from the browser's own data: 0 is Sunday.
function weekStartOf(tag: string): Week {
  try {
    const locale = new Intl.Locale(tag) as unknown as {
      getWeekInfo?: () => { firstDay: number };
      weekInfo?: { firstDay: number };
    };
    const info = locale.getWeekInfo?.() ?? locale.weekInfo;
    return ((info?.firstDay ?? 7) % 7) as Week;
  } catch {
    return 0;
  }
}

// Where a day of a block lands: its week column, and its weekday row below the labels.
function placeDay(block: DayBlock, index: number, first: Week, rowBase: number) {
  const lead = (new Date(block.days[0]!).getUTCDay() - first + 7) % 7;
  const offset = lead + index;
  return { column: block.start + Math.floor(offset / 7), row: rowBase + (offset % 7) };
}

/**
 * A year of days as a grid of weeks, the way a contribution graph is drawn: a column for each week,
 * a row for each weekday, and each day shaded by its value. Month and weekday names label the
 * edges, the weeks can be split at each month or quarter, and a legend explains the shades. Days
 * can be made buttons, one of which is chosen, moved between with the arrow keys.
 */
function Heatmap({
  data,
  year,
  from: fromProp,
  to: toProp,
  weekStartsOn,
  levels: levelsProp = 5,
  colors,
  max: maxProp,
  tone: toneProp,
  negativeTone = "rose",
  scale = "sequential",
  showValues = false,
  formatCell,
  shape = "rounded",
  gap = 3,
  cellSize,
  separators = "none",
  separator = "gap",
  separatorFade = false,
  weekdays = "alternate",
  monthLabels = true,
  legend: legendProp,
  legendLabels,
  pattern = "none",
  tooltip = true,
  activeScale = 1.2,
  inactiveOpacity = 1,
  rowOpacity,
  loading = false,
  loadingLabel,
  selectable = false,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  format: formatProp,
  locale,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
}: HeatmapProps) {
  const messages = useMessages();
  const language = useLocale();
  const tag = locale ?? language;
  const emit = useFeedback();
  const levels = colors ? colors.length + 1 : Math.min(9, Math.max(2, Math.round(levelsProp)));

  const [ownValue, setOwnValue] = React.useState<string | null>(defaultValue);
  const chosen = valueProp !== undefined ? valueProp : ownValue;
  const [hover, setHover] = React.useState<string | null>(null);
  const [highlight, setHighlight] = React.useState<number | null>(null);
  const [tip, setTip] = React.useState<{ x: number; y: number; h: number } | null>(null);
  const [fade, setFade] = React.useState<{ start: number; end: number }>({ start: 0, end: 0 });
  const grid = React.useRef<HTMLDivElement | null>(null);
  const scroller = React.useRef<HTMLDivElement | null>(null);

  const numbers = React.useMemo(() => new Intl.NumberFormat(tag), [tag]);
  const format = formatProp ?? ((value: number) => numbers.format(value));
  const cellText = formatCell ?? format;
  const showFrom = showValues === true ? 0 : showValues === false ? Infinity : showValues;
  const diverging = scale === "diverging";
  const tone = toneProp ?? (diverging ? "teal" : "accent");
  const legend = legendProp ?? (diverging ? false : "steps");

  const values = React.useMemo(() => {
    const map = new Map<string, number>();
    if (Array.isArray(data)) for (const item of data) map.set(item.date, item.value);
    else for (const [date, value] of Object.entries(data)) map.set(date, value);
    return map;
  }, [data]);

  const first = weekStartsOn ?? weekStartOf(tag);

  const range = React.useMemo(() => {
    if (fromProp && toProp) return [parse(fromProp), parse(toProp)] as const;
    if (year !== undefined) return [Date.UTC(year, 0, 1), Date.UTC(year, 11, 31)] as const;
    const times = [...values.keys()].map(parse).filter((time) => !Number.isNaN(time));
    if (times.length === 0) return null;
    return [Math.min(...times), Math.max(...times)] as const;
  }, [fromProp, toProp, year, values]);

  const max =
    maxProp ??
    (() => {
      let largest = 0;
      if (range) {
        for (const [date, value] of values) {
          const time = parse(date);
          if (time >= range[0] && time <= range[1]) {
            largest = Math.max(largest, diverging ? Math.abs(value) : value);
          }
        }
      }
      return largest;
    })();
  const levelOf = (value: number | undefined) => {
    if (value === undefined || max <= 0) return 0;
    const size = diverging ? Math.abs(value) : value;
    if (size <= 0) return 0;
    return Math.min(levels - 1, Math.max(1, Math.ceil((size / max) * (levels - 1))));
  };
  const shade = (level: number) => (level <= 0 ? 0 : 0.18 + 0.82 * (level / (levels - 1)));

  const names = React.useMemo(() => {
    const month = new Intl.DateTimeFormat(tag, { month: "short", timeZone: "UTC" });
    const weekday = (style: "short" | "narrow") =>
      new Intl.DateTimeFormat(tag, { weekday: style, timeZone: "UTC" });
    const date = new Intl.DateTimeFormat(tag, { dateStyle: "long", timeZone: "UTC" });
    const short = new Intl.DateTimeFormat(tag, { dateStyle: "medium", timeZone: "UTC" });
    return { month, short: weekday("short"), narrow: weekday("narrow"), date, medium: short };
  }, [tag]);

  // With a fixed cell size the grid scrolls, so the weekday names stand beside it and stay in view.
  const weekdayInGrid = weekdays !== "none" && !cellSize;

  // The layout: every day in a block, a block for each split, and a column and row for each day.
  const layout = React.useMemo(() => {
    if (!range) return null;
    const total = Math.min(LIMIT, Math.round((range[1] - range[0]) / DAY) + 1);
    const groupOf = (time: number) => {
      if (separators === "none") return 0;
      const at = new Date(time);
      const month = at.getUTCFullYear() * 12 + at.getUTCMonth();
      return separators === "month" ? month : Math.floor(month / 3);
    };
    const blocks: DayBlock[] = [];
    for (let index = 0; index < total; index += 1) {
      const time = range[0] + index * DAY;
      const key = groupOf(time);
      const last = blocks[blocks.length - 1];
      if (last && last.key === key) last.days.push(time);
      else blocks.push({ key, days: [time], start: 0, columns: 0 });
    }
    const gutters = separators === "none" ? 0 : 1;
    let column = (weekdayInGrid ? 1 : 0) + 1;
    for (const block of blocks) {
      const lead = (new Date(block.days[0]!).getUTCDay() - first + 7) % 7;
      block.columns = Math.floor((lead + block.days.length - 1) / 7) + 1;
      block.start = column;
      column += block.columns + gutters;
    }
    return { blocks, gutters, columns: column - 1 - gutters };
  }, [range, separators, weekdayInGrid, first]);

  const rowBase = 1 + (separators === "quarter" ? 1 : 0) + (monthLabels ? 1 : 0);

  const cells = React.useMemo(() => {
    if (!layout) return [];
    return layout.blocks.flatMap((block) =>
      block.days.map((time, index) => {
        const date = stamp(time);
        return { date, time, ...placeDay(block, index, first, rowBase), value: values.get(date) };
      }),
    );
  }, [layout, values, rowBase, first]);

  const labels = React.useMemo(() => {
    if (!layout || !monthLabels) return [];
    const found: { column: number; text: string }[] = [];
    for (const block of layout.blocks) {
      block.days.forEach((time, index) => {
        const at = new Date(time);
        if (at.getUTCDate() !== 1 && !(index === 0 && block === layout.blocks[0])) return;
        found.push({
          column: placeDay(block, index, first, rowBase).column,
          text: names.month.format(time),
        });
      });
    }
    // A name that would sit on the next one, a short first month, is left out.
    return found.filter((label, index) => {
      const next = found[index + 1];
      return !next || next.column - label.column >= 3;
    });
  }, [layout, monthLabels, names, first, rowBase]);

  const tabbable = (() => {
    if (chosen && cells.some((cell) => cell.date === chosen)) return chosen;
    return cells.find((cell) => cell.value !== undefined)?.date ?? cells[0]?.date ?? null;
  })();

  function choose(date: string, pressed: boolean, source?: ReturnType<typeof feedbackSource>) {
    const next = pressed ? date : null;
    setOwnValue(next);
    onValueChange?.(next);
    if (source && pressed) emit("select", { source });
  }

  function enter(date: string, element: HTMLElement) {
    setHover(date);
    const box = grid.current;
    if (!tooltip || !box) return;
    const outer = box.getBoundingClientRect();
    const inner = element.getBoundingClientRect();
    const middle = inner.left + inner.width / 2;
    const rtl = getComputedStyle(box).direction === "rtl";
    setTip({
      x: rtl ? outer.right - middle : middle - outer.left,
      y: inner.top - outer.top,
      h: inner.height,
    });
  }
  function leave() {
    setHover(null);
    setTip(null);
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const target = (event.target as HTMLElement).closest<HTMLElement>("[data-date]");
    if (!target || !range) return;
    const time = parse(target.dataset.date ?? "");
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const steps: Record<string, number> = {
      ArrowDown: 1,
      ArrowUp: -1,
      ArrowRight: rtl ? -7 : 7,
      ArrowLeft: rtl ? 7 : -7,
    };
    let next: number | null = null;
    if (event.key in steps) next = time + steps[event.key]! * DAY;
    else if (event.key === "Home") next = range[0];
    else if (event.key === "End") next = range[1];
    if (next === null) return;
    event.preventDefault();
    next = Math.min(range[1], Math.max(range[0], next));
    grid.current?.querySelector<HTMLElement>(`[data-date="${stamp(next)}"]`)?.focus();
  }

  const columnsTemplate = (() => {
    if (!layout) return undefined;
    const week = cellSize ? `${cellSize}px` : "minmax(0, 1fr)";
    const parts: string[] = [];
    if (weekdayInGrid) parts.push("auto");
    layout.blocks.forEach((block, index) => {
      for (let at = 0; at < block.columns; at += 1) parts.push(week);
      if (layout.gutters && index < layout.blocks.length - 1) {
        parts.push(separator === "gap" ? "0.25rem" : "0.75rem");
      }
    });
    return parts.join(" ");
  })();

  // A fixed size makes the rows known, so the names beside the grid line up with its rows.
  const rowsTemplate = cellSize
    ? [
        ...(separators === "quarter" ? ["1rem"] : []),
        ...(monthLabels ? ["1rem"] : []),
        ...Array.from({ length: 7 }, () => `${cellSize}px`),
      ].join(" ")
    : undefined;

  // A day below zero on a diverging scale takes `negativeTone`, whatever `tone` is.
  const ramp = (level: number, below = false) =>
    below
      ? heatColor(shade(level), negativeTone)
      : colors
        ? (colors[level - 1] ?? colors[colors.length - 1]!)
        : heatColor(shade(level), tone);
  const ringOf = (level: number, below = false) =>
    colors && !below
      ? ramp(level)
      : heatColor(shade(Math.max(1, level)), below ? negativeTone : tone, 1.35);
  const kindOf = (level: number): HeatPattern =>
    Array.isArray(pattern) ? (pattern[level - 1] ?? "none") : pattern;
  const imageOf = (level: number, below = false) =>
    level > 0 ? patternImage(kindOf(level), level, levels, ramp(levels - 1, below)) : undefined;
  const swatch = (level: number, below = false): React.CSSProperties => ({
    backgroundColor: level > 0 && kindOf(level) !== "dither" ? ramp(level, below) : undefined,
    backgroundImage: imageOf(level, below),
  });
  const bare = (level: number) => level === 0 || kindOf(level) === "dither";

  // A calendar that scrolls clips what sticks out above it, so a label near the top goes below.
  const below = Boolean(cellSize && tip && tip.y < 44);
  const tipCell = hover ? cells.find((cell) => cell.date === hover) : undefined;

  // The sides of a scrolling calendar fade where there is more to see.
  React.useEffect(() => {
    const box = scroller.current;
    if (!cellSize || !box) return;
    const measure = () => {
      const reach = box.scrollWidth - box.clientWidth;
      const moved = Math.abs(box.scrollLeft);
      const rtl = getComputedStyle(box).direction === "rtl";
      const hiddenStart = moved;
      const hiddenEnd = Math.max(0, reach - moved);
      // The mask is drawn from the screen edges, so start and end swap in an RTL page.
      setFade(
        rtl ? { start: hiddenEnd, end: hiddenStart } : { start: hiddenStart, end: hiddenEnd },
      );
    };
    measure();
    box.addEventListener("scroll", measure, { passive: true });
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(box);
    return () => {
      box.removeEventListener("scroll", measure);
      observer?.disconnect();
    };
  }, [cellSize, layout]);

  const edge = (hidden: number) => (hidden > 1 ? 28 : 0);
  const mask =
    cellSize && (fade.start > 1 || fade.end > 1)
      ? `linear-gradient(to right, transparent, #000 ${edge(fade.start)}px, #000 calc(100% - ${edge(fade.end)}px), transparent)`
      : undefined;

  const weekdayNames = (inGrid: boolean) =>
    weekdays === "none"
      ? null
      : Array.from({ length: 7 }, (_, row) => {
          const day = (first + row) % 7;
          if (weekdays === "alternate" && ![1, 3, 5].includes(day)) return null;
          // 2026-01-04 is a Sunday.
          const time = Date.UTC(2026, 0, 4 + day);
          return (
            <span
              key={`w${row}`}
              aria-hidden="true"
              suppressHydrationWarning
              className="flex items-center pe-1 text-[0.6875rem] leading-none text-muted-foreground"
              style={{ gridColumn: inGrid ? 1 : undefined, gridRow: rowBase + row }}
            >
              {(weekdays === "all" ? names.narrow : names.short).format(time)}
            </span>
          );
        });

  const tipContent =
    typeof tooltip === "function" && tipCell ? (
      tooltip({ date: tipCell.date, value: tipCell.value })
    ) : tipCell ? (
      <>
        <span className="text-muted-foreground">{names.medium.format(tipCell.time)}</span>
        <bdi
          dir="ltr"
          className="font-mono font-medium tabular-nums"
          style={
            diverging && tipCell.value
              ? { color: heatColor(1, tipCell.value < 0 ? negativeTone : tone, 1.35) }
              : undefined
          }
        >
          {tipCell.value === undefined ? messages.heatmapNoData : format(tipCell.value)}
        </bdi>
      </>
    ) : null;

  const faint = inactiveOpacity < 1 && hover !== null;

  return (
    <div
      data-slot="heatmap"
      role="group"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledby}
      aria-busy={loading || undefined}
      className={cn("ok-text text-foreground", cellSize ? "w-fit max-w-full" : "w-full", className)}
      style={
        {
          "--ok-scale": activeScale,
          "--ok-inactive": inactiveOpacity,
        } as React.CSSProperties
      }
      onPointerLeave={leave}
    >
      <div className={cn(cellSize && "flex")}>
        {cellSize && weekdays !== "none" ? (
          <div
            aria-hidden="true"
            className="grid shrink-0 pe-2"
            style={{ gridTemplateRows: rowsTemplate, gap }}
          >
            {weekdayNames(false)}
          </div>
        ) : null}
        <div
          ref={scroller}
          className={cn("relative", cellSize && "min-w-0 overflow-x-auto pb-2")}
          style={{ maskImage: mask, WebkitMaskImage: mask }}
        >
          <div
            ref={grid}
            className={cn("relative grid", cellSize ? "w-max" : "w-full")}
            style={{ gridTemplateColumns: columnsTemplate, gridTemplateRows: rowsTemplate, gap }}
            onKeyDown={selectable ? onKeyDown : undefined}
          >
            {layout && separators === "quarter"
              ? layout.blocks.map((block) => (
                  <span
                    key={`q${block.start}`}
                    aria-hidden="true"
                    className="text-[0.6875rem] font-medium whitespace-nowrap text-foreground"
                    style={{ gridColumn: `${block.start} / span ${block.columns}`, gridRow: 1 }}
                  >
                    {messages.heatmapQuarter(
                      (Math.floor(new Date(block.days[0]!).getUTCMonth() / 3) % 4) + 1,
                    )}
                  </span>
                ))
              : null}
            {labels.map((label) => (
              <span
                key={`m${label.column}`}
                aria-hidden="true"
                suppressHydrationWarning
                className="text-[0.6875rem] whitespace-nowrap text-muted-foreground"
                style={{
                  gridColumn: `${label.column} / span 4`,
                  gridRow: separators === "quarter" ? 2 : 1,
                }}
              >
                {label.text}
              </span>
            ))}
            {weekdayInGrid ? weekdayNames(true) : null}
            {layout && layout.gutters && separator !== "gap"
              ? layout.blocks.slice(0, -1).map((block) => (
                  <span
                    key={`s${block.start}`}
                    aria-hidden="true"
                    className={cn(
                      "h-full w-0 justify-self-center border-s border-border-strong/70",
                      separator === "dashed" && "border-dashed",
                      separatorFade &&
                        "[mask-image:linear-gradient(to_bottom,transparent,#000_22%,#000_78%,transparent)]",
                    )}
                    style={{
                      gridColumn: block.start + block.columns,
                      gridRow: `${rowBase} / span 7`,
                    }}
                  />
                ))
              : null}
            {cells.map((cell) => {
              const level = loading ? 0 : levelOf(cell.value);
              const place = { gridColumn: cell.column, gridRow: cell.row };
              const shapeClass = DAY_SHAPE[shape];
              if (loading) {
                return (
                  <span
                    key={cell.date}
                    aria-hidden="true"
                    className={cn(
                      DAY_CELL,
                      shapeClass,
                      DAY_EMPTY,
                      "animate-pulse motion-reduce:animate-none",
                    )}
                    style={{ ...place, animationDelay: `${(cell.column % 14) * 70}ms` }}
                  />
                );
              }
              const name = `${names.date.format(cell.time)}: ${
                cell.value === undefined ? messages.heatmapNoData : format(cell.value)
              }`;
              const weekday = new Date(cell.time).getUTCDay();
              const below = diverging && (cell.value ?? 0) < 0;
              const text =
                cell.value !== undefined && Math.abs(cell.value) >= showFrom
                  ? cellText(cell.value)
                  : null;
              const shown =
                text === null ? null : (
                  <bdi dir="ltr" aria-hidden="true">
                    {text}
                  </bdi>
                );
              const style = {
                ...place,
                ...swatch(level, below),
                "--ok-ring": ringOf(level, below),
                "--ok-row": rowOpacity ? rowOpacity(weekday) : undefined,
              } as React.CSSProperties;
              const active = hover === cell.date ? "" : undefined;
              const dim = highlight !== null && highlight !== level ? "" : undefined;
              const inactive = faint && hover !== cell.date ? "" : undefined;
              const className = cn(DAY_CELL, shapeClass, bare(level) && DAY_EMPTY);
              if (!selectable) {
                return (
                  <span
                    key={cell.date}
                    role="img"
                    aria-label={name}
                    suppressHydrationWarning
                    data-date={cell.date}
                    data-level={level}
                    data-active={active}
                    data-dim={dim}
                    data-inactive={inactive}
                    className={className}
                    style={style}
                    onPointerEnter={(event) => enter(cell.date, event.currentTarget)}
                  >
                    {shown}
                  </span>
                );
              }
              const pressed = chosen === cell.date;
              return (
                <TogglePrimitive
                  key={cell.date}
                  data-date={cell.date}
                  data-level={level}
                  data-active={active}
                  data-dim={dim}
                  data-inactive={inactive}
                  aria-label={name}
                  suppressHydrationWarning
                  tabIndex={tabbable === cell.date ? 0 : -1}
                  pressed={pressed}
                  onPressedChange={(next, details) =>
                    choose(cell.date, next, feedbackSource(details.source))
                  }
                  onPointerEnter={(event) => enter(cell.date, event.currentTarget)}
                  onFocus={(event) => enter(cell.date, event.currentTarget)}
                  onBlur={leave}
                  className={cn(
                    className,
                    "cursor-pointer data-pressed:z-10 data-pressed:ring-2 data-pressed:ring-foreground",
                  )}
                  style={style}
                >
                  {shown}
                </TogglePrimitive>
              );
            })}
            {tooltip && tip && tipCell && !loading ? (
              <div
                aria-hidden="true"
                data-slot="heatmap-tooltip"
                style={{ insetInlineStart: tip.x, top: below ? tip.y + tip.h + 8 : tip.y - 8 }}
                className={cn(
                  "pointer-events-none absolute z-20 flex w-0 justify-center",
                  !below && "-translate-y-full",
                )}
              >
                <div className="ok-text flex w-max items-center gap-2 rounded-lg border border-border bg-popover px-2.5 py-1 text-xs whitespace-nowrap text-popover-foreground shadow-md">
                  {tipContent}
                </div>
              </div>
            ) : null}
            {loading && loadingLabel !== false ? (
              <div
                role="status"
                className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center text-sm text-muted-foreground"
              >
                {loadingLabel ?? messages.heatmapLoading}
              </div>
            ) : null}
          </div>
        </div>
      </div>
      {legend && !loading ? (
        <div
          aria-hidden="true"
          className="mt-3 flex items-center justify-center gap-2 text-[0.6875rem] text-muted-foreground"
          onPointerLeave={() => setHighlight(null)}
        >
          <span>{legendLabels?.[0] ?? messages.heatmapLess}</span>
          {legend === "steps" ? (
            <span className="flex items-center" style={{ gap }}>
              {Array.from({ length: levels }, (_, level) => (
                <span
                  key={level}
                  data-level={level}
                  className={cn(
                    "block size-3 transition-opacity duration-(--ok-dur-hover) motion-reduce:transition-none",
                    DAY_SHAPE[shape],
                    bare(level) && DAY_EMPTY,
                    highlight !== null && highlight !== level && "opacity-40",
                  )}
                  style={swatch(level)}
                  onPointerEnter={() => setHighlight(level)}
                />
              ))}
            </span>
          ) : (
            <span
              className="block h-2 w-28 rounded-full rtl:-scale-x-100"
              style={{
                backgroundImage: `linear-gradient(in oklab to right, ${(colors ?? [ramp(1), ramp(levels - 1)]).join(", ")})`,
              }}
            />
          )}
          <span>{legendLabels?.[1] ?? messages.heatmapMore}</span>
        </div>
      ) : null}
    </div>
  );
}

export { Heatmap };
export type { HeatPattern, HeatmapDatum, HeatmapProps };
