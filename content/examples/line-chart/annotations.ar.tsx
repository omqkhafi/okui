import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";
import { ChartCallout, ChartMarkers } from "@/components/okui/chart-annotations";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(1200 + 260 * Math.sin(index / 4) + index * 18),
}));

const markers = [
  {
    date: new Date(Date.UTC(2026, 0, 8)),
    icon: "★",
    title: "إصدار",
    description: "صدر الإصدار الثاني.",
  },
  {
    date: new Date(Date.UTC(2026, 0, 19)),
    icon: "●",
    title: "حملة",
    description: "بدأت حملة الربيع.",
  },
];

// Markers are buttons that name themselves. A callout ties a label to one point.
export default function LineChartAnnotationsExample() {
  return (
    <LineChart data={days} aria-label="حركة الزيارات">
      <Grid />
      <Line dataKey="visits" label="الزيارات" />
      <ChartCallout dataKey="visits" x={days[29]!.date} label="أفضل يوم" />
      <ChartMarkers items={markers} />
      <XAxis />
      <YAxis />
      <ChartTooltip />
    </LineChart>
  );
}
