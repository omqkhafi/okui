import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "يناير", orders: 320 },
  { month: "فبراير", orders: 410 },
  { month: "مارس", orders: 285 },
  { month: "أبريل", orders: 520 },
  { month: "مايو", orders: 470 },
  { month: "يونيو", orders: 610 },
];

// `position: "outside"` writes the figure past the end of the bar, in the text color, so it reads on any bar.
export default function BarChartLabelsOutsideExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[{ key: "orders", label: "الطلبات" }]}
      valueLabels={{ position: "outside" }}
      axes={false}
      grid={false}
      cap={6}
      aria-label="الطلبات حسب الشهر"
    />
  );
}
