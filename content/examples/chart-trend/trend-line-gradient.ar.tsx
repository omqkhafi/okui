// SPDX-License-Identifier: Apache-2.0
import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";
import { TrendLine } from "@/components/okui/chart-trend";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(120 + index * 4 + 30 * Math.sin(index / 2.5) + 12 * Math.sin(index * 1.3)),
}));

// A gradient from the first point of the line to its last.
export default function TrendLineGradientExample() {
  return (
    <LineChart data={days} aria-label="الزيارات">
      <Grid />
      <Line dataKey="visits" label="الزيارات" />
      <TrendLine
        dataKey="visits"
        strokeStyle="gradient"
        gradientStart="var(--chart-3)"
        gradientEnd="var(--chart-1)"
        strokeWidth={2.5}
      />
      <XAxis />
      <YAxis />
      <ChartTooltip />
    </LineChart>
  );
}
