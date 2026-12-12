// SPDX-License-Identifier: Apache-2.0
import { BarChart } from "@/components/okui/bar-chart";

const months = [
  { month: "Jan", revenue: 12000, cost: 7400 },
  { month: "Feb", revenue: 15500, cost: 8100 },
  { month: "Mar", revenue: 11000, cost: 6900 },
  { month: "Apr", revenue: 18500, cost: 9800 },
  { month: "May", revenue: 16800, cost: 9100 },
  { month: "Jun", revenue: 21200, cost: 11300 },
];

// Each bar has a line of its own that rises from the baseline when its category is active.
export default function CustomIndicatorUsageExample() {
  return (
    <BarChart
      data={months}
      x="month"
      series={[
        { key: "revenue", label: "Revenue", color: "chart-3", gradient: true, outline: 1.5 },
        { key: "cost", label: "Cost", color: "chart-4", pattern: "diagonal-up", outline: 1.5 },
      ]}
      groupGap={0}
      cap="square"
      dots={false}
      aria-label="Revenue and cost by month"
      overlay={({ bars, activeIndex, height }) =>
        bars.map((bar) => {
          const active = bar.index === activeIndex;
          return (
            <rect
              key={`${bar.dataKey}-${bar.index}`}
              width={bar.width}
              height={2}
              fill="var(--foreground)"
              className="transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none"
              style={{
                transform: `translate(${bar.x}px, ${active ? bar.y - 5 : height}px)`,
                opacity: active ? 1 : 0,
              }}
            />
          );
        })
      }
    />
  );
}
