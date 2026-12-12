import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "يناير", orders: 320 },
  { month: "فبراير", orders: 410 },
  { month: "مارس", orders: 285 },
  { month: "أبريل", orders: 520 },
  { month: "مايو", orders: 470 },
  { month: "يونيو", orders: 610 },
];

// `areas` shades a band across the plot: between two values, between two categories, or both at once.
export default function BarChartAreasExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[{ key: "orders", label: "الطلبات" }]}
      areas={[
        { values: [400, 500], label: "النطاق المستهدف", dashed: true },
        { categories: ["مارس", "أبريل"], label: "الحملة" },
      ]}
      cap={4}
      aria-label="الطلبات حسب الشهر"
    />
  );
}
