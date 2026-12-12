import { ChartTooltip, Grid, Legend, XAxis, YAxis } from "@/components/okui/chart";
import { Area, AreaChart } from "@/components/okui/area-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  organic: Math.round(620 + 140 * Math.sin(index / 4) + index * 9),
  paid: Math.round(380 + 90 * Math.sin(index / 3 + 1) + index * 5),
  referral: Math.round(210 + 50 * Math.sin(index / 5 + 2) + index * 3),
}));

// `markerShape="series"` gives each area its own shape, so they are told apart without color.
export default function AreaChartMarkersExample() {
  return (
    <AreaChart data={days.slice(0, 14)} aria-label="الزيارات حسب المصدر">
      <Grid />
      <Area dataKey="organic" label="عضوية" showMarkers markerShape="series" />
      <Area dataKey="paid" label="مدفوعة" showMarkers markerShape="series" />
      <XAxis />
      <YAxis />
      <ChartTooltip />
      <Legend />
    </AreaChart>
  );
}
