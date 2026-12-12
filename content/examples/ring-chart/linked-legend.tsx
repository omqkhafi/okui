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
import { Ring, RingCenter, RingChart, type RingData } from "@/components/okui/ring-chart";
import { resolveColor } from "@/lib/okui/chart-core";

const data: RingData[] = [
  { label: "Organic", value: 4250, maxValue: 5000 },
  { label: "Paid", value: 3120, maxValue: 5000 },
  { label: "Email", value: 2100, maxValue: 5000 },
  { label: "Social", value: 1580, maxValue: 5000 },
];

// The legend takes each ring's color by its place, so the two match whatever the palette.
const items = data.map((item, index) => ({ ...item, color: resolveColor(item.color, index) }));

// A legend with progress bars beside the rings. Point at a ring or at a row and both light.
export default function RingChartLinkedLegendExample() {
  const [hovered, setHovered] = React.useState<number | null>(null);
  return (
    <div className="mx-auto flex w-full max-w-lg items-center justify-center gap-6 sm:gap-10">
      <div className="aspect-square w-36 shrink-0 sm:w-56">
        <RingChart
          data={data}
          hoveredIndex={hovered}
          onHoverChange={setHovered}
          aria-label="Sessions by channel"
        >
          {data.map((item, index) => (
            <Ring key={item.label} index={index} />
          ))}
          <RingCenter defaultLabel="Sessions" />
        </RingChart>
      </div>
      <ChartLegend
        className="min-w-0 flex-1"
        items={items}
        hoveredIndex={hovered}
        onHoverChange={setHovered}
      >
        <ChartLegendItem className="grid grid-cols-[auto_1fr_auto] items-center gap-x-2 gap-y-0.5">
          <ChartLegendMarker />
          <ChartLegendLabel className="text-xs" />
          <ChartLegendValue className="text-xs" showPercentage />
          <div className="col-span-full">
            <ChartLegendProgress />
          </div>
        </ChartLegendItem>
      </ChartLegend>
    </div>
  );
}
