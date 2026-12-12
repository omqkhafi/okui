import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "Jan", orders: 320 },
  { month: "Feb", orders: 410 },
  { month: "Mar", orders: 285 },
  { month: "Apr", orders: 520 },
  { month: "May", orders: 470 },
  { month: "Jun", orders: 610 },
];

// `valueLabels` writes the figures in the bars. A label that does not fit is left out, and the table of data still has every value.
export default function BarChartLabelsExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[{ key: "orders", label: "Orders" }]}
      valueLabels={{ position: "end" }}
      cap={6}
      aria-label="Orders by month"
    />
  );
}
