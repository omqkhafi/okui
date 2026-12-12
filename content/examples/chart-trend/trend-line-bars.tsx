// SPDX-License-Identifier: Apache-2.0
import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "Jan", revenue: 12400 },
  { month: "Feb", revenue: 15800 },
  { month: "Mar", revenue: 14100 },
  { month: "Apr", revenue: 17200 },
  { month: "May", revenue: 21400 },
  { month: "Jun", revenue: 19800 },
  { month: "Jul", revenue: 23800 },
  { month: "Aug", revenue: 26300 },
];

// A bar chart takes its trend line as a prop. It runs through the middle of the bars.
export default function TrendLineBarsExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[{ key: "revenue", label: "Revenue", color: "var(--chart-2)" }]}
      trend={{ style: "gradient", color: "var(--foreground)" }}
      aria-label="Revenue by month"
    />
  );
}
