import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "Jan", profit: 4200 },
  { month: "Feb", profit: -1800 },
  { month: "Mar", profit: 2600 },
  { month: "Apr", profit: -3400 },
  { month: "May", profit: 5100 },
  { month: "Jun", profit: -900 },
  { month: "Jul", profit: 3800 },
  { month: "Aug", profit: 6200 },
];

// Values below zero grow down from the zero line, which `grid.emphasis` draws as a line of its own.
// A stack puts the negative values below and the positive ones above.
export default function BarChartNegativeExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[{ key: "profit", label: "Profit" }]}
      grid={{ emphasis: [0] }}
      axes={{ value: false }}
      cap={4}
      aria-label="Profit by month"
    />
  );
}
