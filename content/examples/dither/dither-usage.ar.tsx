// SPDX-License-Identifier: Apache-2.0
import { Area, AreaChart } from "@/components/okui/area-chart";
import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";

const data = [38, 52, 44, 61, 57, 70].map((deployments, month) => ({
  date: new Date(Date.UTC(2026, month, 1)),
  deployments,
}));

// `dither` with its defaults: dense under the line and breaking into squares toward the baseline.
export default function DitherUsageExample() {
  return (
    <AreaChart data={data} aria-label="عمليات النشر">
      <Grid />
      <Area dataKey="deployments" label="عمليات النشر" color="var(--chart-1)" dither />
      <XAxis />
      <YAxis />
      <ChartTooltip />
    </AreaChart>
  );
}
