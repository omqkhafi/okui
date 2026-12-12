"use client";

import * as React from "react";

import {
  ChartLegend,
  ChartLegendItem,
  ChartLegendLabel,
  ChartLegendMarker,
  ChartLegendValue,
} from "@/components/okui/chart-legend";
import { PieChart, PieSlice } from "@/components/okui/pie-chart";

const data = [
  { label: "الإلكترونيات", value: 4250, color: "#0ea5e9" },
  { label: "الملابس", value: 3120, color: "#a855f7" },
  { label: "الأغذية", value: 2100, color: "#f59e0b" },
  { label: "المنزل", value: 1580, color: "#10b981" },
  { label: "أخرى", value: 1050, color: "#ef4444" },
];

// A pie with a legend. `hoveredIndex` and `onHoverChange` keep the two in step: point at a slice and its row
// lights, point at a row and its slice pops out while the others fade.
export default function PieChartOverviewExample() {
  const [hovered, setHovered] = React.useState<number | null>(null);
  return (
    <div className="flex w-full min-w-0 max-w-full flex-col items-center justify-center gap-8 lg:w-auto lg:flex-row lg:gap-12">
      <PieChart
        data={data}
        size={280}
        hoveredIndex={hovered}
        onHoverChange={setHovered}
        aria-label="المبيعات حسب الفئة"
      >
        {data.map((item, index) => (
          <PieSlice index={index} key={item.label} />
        ))}
      </PieChart>
      <ChartLegend
        items={data}
        title="المبيعات حسب الفئة"
        hoveredIndex={hovered}
        onHoverChange={setHovered}
      >
        <ChartLegendItem className="flex items-center gap-3">
          <ChartLegendMarker />
          <ChartLegendLabel className="flex-1 text-sm" />
          <ChartLegendValue />
        </ChartLegendItem>
      </ChartLegend>
    </div>
  );
}
