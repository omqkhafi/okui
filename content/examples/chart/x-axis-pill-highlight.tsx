// SPDX-License-Identifier: Apache-2.0
import { ChartTooltip, Grid, XAxis } from "@/components/okui/chart";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  users: Math.round(1400 + 300 * Math.sin(index / 4) + index * 22),
}));

// `highlight` keeps the labels while a date pill is drawn, so they can sit under it.
export default function XAxisPillHighlightExample() {
  return (
    <LineChart data={days} aria-label="Traffic">
      <Grid />
      <Line dataKey="users" label="Users" />
      <XAxis hoverEffect="highlight" />
      <ChartTooltip showDatePill />
    </LineChart>
  );
}
