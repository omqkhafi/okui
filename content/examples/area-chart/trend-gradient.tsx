import { ChartTooltip, Grid, XAxis } from "@/components/okui/chart";
import { TrendLine } from "@/components/okui/chart-trend";
import { Area, AreaChart } from "@/components/okui/area-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visitors: Math.round(620 + 170 * Math.sin(index / 3.2) + 80 * Math.sin(index / 1.4) + index * 12),
}));

// The trend of the series as a gradient that fades at both ends.
export default function AreaChartTrendGradientExample() {
  return (
    <AreaChart data={days} palette="default" aria-label="Visitors">
      <Grid />
      <Area dataKey="visitors" label="Visitors" />
      <TrendLine
        dataKey="visitors"
        strokeStyle="gradient"
        gradientStart="var(--color-teal-500)"
        gradientEnd="var(--color-rose-500)"
        strokeWidth={2.5}
        fadeEdges
      />
      <XAxis />
      <ChartTooltip />
    </AreaChart>
  );
}
