// SPDX-License-Identifier: Apache-2.0
import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "يناير", revenue: 12400 },
  { month: "فبراير", revenue: 15800 },
  { month: "مارس", revenue: 14100 },
  { month: "أبريل", revenue: 17200 },
  { month: "مايو", revenue: 21400 },
  { month: "يونيو", revenue: 19800 },
  { month: "يوليو", revenue: 23800 },
  { month: "أغسطس", revenue: 26300 },
];

// A bar chart takes its trend line as a prop. It runs through the middle of the bars.
export default function TrendLineBarsExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[{ key: "revenue", label: "الإيرادات", color: "var(--chart-2)" }]}
      trend={{ style: "gradient", color: "var(--foreground)" }}
      aria-label="الإيرادات حسب الشهر"
    />
  );
}
