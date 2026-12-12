// SPDX-License-Identifier: Apache-2.0
import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";
import { TrendLine } from "@/components/okui/chart-trend";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(120 + index * 4 + 30 * Math.sin(index / 2.5) + 12 * Math.sin(index * 1.3)),
}));

// A solid line, a little see-through.
export default function TrendLineSolidExample() {
  return (
    <LineChart data={days} aria-label="الزيارات">
      <Grid />
      <Line dataKey="visits" label="الزيارات" />
      <TrendLine dataKey="visits" strokeStyle="solid" stroke="var(--chart-1)" opacity={0.8} />
      <XAxis />
      <YAxis />
      <ChartTooltip />
    </LineChart>
  );
}
