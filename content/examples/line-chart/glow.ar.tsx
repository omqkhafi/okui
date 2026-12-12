import { ChartTooltip, Grid, XAxis } from "@/components/okui/chart";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(1200 + 260 * Math.sin(index / 4) + index * 18),
  signups: Math.round(180 + 50 * Math.sin(index / 3 + 1) + index * 3),
}));

// A gradient along the line, a glow behind it, soft ends, and a hover stretch that blooms.
export default function LineChartGlowExample() {
  return (
    <LineChart data={days} aria-label="حركة الزيارات">
      <Grid />
      <Line
        dataKey="visits"
        label="الزيارات"
        strokeWidth={2.5}
        strokeGradient={["var(--chart-4)", "var(--foreground)"]}
        glow={{ blur: 5, opacity: 0.5 }}
        fadeEdges
        highlight={{ span: 3, dimOpacity: 0.3, glow: true }}
      />
      <XAxis />
      <ChartTooltip />
    </LineChart>
  );
}
