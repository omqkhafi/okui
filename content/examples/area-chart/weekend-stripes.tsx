import { ChartTooltip, XAxis } from "@/components/okui/chart";
import { Weekends } from "@/components/okui/chart-reference";
import { Area, AreaChart } from "@/components/okui/area-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visitors: Math.round(620 + 170 * Math.sin(index / 3.2) + 80 * Math.sin(index / 1.4) + index * 12),
}));

// No grid: the weekends, hatched and faded at the top and the bottom, set the rhythm.
export default function AreaChartWeekendStripesExample() {
  return (
    <AreaChart data={days} palette="default" aria-label="Visitors">
      <Weekends fade fillOpacity={0.45} />
      <Area dataKey="visitors" fadeEdges label="Visitors" fillOpacity={0.3} />
      <XAxis />
      <ChartTooltip />
    </AreaChart>
  );
}
