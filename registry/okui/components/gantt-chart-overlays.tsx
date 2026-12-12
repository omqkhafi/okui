// SPDX-License-Identifier: Apache-2.0
"use client";

import * as m from "motion/react-m";
import * as React from "react";

import { PatternPreset } from "@/components/okui/chart-patterns";
import { useGantt } from "@/components/okui/gantt-chart-context";
import type { PatternPresetId } from "@/lib/okui/chart-fills";
import { weekendDays } from "@/lib/okui/chart-core";
import {
  GANTT_SPAN,
  ganttDayOffset,
  ganttTierOpacityCss,
  ganttWeekendRuns,
  ganttWidth,
  ganttX,
  toValidDate,
} from "@/lib/okui/gantt-chart-core";
import { cn } from "@/lib/utils";

// The bands behind the bars of a Gantt chart: weekends and deadlines. They are placed in the chart's
// day space, so they slide with zooms and the Today reveal.

interface GanttWeekendsProps {
  /** The days of the week that count, 0 (Sunday) to 6. The language's weekend by default. */
  weekendDays?: number[];
  /** How the bands are filled. "pattern" by default. */
  fillType?: "pattern" | "solid";
  /** The fill or pattern color. The muted chart foreground by default. */
  fill?: string;
  /** 0.22 with a pattern, 0.04 solid. */
  fillOpacity?: number;
  /** "diagonal-up" by default. */
  pattern?: PatternPresetId;
  patternScale?: number;
  patternStrokeWidth?: number;
  /** Bands fade out when a day is narrower than this, px. 2 by default. */
  minDayWidth?: number;
  className?: string;
}

/** Weekend bands. */
function GanttWeekends({
  weekendDays: daysProp,
  fillType = "pattern",
  fill = "var(--chart-foreground-muted, var(--muted-foreground))",
  fillOpacity,
  pattern = "diagonal-up",
  patternScale = 1.5,
  patternStrokeWidth = 1,
  minDayWidth = 2,
  className,
}: GanttWeekendsProps) {
  const { horizon, dayToDate, enter, locale, reduceMotion } = useGantt();
  const patternId = `gantt-weekends-${React.useId().replace(/:/g, "")}`;
  const weekendKey = (daysProp ?? weekendDays(locale)).join(",");
  const runs = React.useMemo(
    () =>
      ganttWeekendRuns(
        horizon.start,
        horizon.end + 1,
        (day) => dayToDate(day).getDay(),
        weekendKey ? weekendKey.split(",").map(Number) : [],
      ),
    [horizon, dayToDate, weekendKey],
  );

  const usesPattern = fillType === "pattern" && pattern !== "none";
  const opacity = fillOpacity ?? (usesPattern ? 0.22 : 0.04);

  return (
    <m.div
      animate={{ opacity: 1 }}
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0", className)}
      data-slot="gantt-chart-weekends"
      initial={enter ? { opacity: 0 } : false}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.42, ease: "easeOut", delay: 0.2 }}
    >
      {usesPattern ? (
        <svg aria-hidden="true" className="absolute size-0">
          <PatternPreset
            color={fill}
            id={patternId}
            preset={pattern}
            scale={patternScale}
            strokeWidth={patternStrokeWidth}
          />
        </svg>
      ) : null}
      <div
        className="absolute inset-0"
        style={{ opacity: `calc(${opacity} * ${ganttTierOpacityCss("day", minDayWidth)})` }}
      >
        {runs.map((run) => (
          <div
            className="absolute inset-y-0"
            key={run.from}
            style={{
              insetInlineStart: ganttX(run.from),
              width: ganttWidth(run.to - run.from),
              background: usesPattern ? undefined : fill,
            }}
          >
            {usesPattern ? (
              <svg aria-hidden="true" className="absolute inset-0 size-full">
                <rect fill={`url(#${patternId})`} height="100%" width="100%" />
              </svg>
            ) : null}
          </div>
        ))}
      </div>
    </m.div>
  );
}

GanttWeekends.displayName = "GanttWeekends";

type GanttDeadlineFillType = "pattern" | "gradient" | "solid" | "none";

interface GanttDeadlineProps {
  /** The day the marker line sits on. */
  date: Date | string | number;
  /** The end of the region. Open (to the plot edge) without it. */
  endDate?: Date | string | number | null;
  /** The color of the line, the region and the label. `var(--chart-negative)` by default. */
  color?: string;
  /** How the region is filled. "pattern" by default. */
  fillType?: GanttDeadlineFillType;
  /** 0.3 with a pattern, 0.12 gradient, 0.06 solid. */
  fillOpacity?: number;
  /** The opacity a gradient ends at. 0 by default. */
  gradientToOpacity?: number;
  pattern?: PatternPresetId;
  patternScale?: number;
  patternStrokeWidth?: number;
  /** Fade the region out toward its end. On by default. */
  fade?: boolean;
  /** How much of the region fades, 0 to 1. 0.5 by default. */
  fadeLength?: number;
  /** The marker line. On by default. */
  showLine?: boolean;
  stroke?: string;
  strokeWidth?: number;
  strokeDasharray?: string;
  strokeOpacity?: number;
  /** A short text beside the line. */
  label?: string;
  labelPosition?: "top" | "bottom";
  labelColor?: string;
  className?: string;
}

const DEFAULT_COLOR = "var(--chart-negative, var(--destructive))";
/** A label closer than this to the end edge flips to the other side of its line. */
const LABEL_FLIP_WIDTH = 96;

function defaultFillOpacity(fillType: GanttDeadlineFillType): number {
  if (fillType === "pattern") return 0.3;
  return fillType === "gradient" ? 0.12 : 0.06;
}

function regionBackground(
  fillType: GanttDeadlineFillType,
  color: string,
  opacity: number,
  gradientToOpacity: number,
  toward: "left" | "right",
): string | undefined {
  if (fillType === "solid") return color;
  if (fillType !== "gradient") return undefined;
  const end = opacity > 0 ? (gradientToOpacity / opacity) * 100 : 0;
  return `linear-gradient(to ${toward}, ${color}, color-mix(in oklab, ${color} ${end}%, transparent))`;
}

/** A marker line at `date` and a region to `endDate` (or the plot edge) that fades out. */
function GanttDeadline({
  date,
  endDate,
  color = DEFAULT_COLOR,
  fillType = "pattern",
  fillOpacity,
  gradientToOpacity = 0,
  pattern = "diagonal-up",
  patternScale = 1.5,
  patternStrokeWidth = 1,
  fade = true,
  fadeLength = 0.5,
  showLine = true,
  stroke,
  strokeWidth = 1,
  strokeDasharray,
  strokeOpacity = 0.5,
  label,
  labelPosition = "top",
  labelColor,
  className,
}: GanttDeadlineProps) {
  const { today, enter, t0, t1, plotWidth, rtl, reduceMotion } = useGantt();
  const patternId = `gantt-deadline-${React.useId().replace(/:/g, "")}`;
  const start = toValidDate(date);
  const end = endDate == null ? null : toValidDate(endDate);
  if (!start) return null;
  const day = ganttDayOffset(today, start);
  const endDay = end ? ganttDayOffset(today, end) : null;
  if (endDay !== null && endDay <= day) return null;

  const toward = rtl ? "left" : "right";
  const opacity = fillOpacity ?? defaultFillOpacity(fillType);
  const usesPattern = fillType === "pattern";
  const fadeStart = (1 - Math.min(1, Math.max(0, fadeLength))) * 100;
  const mask =
    fade && fadeLength > 0
      ? `linear-gradient(to ${toward}, black ${fadeStart}%, transparent)`
      : undefined;

  // The side of the label is settled on each render (zooms draw the layout again).
  const span = t1.get() - t0.get();
  const lineX = span > 0 ? ((day - t0.get()) / span) * plotWidth : 0;
  const flipped = plotWidth > 0 && lineX > plotWidth - LABEL_FLIP_WIDTH;

  return (
    <m.div
      animate={{ opacity: 1 }}
      className={cn("pointer-events-none absolute inset-0", className)}
      data-slot="gantt-chart-deadline"
      initial={enter ? { opacity: 0 } : false}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.42, ease: "easeOut", delay: 0.3 }}
    >
      {fillType === "none" ? null : (
        <div
          aria-hidden="true"
          className="absolute inset-y-0"
          style={{
            insetInlineStart: ganttX(day),
            // An open region runs to the plot's end edge, wherever the view is.
            width:
              endDay === null
                ? `max(0px, calc((var(--gantt-t1) - ${day}) / ${GANTT_SPAN} * 100%))`
                : ganttWidth(endDay - day),
            opacity,
            background: regionBackground(fillType, color, opacity, gradientToOpacity, toward),
            maskImage: mask,
            WebkitMaskImage: mask,
          }}
        >
          {usesPattern ? (
            <svg aria-hidden="true" className="absolute inset-0 size-full">
              <PatternPreset
                color={color}
                id={patternId}
                preset={pattern}
                scale={patternScale}
                strokeWidth={patternStrokeWidth}
              />
              <rect fill={`url(#${patternId})`} height="100%" width="100%" />
            </svg>
          ) : null}
        </div>
      )}
      {showLine ? (
        <svg
          aria-hidden="true"
          className="absolute inset-y-0 h-full w-px overflow-visible"
          style={{ insetInlineStart: ganttX(day) }}
        >
          <line
            stroke={stroke ?? color}
            strokeDasharray={strokeDasharray}
            strokeOpacity={strokeOpacity}
            strokeWidth={strokeWidth}
            x1={0.5}
            x2={0.5}
            y1="0%"
            y2="100%"
          />
        </svg>
      ) : null}
      {showLine && label ? (
        <span
          className={cn(
            "absolute text-[11px] font-medium whitespace-nowrap",
            labelPosition === "bottom" ? "bottom-1.5" : "top-1.5",
            flipped ? "-translate-x-full pe-1.5 rtl:translate-x-full" : "ps-1.5",
          )}
          style={{ insetInlineStart: ganttX(day), color: labelColor ?? color }}
        >
          {label}
        </span>
      ) : null}
    </m.div>
  );
}

GanttDeadline.displayName = "GanttDeadline";

export { GanttDeadline, GanttWeekends };
export type { GanttDeadlineFillType, GanttDeadlineProps, GanttWeekendsProps };
