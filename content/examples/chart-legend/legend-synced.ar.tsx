// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import {
  ChartLegend,
  ChartLegendItem,
  ChartLegendLabel,
  ChartLegendMarker,
  ChartLegendValue,
} from "@/components/okui/chart-legend";
import { Ring, RingCenter, RingChart } from "@/components/okui/ring-chart";
import { resolveColor } from "@/lib/okui/chart-core";

const data = [
  { label: "بحث طبيعي", value: 4250, maxValue: 5000 },
  { label: "إعلانات", value: 3120, maxValue: 5000 },
  { label: "البريد", value: 2100, maxValue: 5000 },
  { label: "التواصل الاجتماعي", value: 1580, maxValue: 5000 },
];

// A ring with no color takes its place in the palette, and `resolveColor` gives the legend the same one.
const items = data.map((item, index) => ({ ...item, color: resolveColor(undefined, index) }));

// The chart and the legend share one hovered index, so pointing at either lights both.
export default function ChartLegendSyncedExample() {
  const [hovered, setHovered] = React.useState<number | null>(null);
  return (
    <div className="flex w-full min-w-0 flex-col items-center justify-center gap-8 lg:flex-row lg:gap-12">
      <RingChart
        data={data}
        size={260}
        hoveredIndex={hovered}
        onHoverChange={setHovered}
        aria-label="الجلسات حسب القناة"
      >
        {data.map((item, index) => (
          <Ring index={index} key={item.label} />
        ))}
        <RingCenter defaultLabel="الجلسات" />
      </RingChart>
      <ChartLegend
        className="w-full max-w-xs"
        items={items}
        hoveredIndex={hovered}
        onHoverChange={setHovered}
      >
        <ChartLegendItem className="flex items-center gap-3">
          <ChartLegendMarker />
          <ChartLegendLabel className="flex-1 text-sm font-medium" />
          <ChartLegendValue />
        </ChartLegendItem>
      </ChartLegend>
    </div>
  );
}
