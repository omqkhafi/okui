import { ChartTooltip } from "@/components/okui/chart";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visitors: Math.round(620 + 170 * Math.sin(index / 3.2) + 80 * Math.sin(index / 1.4) + index * 12),
}));

// A small chart with no grid and no axes, for a card or a row of a table.
export default function LineChartSparklineExample() {
  return (
    <LineChart
      data={days}
      height={72}
      margin={{ top: 4, bottom: 4, start: 4, end: 4 }}
      palette="default"
      aria-label="Visitors"
    >
      <Line dataKey="visitors" label="Visitors" />
      <ChartTooltip />
    </LineChart>
  );
}
