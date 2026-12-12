// SPDX-License-Identifier: Apache-2.0
import { BarChart } from "@/components/okui/bar-chart";

const months = [
  { month: "Jan", revenue: 12000 },
  { month: "Feb", revenue: 15500 },
  { month: "Mar", revenue: 11000 },
  { month: "Apr", revenue: 18500 },
  { month: "May", revenue: 16800 },
  { month: "Jun", revenue: 21200 },
];

// A bar chart draws its own tooltip: `format` writes the value, and `crosshair` draws a line
// through the active category.
export default function TooltipBarExample() {
  return (
    <BarChart
      data={months}
      x="month"
      series={[{ key: "revenue", label: "Revenue" }]}
      format={(value) => `$${value.toLocaleString("en-US")}`}
      crosshair
      aria-label="Revenue by month"
    />
  );
}
