import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "يناير", orders: 320 },
  { month: "فبراير", orders: 410 },
  { month: "مارس", orders: 285 },
  { month: "أبريل", orders: 520 },
  { month: "مايو", orders: 470 },
  { month: "يونيو", orders: 610 },
];

// `axes={false}` and `grid={false}` leave only the bars, for a small chart that sits in a card.
export default function BarChartNoAxesExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[{ key: "orders", label: "الطلبات" }]}
      axes={false}
      grid={false}
      height={120}
      cap={3}
      aria-label="الطلبات حسب الشهر"
    />
  );
}
