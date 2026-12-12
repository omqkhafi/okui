import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "Jan", orders: 320 },
  { month: "Feb", orders: 410 },
  { month: "Mar", orders: 285 },
  { month: "Apr", orders: 520 },
  { month: "May", orders: 470 },
  { month: "Jun", orders: 610 },
];

// `axes={false}` and `grid={false}` leave only the bars, for a small chart that sits in a card.
export default function BarChartNoAxesExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[{ key: "orders", label: "Orders" }]}
      axes={false}
      grid={false}
      height={120}
      cap={3}
      aria-label="Orders by month"
    />
  );
}
