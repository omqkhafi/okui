import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";
import { Area, AreaChart } from "@/components/okui/area-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visitors:
    index >= 11 && index <= 15 ? null : Math.round(620 + 140 * Math.sin(index / 4) + index * 9),
}));

// A day with no value leaves a gap with `connectNulls={false}`. By default the area joins across it.
// The tooltip shows no row for a series with no value at the point.
export default function AreaChartGapsExample() {
  return (
    <AreaChart data={days} aria-label="Visitors">
      <Grid />
      <Area dataKey="visitors" label="Visitors" connectNulls={false} />
      <XAxis />
      <YAxis />
      <ChartTooltip />
    </AreaChart>
  );
}
