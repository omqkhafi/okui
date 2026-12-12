import { ChartTooltip, Grid, XAxis } from "@/components/okui/chart";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visitors: Math.round(640 + 170 * Math.sin(index / 3.2) + 80 * Math.sin(index / 1.4) + index * 12),
  previous: Math.round(
    470 + 120 * Math.sin(index / 3.8 + 1) + 40 * Math.cos(index / 1.7) + index * 8,
  ),
}));

// One ink: the text color for this period, the muted one for the last.
export default function LineChartMonochromeExample() {
  return (
    <LineChart data={days} aria-label="Visitors">
      <Grid strokeDasharray="1 4" />
      <Line
        dataKey="previous"
        fadeEdges
        label="Previous"
        color="var(--muted-foreground)"
        strokeWidth={1.5}
      />
      <Line
        dataKey="visitors"
        fadeEdges
        label="Visitors"
        color="var(--foreground)"
        strokeWidth={2}
      />
      <XAxis />
      <ChartTooltip />
    </LineChart>
  );
}
