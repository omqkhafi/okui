// SPDX-License-Identifier: Apache-2.0
import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";
import { TrendLine } from "@/components/okui/chart-trend";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(120 + index * 4 + 30 * Math.sin(index / 2.5) + 12 * Math.sin(index * 1.3)),
}));

// Both ends fade out, each over a quarter of the line.
export default function TrendLineFadeEdgesExample() {
  return (
    <LineChart data={days} aria-label="الزيارات">
      <Grid />
      <Line dataKey="visits" label="الزيارات" />
      <TrendLine
        dataKey="visits"
        strokeStyle="solid"
        stroke="var(--chart-1)"
        fadeEdges
        fadeEdgesLength={25}
      />
      <XAxis />
      <YAxis />
      <ChartTooltip />
    </LineChart>
  );
}
