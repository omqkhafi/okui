import { useState } from "react";

import {
  RadialAxis,
  RadialBar,
  RadialCenter,
  RadialChart,
  RadialLegend,
} from "@/components/okui/radial-chart";

const series = [
  { dataKey: "desktop", label: "Desktop" },
  { dataKey: "mobile", label: "Mobile" },
];
const data = [
  { month: "Jan", desktop: 186, mobile: 80 },
  { month: "Feb", desktop: 305, mobile: 200 },
  { month: "Mar", desktop: 237, mobile: 120 },
  { month: "Apr", desktop: 173, mobile: 190 },
  { month: "May", desktop: 209, mobile: 130 },
  { month: "Jun", desktop: 214, mobile: 140 },
  { month: "Jul", desktop: 248, mobile: 160 },
  { month: "Aug", desktop: 276, mobile: 175 },
  { month: "Sep", desktop: 231, mobile: 150 },
  { month: "Oct", desktop: 262, mobile: 185 },
  { month: "Nov", desktop: 290, mobile: 210 },
  { month: "Dec", desktop: 318, mobile: 240 },
];

// `hoveredIndex` and `onHoverChange` let you drive the active bin yourself, for instance to show its figures beside the chart.
export default function RadialChartControlledExample() {
  const [index, setIndex] = useState<number | null>(null);
  const month = index === null ? null : data[index];
  return (
    <div className="flex flex-col items-center gap-3">
      <RadialChart
        angleType="band"
        data={data}
        xDataKey="month"
        series={series}
        maxValue="stacked"
        hoveredIndex={index}
        onHoverChange={setIndex}
        aria-label="Visits by device and month"
      >
        <RadialBar />
        <RadialAxis showCircle={false} />
        <RadialCenter />
        <RadialLegend />
      </RadialChart>
      <p className="text-sm text-(--muted-foreground) tabular-nums">
        {month
          ? `${month.month}: ${month.desktop} on desktop, ${month.mobile} on mobile`
          : "Point at a month"}
      </p>
    </div>
  );
}
