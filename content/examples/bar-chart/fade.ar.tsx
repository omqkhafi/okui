import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "يناير", orders: 320 },
  { month: "فبراير", orders: 410 },
  { month: "مارس", orders: 285 },
  { month: "أبريل", orders: 520 },
  { month: "مايو", orders: 470 },
  { month: "يونيو", orders: 610 },
];

// `animation="fade"` shows the bars with a fade instead of raising them from their base. `animate={false}` draws them at once.
export default function BarChartFadeExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[{ key: "orders", label: "الطلبات" }]}
      animation="fade"
      aria-label="الطلبات حسب الشهر"
    />
  );
}
