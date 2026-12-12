"use client";

import * as React from "react";

import {
  ChartLegend,
  ChartLegendItem,
  ChartLegendLabel,
  ChartLegendMarker,
  ChartLegendValue,
} from "@/components/okui/chart-legend";
import { PieCenter, PieChart, PieSlice } from "@/components/okui/pie-chart";
import { pieLegendItems } from "@/lib/okui/pie-chart-core";

const data = [
  { label: "مباشر", value: 420 },
  { label: "البحث", value: 310 },
  { label: "اجتماعي", value: 190 },
  { label: "إحالة", value: 140 },
];

const total = data.reduce((sum, item) => sum + item.value, 0);
const items = pieLegendItems(data).map((item) => ({ ...item, maxValue: total }));

// A legend beside the donut that shares its hover state: point at a slice or at a row and both light.
export default function PieChartLinkedLegendExample() {
  const [hovered, setHovered] = React.useState<number | null>(null);
  return (
    <div className="mx-auto flex w-full max-w-lg items-center justify-center gap-6 sm:gap-10">
      <div className="aspect-square w-36 shrink-0 sm:w-56">
        <PieChart
          data={data}
          innerRadius={50}
          hoveredIndex={hovered}
          onHoverChange={setHovered}
          aria-label="الزيارات حسب المصدر"
        >
          {data.map((item, index) => (
            <PieSlice key={item.label} index={index} hoverEffect="grow" />
          ))}
          <PieCenter defaultLabel="الزيارات" />
        </PieChart>
      </div>
      <ChartLegend
        className="min-w-0 flex-1"
        items={items}
        hoveredIndex={hovered}
        onHoverChange={setHovered}
      >
        <ChartLegendItem className="flex items-center gap-2">
          <ChartLegendMarker />
          <ChartLegendLabel className="flex-1 text-xs" />
          <ChartLegendValue className="text-xs" showPercentage />
        </ChartLegendItem>
      </ChartLegend>
    </div>
  );
}
