import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "يناير", revenue: 12000, profit: 4500 },
  { month: "فبراير", revenue: 15500, profit: 5200 },
  { month: "مارس", revenue: 11000, profit: 3800 },
  { month: "أبريل", revenue: 18500, profit: 7100 },
  { month: "مايو", revenue: 16800, profit: 5400 },
  { month: "يونيو", revenue: 21200, profit: 8800 },
];

// Two series side by side, rounded caps, a dashed grid that fades toward its ends and no value axis. Hover a month to
// see the other bars step back, a dot on the end of each bar, a pill under the axis and the panel beside the column.
export default function BarChartOverviewExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[
        { key: "revenue", label: "الإيرادات" },
        { key: "profit", label: "الأرباح" },
      ]}
      axes={{ value: false }}
      cap="round"
      aria-label="الإيرادات والأرباح حسب الشهر"
    />
  );
}
