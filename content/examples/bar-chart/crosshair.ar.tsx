import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "يناير", orders: 320 },
  { month: "فبراير", orders: 410 },
  { month: "مارس", orders: 285 },
  { month: "أبريل", orders: 520 },
  { month: "مايو", orders: 470 },
  { month: "يونيو", orders: 610 },
];

// `crosshair` draws a line through the active category, behind the bars. It glides between them on a spring.
export default function BarChartCrosshairExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[{ key: "orders", label: "الطلبات" }]}
      crosshair
      cap={4}
      aria-label="الطلبات حسب الشهر"
    />
  );
}
