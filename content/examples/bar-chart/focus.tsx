import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "Jan", revenue: 12000, profit: 4500 },
  { month: "Feb", revenue: 15500, profit: 5200 },
  { month: "Mar", revenue: 11000, profit: 3800 },
  { month: "Apr", revenue: 18500, profit: 7100 },
  { month: "May", revenue: 16800, profit: 5400 },
  { month: "Jun", revenue: 21200, profit: 8800 },
];

// `inactiveOpacity` sets how faint the other bars go while one is under the pointer or focus.
export default function BarChartFocusExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[
        { key: "revenue", label: "Revenue" },
        { key: "profit", label: "Profit" },
      ]}
      inactiveOpacity={0.15}
      aria-label="Revenue and profit by month"
    />
  );
}
