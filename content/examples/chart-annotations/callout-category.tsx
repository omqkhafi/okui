// SPDX-License-Identifier: Apache-2.0
import { ChartTooltip, Grid, XAxis } from "@/components/okui/chart";
import { ChartCallout } from "@/components/okui/chart-annotations";
import { Line, LineChart } from "@/components/okui/line-chart";

const data = [
  { quarter: "Q1", revenue: 52 },
  { quarter: "Q2", revenue: 61 },
  { quarter: "Q3", revenue: 78 },
  { quarter: "Q4", revenue: 66 },
];

// On a category axis, `x` is the category itself.
export default function ChartCalloutCategoryExample() {
  return (
    <LineChart
      data={data}
      xKey="quarter"
      margin={{ top: 48 }}
      formatValue={(value) => `$${value}k`}
      aria-label="Revenue"
    >
      <Grid />
      <Line dataKey="revenue" label="Revenue" />
      <ChartCallout
        x="Q3"
        dataKey="revenue"
        label="Record quarter · $78k"
        direction="up-end"
        marker="none"
      />
      <XAxis />
      <ChartTooltip />
    </LineChart>
  );
}
