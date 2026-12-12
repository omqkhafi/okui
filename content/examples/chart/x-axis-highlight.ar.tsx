// SPDX-License-Identifier: Apache-2.0
import { ChartTooltip, Grid, XAxis } from "@/components/okui/chart";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  users: Math.round(1400 + 300 * Math.sin(index / 4) + index * 22),
}));

// With no date pill the labels stay, and the ones near the pointer take the color of the active row.
export default function XAxisHighlightExample() {
  return (
    <LineChart data={days} aria-label="حركة الزيارات">
      <Grid />
      <Line dataKey="users" label="المستخدمون" color="var(--chart-line-primary)" />
      <XAxis activeLabelColor="var(--chart-line-primary)" highlightRadius={120} />
      <ChartTooltip showDatePill={false} />
    </LineChart>
  );
}
