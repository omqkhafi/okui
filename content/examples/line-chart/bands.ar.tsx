import { ChartTooltip, Grid, XAxis } from "@/components/okui/chart";
import { Band } from "@/components/okui/chart-band";
import { Line, LineChart } from "@/components/okui/line-chart";

// Each row holds the value and the two edges of the band round it.
const data = Array.from({ length: 24 }, (_, index) => {
  const value = 100 + 8 * Math.sin(index / 2.2) + index * 1.6;
  return {
    date: new Date(Date.UTC(2026, 0, 1 + index)),
    value,
    valueUpper: value + 9 + 3 * Math.sin(index / 1.7),
    valueLower: value - 9 - 3 * Math.cos(index / 1.9),
  };
});

// The band goes before the line, takes the color of the first line, and the y axis grows to hold both edges.
export default function LineChartBandsExample() {
  return (
    <LineChart data={data} aria-label="حركة الزيارات" palette="default">
      <Grid />
      <Band upperKey="valueUpper" lowerKey="valueLower" strokeOpacity={0.4} />
      <Line dataKey="value" label="القيمة" />
      <XAxis />
      <ChartTooltip />
    </LineChart>
  );
}
