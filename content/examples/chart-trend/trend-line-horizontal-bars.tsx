// SPDX-License-Identifier: Apache-2.0
import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { browser: "Chrome", users: 275 },
  { browser: "Safari", users: 200 },
  { browser: "Firefox", users: 187 },
  { browser: "Edge", users: 173 },
  { browser: "Other", users: 90 },
];

// With horizontal bars the line runs along the value axis, through the middle of the bars.
export default function TrendLineHorizontalBarsExample() {
  return (
    <BarChart
      data={data}
      x="browser"
      series={[{ key: "users", label: "Users", color: "var(--chart-2)" }]}
      orientation="horizontal"
      trend={{ color: "var(--foreground)" }}
      cap={4}
      aria-label="Users by browser"
    />
  );
}
