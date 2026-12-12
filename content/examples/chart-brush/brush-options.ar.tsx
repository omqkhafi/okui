// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";
import { ChartBrush } from "@/components/okui/chart-brush";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 90 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(1200 + 260 * Math.sin(index / 6) + 120 * Math.sin(index / 2.3) + index * 9),
}));

const dateFormat = new Intl.DateTimeFormat("ar", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

// A lower strip with a dotted selection, more blur outside it and no fade at the ends. The range is
// held here as row numbers and slices the chart's data.
export default function ChartBrushOptionsExample() {
  const [range, setRange] = React.useState<[number, number]>([20, 59]);
  return (
    <div className="flex w-full flex-col gap-3">
      <LineChart data={days.slice(range[0], range[1] + 1)} aria-label="الزيارات">
        <Grid />
        <Line dataKey="visits" label="الزيارات" />
        <XAxis />
        <YAxis />
        <ChartTooltip />
      </LineChart>
      <ChartBrush
        data={days}
        dataKey="visits"
        height={56}
        blurPx={3}
        fadeOuterEdges={false}
        selectionPattern={{ preset: "dots", color: "var(--chart-1)" }}
        value={range}
        onValueChange={setRange}
        formatLabel={(index) => dateFormat.format(days[index]!.date)}
        aria-label="نطاق الأيام"
      />
    </div>
  );
}
