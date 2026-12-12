import { ChartTooltip, Grid } from "@/components/okui/chart";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visitors: Math.round(620 + 170 * Math.sin(index / 3.2) + 80 * Math.sin(index / 1.4) + index * 12),
}));

// Straight lines between the points.
export default function LineChartLinearExample() {
  return (
    <LineChart data={days} palette="default" aria-label="Visitors">
      <Grid />
      <Line dataKey="visitors" label="Visitors" curve="linear" fadeEdges />
      <ChartTooltip />
    </LineChart>
  );
}
