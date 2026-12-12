// SPDX-License-Identifier: Apache-2.0
import { ChartTooltip, Grid, XAxis } from "@/components/okui/chart";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  users: Math.round(1400 + 300 * Math.sin(index / 4) + index * 22),
}));

// The crosshair fades at the top only, over 22 percent of its height.
export default function TooltipFadeCrosshairExample() {
  return (
    <LineChart data={days} aria-label="حركة الزيارات">
      <Grid />
      <Line dataKey="users" label="المستخدمون" color="var(--chart-line-primary)" />
      <XAxis />
      <ChartTooltip
        showDots={false}
        indicatorFadeEdges="top"
        indicatorFadeLength={22}
        indicatorColor="var(--chart-2)"
      />
    </LineChart>
  );
}
