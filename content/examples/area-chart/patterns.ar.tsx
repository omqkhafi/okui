import { ChartTooltip, Grid, Legend, XAxis, YAxis } from "@/components/okui/chart";
import { Area, AreaChart } from "@/components/okui/area-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  organic: Math.round(620 + 140 * Math.sin(index / 4) + index * 9),
  paid: Math.round(380 + 90 * Math.sin(index / 3 + 1) + index * 5),
  referral: Math.round(210 + 50 * Math.sin(index / 5 + 2) + index * 3),
}));

// A pattern marks an area without color, so it can be told apart when the colors cannot. It takes a
// preset name, or a preset with `color`, `scale`, `strokeWidth` and `opacity`.
export default function AreaChartPatternsExample() {
  return (
    <AreaChart data={days} stacked aria-label="الزيارات حسب المصدر">
      <Grid />
      <Area dataKey="organic" label="عضوية" pattern="diagonal-up" fillOpacity={0} />
      <Area
        dataKey="paid"
        label="مدفوعة"
        pattern={{ preset: "dots", scale: 1.5 }}
        fillOpacity={0}
      />
      <Area dataKey="referral" label="إحالات" pattern="checkerboard-xs" fillOpacity={0} />
      <XAxis />
      <YAxis />
      <ChartTooltip />
      <Legend />
    </AreaChart>
  );
}
