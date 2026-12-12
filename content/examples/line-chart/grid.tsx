import { ChartTooltip, Grid, XAxis } from "@/components/okui/chart";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visitors: Math.round(620 + 170 * Math.sin(index / 3.2) + 80 * Math.sin(index / 1.4) + index * 12),
}));

// Lines across the plot and up it. The lines across serve as the value axis.
export default function LineChartGridExample() {
  return (
    <LineChart data={days} palette="default" aria-label="Visitors">
      <Grid horizontal vertical />
      <Line dataKey="visitors" label="Visitors" fadeEdges />
      <XAxis />
      <ChartTooltip />
    </LineChart>
  );
}
