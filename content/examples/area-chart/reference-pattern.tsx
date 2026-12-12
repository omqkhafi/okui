import { ChartTooltip, XAxis, YAxis } from "@/components/okui/chart";
import { ReferenceArea } from "@/components/okui/chart-reference";
import { Area, AreaChart } from "@/components/okui/area-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visitors: Math.round(620 + 170 * Math.sin(index / 3.2) + 80 * Math.sin(index / 1.4) + index * 12),
}));

// A hatched band over a range of values, with the figures of the axis inside it in the color of the series.
export default function AreaChartReferencePatternExample() {
  return (
    <AreaChart data={days} palette="default" aria-label="Visitors">
      <ReferenceArea
        y1={700}
        y2={900}
        pattern="diagonal-up"
        patternColor="var(--muted-foreground)"
        axisLabelColor="var(--color-indigo-500)"
        fillOpacity={0.45}
      />
      <Area dataKey="visitors" label="Visitors" />
      <XAxis />
      <YAxis />
      <ChartTooltip />
    </AreaChart>
  );
}
