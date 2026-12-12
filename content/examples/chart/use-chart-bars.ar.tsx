// SPDX-License-Identifier: Apache-2.0
import { BarChart } from "@/components/okui/bar-chart";

const months = [
  { month: "يناير", revenue: 12000, cost: 7400 },
  { month: "فبراير", revenue: 15500, cost: 8100 },
  { month: "مارس", revenue: 11000, cost: 6900 },
  { month: "أبريل", revenue: 18500, cost: 9800 },
  { month: "مايو", revenue: 16800, cost: 9100 },
  { month: "يونيو", revenue: 21200, cost: 11300 },
];

// A bar chart hands `overlay` the place of every bar and the active category. This one rings the
// bars of that category.
export default function UseChartBarsExample() {
  return (
    <BarChart
      data={months}
      x="month"
      series={[
        { key: "revenue", label: "الإيرادات" },
        { key: "cost", label: "التكلفة" },
      ]}
      aria-label="الإيرادات والتكلفة حسب الشهر"
      overlay={({ bars, activeIndex }) =>
        bars
          .filter((bar) => bar.index === activeIndex)
          .map((bar) => (
            <rect
              key={bar.dataKey}
              x={bar.x - 2}
              y={bar.y - 2}
              width={bar.width + 4}
              height={bar.height + 4}
              rx={6}
              fill="none"
              stroke="var(--foreground)"
              strokeWidth={1.5}
            />
          ))
      }
    />
  );
}
