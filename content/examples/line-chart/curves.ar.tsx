import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(1200 + 260 * Math.sin(index / 4) + index * 18),
  signups: Math.round(180 + 50 * Math.sin(index / 3 + 1) + index * 3),
}));

// `curve` is a name (linear, monotone, natural, step, stepAfter, stepBefore, basis, cardinal,
// catmullRom, bump) or any d3 curve.
export default function LineChartCurvesExample() {
  return (
    <LineChart data={days} aria-label="حركة الزيارات">
      <Grid />
      <Line dataKey="visits" label="الزيارات" curve="step" />
      <Line dataKey="signups" label="التسجيلات" curve="natural" />
      <XAxis />
      <YAxis />
      <ChartTooltip />
    </LineChart>
  );
}
