import { ChartTooltip, Grid, Legend, XAxis, YAxis } from "@/components/okui/chart";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(1200 + 260 * Math.sin(index / 4) + index * 18),
  signups: Math.round(700 + 160 * Math.sin(index / 3 + 1) + index * 9),
  returns: Math.round(420 + 90 * Math.sin(index / 5 + 2) + index * 4),
}));

// With no `palette` the series take the theme's own chart colors: choose another base or accent and they follow.
export default function LineChartThemeExample() {
  return (
    <LineChart data={days} aria-label="Visits and signups">
      <Grid />
      <Line dataKey="visits" label="Visits" />
      <Line dataKey="signups" label="Signups" />
      <Line dataKey="returns" label="Returns" />
      <XAxis />
      <YAxis />
      <ChartTooltip />
      <Legend />
    </LineChart>
  );
}
