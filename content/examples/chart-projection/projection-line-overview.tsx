// SPDX-License-Identifier: Apache-2.0
import { ChartTooltip, Grid, XAxis } from "@/components/okui/chart";
import { ProjectionLine, TerminalMarker } from "@/components/okui/chart-projection";
import { Line, LineChart } from "@/components/okui/line-chart";
import { projectSeries } from "@/lib/okui/chart-core";

const days = Array.from({ length: 9 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  value: Math.round(150 + index * 7 + 12 * Math.sin(index / 1.4)),
}));

// Six more days that run to 301 by the horizon, after the last real value.
const rows = projectSeries(days, {
  xKey: "date",
  dataKey: "value",
  steps: 6,
  target: 301,
  key: "forecast",
  curve: "bezier",
});

export default function ProjectionLineOverviewExample() {
  return (
    <LineChart data={rows} aria-label="Revenue and forecast">
      <Grid />
      <Line dataKey="value" label="Revenue" />
      <TerminalMarker dataKey="value" />
      <ProjectionLine
        dataKey="forecast"
        label="Forecast"
        strokeDasharray="1 4"
        strokeStyle="gradient"
        gradientStart="var(--chart-3)"
        gradientEnd="var(--color-emerald-600)"
        showEndMarker
      />
      <XAxis />
      <ChartTooltip />
    </LineChart>
  );
}
