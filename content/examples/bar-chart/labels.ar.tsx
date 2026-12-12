import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "يناير", orders: 320 },
  { month: "فبراير", orders: 410 },
  { month: "مارس", orders: 285 },
  { month: "أبريل", orders: 520 },
  { month: "مايو", orders: 470 },
  { month: "يونيو", orders: 610 },
];

// `valueLabels` writes the figures in the bars. A label that does not fit is left out, and the table of data still has every value.
export default function BarChartLabelsExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[{ key: "orders", label: "الطلبات" }]}
      valueLabels={{ position: "end" }}
      cap={6}
      aria-label="الطلبات حسب الشهر"
    />
  );
}
