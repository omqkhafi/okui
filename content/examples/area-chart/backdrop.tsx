import { ChartTooltip, XAxis } from "@/components/okui/chart";
import { Background } from "@/components/okui/chart-background";
import { Area, AreaChart } from "@/components/okui/area-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visitors: Math.round(620 + 170 * Math.sin(index / 3.2) + 80 * Math.sin(index / 1.4) + index * 12),
}));

// A diagonal hatch in place of the grid, fading out over the top and bottom thirds.
export default function AreaChartBackdropExample() {
  return (
    <AreaChart data={days} palette="default" aria-label="Visitors">
      <Background pattern="diagonal-up" fadeBlockLength={33} />
      <Area dataKey="visitors" fadeEdges label="Visitors" fillOpacity={0.25} />
      <XAxis />
      <ChartTooltip />
    </AreaChart>
  );
}
