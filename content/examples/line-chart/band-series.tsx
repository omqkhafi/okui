import { ChartTooltip, Grid, Legend, XAxis, YAxis } from "@/components/okui/chart";
import { Band } from "@/components/okui/chart-band";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  plan: Math.round(900 + index * 22),
  actual: Math.round(900 + index * 22 + 140 * Math.sin(index / 3.5) - index * 2),
}));

// `upperKey` and `lowerKey` can name two series: the band is the gap between them. Where the first falls
// below the second, `negativeFill` shades it in its own color.
export default function LineChartBandSeriesExample() {
  return (
    <LineChart data={days} aria-label="Actual and plan" palette="default">
      <Grid strokeDasharray="3 5" />
      <Band
        upperKey="actual"
        lowerKey="plan"
        fill="var(--color-emerald-500)"
        fillOpacity={0.2}
        negativeFill="var(--color-rose-500)"
      />
      <Line dataKey="plan" label="Plan" strokeDasharray="5 5" strokeWidth={1.5} />
      <Line dataKey="actual" label="Actual" strokeWidth={2.5} />
      <XAxis />
      <YAxis />
      <ChartTooltip />
      <Legend />
    </LineChart>
  );
}
