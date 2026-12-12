import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "Jan", orders: 320 },
  { month: "Feb", orders: 410 },
  { month: "Mar", orders: 285 },
  { month: "Apr", orders: 520 },
  { month: "May", orders: 470 },
  { month: "Jun", orders: 610 },
];

// `animation="fade"` shows the bars with a fade instead of raising them from their base. `animate={false}` draws them at once.
export default function BarChartFadeExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[{ key: "orders", label: "Orders" }]}
      animation="fade"
      aria-label="Orders by month"
    />
  );
}
