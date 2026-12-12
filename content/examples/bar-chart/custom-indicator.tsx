"use client";

import { motion, useReducedMotion } from "motion/react";

import { BarChart, type BarChartPlot } from "@/components/okui/bar-chart";

const months = [
  ["2026-01", 4200, 3100],
  ["2026-02", 5100, 3900],
  ["2026-03", 4700, 4300],
  ["2026-04", 6300, 4800],
  ["2026-05", 5800, 5200],
  ["2026-06", 7200, 5600],
].map(([month, revenue, previous]) => ({
  month: new Date(`${month}-01T00:00:00Z`),
  revenue: revenue as number,
  previous: previous as number,
}));
const monthName = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });
const name = (value: unknown) => monthName.format(value as Date);
// Each line springs up to the top of its bar, and along the chart to the next one.
function Marks({ bars }: { bars: BarChartPlot["bars"] }) {
  const reduced = useReducedMotion();
  const spring = reduced
    ? { duration: 0 }
    : ({ type: "spring", stiffness: 300, damping: 30 } as const);
  return (
    <g aria-hidden="true" pointerEvents="none">
      {bars.map((bar) => (
        <motion.rect
          key={bar.dataKey}
          fill="var(--foreground)"
          height={2}
          width={bar.width}
          initial={{ x: bar.x, y: bar.y + 12, opacity: 0 }}
          animate={{ x: bar.x, y: bar.y - 4, opacity: 1 }}
          transition={spring}
        />
      ))}
    </g>
  );
}

// Two series that touch, and lines that rise over the active pair in place of the highlight.
export default function BarChartCustomIndicatorExample() {
  return (
    <BarChart
      data={months}
      x="month"
      categoryFormat={name}
      series={[
        { key: "revenue", label: "Revenue" },
        { key: "previous", label: "Previous" },
      ]}
      gap={0.2}
      groupGap={0}
      cap={0}
      dots={false}
      overlay={({ bars, activeIndex }) => (
        <Marks bars={bars.filter((bar) => bar.index === activeIndex)} />
      )}
      aria-label="Monthly revenue"
    />
  );
}
