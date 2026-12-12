import { ChartTooltip, Grid, XAxis } from "@/components/okui/chart";
import { ProjectionLine, TerminalMarker } from "@/components/okui/chart-projection";
import { projectSeries } from "@/lib/okui/chart-core";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 9 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(1000 + 120 * Math.sin(index / 1.6) + index * 14),
}));

// Two scenarios past the last point, each rows added after the data under a key of its own. `target` runs to a value
// at the horizon and `curve: "bezier"` makes it an S curve that leaves and arrives flat. Both start at the last real
// value, turn from the color of the line to their own `endColor`, end in a dot, and push the x axis out to the horizon.
// Do not combine a forecast with a brush.
const rows = projectSeries(
  projectSeries(days, {
    xKey: "date",
    dataKey: "visits",
    steps: 8,
    target: 1700,
    key: "high",
    curve: "bezier",
  }),
  { xKey: "date", dataKey: "visits", steps: 8, target: 1150, key: "low", curve: "bezier" },
);

export default function LineChartProjectionExample() {
  return (
    <LineChart data={rows} aria-label="الزيارات" palette="default">
      <Grid />
      <Line dataKey="visits" label="الزيارات" strokeWidth={2} />
      <TerminalMarker dataKey="visits" ringGap={6} />
      <ProjectionLine dataKey="high" label="السيناريو المرتفع" endColor="var(--color-rose-400)" />
      <ProjectionLine dataKey="low" label="السيناريو المنخفض" endColor="var(--color-emerald-500)" />
      <XAxis />
      <ChartTooltip />
    </LineChart>
  );
}
