import { ChartTooltip, Grid, Legend, XAxis, YAxis } from "@/components/okui/chart";
import { Area, AreaChart } from "@/components/okui/area-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  organic: Math.round(620 + 140 * Math.sin(index / 4) + index * 9),
  paid: Math.round(380 + 90 * Math.sin(index / 3 + 1) + index * 5),
  referral: Math.round(210 + 50 * Math.sin(index / 5 + 2) + index * 3),
}));

// `stackOffset="expand"` scales every day so the stack fills the whole height: shares, not sizes.
// The axis reads in percent by itself.
export default function AreaChartPercentExample() {
  return (
    <AreaChart data={days} stacked stackOffset="expand" aria-label="الزيارات حسب المصدر">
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
