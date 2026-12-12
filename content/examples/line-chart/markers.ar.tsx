import { ChartTooltip, Grid, Legend, XAxis, YAxis } from "@/components/okui/chart";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(1200 + 260 * Math.sin(index / 4) + index * 18),
  signups: Math.round(180 + 50 * Math.sin(index / 3 + 1) + index * 3),
}));

// A marker on every point. `series` gives each line its own shape, so they differ without color.
export default function LineChartMarkersExample() {
  return (
    <LineChart data={days.slice(0, 14)} aria-label="حركة الزيارات">
      <Grid />
      <Line dataKey="visits" label="الزيارات" showMarkers markerShape="series" />
      <Line dataKey="signups" label="التسجيلات" showMarkers markerShape="series" />
      <XAxis />
      <YAxis />
      <ChartTooltip />
      <Legend />
    </LineChart>
  );
}
