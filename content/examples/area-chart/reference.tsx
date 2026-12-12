import { Area, AreaChart } from "@/components/okui/area-chart";
import { ChartTooltip, XAxis, YAxis } from "@/components/okui/chart";
import { ReferenceArea } from "@/components/okui/chart-reference";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visitors: Math.round(620 + 170 * Math.sin(index / 3.2) + 80 * Math.sin(index / 1.4) + index * 12),
}));

// A band over a range of values, with dashed edges and a bracket at each end.
export default function AreaChartReferenceExample() {
  return (
    <AreaChart data={days} palette="default" aria-label="Visitors">
      <ReferenceArea y1={700} y2={900} strokeStyle="dashed" showMarkers />
      <Area dataKey="visitors" label="Visitors" fillOpacity={0.3} strokeWidth={2} />
      <XAxis />
      <YAxis />
      <ChartTooltip />
    </AreaChart>
  );
}
