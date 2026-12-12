import { Area, AreaChart } from "@/components/okui/area-chart";
import { ChartTooltip, Grid, XAxis } from "@/components/okui/chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visitors: Math.round(620 + 170 * Math.sin(index / 3.2) + 80 * Math.sin(index / 1.4) + index * 12),
}));

// Steps from one point to the next, for values that hold until they change.
export default function AreaChartStepExample() {
  return (
    <AreaChart data={days} palette="default" aria-label="Visitors">
      <Grid />
      <Area dataKey="visitors" label="Visitors" curve="step" fillOpacity={0.3} />
      <XAxis />
      <ChartTooltip />
    </AreaChart>
  );
}
