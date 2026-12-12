import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "Jan", orders: 320 },
  { month: "Feb", orders: 410 },
  { month: "Mar", orders: 285 },
  { month: "Apr", orders: 520 },
  { month: "May", orders: 470 },
  { month: "Jun", orders: 610 },
];

// `areas` shades a band across the plot: between two values, between two categories, or both at once.
export default function BarChartAreasExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[{ key: "orders", label: "Orders" }]}
      areas={[
        { values: [400, 500], label: "Target range", dashed: true },
        { categories: ["Mar", "Apr"], label: "Campaign" },
      ]}
      cap={4}
      aria-label="Orders by month"
    />
  );
}
