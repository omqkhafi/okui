import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "يناير", revenue: 12000, profit: 4500 },
  { month: "فبراير", revenue: 15500, profit: 5200 },
  { month: "مارس", revenue: 11000, profit: 3800 },
  { month: "أبريل", revenue: 18500, profit: 7100 },
  { month: "مايو", revenue: 16800, profit: 5400 },
  { month: "يونيو", revenue: 21200, profit: 8800 },
];

// `inactiveOpacity` sets how faint the other bars go while one is under the pointer or focus.
export default function BarChartFocusExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[
        { key: "revenue", label: "الإيرادات" },
        { key: "profit", label: "الأرباح" },
      ]}
      inactiveOpacity={0.15}
      aria-label="الإيرادات والأرباح حسب الشهر"
    />
  );
}
