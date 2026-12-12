import { ChartTooltip, Grid, Legend, XAxis, YAxis } from "@/components/okui/chart";
import { Area, AreaChart } from "@/components/okui/area-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  organic: Math.round(620 + 140 * Math.sin(index / 4) + index * 9),
  paid: Math.round(380 + 90 * Math.sin(index / 3 + 1) + index * 5),
  referral: Math.round(210 + 50 * Math.sin(index / 5 + 2) + index * 3),
}));

// `dither` fills an area with ordered dither: dense under the line and breaking into pixels toward
// the baseline. `relative: 1` keeps each layer solid right under its own edge, which suits a stack.
export default function AreaChartDitherExample() {
  return (
    <AreaChart data={days} stacked aria-label="Traffic by source">
      <Grid />
      <Area dataKey="organic" label="Organic" dither={{ cell: 2, relative: 1 }} />
      <Area dataKey="paid" label="Paid" dither={{ cell: 2, relative: 1 }} />
      <Area dataKey="referral" label="Referral" dither={{ cell: 2, relative: 1 }} />
      <XAxis />
      <YAxis />
      <ChartTooltip />
      <Legend />
    </AreaChart>
  );
}
