import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";
import { Area, AreaChart } from "@/components/okui/area-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  organic: Math.round(620 + 140 * Math.sin(index / 4) + index * 9),
  paid: Math.round(380 + 90 * Math.sin(index / 3 + 1) + index * 5),
  referral: Math.round(210 + 50 * Math.sin(index / 5 + 2) + index * 3),
}));

// `fadeBottom` fades the fill out over the bottom part of the area, and `fadeEdges` fades the fill
// and the line out at the edges. `start` is where time begins: the right in an Arabic page.
export default function AreaChartFadesExample() {
  return (
    <AreaChart data={days} aria-label="الزيارات حسب المصدر">
      <Grid />
      <Area dataKey="organic" label="عضوية" fadeBottom={100} fadeEdges={{ start: 15, end: 30 }} />
      <XAxis />
      <YAxis />
      <ChartTooltip />
    </AreaChart>
  );
}
