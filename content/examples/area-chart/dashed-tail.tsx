import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";
import { Area, AreaChart } from "@/components/okui/area-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  organic: Math.round(620 + 140 * Math.sin(index / 4) + index * 9),
  paid: Math.round(380 + 90 * Math.sin(index / 3 + 1) + index * 5),
  referral: Math.round(210 + 50 * Math.sin(index / 5 + 2) + index * 3),
}));

// The line is solid up to a row and dashed from it to the end: a last period that is not over.
export default function AreaChartDashedTailExample() {
  return (
    <AreaChart data={days} aria-label="Traffic by source">
      <Grid />
      <Area dataKey="organic" label="Organic" dashFromIndex={24} />
      <XAxis />
      <YAxis />
      <ChartTooltip />
    </AreaChart>
  );
}
