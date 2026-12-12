"use client";

import * as React from "react";

import {
  ChartLegend,
  ChartLegendItem,
  ChartLegendLabel,
  ChartLegendMarker,
} from "@/components/okui/chart-legend";
import { FunnelChart } from "@/components/okui/funnel-chart";
import { resolveColor } from "@/lib/okui/chart-core";

const data = [
  { label: "الزوار", value: 12400, displayValue: "12.4 ألف" },
  { label: "المهتمون", value: 6800, displayValue: "6.8 ألف" },
  { label: "المؤهلون", value: 3200, displayValue: "3.2 ألف" },
  { label: "العروض", value: 1500, displayValue: "1.5 ألف" },
  { label: "المغلقة", value: 620, displayValue: "620" },
];

// يشارك `hoveredIndex` و`onHoverChange` المرحلة المضاءة بين القمع ووسيلة الإيضاح.
export default function FunnelChartLegendExample() {
  const [hoveredIndex, setHoveredIndex] = React.useState<number | null>(null);
  const legendItems = data.map((d) => ({
    label: d.label,
    value: d.value,
    // لون السلسلة نفسه الذي يرسم به القمع `var(--chart-1)`.
    color: resolveColor(undefined, 0),
  }));

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="mx-auto w-full max-w-[min(100%,480px)] sm:max-w-[440px]">
        <FunnelChart
          className="max-h-[350px]"
          color="var(--chart-1)"
          data={data}
          hoveredIndex={hoveredIndex}
          layers={3}
          onHoverChange={setHoveredIndex}
          aria-label="مسار المبيعات من الزوار إلى الصفقات المغلقة"
        />
      </div>
      <ChartLegend
        className="flex-row flex-wrap justify-center gap-x-4 gap-y-1"
        hoveredIndex={hoveredIndex}
        items={legendItems}
        onHoverChange={setHoveredIndex}
      >
        <ChartLegendItem className="flex items-center gap-1.5">
          <ChartLegendMarker />
          <ChartLegendLabel className="text-xs" />
        </ChartLegendItem>
      </ChartLegend>
    </div>
  );
}
