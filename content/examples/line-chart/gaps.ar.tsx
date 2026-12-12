import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: index % 9 === 4 || index % 9 === 5 ? null : Math.round(1200 + 260 * Math.sin(index / 4)),
  signups: Math.round(900 + 200 * Math.sin(index / 3 + 1)),
}));

// A row with no value leaves a gap with `connectNulls={false}`, and the tooltip shows no dot there.
export default function LineChartGapsExample() {
  return (
    <LineChart data={days} aria-label="حركة الزيارات">
      <Grid />
      <Line dataKey="visits" label="الزيارات" connectNulls={false} />
      <Line dataKey="signups" label="التسجيلات" strokeDasharray="5 5" />
      <XAxis />
      <YAxis />
      <ChartTooltip />
    </LineChart>
  );
}
