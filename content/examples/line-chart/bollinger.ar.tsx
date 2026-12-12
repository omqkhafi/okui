import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";
import { Band, withBollingerBands } from "@/components/okui/chart-band";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(1200 + 260 * Math.sin(index / 4) + index * 18),
}));

const rows = withBollingerBands(days, "visits", { period: 7, deviations: 2 });

// Bollinger bands: the average of the last 7 days and two standard deviations either side of it.
export default function LineChartBollingerExample() {
  return (
    <LineChart data={rows} palette="default" aria-label="حركة الزيارات">
      <Grid />
      <Band upperKey="visitsUpper" lowerKey="visitsLower" strokeOpacity={0.4} />
      <Line dataKey="visits" label="الزيارات" />
      <Line
        dataKey="visitsMiddle"
        label="النطاق المعتاد"
        strokeDasharray="4 4"
        strokeWidth={1.25}
      />
      <XAxis />
      <YAxis />
      <ChartTooltip />
    </LineChart>
  );
}
