import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(1200 + 260 * Math.sin(index / 4) + index * 18),
}));

// `surface` puts the chart on a raised panel: the raised fill set off by `shadow-md`.
export default function LineChartSurfaceExample() {
  return (
    <LineChart data={days} aria-label="حركة الزيارات" surface>
      <Grid />
      <Line dataKey="visits" label="الزيارات" />
      <XAxis />
      <YAxis />
      <ChartTooltip />
    </LineChart>
  );
}
