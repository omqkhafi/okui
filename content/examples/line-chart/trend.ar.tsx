import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";
import { TrendLine } from "@/components/okui/chart-trend";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(1200 + 260 * Math.sin(index / 4) + index * 18),
}));

// The least-squares line through the series, dashed, from its first point to its last.
export default function LineChartTrendExample() {
  return (
    <LineChart data={days} aria-label="حركة الزيارات">
      <Grid />
      <Line dataKey="visits" label="الزيارات" />
      <TrendLine dataKey="visits" />
      <XAxis />
      <YAxis />
      <ChartTooltip />
    </LineChart>
  );
}
