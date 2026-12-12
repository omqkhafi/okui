// SPDX-License-Identifier: Apache-2.0
import { ChartTooltip, Grid, XAxis } from "@/components/okui/chart";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  users: Math.round(1400 + 300 * Math.sin(index / 4) + index * 22),
  pageviews: Math.round(3100 + 520 * Math.sin(index / 5 + 1) + index * 40),
}));

// `rows` writes the rows of the panel: your own labels and values.
export default function TooltipRowsExample() {
  return (
    <LineChart data={days} aria-label="Traffic">
      <Grid />
      <Line dataKey="users" label="Users" />
      <Line dataKey="pageviews" label="Pageviews" />
      <XAxis />
      <ChartTooltip
        rows={(point) => [
          {
            color: "var(--chart-1)",
            label: "Active users",
            value: Number(point.datum.users),
          },
          {
            color: "var(--chart-2)",
            label: "Views",
            value: Number(point.datum.pageviews),
          },
        ]}
      />
    </LineChart>
  );
}
