import { Area, AreaChart } from "@/components/okui/area-chart";
import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";
import { ChartCallout } from "@/components/okui/chart-annotations";
import { ReferenceLine } from "@/components/okui/chart-reference";
import { projectSeries } from "@/lib/okui/chart-core";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(1200 + 260 * Math.sin(index / 4) + index * 18),
}));

const goal = 2400;

// Fourteen more days at the slope of the last two. The first projected row is the last real one.
const rows = projectSeries(days, {
  xKey: "date",
  dataKey: "visits",
  steps: 14,
  method: "lastSegment",
});
const crossing = rows.findIndex((row) => Number(row.visitsProjected) >= goal);

// The known part ends in a ring. The forecast is a pattern under a dashed line, in its own color,
// and a callout marks the day it reaches the goal.
export default function AreaChartProjectionExample() {
  return (
    <AreaChart data={rows} aria-label="Traffic and forecast">
      <Grid />
      <ReferenceLine y={goal} label="Goal" />
      <Area dataKey="visits" label="Visits" fadeBottom={100} terminalMarker />
      <Area
        dataKey="visitsProjected"
        label="Forecast"
        color="chart-2"
        pattern={{ preset: "diagonal-up", opacity: 0.5 }}
        fillOpacity={0}
        strokeDasharray="6 4"
        fadeBottom={100}
      />
      {crossing >= 0 ? (
        <ChartCallout dataKey="visitsProjected" at={crossing} atIndex label="Reaches the goal" />
      ) : null}
      <XAxis />
      <YAxis />
      <ChartTooltip />
    </AreaChart>
  );
}
