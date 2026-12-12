// SPDX-License-Identifier: Apache-2.0
import { ChartTooltip, Grid, XAxis } from "@/components/okui/chart";
import { ChartCallout } from "@/components/okui/chart-annotations";
import { Line, LineChart } from "@/components/okui/line-chart";

const data = [
  { quarter: "الربع 1", revenue: 52 },
  { quarter: "الربع 2", revenue: 61 },
  { quarter: "الربع 3", revenue: 78 },
  { quarter: "الربع 4", revenue: 66 },
];

// On a category axis, `x` is the category itself.
export default function ChartCalloutCategoryExample() {
  return (
    <LineChart
      data={data}
      xKey="quarter"
      margin={{ top: 48 }}
      formatValue={(value) => `${value} ألف دولار`}
      aria-label="الإيرادات"
    >
      <Grid />
      <Line dataKey="revenue" label="الإيرادات" />
      <ChartCallout
        x="الربع 3"
        dataKey="revenue"
        label="ربع قياسي · 78 ألف دولار"
        direction="up-end"
        marker="none"
      />
      <XAxis />
      <ChartTooltip />
    </LineChart>
  );
}
