import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "يناير", revenue: 12000, profit: 4500 },
  { month: "فبراير", revenue: 15500, profit: 5200 },
  { month: "مارس", revenue: 11000, profit: 3800 },
  { month: "أبريل", revenue: 18500, profit: 7100 },
  { month: "مايو", revenue: 16800, profit: 5400 },
  { month: "يونيو", revenue: 21200, profit: 8800 },
];

// `tooltip` takes a function to write the label, or `false` to remove it.
export default function BarChartTooltipExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[
        { key: "revenue", label: "الإيرادات" },
        { key: "profit", label: "الأرباح" },
      ]}
      tooltip={({ category, items }) => (
        <>
          <span className="font-medium">{category}</span>
          <span className="text-muted-foreground">
            {Math.round(((items[1]?.value ?? 0) / (items[0]?.value ?? 1)) * 100)}%
          </span>
        </>
      )}
      aria-label="الإيرادات والأرباح حسب الشهر"
    />
  );
}
