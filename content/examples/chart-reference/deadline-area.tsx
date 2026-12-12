// SPDX-License-Identifier: Apache-2.0
import { Area, AreaChart } from "@/components/okui/area-chart";
import { ChartTooltip, Grid, XAxis } from "@/components/okui/chart";
import { Deadline, Weekends } from "@/components/okui/chart-reference";

const days = Array.from({ length: 22 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 9, 1 + index)),
  scope: Math.round(100 * (1 - Math.exp(-(index + 1) / 5)) + 40),
  completed: Math.round(100 * (1 - Math.exp(-(index + 1) / 7))),
}));

// Weekends and a due date behind an area, with a fade in place of the stripes after the date.
export default function DeadlineAreaExample() {
  return (
    <AreaChart data={days} aria-label="Completed work">
      <Grid />
      <Weekends />
      <Deadline date={new Date(Date.UTC(2026, 9, 15))} fillType="gradient" />
      <Area dataKey="completed" label="Completed" color="var(--chart-1)" />
      <XAxis />
      <ChartTooltip />
    </AreaChart>
  );
}
