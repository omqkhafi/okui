// SPDX-License-Identifier: Apache-2.0
import { ChartTooltip, Grid, Legend, XAxis, YAxis } from "@/components/okui/chart";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visitors: Math.round(5200 + 900 * Math.sin(index / 4) + index * 60),
  signups: Math.round(120 + 40 * Math.sin(index / 3 + 1) + index * 2),
}));

// Two scales: a series and the axis that reads it share a `yAxisId`.
export default function YAxisTwoAxesExample() {
  return (
    <LineChart data={days} aria-label="Visitors and sign-ups">
      <Grid />
      <Line dataKey="visitors" label="Unique visitors" />
      <Line dataKey="signups" label="Sign-ups" yAxisId="end" />
      <YAxis />
      <YAxis yAxisId="end" />
      <XAxis />
      <ChartTooltip />
      <Legend />
    </LineChart>
  );
}
