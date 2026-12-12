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
  { label: "Visitors", value: 12400, displayValue: "12.4k" },
  { label: "Leads", value: 6800, displayValue: "6.8k" },
  { label: "Qualified", value: 3200, displayValue: "3.2k" },
  { label: "Proposals", value: 1500, displayValue: "1.5k" },
  { label: "Closed", value: 620, displayValue: "620" },
];

// `hoveredIndex` and `onHoverChange` share the lit stage between the funnel and a legend.
export default function FunnelChartLegendExample() {
  const [hoveredIndex, setHoveredIndex] = React.useState<number | null>(null);
  const legendItems = data.map((d) => ({
    label: d.label,
    value: d.value,
    // The same series color the funnel draws `var(--chart-1)` as.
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
          aria-label="Sales pipeline from visitors to closed deals"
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
