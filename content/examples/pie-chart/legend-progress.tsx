"use client";

import * as React from "react";

import {
  ChartLegend,
  ChartLegendItem,
  ChartLegendLabel,
  ChartLegendMarker,
  ChartLegendProgress,
  ChartLegendValue,
} from "@/components/okui/chart-legend";
import { PieCenter, PieChart, PieSlice } from "@/components/okui/pie-chart";
import { pieLegendItems } from "@/lib/okui/pie-chart-core";

const data = [
  { label: "Organic", value: 4250 },
  { label: "Paid", value: 3120 },
  { label: "Email", value: 2100 },
  { label: "Social", value: 1580 },
];

// The legend takes its colors from `pieLegendItems`, so they match the slices whatever the palette. `maxValue` turns
// on the progress bar and the percentage.
export default function PieChartLegendProgressExample() {
  const [hovered, setHovered] = React.useState<number | null>(null);
  const items = pieLegendItems(data).map((item) => ({ ...item, maxValue: 5000 }));
  return (
    <div className="flex w-full min-w-0 flex-col items-center justify-center gap-8 lg:flex-row lg:gap-12">
      <PieChart
        data={data}
        size={240}
        innerRadius={72}
        padAngle={0.02}
        hoveredIndex={hovered}
        onHoverChange={setHovered}
        aria-label="Sessions by Channel"
      >
        {data.map((item, index) => (
          <PieSlice index={index} key={item.label} />
        ))}
        <PieCenter defaultLabel="Sessions" />
      </PieChart>
      <ChartLegend
        className="w-full max-w-xs"
        items={items}
        title="Sessions by Channel"
        hoveredIndex={hovered}
        onHoverChange={setHovered}
      >
        <ChartLegendItem className="grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-1">
          <ChartLegendMarker />
          <ChartLegendLabel className="text-sm" />
          <ChartLegendValue showPercentage />
          <div className="col-span-full">
            <ChartLegendProgress />
          </div>
        </ChartLegendItem>
      </ChartLegend>
    </div>
  );
}
