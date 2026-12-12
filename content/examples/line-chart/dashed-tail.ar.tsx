import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(1200 + 260 * Math.sin(index / 4) + index * 18),
  signups: Math.round(180 + 50 * Math.sin(index / 3 + 1) + index * 3),
}));

// Solid up to row 24, then dashed to the end, for a period that is not over yet.
export default function LineChartDashedTailExample() {
  return (
    <LineChart data={days} aria-label="حركة الزيارات">
      <Grid />
      <Line dataKey="visits" label="الزيارات" dashFromIndex={24} />
      <XAxis />
      <YAxis />
      <ChartTooltip />
    </LineChart>
  );
}
