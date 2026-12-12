import { ChartTooltip, XAxis, YAxis } from "@/components/okui/chart";
import { Background } from "@/components/okui/chart-background";
import { Area, AreaChart } from "@/components/okui/area-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  organic: Math.round(620 + 140 * Math.sin(index / 4) + index * 9),
  paid: Math.round(380 + 90 * Math.sin(index / 3 + 1) + index * 5),
  referral: Math.round(210 + 50 * Math.sin(index / 5 + 2) + index * 3),
}));

// `Background` fills the plot with a pattern in place of the grid. It fades out at the edges.
export default function AreaChartBackgroundExample() {
  return (
    <AreaChart data={days} aria-label="Traffic by source">
      <Background pattern="dots" color="var(--border-strong)" />
      <Area dataKey="organic" label="Organic" fadeBottom={100} />
      <XAxis />
      <YAxis />
      <ChartTooltip />
    </AreaChart>
  );
}
