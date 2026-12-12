import { Area, AreaChart } from "@/components/okui/area-chart";
import { ChartTooltip, XAxis } from "@/components/okui/chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visitors: Math.round(620 + 170 * Math.sin(index / 3.2) + 80 * Math.sin(index / 1.4) + index * 12),
}));

// No grid: a saturated fill that melts into the background, soft at both ends.
export default function AreaChartGradientGlowExample() {
  return (
    <AreaChart data={days} palette="default" aria-label="Visitors">
      <Area
        dataKey="visitors"
        label="Visitors"
        fadeEdges
        fillOpacity={0.6}
        gradientToOpacity={0}
        strokeWidth={2}
      />
      <XAxis />
      <ChartTooltip />
    </AreaChart>
  );
}
