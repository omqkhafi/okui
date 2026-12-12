import { Area, AreaChart } from "@/components/okui/area-chart";
import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";
import { ChartCallout, ChartMarkers } from "@/components/okui/chart-annotations";
import { Deadline, Weekends } from "@/components/okui/chart-reference";
import { TrendLine } from "@/components/okui/chart-trend";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(1200 + 260 * Math.sin(index / 4) + index * 18),
}));

const markers = [
  {
    date: new Date(Date.UTC(2026, 0, 8)),
    icon: "★",
    title: "Release",
    description: "Version 2 shipped.",
  },
];

// The same overlays as a line chart: weekends, a deadline, a trend line, a marker and a callout.
export default function AreaChartOverlaysExample() {
  return (
    <AreaChart data={days} aria-label="Traffic">
      <Grid />
      <Weekends />
      <Deadline date={new Date(Date.UTC(2026, 0, 22))} label="Due" />
      <Area dataKey="visits" label="Visits" />
      <TrendLine dataKey="visits" />
      <ChartCallout dataKey="visits" x={days[29]!.date} label="Best day" />
      <ChartMarkers items={markers} />
      <XAxis />
      <YAxis />
      <ChartTooltip />
    </AreaChart>
  );
}
