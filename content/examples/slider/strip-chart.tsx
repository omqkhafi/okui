"use client";

import * as React from "react";

import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";
import { Line, LineChart } from "@/components/okui/line-chart";
import { Slider } from "@/components/okui/slider";

const days = Array.from({ length: 90 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(1200 + 260 * Math.sin(index / 7) + 120 * Math.sin(index / 2.3) + index * 9),
}));

// The strip picks the rows a chart shows, as a brush does: the value is the first and the last row,
// and a format says each as its date. The chart tweens to the new range.
export default function SliderStripChartExample() {
  const [range, setRange] = React.useState<number[]>([20, 59]);
  return (
    <div className="flex w-full flex-col gap-3">
      <LineChart data={days.slice(range[0], range[1]! + 1)} aria-label="Traffic" palette="default">
        <Grid strokeDasharray="3 5" />
        <Line dataKey="visits" label="Visits" />
        <XAxis />
        <YAxis />
        <ChartTooltip showDatePill />
      </LineChart>
      <Slider
        variant="strip"
        aria-label="Range of days"
        min={0}
        max={days.length - 1}
        value={range}
        onValueChange={setRange}
        format={(index) => days[index]!.date.toISOString().slice(0, 10)}
      />
    </div>
  );
}
