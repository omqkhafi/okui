// SPDX-License-Identifier: Apache-2.0
import { Area, AreaChart } from "@/components/okui/area-chart";
import { ChartTooltip, Grid, XAxis } from "@/components/okui/chart";

const data = [186, 305, 237, 273, 209, 314].map((desktop, month) => ({
  date: new Date(Date.UTC(2026, month, 1)),
  desktop,
}));

// `pattern` draws a preset under the line, here in the color of the series.
export default function PatternsUsageExample() {
  return (
    <AreaChart data={data} aria-label="Visits from computers">
      <Grid />
      <Area
        dataKey="desktop"
        label="Desktop"
        color="var(--chart-1)"
        pattern={{ preset: "diagonal-up", color: "var(--chart-1)" }}
        fillOpacity={0}
      />
      <XAxis />
      <ChartTooltip />
    </AreaChart>
  );
}
