// SPDX-License-Identifier: Apache-2.0
import { Area, AreaChart } from "@/components/okui/area-chart";
import { ChartTooltip, Grid, XAxis } from "@/components/okui/chart";
import { TrendLine } from "@/components/okui/chart-trend";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  desktop: Math.round(180 + index * 3 + 40 * Math.sin(index / 3) + 14 * Math.sin(index * 1.1)),
}));

// The same part over an area.
export default function TrendLineAreaExample() {
  return (
    <AreaChart data={days} aria-label="زيارات الحاسوب">
      <Grid />
      <Area dataKey="desktop" label="الحاسوب" fillOpacity={0.3} strokeWidth={2} />
      <TrendLine dataKey="desktop" stroke="var(--chart-1)" fadeEdges />
      <XAxis />
      <ChartTooltip />
    </AreaChart>
  );
}
