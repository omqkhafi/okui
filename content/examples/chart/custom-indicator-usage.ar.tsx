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

// Each bar has a line of its own that rises from the baseline when its category is active.
export default function CustomIndicatorUsageExample() {
  return (
    <BarChart
      data={months}
      x="month"
      series={[
        { key: "revenue", label: "الإيرادات", color: "chart-3", gradient: true, outline: 1.5 },
        { key: "cost", label: "التكلفة", color: "chart-4", pattern: "diagonal-up", outline: 1.5 },
      ]}
      groupGap={0}
      cap="square"
      dots={false}
      aria-label="الإيرادات والتكلفة حسب الشهر"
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
