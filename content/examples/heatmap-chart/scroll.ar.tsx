"use client";

import * as React from "react";
import { createPortal } from "react-dom";

import {
  HeatmapCells,
  HeatmapChart,
  HeatmapInteractionBoundary,
  HeatmapInteractionProvider,
  HeatmapXAxis,
  useHeatmap,
} from "@/components/okui/heatmap-chart";
import { HeatmapLegend } from "@/components/okui/heatmap-chart-legend";
import { HeatmapTooltip } from "@/components/okui/heatmap-chart-tooltip";
import { ScrollArea } from "@/components/okui/scroll-area";
import { getHeatmapDayLabels } from "@/lib/okui/heatmap-chart-core";

// سنة من أعمدة الأسابيع، تبدأ بالأحد. ضع بياناتك هنا.
const data = Array.from({ length: 51 }, (_, week) => ({
  bin: week,
  bins: Array.from({ length: 7 }, (_, day) => {
    const noise = Math.abs(Math.sin((week * 7 + day + 1) * 12.9898) * 43758.5453) % 1;
    const count = noise < 0.35 ? 0 : Math.ceil((noise - 0.35) * 6);
    return { bin: day, count, date: new Date(2026, 0, 4 + week * 7 + day) };
  }),
}));

// تبقى أسماء الأيام في مكانها: يرسمها هذا الجزء من المخطط في عمود بجانب الصندوق الممرَّر.
function DayNames({ column }: { column: HTMLElement | null }) {
  const { margin, yScale, binHeight, gap, weekStartDay, locale } = useHeatmap();
  if (!column) return null;
  return createPortal(
    getHeatmapDayLabels(locale, weekStartDay).map((label, row) =>
      row % 2 === 0 ? null : (
        <span
          className="absolute end-2 -translate-y-1/2 text-xs whitespace-nowrap text-(color:--chart-label,var(--muted-foreground))"
          key={label}
          style={{ top: margin.top + yScale(row) + (binHeight - gap) / 2 }}
        >
          {label}
        </span>
      ),
    ),
    column,
  );
}

// سنة في صندوق يعرض ستة أشهر في كل مرة: تُمرَّر الشبكة وتبقى أسماء الأيام.
export default function HeatmapChartScrollExample() {
  const [column, setColumn] = React.useState<HTMLDivElement | null>(null);
  return (
    <HeatmapInteractionProvider>
      <HeatmapInteractionBoundary>
        <div className="flex w-full flex-col items-stretch gap-3">
          <div className="flex w-full min-w-0">
            <div aria-hidden="true" className="ok-text relative w-16 shrink-0" ref={setColumn} />
            <ScrollArea
              className="min-w-0 flex-1"
              contentClassName="w-[200%]"
              edges="fade"
              label="أسابيع السنة"
              orientation="horizontal"
            >
              <HeatmapChart
                data={data}
                gap={3}
                margin={{ top: 28, end: 12, bottom: 12, start: 0 }}
                aria-label="المساهمات خلال السنة"
              >
                <HeatmapCells />
                <HeatmapXAxis />
                <HeatmapTooltip />
                <DayNames column={column} />
              </HeatmapChart>
            </ScrollArea>
          </div>
          <HeatmapLegend align="center" gap={3} />
        </div>
      </HeatmapInteractionBoundary>
    </HeatmapInteractionProvider>
  );
}
