// SPDX-License-Identifier: Apache-2.0
import { Area, AreaChart } from "@/components/okui/area-chart";
import { ChartTooltip, Grid, XAxis } from "@/components/okui/chart";
import { ProjectionLine, TerminalMarker } from "@/components/okui/chart-projection";
import { projectSeries } from "@/lib/okui/chart-core";

const days = Array.from({ length: 9 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  value: Math.round(150 + index * 7 + 12 * Math.sin(index / 1.4)),
}));

const rows = projectSeries(days, {
  xKey: "date",
  dataKey: "value",
  steps: 6,
  target: 265,
  key: "forecast",
  curve: "bezier",
});

// A pattern under the forecast, a goal line at 230 with a ring where the forecast crosses it, dashed
// guides at the hand-off and at the crossing, and the value at the horizon above a hollow dot.
export default function ProjectionLineGoalExample() {
  return (
    <AreaChart data={rows} margin={{ end: 20 }} aria-label="الإيرادات والهدف">
      <Grid />
      <Area
        dataKey="value"
        label="الإيرادات"
        color="var(--color-emerald-500)"
        fillOpacity={0.12}
        fadeBottom={100}
      />
      <TerminalMarker
        dataKey="value"
        radius={4}
        color="var(--color-emerald-500)"
        fill="var(--background)"
        ringGap={2}
      />
      <ProjectionLine
        dataKey="forecast"
        label="التوقع"
        color="var(--color-amber-500)"
        strokeDasharray="none"
        areaFill="pattern"
        areaOpacity={0.35}
        areaFadeBottom={100}
        areaPatternTint={0.12}
        target={230}
        showGuides
        showEndLabel
        endMarkerFill="var(--background)"
      />
      <XAxis />
      <ChartTooltip />
    </AreaChart>
  );
}
