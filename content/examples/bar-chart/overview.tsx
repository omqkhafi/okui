import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "Jan", revenue: 12000, profit: 4500 },
  { month: "Feb", revenue: 15500, profit: 5200 },
  { month: "Mar", revenue: 11000, profit: 3800 },
  { month: "Apr", revenue: 18500, profit: 7100 },
  { month: "May", revenue: 16800, profit: 5400 },
  { month: "Jun", revenue: 21200, profit: 8800 },
];

// Two series side by side, rounded caps, a dashed grid that fades toward its ends and no value axis. Hover a month to
// see the other bars step back, a dot on the end of each bar, a pill under the axis and the panel beside the column.
export default function BarChartOverviewExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[
        { key: "revenue", label: "Revenue" },
        { key: "profit", label: "Profit" },
      ]}
      axes={{ value: false }}
      cap="round"
      aria-label="Revenue and profit by month"
    />
  );
}
