import { Area, AreaChart } from "@/components/okui/area-chart";
import { ChartTooltip, Grid, XAxis } from "@/components/okui/chart";
import { ProjectionLine, TerminalMarker } from "@/components/okui/chart-projection";
import { projectSeries } from "@/lib/okui/chart-core";

const days = Array.from({ length: 9 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(1000 + 120 * Math.sin(index / 1.6) + index * 14),
}));

// One forecast to a goal: a pattern fills under it and fades toward the baseline, a dashed line marks the goal
// with a ring where the forecast reaches it, guides stand at the hand-off and at that point, and the value at
// the horizon is written above its hollow end dot. The y axis grows to hold the goal and the horizon.
const rows = projectSeries(days, {
  xKey: "date",
  dataKey: "visits",
  steps: 8,
  target: 1700,
  key: "forecast",
  curve: "bezier",
});

export default function AreaChartProjectionExample() {
  return (
    <AreaChart data={rows} aria-label="Traffic goal" palette="default">
      <Grid />
      <Area dataKey="visits" label="Visits" fillOpacity={0.12} fadeBottom={100} />
      <TerminalMarker dataKey="visits" ringGap={6} />
      <ProjectionLine
        dataKey="forecast"
        label="Forecast"
        areaFill="pattern"
        areaOpacity={0.35}
        areaFadeBottom={100}
        areaPatternTint={0.12}
        target={1550}
        showGuides
        showEndLabel
        endMarkerFill="var(--background)"
        strokeDasharray="none"
      />
      <XAxis />
      <ChartTooltip />
    </AreaChart>
  );
}
