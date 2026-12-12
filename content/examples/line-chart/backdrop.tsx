import { ChartTooltip, XAxis } from "@/components/okui/chart";
import { Background } from "@/components/okui/chart-background";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visitors: Math.round(620 + 170 * Math.sin(index / 3.2) + 80 * Math.sin(index / 1.4) + index * 12),
}));

// A diagonal hatch in place of the grid, fading out over the top and bottom thirds.
export default function LineChartBackdropExample() {
  return (
    <LineChart data={days} palette="default" aria-label="Visitors">
      <Background pattern="diagonal-up" fadeBlockLength={33} />
      <Line dataKey="visitors" fadeEdges label="Visitors" />
      <XAxis />
      <ChartTooltip />
    </LineChart>
  );
}
