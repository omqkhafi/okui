import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "Jan", orders: 320 },
  { month: "Feb", orders: 410 },
  { month: "Mar", orders: 285 },
  { month: "Apr", orders: 520 },
  { month: "May", orders: 470 },
  { month: "Jun", orders: 610 },
];

// `crosshair` draws a line through the active category, behind the bars. It glides between them on a spring.
export default function BarChartCrosshairExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[{ key: "orders", label: "Orders" }]}
      crosshair
      cap={4}
      aria-label="Orders by month"
    />
  );
}
