import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "Jan", revenue: 12000, profit: 4500 },
  { month: "Feb", revenue: 15500, profit: 5200 },
  { month: "Mar", revenue: 11000, profit: 3800 },
  { month: "Apr", revenue: 18500, profit: 7100 },
  { month: "May", revenue: 16800, profit: 5400 },
  { month: "Jun", revenue: 21200, profit: 8800 },
];

// `outline` draws a line just inside the edge of each bar, so a pattern or a soft fill keeps a clear edge.
export default function BarChartOutlineExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[
        { key: "revenue", label: "Revenue", pattern: "diagonal-up", outline: 1.5 },
        {
          key: "profit",
          label: "Profit",
          gradient: true,
          outline: { width: 1, color: "var(--foreground)" },
        },
      ]}
      palette="default"
      aria-label="Revenue and profit by month"
    />
  );
}
