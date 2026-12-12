"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import {
  RadarArea,
  RadarAxis,
  RadarChart,
  RadarGrid,
  RadarLabels,
} from "@/components/okui/radar-chart";

const metrics = [
  { key: "engagement", label: "Engagement" },
  { key: "pages", label: "Pages/Session" },
  { key: "duration", label: "Session Duration" },
  { key: "conversion", label: "Conversion" },
  { key: "retention", label: "Retention" },
];

const data = [
  {
    label: "Google Search",
    color: "#3b82f6",
    values: { engagement: 72, pages: 68, duration: 70, conversion: 75, retention: 65 },
  },
  {
    label: "Display Ads",
    color: "#f59e0b",
    values: { engagement: 85, pages: 45, duration: 40, conversion: 30, retention: 88 },
  },
  {
    label: "Newsletter",
    color: "#10b981",
    values: { engagement: 45, pages: 90, duration: 92, conversion: 88, retention: 42 },
  },
  {
    label: "Social",
    color: "#ec4899",
    values: { engagement: 95, pages: 35, duration: 25, conversion: 55, retention: 78 },
  },
];

const average = (values: Record<string, number>) =>
  Math.round(
    Object.values(values).reduce((sum, value) => sum + value, 0) / Object.values(values).length,
  );

// Four campaigns across five metrics. Pointing at a polygon or at a row of
// the legend brings that campaign forward and the others step back; the chart's hover is controlled by this page.
export default function RadarChartOverviewExample() {
  const [hovered, setHovered] = React.useState<number | null>(null);
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-6">
      <RadarChart
        data={data}
        metrics={metrics}
        size={400}
        hoveredIndex={hovered}
        onHoverChange={setHovered}
        aria-label="Campaign performance by metric"
      >
        <RadarGrid />
        <RadarAxis />
        <RadarLabels />
        {data.map((item, index) => (
          <RadarArea key={item.label} index={index} />
        ))}
      </RadarChart>
      <div className="flex min-w-56 flex-col gap-1">
        <h3 className="mb-1 text-sm font-semibold text-foreground">Campaign Performance</h3>
        {data.map((item, index) => (
          <Button
            key={item.label}
            variant="ghost"
            fullWidth
            className="justify-start gap-3"
            onPointerEnter={() => setHovered(index)}
            onPointerLeave={() => setHovered(null)}
            onFocus={() => setHovered(index)}
            onBlur={() => setHovered(null)}
          >
            <span
              className="size-2.5 shrink-0 rounded-full"
              style={{ background: item.color }}
              aria-hidden="true"
            />
            <span className="flex-1 text-start">{item.label}</span>
            <span className="text-sm text-muted-foreground tabular-nums">
              {average(item.values)}%
            </span>
          </Button>
        ))}
      </div>
    </div>
  );
}
