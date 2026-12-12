import { Area, AreaChart } from "@/components/okui/area-chart";
import { ChartTooltip, XAxis } from "@/components/okui/chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visitors: Math.round(620 + 170 * Math.sin(index / 3.2) + 80 * Math.sin(index / 1.4) + index * 12),
}));

// The fill alone, with no line along its top.
export default function AreaChartNoLineExample() {
  return (
    <AreaChart data={days} palette="default" aria-label="Visitors">
      <Area dataKey="visitors" label="Visitors" fillOpacity={0.5} showLine={false} />
      <XAxis />
      <ChartTooltip />
    </AreaChart>
  );
}
