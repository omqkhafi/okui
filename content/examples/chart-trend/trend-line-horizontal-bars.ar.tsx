// SPDX-License-Identifier: Apache-2.0
import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { browser: "كروم", users: 275 },
  { browser: "سفاري", users: 200 },
  { browser: "فايرفوكس", users: 187 },
  { browser: "إيدج", users: 173 },
  { browser: "أخرى", users: 90 },
];

// With horizontal bars the line runs along the value axis, through the middle of the bars.
export default function TrendLineHorizontalBarsExample() {
  return (
    <BarChart
      data={data}
      x="browser"
      series={[{ key: "users", label: "المستخدمون", color: "var(--chart-2)" }]}
      orientation="horizontal"
      trend={{ color: "var(--foreground)" }}
      cap={4}
      aria-label="المستخدمون حسب المتصفح"
    />
  );
}
