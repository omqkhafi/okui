// SPDX-License-Identifier: Apache-2.0
import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "Jan", revenue: 12400 },
  { month: "Feb", revenue: 15800 },
  { month: "Mar", revenue: 18900 },
  { month: "Apr", revenue: 17200 },
  { month: "May", revenue: 21400 },
  { month: "Jun", revenue: 23800 },
];

// A bar chart takes its bands as `areas`. `categories` names the first and the last one, and the band
// covers those bars whole.
export default function ReferenceAreaBarsExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[{ key: "revenue", label: "Revenue" }]}
      areas={[{ categories: ["Feb", "Apr"], label: "Campaign", dashed: true }]}
      cap={4}
      aria-label="Revenue by month"
    />
  );
}
