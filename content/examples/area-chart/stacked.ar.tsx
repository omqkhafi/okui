import { ChartTooltip, Grid, Legend, XAxis, YAxis } from "@/components/okui/chart";
import { Area, AreaChart } from "@/components/okui/area-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  organic: Math.round(620 + 140 * Math.sin(index / 4) + index * 9),
  paid: Math.round(380 + 90 * Math.sin(index / 3 + 1) + index * 5),
  referral: Math.round(210 + 50 * Math.sin(index / 5 + 2) + index * 3),
}));

// `stacked` piles the areas in the order they are written, the first at the bottom. The tooltip and
// the screen reader still give each layer's own value, not the running total.
export default function AreaChartStackedExample() {
  return (
    <AreaChart data={days} stacked aria-label="الزيارات حسب المصدر">
      <Grid />
      <Area dataKey="organic" label="عضوية" fillOpacity={0.5} />
      <Area dataKey="paid" label="مدفوعة" fillOpacity={0.5} />
      <Area dataKey="referral" label="إحالات" fillOpacity={0.5} />
      <XAxis />
      <YAxis />
      <ChartTooltip />
      <Legend />
    </AreaChart>
  );
}
