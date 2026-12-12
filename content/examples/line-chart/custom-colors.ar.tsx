import { ChartTooltip, Grid, Legend, XAxis, YAxis } from "@/components/okui/chart";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(1200 + 260 * Math.sin(index / 4) + index * 18),
  signups: Math.round(700 + 160 * Math.sin(index / 3 + 1) + index * 9),
  returns: Math.round(420 + 90 * Math.sin(index / 5 + 2) + index * 4),
}));

// `colors` are your own colors by the place of the series. A series' `color` wins over them, and they win over `palette`.
export default function LineChartCustomColorsExample() {
  return (
    <LineChart
      data={days}
      aria-label="الزيارات والتسجيلات"
      colors={["oklch(0.55 0.2 20)", "oklch(0.6 0.15 150)", "chart-3"]}
    >
      <Grid />
      <Line dataKey="visits" label="الزيارات" />
      <Line dataKey="signups" label="التسجيلات" />
      <Line dataKey="returns" label="العائدون" color="oklch(0.62 0.17 250)" />
      <XAxis />
      <YAxis />
      <ChartTooltip />
      <Legend />
    </LineChart>
  );
}
