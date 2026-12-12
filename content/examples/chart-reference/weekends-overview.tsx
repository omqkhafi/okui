// SPDX-License-Identifier: Apache-2.0
import { ChartTooltip, Grid, XAxis } from "@/components/okui/chart";
import { Weekends } from "@/components/okui/chart-reference";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 28 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 9, 1 + index)),
  completed: Math.round(24 + index * 3.2 + 6 * Math.sin(index / 2.1)),
}));

// Each weekend is shaded behind the line. Which days they are follows the language of the page.
export default function WeekendsOverviewExample() {
  return (
    <LineChart data={days} aria-label="Completed tasks">
      <Grid />
      <Weekends />
      <Line dataKey="completed" label="Completed" />
      <XAxis />
      <ChartTooltip />
    </LineChart>
  );
}
