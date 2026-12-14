"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import {
  HeatmapCells,
  HeatmapChart,
  HeatmapXAxis,
  HeatmapYAxis,
} from "@/components/okui/heatmap-chart";
import { HeatmapTooltip } from "@/components/okui/heatmap-chart-tooltip";

// A year of week columns, Sunday first. Stand in your own data here.
const data = Array.from({ length: 52 }, (_, week) => ({
  bin: week,
  bins: Array.from({ length: 7 }, (_, day) => {
    const noise = Math.abs(Math.sin((week * 7 + day + 1) * 12.9898) * 43758.5453) % 1;
    const count = noise < 0.35 ? 0 : Math.ceil((noise - 0.35) * 6);
    return { bin: day, count, date: new Date(2026, 0, 4 + week * 7 + day) };
  }),
}));

// A shimmering placeholder stands in while the data loads, then the weeks sweep in.
export default function HeatmapChartLoadingExample() {
  const [loading, setLoading] = React.useState(true);
  return (
    <div className="flex w-full flex-col items-start gap-4">
      <Button onClick={() => setLoading((was) => !was)} variant="secondary">
        {loading ? "Show the data" : "Load again"}
      </Button>
      <HeatmapChart
        data={data}
        status={loading ? "loading" : "ready"}
        loadingLabel="Fetching activity"
        aria-label="Contributions over the year"
      >
        <HeatmapCells />
        <HeatmapXAxis />
        <HeatmapYAxis />
        <HeatmapTooltip />
      </HeatmapChart>
    </div>
  );
}
