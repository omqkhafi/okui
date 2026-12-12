import { ChartTooltip, Grid, Legend, XAxis, YAxis } from "@/components/okui/chart";
import { Area, AreaChart } from "@/components/okui/area-chart";

const months = Array.from({ length: 12 }, (_, index) => ({
  date: new Date(Date.UTC(2026, index, 1)),
  revenue: Math.round(40000 + 9000 * Math.sin(index / 2) + index * 2200),
  orders: Math.round(300 + 70 * Math.sin(index / 2 + 1) + index * 12),
}));

// Two scales: give each area the `yAxisId` of its axis. The axis with id `end` sits at the end edge.
export default function AreaChartDualAxisExample() {
  return (
    <AreaChart data={months} aria-label="الإيرادات">
      <Grid />
      <Area dataKey="revenue" label="الإيرادات" yAxisId="start" />
      <Area
        dataKey="orders"
        label="الطلبات"
        yAxisId="end"
        fillOpacity={0.15}
        strokeDasharray="5 4"
      />
      <XAxis />
      <YAxis yAxisId="start" />
      <YAxis yAxisId="end" />
      <ChartTooltip />
      <Legend />
    </AreaChart>
  );
}
