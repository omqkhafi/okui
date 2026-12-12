// SPDX-License-Identifier: Apache-2.0
"use client";

import * as m from "motion/react-m";
import * as React from "react";

import { useGantt, useGanttHover, useOptionalGantt } from "@/components/okui/gantt-chart-context";
import { Segmented } from "@/components/okui/segmented";
import { useMessages } from "@/hooks/okui/use-messages";
import {
  GANTT_SCALE_NAMES,
  type GanttRow,
  type GanttScaleName,
  ganttStaggerIndex,
} from "@/lib/okui/gantt-chart-core";
import { cn } from "@/lib/utils";

// The label column of a Gantt chart, the toolbar row above it and the week and month toggle.

interface GanttLabelsProps<T = Record<string, unknown>> {
  /** The column heading shown above the rows (such as "Customer"). */
  title?: React.ReactNode;
  /** The column width, px. 232 by default. */
  width?: number;
  /** The content of a row. The row's `name` by default. */
  children?: (row: GanttRow<T>) => React.ReactNode;
  className?: string;
}

/**
 * The column of row labels, level with the plot rows. Leave it out for a chart that is only a plot.
 * Labels blur in with their row and dim with the hover.
 */
function GanttLabels<T = Record<string, unknown>>({ children, className }: GanttLabelsProps<T>) {
  const { visibleRows, rowWindow, enter, rowHeight, reduceMotion } = useGantt();
  const hover = useGanttHover();
  return (
    <ul className={cn("m-0 list-none p-0", className)} data-slot="gantt-chart-labels">
      {rowWindow.start > 0 ? (
        <li aria-hidden="true" style={{ height: rowWindow.start * rowHeight }} />
      ) : null}
      {visibleRows.map(({ row, index }) => (
        <m.li
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          className={cn(
            "flex flex-col justify-center px-5 transition-opacity duration-200 motion-reduce:filter-none!",
            hover && hover.row !== index && "opacity-45",
          )}
          initial={enter ? { opacity: 0, y: 6, filter: "blur(4px)" } : false}
          key={row.id}
          style={{ height: rowHeight }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : { duration: 0.5, delay: 0.1 + ganttStaggerIndex(index, rowWindow) * 0.035 }
          }
        >
          {children ? children(row as GanttRow<T>) : <GanttLabel>{row.name}</GanttLabel>}
        </m.li>
      ))}
    </ul>
  );
}

GanttLabels.displayName = "GanttLabels";
GanttLabels.ganttSlot = "labels" as const;

/** The first line of a label. */
function GanttLabel({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("truncate text-[13px] leading-tight font-medium", className)}>
      {children}
    </span>
  );
}

/** The second, muted line of a label. */
function GanttLabelDescription({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span className={cn("truncate text-[12px] leading-tight text-muted-foreground", className)}>
      {children}
    </span>
  );
}

/**
 * The toolbar row above the chart (title, scale toggle, legend). It lives inside the chart, so its
 * children can use `useGantt()`.
 */
function GanttHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 pt-4 pb-3",
        className,
      )}
      data-slot="gantt-chart-header"
      {...props}
    />
  );
}

GanttHeader.displayName = "GanttHeader";
GanttHeader.ganttSlot = "toolbar" as const;

interface GanttScaleToggleProps {
  /** The value, controlled. The surrounding chart's scale by default. */
  value?: GanttScaleName;
  onValueChange?: (scale: GanttScaleName) => void;
  /** The options. The chart's `scales`, else all, by default. */
  scales?: GanttScaleName[];
  formatLabel?: (scale: GanttScaleName) => string;
  "aria-label"?: string;
  className?: string;
}

/**
 * The week and month toggle. Inside a chart it drives the chart's scale. Outside, pass `value` and
 * `onValueChange` (and the same values to `GanttChart`).
 */
function GanttScaleToggle({
  value: valueProp,
  onValueChange,
  scales: scalesProp,
  formatLabel,
  "aria-label": ariaLabel,
  className,
}: GanttScaleToggleProps) {
  const gantt = useOptionalGantt();
  const messages = useMessages();
  const value = valueProp ?? gantt?.scale ?? "month";
  const scales = scalesProp ?? gantt?.scales ?? GANTT_SCALE_NAMES;
  const names: Record<GanttScaleName, string> = {
    week: messages.ganttWeek,
    month: messages.ganttMonth,
  };

  return (
    <Segmented<GanttScaleName>
      aria-label={ariaLabel ?? messages.ganttScaleLabel}
      className={cn(
        "bg-foreground/[0.06] text-[12px] [--ok-seg-h:1.75rem] [--ok-seg-radius:9999px]",
        className,
      )}
      onValueChange={(next) => {
        if (next === null || next === value) return;
        onValueChange?.(next);
        if (valueProp === undefined) gantt?.setScale(next);
      }}
      options={scales.map((name) => ({
        value: name,
        label: formatLabel?.(name) ?? names[name],
      }))}
      size="sm"
      value={value}
      variant="soft"
    />
  );
}

GanttScaleToggle.displayName = "GanttScaleToggle";

export { GanttHeader, GanttLabel, GanttLabelDescription, GanttLabels, GanttScaleToggle };
export type { GanttLabelsProps, GanttScaleToggleProps };
