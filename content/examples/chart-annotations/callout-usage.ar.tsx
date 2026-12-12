// SPDX-License-Identifier: Apache-2.0
import { Area, AreaChart } from "@/components/okui/area-chart";
import { ChartTooltip, XAxis } from "@/components/okui/chart";
import { ChartCallout } from "@/components/okui/chart-annotations";

const data = [21, 24, 28, 27, 33, 36, 41, 48, 45, 52, 57, 61].map((deployments, month) => ({
  date: new Date(Date.UTC(2025, month, 1)),
  deployments,
}));

// The top margin makes room for a label that runs upward.
export default function ChartCalloutUsageExample() {
  return (
    <AreaChart
      data={data}
      margin={{ top: 48 }}
      formatValue={(value) => `${value} مليون`}
      aria-label="عمليات النشر"
    >
      <Area dataKey="deployments" label="عمليات النشر" />
      <ChartCallout
        x={new Date(Date.UTC(2025, 11, 1))}
        dataKey="deployments"
        label="ديسمبر 2025 · 61 مليون"
      />
      <XAxis />
      <ChartTooltip />
    </AreaChart>
  );
}
