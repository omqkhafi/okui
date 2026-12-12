import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";
import { ReferenceArea, ReferenceLine } from "@/components/okui/chart-reference";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(1200 + 260 * Math.sin(index / 4) + index * 18),
}));

// A shaded range for a safe band, and a line for a target.
export default function LineChartReferenceExample() {
  return (
    <LineChart data={days} aria-label="حركة الزيارات">
      <Grid />
      <ReferenceArea y1={1100} y2={1400} label="النطاق المعتاد" showMarkers />
      <Line dataKey="visits" label="الزيارات" />
      <ReferenceLine y={1600} label="الهدف" />
      <XAxis />
      <YAxis />
      <ChartTooltip />
    </LineChart>
  );
}
