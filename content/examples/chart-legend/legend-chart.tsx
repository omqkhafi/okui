// SPDX-License-Identifier: Apache-2.0
import { ChartTooltip, Grid, Legend, XAxis, YAxis } from "@/components/okui/chart";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  organic: Math.round(620 + 140 * Math.sin(index / 4) + index * 9),
  paid: Math.round(380 + 90 * Math.sin(index / 3 + 1) + index * 5),
  referral: Math.round(210 + 50 * Math.sin(index / 5 + 2) + index * 3),
}));

// Inside a chart, `Legend` lists the series by itself. Each entry is a toggle that hides its series.
export default function ChartLegendInChartExample() {
  return (
    <LineChart data={days} aria-label="Traffic by source" palette="default">
      <Grid />
      <Line dataKey="organic" label="Organic" />
      <Line dataKey="paid" label="Paid" />
      <Line dataKey="referral" label="Referral" />
      <XAxis />
      <YAxis />
      <ChartTooltip />
      <Legend position="top" />
    </LineChart>
  );
}
