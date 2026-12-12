import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "يناير", revenue: 12000, profit: 4500 },
  { month: "فبراير", revenue: 15500, profit: 5200 },
  { month: "مارس", revenue: 11000, profit: 3800 },
  { month: "أبريل", revenue: 18500, profit: 7100 },
  { month: "مايو", revenue: 16800, profit: 5400 },
  { month: "يونيو", revenue: 21200, profit: 8800 },
];

// `outline` draws a line just inside the edge of each bar, so a pattern or a soft fill keeps a clear edge.
export default function BarChartOutlineExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[
        { key: "revenue", label: "الإيرادات", pattern: "diagonal-up", outline: 1.5 },
        {
          key: "profit",
          label: "الربح",
          gradient: true,
          outline: { width: 1, color: "var(--foreground)" },
        },
      ]}
      palette="default"
      aria-label="الإيرادات والربح حسب الشهر"
    />
  );
}
