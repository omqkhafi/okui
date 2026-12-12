// SPDX-License-Identifier: Apache-2.0
import { ChartTooltip, Grid, XAxis } from "@/components/okui/chart";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  users: Math.round(1400 + 300 * Math.sin(index / 4) + index * 22),
}));

// One color for the label of the active row and another for its neighbors.
export default function XAxisTwoToneExample() {
  return (
    <LineChart data={days} aria-label="حركة الزيارات">
      <Grid />
      <Line dataKey="users" label="المستخدمون" color="var(--chart-line-primary)" />
      <XAxis
        activeLabelColor="var(--chart-line-primary)"
        nearbyLabelColor="var(--foreground)"
        highlightRadius={100}
      />
      <ChartTooltip />
    </LineChart>
  );
}
