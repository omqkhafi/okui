// SPDX-License-Identifier: Apache-2.0
import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "يناير", revenue: 12400 },
  { month: "فبراير", revenue: 15800 },
  { month: "مارس", revenue: 18900 },
  { month: "أبريل", revenue: 17200 },
  { month: "مايو", revenue: 21400 },
  { month: "يونيو", revenue: 23800 },
];

// A bar chart takes its bands as `areas`. `categories` names the first and the last one, and the band
// covers those bars whole.
export default function ReferenceAreaBarsExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[{ key: "revenue", label: "الإيرادات" }]}
      areas={[{ categories: ["فبراير", "أبريل"], label: "الحملة", dashed: true }]}
      cap={4}
      aria-label="الإيرادات حسب الشهر"
    />
  );
}
