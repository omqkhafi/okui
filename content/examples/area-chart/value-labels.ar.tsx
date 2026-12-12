import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";
import { Area, AreaChart } from "@/components/okui/area-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  organic: Math.round(620 + 140 * Math.sin(index / 4) + index * 9),
  paid: Math.round(380 + 90 * Math.sin(index / 3 + 1) + index * 5),
  referral: Math.round(210 + 50 * Math.sin(index / 5 + 2) + index * 3),
}));

// `showValue` writes the value above a few points. Labels stay inside the plot and are left out
// where they would crowd; every value is still in the tooltip and the table.
export default function AreaChartValueLabelsExample() {
  return (
    <AreaChart data={days} aria-label="الزيارات حسب المصدر">
      <Grid />
      <Area dataKey="organic" label="عضوية" showValue valueLabelMaxCount={5} />
      <Area dataKey="paid" label="مدفوعة" showValue valueLabelMaxCount={5} />
      <XAxis />
      <YAxis />
      <ChartTooltip />
    </AreaChart>
  );
}
