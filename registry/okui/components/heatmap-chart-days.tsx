// SPDX-License-Identifier: Apache-2.0
"use client";

import { Toggle as TogglePrimitive } from "@ui-sdk/react/toggle";
import * as React from "react";

import {
  heatmapShapeRadius,
  isDrawn,
  useHeatmap,
  useHeatmapInteraction,
  useHeatmapWords,
} from "@/components/okui/heatmap-chart-context";
import { CHART_CHOSEN } from "@/lib/okui/chart-core";
import { feedbackSource, useFeedback } from "@/lib/okui/feedback";
import {
  formatHeatmapDay,
  type HeatmapBin,
  type HeatmapRectCell,
  heatmapRectCells,
  parseHeatmapDay,
} from "@/lib/okui/heatmap-chart-core";

// The days of a `selectable` Heatmap chart: a button over each cell, one of which can be chosen. They
// are one Tab stop. Up and Down move a day, Left and Right a week in the direction of reading, and
// Home and End jump to the first and last day.

type Day = { day: string; bin: HeatmapBin; cell: HeatmapRectCell };

function HeatmapDayButtons() {
  const {
    data,
    binWidth,
    binHeight,
    gap,
    xScale,
    yScale,
    margin,
    displayRange,
    shape,
    rtl,
    locale,
    levelOf,
    valueText,
    chosen,
    choose,
  } = useHeatmap();
  const { setHoveredCell, setHoveredLegendLevel, setTooltipData } = useHeatmapInteraction();
  const words = useHeatmapWords(locale);
  const emit = useFeedback();
  const box = React.useRef<HTMLDivElement>(null);

  // In the order of the calendar, which is the order the arrows walk.
  const days = React.useMemo<Day[]>(
    () =>
      heatmapRectCells(data, binWidth, binHeight, gap, xScale, yScale)
        .flat()
        .flatMap((cell) => {
          const bin = data[cell.column]?.bins[cell.row];
          return isDrawn(bin, displayRange) ? [{ day: formatHeatmapDay(bin.date), bin, cell }] : [];
        })
        .sort((a, b) => a.bin.date.getTime() - b.bin.date.getTime()),
    [data, binWidth, binHeight, gap, xScale, yScale, displayRange],
  );
  const tabbable =
    (chosen && days.some((day) => day.day === chosen) ? chosen : null) ??
    (days.find((day) => !day.bin.missing && day.bin.count !== 0) ?? days[0])?.day;

  const point = ({ bin, cell }: Day) => {
    setHoveredLegendLevel(null);
    setHoveredCell({ column: cell.column, row: cell.row });
    setTooltipData({
      column: cell.column,
      row: cell.row,
      count: bin.count,
      date: bin.date,
      level: levelOf(bin.count),
      missing: bin.missing,
      x: margin.start + cell.x + binWidth / 2,
      y: margin.top + cell.y + binHeight / 2,
    });
  };
  const away = () => {
    setHoveredCell(null);
    setTooltipData(null);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") return away();
    const from = (event.target as HTMLElement).closest<HTMLElement>("[data-date]")?.dataset.date;
    if (!from || days.length === 0) return;
    const steps: Record<string, number> = {
      ArrowDown: 1,
      ArrowUp: -1,
      ArrowRight: rtl ? -7 : 7,
      ArrowLeft: rtl ? 7 : -7,
    };
    let next: string;
    if (event.key === "Home") next = days[0]!.day;
    else if (event.key === "End") next = days.at(-1)!.day;
    else if (event.key in steps) {
      const date = parseHeatmapDay(from);
      date.setDate(date.getDate() + steps[event.key]!);
      const wanted = formatHeatmapDay(date);
      // Past either end of the range it stops at that end.
      next =
        wanted < days[0]!.day
          ? days[0]!.day
          : wanted > days.at(-1)!.day
            ? days.at(-1)!.day
            : wanted;
    } else return;
    event.preventDefault();
    box.current?.querySelector<HTMLElement>(`[data-date="${next}"]`)?.focus();
  };

  const radius = heatmapShapeRadius(shape, Math.min(binWidth, binHeight) - gap);

  return (
    <div data-slot="heatmap-chart-days" onKeyDown={onKeyDown} ref={box}>
      {days.map((day) => (
        <TogglePrimitive
          aria-label={`${words.date(day.bin.date)}: ${valueText(day.bin)}`}
          className={`ok-focus-ring absolute cursor-pointer outline-transparent ${CHART_CHOSEN}`}
          data-date={day.day}
          key={day.day}
          onBlur={away}
          onFocus={() => point(day)}
          onPointerEnter={() => point(day)}
          onPointerLeave={away}
          onPressedChange={(pressed, details) => {
            choose(pressed ? day.day : null);
            const source = feedbackSource(details.source);
            if (source && pressed) emit("select", { source });
          }}
          pressed={chosen === day.day}
          style={
            {
              insetInlineStart: margin.start + day.cell.x,
              top: margin.top + day.cell.y,
              width: day.cell.width,
              height: day.cell.height,
              borderRadius: radius,
              "--ok-chart-mark-radius": typeof radius === "number" ? `${radius}px` : radius,
            } as React.CSSProperties
          }
          tabIndex={tabbable === day.day ? 0 : -1}
        />
      ))}
    </div>
  );
}

export { HeatmapDayButtons };
