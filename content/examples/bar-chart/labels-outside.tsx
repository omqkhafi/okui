import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "Jan", orders: 320 },
  { month: "Feb", orders: 410 },
  { month: "Mar", orders: 285 },
  { month: "Apr", orders: 520 },
  { month: "May", orders: 470 },
  { month: "Jun", orders: 610 },
];

// `position: "outside"` writes the figure past the end of the bar, in the text color, so it reads on any bar.
export default function BarChartLabelsOutsideExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[{ key: "orders", label: "Orders" }]}
      valueLabels={{ position: "outside" }}
      axes={false}
      grid={false}
      cap={6}
      aria-label="Orders by month"
    />
  );
}
