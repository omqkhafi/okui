// SPDX-License-Identifier: Apache-2.0
"use client";

import { Button } from "@ui-sdk/react/button";
import * as m from "motion/react-m";
import * as React from "react";
import { createPortal } from "react-dom";

import { GANTT_HEADER_HEIGHT } from "@/components/okui/gantt-chart";
import { useGantt, useGanttHover } from "@/components/okui/gantt-chart-context";
import { useMessages } from "@/hooks/okui/use-messages";
import {
  GANTT_SCALES,
  type GanttTier,
  ganttDayOffset,
  ganttLabelColor,
  ganttLabelOpacity,
  ganttStaggerIndex,
  ganttTierOpacityCss,
  ganttTierTicks,
  ganttWeekStart,
  ganttX,
} from "@/lib/okui/gantt-chart-core";
import { cn } from "@/lib/utils";

// The time axis, the gridlines and the Today chip of a Gantt chart.

/**
 * How tick labels react to hover:
 * - `"fade"`: labels under or near the date pill fade out.
 * - `"highlight"`: the hovered day's label lights up (and shows even when its tier is faded out), and
 *   nearby labels blend toward the color by distance.
 * - `"none"`: labels never change.
 * - `"auto"`: `"fade"` while a `GanttTooltip` date pill is shown, else `"highlight"` on the bottom
 *   axis, and `"none"` on the top axis.
 */
type GanttAxisHoverEffect = "auto" | "fade" | "highlight" | "none";

interface GanttAxisProps {
  /** Top: the month row, which holds the Today chip. Bottom: week and day ticks. */
  position?: "top" | "bottom";
  /** The tiers to draw. By default `["month"]` on top and `["week", "day"]` below. */
  tiers?: GanttTier[];
  /** Replace a tier's label text. */
  formatLabel?: (date: Date, tier: GanttTier) => string;
  /** How labels react to the hovered day. "auto" by default. */
  hoverEffect?: GanttAxisHoverEffect;
  /** `"fade"`: half the date pill's width, px (the zone that hides). 50 by default, 96 in Arabic. */
  tickerHalfWidth?: number;
  /** `"highlight"`: the color of the hovered label. The chart foreground by default. */
  activeLabelColor?: string;
  /** `"highlight"`: the color nearby labels blend toward. `activeLabelColor` by default. */
  nearbyLabelColor?: string;
  /** `"highlight"`: the distance, px, over which nearby labels blend. 80 by default. */
  highlightRadius?: number;
  labelClassName?: string;
}

const EDGE_MASK =
  "linear-gradient(to right, transparent, black 28px, black calc(100% - 28px), transparent)";

const TOP_TIERS: GanttTier[] = ["month"];
const BOTTOM_TIERS: GanttTier[] = ["week", "day"];

interface Tick {
  tier: GanttTier;
  day: number;
  label: string;
}

/**
 * The time axis. Ticks are keyed by date, so they slide during zooms, and each tier fades in by the
 * px its unit gets, never by the scale's name. Week ticks label the first day of the week, so day ticks
 * skip it.
 */
function GanttAxis({
  position = "bottom",
  tiers = position === "top" ? TOP_TIERS : BOTTOM_TIERS,
  formatLabel,
  hoverEffect = "auto",
  tickerHalfWidth: tickerHalfWidthProp,
  activeLabelColor = "var(--chart-foreground, var(--foreground))",
  nearbyLabelColor,
  highlightRadius = 80,
  labelClassName,
}: GanttAxisProps) {
  const {
    today,
    horizon,
    enter,
    hasToday,
    dayToDate,
    t0,
    t1,
    plotWidth,
    datePillActive,
    formatters,
    locale,
    reduceMotion,
  } = useGantt();
  const hover = useGanttHover();
  const weekStartsOn = ganttWeekStart(locale);
  // Arabic writes weekday names in full ("الأربعاء 23"), so its day labels and its date pill are wider.
  const longNames = /^ar\b/.test(locale);
  const tickerHalfWidth = tickerHalfWidthProp ?? (longNames ? 96 : 50);
  const density = (tier: GanttTier) =>
    ganttTierOpacityCss(tier, longNames && tier === "day" ? 72 : undefined);

  const ticks = React.useMemo<Tick[]>(() => {
    const format: Record<GanttTier, (date: Date) => string> = {
      month: formatters.month,
      week: formatters.day,
      day: formatters.weekdayDay,
    };
    const start = dayToDate(horizon.start);
    const end = dayToDate(horizon.end);
    return tiers.flatMap((tier) =>
      ganttTierTicks(tier, start, end, weekStartsOn)
        .filter((d) => !(tier === "day" && tiers.includes("week") && d.getDay() === weekStartsOn))
        .map((d) => ({
          tier,
          day: ganttDayOffset(today, d),
          label: formatLabel?.(d, tier) ?? format[tier](d),
        })),
    );
  }, [tiers, horizon, today, dayToDate, formatLabel, formatters, weekStartsOn]);

  let effect: Exclude<GanttAxisHoverEffect, "auto"> = "none";
  if (hoverEffect !== "auto") effect = hoverEffect;
  else if (position === "bottom") effect = datePillActive ? "fade" : "highlight";

  /** How one tick reacts to the hover: an opacity multiplier and a color. */
  const react = (tick: Tick): Reaction => {
    if (!hover || effect === "none" || plotWidth <= 0) return { fade: 1 };
    const start = t0.get();
    const span = t1.get() - start;
    const x = ((tick.day + 0.5 - start) / span) * plotWidth;
    const hoveredLabel = tick.day === hover.day ? tick.label : null;
    if (effect === "fade") {
      return { fade: ganttLabelOpacity(tick.label, x, hover.x, hoveredLabel, tickerHalfWidth) };
    }
    const { active, color } = ganttLabelColor(
      tick.label,
      x,
      hover.x,
      hoveredLabel,
      highlightRadius,
      activeLabelColor,
      nearbyLabelColor ?? activeLabelColor,
    );
    return { fade: 1, color, force: active };
  };

  if (position === "top") {
    return (
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
        {ticks
          // The Today chip names the current month, so skip labels it would cover.
          .filter((t) => !(hasToday && t.tier === "month" && Math.abs(t.day) <= 3))
          .map((t, i) => (
            <m.div
              animate={{ opacity: 1, y: 0 }}
              className="absolute bottom-2.5"
              initial={enter ? { opacity: 0, y: 4 } : false}
              key={`${t.tier}-${t.day}`}
              style={{ insetInlineStart: ganttX(t.day) }}
              transition={reduceMotion ? { duration: 0 } : { duration: 0.5, delay: 0.3 + i * 0.08 }}
            >
              <TickLabel
                className={cn("ps-2 text-[13px] text-muted-foreground", labelClassName)}
                density={density(t.tier)}
                label={t.label}
                reaction={react(t)}
              />
            </m.div>
          ))}
      </div>
    );
  }
  return (
    <m.div
      animate={{ opacity: 1 }}
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden"
      initial={enter ? { opacity: 0 } : false}
      // Labels that straddle the plot edges fade out instead of being cut off.
      style={{ maskImage: EDGE_MASK, WebkitMaskImage: EDGE_MASK }}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.6, delay: 0.6 }}
    >
      {ticks.map((t) => (
        // A box with no width that centers its label.
        <div
          className="absolute top-1/2 flex w-0 -translate-y-1/2 justify-center"
          key={`${t.tier}-${t.day}`}
          style={{ insetInlineStart: ganttX(t.day + 0.5) }}
        >
          <TickLabel
            className={cn(
              "text-xs text-(color:--chart-label,var(--muted-foreground)) tabular-nums",
              labelClassName,
            )}
            density={density(t.tier)}
            label={t.label}
            reaction={react(t)}
          />
        </div>
      ))}
    </m.div>
  );
}

type Reaction = { fade: number; color?: string; force?: boolean };

/**
 * One tick label. Two opacity layers, so they never fight: the wrapper carries the zoom density (CSS,
 * live while the view animates) and the label carries the hover reaction. A highlighted label shows
 * even when its tier is faded out.
 */
function TickLabel({
  label,
  density,
  reaction,
  className,
}: {
  label: string;
  density: string;
  reaction: Reaction;
  className?: string;
}) {
  return (
    <span
      className="block"
      // No transition here: density is a live calc of the view, so a CSS transition would chase it
      // every frame and smear the zoom.
      style={{ opacity: reaction.force ? 1 : density }}
    >
      <span
        className={cn("block whitespace-nowrap", className)}
        style={{
          opacity: reaction.fade,
          color: reaction.color,
          transition: "opacity 0.4s ease-in-out, color 0.2s ease-out",
        }}
      >
        {label}
      </span>
    </span>
  );
}

GanttAxis.displayName = "GanttAxis";
GanttAxis.ganttSlot = (props: Record<string, unknown>) =>
  props.position === "top" ? ("axis-top" as const) : ("axis-bottom" as const);

// --- Grid -----------------------------------------------------------------------------------------

interface GanttGridProps {
  /** The tiers that get vertical gridlines. All three by default. */
  tiers?: GanttTier[];
  /** Divider lines between rows. Off by default. */
  horizontal?: boolean;
  /** Fade the vertical lines out toward the top and/or bottom edge (`true` is both). Off by default. */
  fadeVertical?: boolean | "top" | "bottom";
  /** Dashed lines as in SVG: `"4 4"` or `"4,4"` (dash, gap). Solid by default. */
  strokeDasharray?: string;
  /** One color for every tier. The border color, by tier, by default. */
  stroke?: string;
  className?: string;
}

/** A CSS mask that fades the grid toward its top and/or bottom edge. */
function fadeMask(fade: GanttGridProps["fadeVertical"]): string | undefined {
  if (!fade) return undefined;
  const top = fade === true || fade === "top";
  const bottom = fade === true || fade === "bottom";
  return `linear-gradient(to bottom, ${top ? "transparent, black 22%" : "black"}, ${bottom ? "black 78%, transparent" : "black"})`;
}

const DASH_SEPARATOR = /[\s,]+/;

/** `"4 4"` as a repeating gradient that paints dashes along a 1px line. */
function dashBackground(
  dasharray: string,
  color: string,
  direction: "to bottom" | "to right",
): string | undefined {
  const [dash = 0, gap = dash] = dasharray
    .split(DASH_SEPARATOR)
    .map(Number)
    .filter((n) => Number.isFinite(n) && n >= 0);
  if (!dash) return undefined;
  return `repeating-linear-gradient(${direction}, ${color} 0 ${dash}px, transparent ${dash}px ${dash + gap}px)`;
}

const ALL_TIERS: GanttTier[] = ["month", "week", "day"];

/** The px per unit at which week and day gridlines are fully in. */
const LINE_MIN_PX: Record<GanttTier, number> = { month: 0, week: 32, day: 28 };
const LINE_COLOR: Record<GanttTier, string> = {
  month: "color-mix(in oklab, var(--border) 70%, transparent)",
  week: "color-mix(in oklab, var(--border) 40%, transparent)",
  day: "color-mix(in oklab, var(--border) 25%, transparent)",
};

/** Vertical gridlines. Month lines grow down on the intro, and week and day lines fade in as you zoom. */
function GanttGrid({
  tiers = ALL_TIERS,
  horizontal = false,
  fadeVertical = false,
  strokeDasharray,
  stroke,
  className,
}: GanttGridProps) {
  const {
    horizon,
    today,
    enter,
    dayToDate,
    visibleRows,
    rowWindow,
    rowHeight,
    locale,
    reduceMotion,
  } = useGantt();
  const weekStartsOn = ganttWeekStart(locale);
  const lineStyle = (tier: GanttTier, direction: "to bottom" | "to right") => {
    const color = stroke ?? LINE_COLOR[tier];
    const dashed = strokeDasharray ? dashBackground(strokeDasharray, color, direction) : undefined;
    return dashed ? { backgroundImage: dashed } : { backgroundColor: color };
  };
  const mask = fadeMask(fadeVertical);
  const lines = React.useMemo(() => {
    const seen = new Set<number>();
    const start = dayToDate(horizon.start);
    const end = dayToDate(horizon.end);
    // The coarsest tier wins where lines meet (a week start on the 1st).
    return ALL_TIERS.filter((t) => tiers.includes(t)).flatMap((tier) =>
      ganttTierTicks(tier, start, end, weekStartsOn)
        .map((d) => ganttDayOffset(today, d))
        .filter((day) => {
          if (seen.has(day)) return false;
          seen.add(day);
          return true;
        })
        .map((day) => ({ tier, day })),
    );
  }, [tiers, horizon, today, dayToDate, weekStartsOn]);

  const grow = (delay: number) =>
    reduceMotion ? { duration: 0 } : { duration: 0.9, ease: [0.85, 0, 0.15, 1] as const, delay };

  return (
    <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0", className)}>
      {horizontal
        ? visibleRows
            .filter((r) => r.index > 0)
            .map((r) => (
              <m.div
                animate={{ scaleX: 1 }}
                className="absolute inset-x-0 h-px ltr:origin-left rtl:origin-right"
                initial={enter ? { scaleX: 0 } : false}
                key={r.row.id}
                style={{ top: r.index * rowHeight, ...lineStyle("week", "to right") }}
                transition={grow(0.05 + ganttStaggerIndex(r.index, rowWindow) * 0.03)}
              />
            ))
        : null}
      <div className="absolute inset-0" style={{ maskImage: mask, WebkitMaskImage: mask }}>
        {lines.map(({ tier, day }, i) =>
          tier === "month" ? (
            <m.div
              animate={{ scaleY: 1 }}
              className="absolute inset-y-0 w-px origin-top"
              initial={enter ? { scaleY: 0 } : false}
              key={`m${day}`}
              style={{ insetInlineStart: ganttX(day), ...lineStyle("month", "to bottom") }}
              transition={grow(0.05 + i * 0.08)}
            />
          ) : (
            <div
              className="absolute inset-y-0 w-px"
              key={`${tier[0]}${day}`}
              style={{
                insetInlineStart: ganttX(day),
                ...lineStyle(tier, "to bottom"),
                opacity: ganttTierOpacityCss(tier, LINE_MIN_PX[tier]),
              }}
            />
          ),
        )}
      </div>
    </div>
  );
}

GanttGrid.displayName = "GanttGrid";

// --- Today ----------------------------------------------------------------------------------------

/** Room kept for the chip when it pins to the end edge, px. */
const CHIP_PIN_WIDTH = 128;

function chevronRotate(panDirection: -1 | 0 | 1): string {
  if (panDirection === 1) return "180deg";
  if (panDirection === -1) return "0deg";
  return "calc(var(--gantt-p) * 180deg + 180deg)";
}

interface GanttTodayProps {
  /** The chip text. "Today" in the page's language by default. */
  label?: string;
  /** Show the date next to the label while the chip is closed. On by default. */
  showDate?: boolean;
  className?: string;
}

/**
 * The Today chip: it sits on the month row as "Today · Dec 1" and shows or hides the previous week or
 * month. Open, the date folds away, the chevron turns and the chip becomes a solid pill on a today
 * line that runs from the chip through every row.
 */
function GanttToday({ label: labelProp, showDate = true, className }: GanttTodayProps) {
  const {
    revealed,
    setRevealed,
    today,
    scale,
    enter,
    regions,
    panDirection,
    resetPan,
    viewAdjusted,
    formatters,
    reduceMotion,
  } = useGantt();
  const messages = useMessages();
  const label = labelProp ?? messages.ganttToday;
  // Panned or pinched: the first press returns to today's view, the next shows the past (from a view
  // it was made for).
  const panned = viewAdjusted;
  const period =
    GANTT_SCALES[scale].reveal === "week"
      ? messages.ganttPreviousWeek
      : formatters.monthLong(new Date(today.getFullYear(), today.getMonth() - 1, 1));
  // The name starts with the visible text (WCAG 2.5.3), date included, and says what a press does.
  // No `aria-pressed`, which would read "hide …, pressed".
  const seen = showDate ? `${label} · ${formatters.day(today)}` : label;
  let name = revealed
    ? messages.ganttTodayHide(seen, period)
    : messages.ganttTodayShow(seen, period);
  if (panned) name = messages.ganttTodayBack(seen);

  return (
    <>
      {regions.overlay
        ? createPortal(
            <div
              className="absolute bottom-0 w-px bg-foreground/70"
              data-slot="gantt-chart-today-line"
              style={{
                insetInlineStart: ganttX(0),
                top: GANTT_HEADER_HEIGHT - 12,
                opacity: "var(--gantt-p)",
              }}
            />,
            regions.overlay,
          )
        : null}
      <m.div
        animate={{ opacity: 1, y: 0 }}
        className="absolute bottom-2 z-10 flex"
        data-slot="gantt-chart-today"
        initial={enter ? { opacity: 0, y: 4 } : false}
        style={{
          // Follows today, and stays at the plot edge once today scrolls away.
          insetInlineStart: `clamp(0px, ${ganttX(0)}, calc(100% - ${CHIP_PIN_WIDTH}px))`,
          // Flush with the edge when closed, centered on the line when open.
          translate:
            "calc(var(--gantt-sign) * (var(--gantt-p) * -50% + (1 - var(--gantt-p)) * 6px)) 0",
        }}
        transition={
          reduceMotion
            ? { duration: 0 }
            : { duration: 0.4, ease: [0.23, 1, 0.32, 1], delay: enter ? 0.5 : 0 }
        }
      >
        <Button
          aria-label={name}
          className={cn(
            "ok-focus-ring group relative flex h-6 cursor-pointer touch-manipulation items-center rounded-full border ps-1.5 pe-2.5 text-[12px] font-medium whitespace-nowrap tabular-nums outline-transparent transition-[scale] duration-150 ease-out before:absolute before:-inset-2 active:scale-[0.96] motion-reduce:active:scale-100",
            className,
          )}
          onClick={() => (panned ? resetPan() : setRevealed(!revealed))}
          style={{
            borderColor:
              "color-mix(in oklab, var(--border) calc((1 - var(--gantt-p)) * 100%), transparent)",
            backgroundColor:
              "color-mix(in oklab, var(--foreground) calc(var(--gantt-p) * 100%), var(--card))",
            color:
              "color-mix(in oklab, var(--background) calc(var(--gantt-p) * 100%), var(--foreground))",
            boxShadow: "0 1px 2px color-mix(in srgb, black 12%, transparent)",
          }}
        >
          <span className="flex rtl:-scale-x-100">
            {/* Panned away, the chevron points back toward today. */}
            <span
              className="flex w-4 items-center justify-center transition-[transform,rotate] duration-200 ease-out group-hover:-translate-x-0.5 motion-reduce:transition-none"
              style={{ rotate: chevronRotate(panDirection) }}
            >
              <svg
                aria-hidden="true"
                className="size-3.5 opacity-70"
                fill="none"
                viewBox="0 0 16 16"
              >
                <path
                  d="M6.5 4.5 10 8l-3.5 3.5"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                />
              </svg>
            </span>
          </span>
          <span>{label}</span>
          {showDate ? (
            <span
              className="overflow-hidden font-normal whitespace-nowrap text-muted-foreground"
              style={{
                maxWidth: "calc((1 - var(--gantt-p)) * 80px)",
                opacity: "calc(1 - var(--gantt-p) * 2)",
              }}
            >
              <span className="ps-1.5">· {formatters.day(today)}</span>
            </span>
          ) : null}
        </Button>
      </m.div>
    </>
  );
}

GanttToday.displayName = "GanttToday";
GanttToday.ganttSlot = "header" as const;

export { GanttAxis, GanttGrid, GanttToday };
export type { GanttAxisHoverEffect, GanttAxisProps, GanttGridProps, GanttTodayProps };
