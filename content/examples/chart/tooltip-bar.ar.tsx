// SPDX-License-Identifier: Apache-2.0
import { BarChart } from "@/components/okui/bar-chart";

const months = [
  { month: "يناير", revenue: 12000 },
  { month: "فبراير", revenue: 15500 },
  { month: "مارس", revenue: 11000 },
  { month: "أبريل", revenue: 18500 },
  { month: "مايو", revenue: 16800 },
  { month: "يونيو", revenue: 21200 },
];

// A bar chart draws its own tooltip: `format` writes the value, and `crosshair` draws a line
// through the active category.
export default function TooltipBarExample() {
  return (
    <BarChart
      data={months}
      x="month"
      series={[{ key: "revenue", label: "الإيرادات" }]}
      format={(value) => `$${value.toLocaleString("en-US")}`}
      crosshair
      aria-label="الإيرادات حسب الشهر"
    />
  );
}
